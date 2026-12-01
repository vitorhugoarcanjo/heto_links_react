process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true';

const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const fs = require('fs');

let uIOhook = null;
try {
  ({ uIOhook } = require('uiohook-napi'));
} catch (err) {
  console.warn(
    '[Mascote] uiohook-napi nao carregado (teclado/cliques fora do Electron nao serao capturados):',
    err.message
  );
}

const STATE_FILE = path.join(__dirname, 'mascote-window-state.json');
const DEFAULT_BOUNDS = { width: 280, height: 240 };
const LIMITES_JANELA = { minW: 200, minH: 160, maxW: 820, maxH: 760 };

const MASCOTE_URL =
  process.env.MASCOTE_URL || 'http://127.0.0.1:5173/?mascote=1';

let mainWindow = null;
let saveBoundsTimer = null;
let hookStarted = false;
let ultimoPontoCursor = null;

function lerEstadoJanela() {
  try {
    if (!fs.existsSync(STATE_FILE)) return null;
    const raw = fs.readFileSync(STATE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (typeof parsed.x !== 'number' || typeof parsed.y !== 'number') return null;

    const displays = screen.getAllDisplays();
    const visivelEmAlgumMonitor = displays.some((display) => {
      const { x, y, width, height } = display.bounds;
      return (
        parsed.x + 60 >= x &&
        parsed.x <= x + width - 40 &&
        parsed.y + 40 >= y &&
        parsed.y <= y + height - 40
      );
    });

    if (!visivelEmAlgumMonitor) return null;

    return {
      x: Math.round(parsed.x),
      y: Math.round(parsed.y),
      width: typeof parsed.width === 'number' ? parsed.width : DEFAULT_BOUNDS.width,
      height: typeof parsed.height === 'number' ? parsed.height : DEFAULT_BOUNDS.height,
    };
  } catch {
    return null;
  }
}

function salvarEstadoJanela(win) {
  if (!win || win.isDestroyed()) return;
  if (saveBoundsTimer) clearTimeout(saveBoundsTimer);

  saveBoundsTimer = setTimeout(() => {
    try {
      if (win.isDestroyed()) return;
      const bounds = win.getBounds();
      fs.writeFileSync(STATE_FILE, JSON.stringify(bounds, null, 2), 'utf8');
    } catch (err) {
      console.error('[Mascote] Falha ao salvar posicao da janela:', err.message);
    }
  }, 180);
}

function janelaValida(win) {
  return win && !win.isDestroyed() && !win.webContents.isDestroyed();
}

// No Windows o uIOhook entrega coordenadas fisicas; o Electron usa DIP.
function converterPontoParaDip(x, y) {
  if (process.platform === 'win32' && typeof screen.screenToDipPoint === 'function') {
    try {
      return screen.screenToDipPoint({ x, y });
    } catch {
      return { x, y };
    }
  }
  return { x, y };
}

function iniciarEntradaGlobal(win) {
  if (!uIOhook || hookStarted) return;

  const onKeydown = (e) => {
    if (!janelaValida(win)) return;
    win.webContents.send('mascote:tecla-global', {
      keycode: e.keycode,
      ctrlKey: Boolean(e.ctrlKey),
      altKey: Boolean(e.altKey),
      metaKey: Boolean(e.metaKey),
      shiftKey: Boolean(e.shiftKey),
    });
  };

  const onMousedown = (e) => {
    if (!janelaValida(win)) return;
    const ponto = converterPontoParaDip(e.x, e.y);
    const b = win.getBounds();
    const relX = ponto.x - b.x;
    const relY = ponto.y - b.y;
    const dentro = relX >= 0 && relY >= 0 && relX <= b.width && relY <= b.height;

    win.webContents.send('mascote:clique-global', {
      button: e.button, // 1 = esquerdo, 2 = direito, 3 = meio
      x: ponto.x,
      y: ponto.y,
      dentro,
      relX,
      relY,
    });
  };

  uIOhook.on('keydown', onKeydown);
  uIOhook.on('mousedown', onMousedown);
  uIOhook.start();
  hookStarted = true;

  app.on('will-quit', () => {
    try {
      uIOhook.off('keydown', onKeydown);
      uIOhook.off('mousedown', onMousedown);
      uIOhook.stop();
    } catch {
      // ignora erro no encerramento
    }
  });
}

function iniciarMouseGlobal(win) {
  let ultimoX = null;
  let ultimoY = null;

  const timer = setInterval(() => {
    if (!janelaValida(win)) return;

    const cursor = screen.getCursorScreenPoint();
    const [winX, winY] = win.getPosition();
    const [winW, winH] = win.getSize();

    const centroX = winX + winW / 2;
    const centroY = winY + winH / 2;

    const dxCursor = ultimoX === null ? 0 : cursor.x - ultimoX;
    const dyCursor = ultimoY === null ? 0 : cursor.y - ultimoY;
    ultimoX = cursor.x;
    ultimoY = cursor.y;

    const olharX = Math.max(-1, Math.min(1, (cursor.x - centroX) / 240));
    const olharY = Math.max(-1, Math.min(1, (cursor.y - centroY) / 240));
    const moveu = Math.abs(dxCursor) >= 2 || Math.abs(dyCursor) >= 2;

    win.webContents.send('mascote:mouse-global', {
      x: cursor.x,
      y: cursor.y,
      dx: dxCursor,
      dy: dyCursor,
      olharX: Number(olharX.toFixed(2)),
      olharY: Number(olharY.toFixed(2)),
      moveu,
    });
  }, 50);

  win.on('closed', () => {
    clearInterval(timer);
  });
}

function aplicarDeltaJanela(win, dx, dy) {
  if (!win || win.isDestroyed()) return;
  const roundX = Math.round(dx);
  const roundY = Math.round(dy);
  if (roundX === 0 && roundY === 0) return;
  const [x, y] = win.getPosition();
  win.setPosition(x + roundX, y + roundY);
}

// Redimensiona mantendo a borda de baixo e o centro horizontal no lugar,
// para o boneco nao "pular" quando o balao cresce para cima.
function redimensionarJanela(win, largura, altura) {
  if (!win || win.isDestroyed()) return;
  if (typeof largura !== 'number' || typeof altura !== 'number') return;

  const novaW = Math.round(Math.max(LIMITES_JANELA.minW, Math.min(LIMITES_JANELA.maxW, largura)));
  const novaH = Math.round(Math.max(LIMITES_JANELA.minH, Math.min(LIMITES_JANELA.maxH, altura)));

  const atual = win.getBounds();
  if (atual.width === novaW && atual.height === novaH) return;

  const centroX = atual.x + atual.width / 2;
  const base = atual.y + atual.height;

  let novoX = Math.round(centroX - novaW / 2);
  let novoY = Math.round(base - novaH);

  // Mantem a janela dentro da area util do monitor onde ela esta.
  const area = screen.getDisplayMatching(atual).workArea;
  novoX = Math.max(area.x, Math.min(novoX, area.x + area.width - novaW));
  novoY = Math.max(area.y, Math.min(novoY, area.y + area.height - novaH));

  win.setBounds({ x: novoX, y: novoY, width: novaW, height: novaH });
}

function criarJanelaMascote() {
  const salvo = lerEstadoJanela();
  const primary = screen.getPrimaryDisplay().workArea;

  const initialBounds = salvo || {
    x: primary.x + primary.width - DEFAULT_BOUNDS.width - 36,
    y: primary.y + primary.height - DEFAULT_BOUNDS.height - 36,
    width: DEFAULT_BOUNDS.width,
    height: DEFAULT_BOUNDS.height,
  };

  const win = new BrowserWindow({
    ...initialBounds,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    alwaysOnTop: true,
    skipTaskbar: false,
    resizable: false,
    maximizable: false,
    minimizable: true,
    fullscreenable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  win.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL) => {
    console.error(
      `[Mascote] Falha ao carregar ${validatedURL}: ${errorDescription} (${errorCode})`
    );
  });

  win.webContents.on('console-message', (_event, level, message, line, sourceId) => {
    if (level >= 2) {
      console.error(`[Mascote Renderer] ${message} (${sourceId}:${line})`);
    }
  });

  win.on('move', () => salvarEstadoJanela(win));
  win.on('resize', () => salvarEstadoJanela(win));
  win.on('close', () => salvarEstadoJanela(win));

  win.on('closed', () => {
    ultimoPontoCursor = null;
    if (mainWindow === win) {
      mainWindow = null;
    }
  });

  console.log(`[Mascote] Carregando URL: ${MASCOTE_URL}`);
  win.loadURL(MASCOTE_URL);
  iniciarEntradaGlobal(win);
  iniciarMouseGlobal(win);

  mainWindow = win;
}

ipcMain.on('mascote:set-ignore-mouse', (event, ignore, options) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win || win.isDestroyed()) return;
  win.setIgnoreMouseEvents(Boolean(ignore), options || { forward: true });
});

ipcMain.on('mascote:redimensionar', (event, tamanho) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win || win.isDestroyed() || !tamanho) return;
  redimensionarJanela(win, tamanho.width, tamanho.height);
});

ipcMain.on('mascote:minimizar', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win && !win.isDestroyed()) win.minimize();
});

ipcMain.on('mascote:fechar', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win && !win.isDestroyed()) win.close();
});

ipcMain.on('mascote:arrastar-inicio', () => {
  ultimoPontoCursor = screen.getCursorScreenPoint();
});

ipcMain.on('mascote:arrastar-mover', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win || win.isDestroyed()) return;
  const atual = screen.getCursorScreenPoint();
  if (!ultimoPontoCursor) {
    ultimoPontoCursor = atual;
    return;
  }
  const dx = atual.x - ultimoPontoCursor.x;
  const dy = atual.y - ultimoPontoCursor.y;
  ultimoPontoCursor = atual;
  aplicarDeltaJanela(win, dx, dy);
});

ipcMain.on('mascote:arrastar-fim', () => {
  ultimoPontoCursor = null;
});

ipcMain.on('mascote:mover-janela', (event, delta) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win || win.isDestroyed()) return;

  const atual = screen.getCursorScreenPoint();
  if (delta && typeof delta.deltaX === 'number' && typeof delta.deltaY === 'number') {
    ultimoPontoCursor = atual;
    aplicarDeltaJanela(win, delta.deltaX, delta.deltaY);
    return;
  }

  if (!ultimoPontoCursor) {
    ultimoPontoCursor = atual;
    return;
  }
  const dx = atual.x - ultimoPontoCursor.x;
  const dy = atual.y - ultimoPontoCursor.y;
  ultimoPontoCursor = atual;
  aplicarDeltaJanela(win, dx, dy);
});

process.on('uncaughtException', (err) => {
  console.error('[Mascote] Excecao nao tratada:', err);
});

const gotSingleLock = app.requestSingleInstanceLock();

if (!gotSingleLock) {
  app.quit();
} else {
  app.commandLine.appendSwitch('disable-http-cache');
  app.commandLine.appendSwitch('ignore-gpu-blocklist');

  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    criarJanelaMascote();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        criarJanelaMascote();
      }
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});