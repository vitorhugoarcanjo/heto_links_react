const { contextBridge, ipcRenderer } = require('electron');

function criarOuvinte(canal) {
  return (callback) => {
    if (typeof callback !== 'function') return () => {};
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on(canal, listener);
    return () => {
      ipcRenderer.removeListener(canal, listener);
    };
  };
}

contextBridge.exposeInMainWorld('mascoteDesktop', {
  isDesktopMascote: true,
  isDesktop: true,

  // Janela
  moverJanela: (deltaX, deltaY) => {
    ipcRenderer.send('mascote:mover-janela', { deltaX, deltaY });
  },
  dragStart: () => {
    ipcRenderer.send('mascote:arrastar-inicio');
  },
  dragMove: () => {
    ipcRenderer.send('mascote:arrastar-mover');
  },
  dragEnd: () => {
    ipcRenderer.send('mascote:arrastar-fim');
  },
  minimizar: () => {
    ipcRenderer.send('mascote:minimizar');
  },
  fechar: () => {
    ipcRenderer.send('mascote:fechar');
  },

  // Aumenta/diminui a janela mantendo o boneco no mesmo lugar
  // (ancora a borda de baixo e o centro horizontal).
  redimensionar: (width, height) => {
    ipcRenderer.send('mascote:redimensionar', { width, height });
  },

  // Deixa o mouse atravessar as partes transparentes da janela.
  // ignorar = true -> cliques passam para o que esta atras (mouse move continua chegando).
  ignorarMouse: (ignorar) => {
    ipcRenderer.send('mascote:set-ignore-mouse', Boolean(ignorar), { forward: true });
  },

  // Eventos globais
  onTeclaGlobal: criarOuvinte('mascote:tecla-global'),
  onMouseGlobal: criarOuvinte('mascote:mouse-global'),
  // payload: { button, x, y, dentro, relX, relY }
  onCliqueGlobal: criarOuvinte('mascote:clique-global'),
});