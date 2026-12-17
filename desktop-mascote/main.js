process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true';

const { app, BrowserWindow, ipcMain, screen, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

// ---------------------------------------------------------------
// LOG (mascote-log.txt, ao lado do main.js)
// ---------------------------------------------------------------
const LOG_FILE = path.join(__dirname, 'mascote-log.txt');
try {
  if (fs.existsSync(LOG_FILE) && fs.statSync(LOG_FILE).size > 512 * 1024) {
    fs.writeFileSync(LOG_FILE, '', 'utf8');
  }
} catch {
  // ignora
}

function log(nivel, ...args) {
  const texto = args
    .map((a) => (a instanceof Error ? a.stack || a.message : String(a)))
    .join(' ');
  const linha = `[${new Date().toISOString()}] [${nivel}] ${texto}`;
  if (nivel === 'ERRO') console.error(linha);
  else console.log(linha);
  try {
    fs.appendFileSync(LOG_FILE, linha + '\n', 'utf8');
  } catch {
    // ignora
  }
}

let uIOhook = null;
try {
  ({ uIOhook } = require('uiohook-napi'));
} catch (err) {
  log(
    'AVISO',
    'uiohook-napi nao carregado (teclado/cliques fora do Electron nao serao capturados):',
    err.message
  );
}

const STATE_FILE = path.join(__dirname, 'mascote-window-state.json');
const GPU_FLAG_FILE = path.join(__dirname, 'mascote-sem-gpu.flag');
const DEFAULT_BOUNDS = { width: 280, height: 240 };
const LIMITES_JANELA = { minW: 200, minH: 160, maxW: 820, maxH: 760 };

function garantirQueryMascote(rawUrl) {
  const limpa = String(rawUrl || '').trim();
  if (!limpa) return '';
  try {
    const parsed = new URL(limpa);
    parsed.searchParams.set('mascote', '1');
    return parsed.toString();
  } catch {
    if (/([?&])mascote=1(&|$)/.test(limpa)) return limpa;
    return `${limpa}${limpa.includes('?') ? '&' : '?'}mascote=1`;
  }
}

const URL_ENV = garantirQueryMascote(process.env.MASCOTE_URL);
const URLS_CANDIDATAS = URL_ENV
  ? [URL_ENV]
  : [
      'http://127.0.0.1:5173/?mascote=1',
      'http://localhost:5173/?mascote=1',
      'http://[::1]:5173/?mascote=1',
    ];

// ---------------------------------------------------------------
// MODO SEM GPU (antes do app ficar pronto)
// Pode ser ligado por: variavel MASCOTE_SEM_GPU=1, argumento
// --mascote-sem-gpu ou arquivo mascote-sem-gpu.flag.
// ---------------------------------------------------------------
const SEM_GPU =
  process.env.MASCOTE_SEM_GPU === '1' ||
  process.argv.includes('--mascote-sem-gpu') ||
  fs.existsSync(GPU_FLAG_FILE);

app.commandLine.appendSwitch('disable-http-cache');

if (SEM_GPU) {
  app.disableHardwareAcceleration();
  app.commandLine.appendSwitch('enable-webgl');
  app.commandLine.appendSwitch('ignore-gpu-blocklist');
  app.commandLine.appendSwitch('enable-unsafe-swiftshader');
  app.commandLine.appendSwitch('use-gl', 'angle');
  app.commandLine.appendSwitch('use-angle', 'swiftshader');
  log('AVISO', 'Modo SEM GPU ativo (ANGLE SwiftShader).');
}

let mainWindow = null;
let saveBoundsTimer = null;
let hookStarted = false;
let ultimoPontoCursor = null;
let indiceUrl = 0;
let tentativasCarga = 0;
let timerNovaTentativa = null;

function janelaValida(win) {
  return win && !win.isDestroyed() && !win.webContents.isDestroyed();
}

function webglDesligado(gpuStatus) {
  if (!gpuStatus) return false;
  const desligado = (s) => typeof s === 'string' && /(^disabled|_off$)/.test(s);
  return desligado(gpuStatus.webgl) || desligado(gpuStatus.webgl2);
}

function boundsVisiveis(b) {
  return screen.getAllDisplays().some((display) => {
    const a = display.workArea;
    const largura = Math.min(b.x + b.width, a.x + a.width) - Math.max(b.x, a.x);
    const altura = Math.min(b.y + b.height, a.y + a.height) - Math.max(b.y, a.y);
    return largura >= 100 && altura >= 100;
  });
}

function posicaoPadrao() {
  const primary = screen.getPrimaryDisplay().workArea;
  return {
    x: primary.x + primary.width - DEFAULT_BOUNDS.width - 36,
    y: primary.y + primary.height - DEFAULT_BOUNDS.height - 36,
    width: DEFAULT_BOUNDS.width,
    height: DEFAULT_BOUNDS.height,
  };
}

function lerEstadoJanela() {
  try {
    if (!fs.existsSync(STATE_FILE)) return null;
    const raw = fs.readFileSync(STATE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Number.isFinite(parsed.x) || !Number.isFinite(parsed.y)) return null;

    const largura = Number.isFinite(parsed.width) ? parsed.width : DEFAULT_BOUNDS.width;
    const altura = Number.isFinite(parsed.height) ? parsed.height : DEFAULT_BOUNDS.height;

    const bounds = {
      x: Math.round(parsed.x),
      y: Math.round(parsed.y),
      width: Math.round(Math.max(LIMITES_JANELA.minW, Math.min(LIMITES_JANELA.maxW, largura))),
      height: Math.round(Math.max(LIMITES_JANELA.minH, Math.min(LIMITES_JANELA.maxH, altura))),
    };

    if (!boundsVisiveis(bounds)) {
      log('AVISO', 'Posicao salva fora da tela; usando posicao padrao.', JSON.stringify(bounds));
      return null;
    }
    return bounds;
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
      log('ERRO', 'Falha ao salvar posicao da janela:', err.message);
    }
  }, 180);
}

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
      button: e.button,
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
      // ignora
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

  const area = screen.getDisplayMatching(atual).workArea;
  novoX = Math.max(area.x, Math.min(novoX, area.x + area.width - novaW));
  novoY = Math.max(area.y, Math.min(novoY, area.y + area.height - novaH));

  win.setBounds({ x: novoX, y: novoY, width: novaW, height: novaH });
}

function paginaAviso(titulo, detalhe) {
  const esc = (t) =>
    String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const html =
    '<html><body style="margin:8px;padding:12px;border-radius:12px;' +
    'font:12px Segoe UI,Arial,sans-serif;color:#fff;background:rgba(15,23,42,.92)">' +
    `<b>${esc(titulo)}</b><br><span style="opacity:.8">${esc(detalhe)}</span></body></html>`;
  return 'data:text/html;charset=utf-8,' + encodeURIComponent(html);
}

function carregarMascote(win) {
  if (!janelaValida(win)) return;
  const url = garantirQueryMascote(URLS_CANDIDATAS[indiceUrl % URLS_CANDIDATAS.length]);
  log('INFO', `Carregando URL (tentativa ${tentativasCarga + 1}): ${url}`);
  win.loadURL(url).catch(() => {});
}

function agendarNovaTentativa(win) {
  if (timerNovaTentativa) return;
  tentativasCarga += 1;
  indiceUrl += 1;
  const espera = Math.min(5000, 1000 + tentativasCarga * 500);
  timerNovaTentativa = setTimeout(() => {
    timerNovaTentativa = null;
    carregarMascote(win);
  }, espera);
}

function criarJanelaMascote() {
  const initialBounds = lerEstadoJanela() || posicaoPadrao();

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
      preload: path.resolve(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  mainWindow = win;
  tentativasCarga = 0;
  indiceUrl = 0;

  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  // Links do balão abrem no navegador do PC, não em uma janela do Electron
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      shell.openExternal(url).catch((err) => log('ERRO', 'Falha ao abrir link:', err));
    }
    return { action: 'deny' };
  });

  win.webContents.on(
    'did-fail-load',
    (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
      if (isMainFrame === false || errorCode === -3) return;
      log('ERRO', `Falha ao carregar ${validatedURL}: ${errorDescription} (${errorCode})`);
      if (!janelaValida(win)) return;
      win
        .loadURL(
          paginaAviso(
            'Mascote aguardando o servidor...',
            `Nao foi possivel abrir ${validatedURL}. Tentando de novo (inicie o front com iniciar_pc_local.bat).`
          )
        )
        .catch(() => {});
      agendarNovaTentativa(win);
    }
  );

  win.webContents.on('did-finish-load', () => {
    if (!janelaValida(win)) return;
    const atual = win.webContents.getURL();
    if (atual.startsWith('data:')) return;
    tentativasCarga = 0;
    log('INFO', `Pagina carregada: ${atual}`);
  });

  win.webContents.on('render-process-gone', (_event, details) => {
    log('ERRO', `Renderer encerrou: motivo=${details.reason} codigo=${details.exitCode}`);
    if (details.reason !== 'clean-exit') {
      setTimeout(() => carregarMascote(win), 1000);
    }
  });

  win.webContents.on('console-message', (event, level, message, line, sourceId) => {
    const nivel = event && event.level !== undefined ? event.level : level;
    const texto = event && event.message !== undefined ? event.message : message;
    const origem = event && event.sourceId !== undefined ? event.sourceId : sourceId;
    const linha = event && event.lineNumber !== undefined ? event.lineNumber : line;
    const erro =
      nivel === 'error' || nivel === 'warning' || (typeof nivel === 'number' && nivel >= 2);
    if (erro) log('ERRO', `[Renderer] ${texto} (${origem}:${linha})`);
  });

  win.on('move', () => salvarEstadoJanela(win));
  win.on('resize', () => salvarEstadoJanela(win));
  win.on('close', () => salvarEstadoJanela(win));

  win.on('closed', () => {
    ultimoPontoCursor = null;
    if (timerNovaTentativa) {
      clearTimeout(timerNovaTentativa);
      timerNovaTentativa = null;
    }
    if (mainWindow === win) {
      mainWindow = null;
    }
  });

  carregarMascote(win);

  try {
    iniciarEntradaGlobal(win);
  } catch (err) {
    log('ERRO', 'Falha ao iniciar captura global de teclado/cliques:', err);
  }
  try {
    iniciarMouseGlobal(win);
  } catch (err) {
    log('ERRO', 'Falha ao iniciar o rastreio global do mouse:', err);
  }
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
  log('ERRO', 'Excecao nao tratada:', err);
});

process.on('unhandledRejection', (err) => {
  log('ERRO', 'Promise rejeitada sem tratamento:', err instanceof Error ? err : String(err));
});

app.on('child-process-gone', (_event, details) => {
  log(
    'ERRO',
    `Processo filho encerrou: tipo=${details.type} motivo=${details.reason} codigo=${details.exitCode}`
  );
});

const gotSingleLock = app.requestSingleInstanceLock();

if (!gotSingleLock) {
  log('AVISO', 'Ja existe um mascote aberto; esta instancia vai fechar e trazer a outra para a frente.');
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      if (!boundsVisiveis(mainWindow.getBounds())) {
        mainWindow.setBounds(posicaoPadrao());
      }
      mainWindow.setAlwaysOnTop(true, 'screen-saver');
      mainWindow.focus();
      const urlAtual = mainWindow.webContents.getURL() || '';
      if (!urlAtual.includes('mascote=1')) {
        carregarMascote(mainWindow);
      }
    } else if (app.isReady()) {
      criarJanelaMascote();
    }
  });

  app.whenReady().then(() => {
    let gpuStatus = null;
    try {
      gpuStatus = app.getGPUFeatureStatus();
      log(
        'INFO',
        `Mascote iniciando | electron=${process.versions.electron} chrome=${process.versions.chrome} ` +
          `so=${process.platform} ${os.release()} | monitores=${screen
            .getAllDisplays()
            .map((d) => `${d.bounds.width}x${d.bounds.height}@${d.scaleFactor}`)
            .join(',')} | semGpu=${SEM_GPU}`
      );
      log('INFO', `GPU: ${JSON.stringify(gpuStatus)}`);
    } catch (err) {
      log('AVISO', 'Nao foi possivel registrar informacoes do sistema:', err.message);
    }

    if (webglDesligado(gpuStatus)) {
      log(
        'AVISO',
        'WebGL reportado como desligado pelo GPU status; abrindo janela para verificar renderizacao.'
      );
    }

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