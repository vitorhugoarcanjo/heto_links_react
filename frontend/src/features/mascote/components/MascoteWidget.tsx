import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MascoteSeletorModal } from './MascoteSeletorModal';
import { MascoteCena3D } from './MascoteCena3D';
import { MascoteEfeitos } from './MascoteEfeitos';
import {
  FREEZA_FORMAS,
  FREEZA_FORMAS_INFO,
  GOKU_FORMAS,
  GOKU_FORMAS_INFO,
  SANGUINIUS_FORMAS,
  SANGUINIUS_FORMAS_INFO,
  type FreezaFormaId,
  type GokuFormaId,
  type MascoteHumor,
  type MascotePersonagemId,
  type MascotePosicao,
  type MascotePrefs,
  type MascoteRajada,
  type MascoteRajadaTipo,
  type SanguiniusFormaId,
} from '../types/mascote';
import { useTypingMood } from '../hooks/useTypingMood';
import { useDraggablePosition } from '../hooks/useDraggablePosition';
import { useMascoteMensagens } from '../hooks/useMascoteMensagens';
import {
  lerPrefsMascote,
  MASCOTE_PREFS_EVENT,
  salvarPrefsMascote,
} from '../utils/mascoteStorage';
import { escolherFrase } from '../utils/mascoteFrases';
import { enviarMensagemMascote } from '../utils/mascoteMensagens';
import './mascote.css';
import './mascote3d.css';

const LARGURA_JANELA = 300;
const ALTURA_MINIMA_JANELA = 285;

const JANELA_MODAL = { largura: 740, altura: 660 };

const KEYCODE_ARROW_UP = 57416;
const KEYCODE_ARROW_DOWN = 57424;

interface MouseGlobalPayload {
  x: number;
  y: number;
  dx: number;
  dy: number;
  olharX: number;
  olharY: number;
  moveu: boolean;
}

interface CliqueGlobalPayload {
  button: number;
  x: number;
  y: number;
  dentro: boolean;
  relX: number;
  relY: number;
}

interface TeclaGlobalPayload {
  keycode?: number;
  ctrlKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
}

interface MascoteDesktopBridge {
  moverJanela?: (deltaX: number, deltaY: number) => void;
  minimizar?: () => void;
  fechar?: () => void;
  redimensionar?: (largura: number, altura: number) => void;
  onMouseGlobal?: (cb: (payload: MouseGlobalPayload) => void) => () => void;
  onCliqueGlobal?: (cb: (payload: CliqueGlobalPayload) => void) => () => void;
  onTeclaGlobal?: (cb: (payload: TeclaGlobalPayload) => void) => () => void;
}

const obterBridge = () =>
  (window as unknown as { mascoteDesktop?: MascoteDesktopBridge }).mascoteDesktop;

const limitar = (valor: number) => Math.max(-1, Math.min(1, valor));
const numeroOuZero = (valor: string) => Number.parseFloat(valor) || 0;

type AlvoPointerDown = 'palco' | 'balao' | null;

type EstiloReacaoBalao = {
  classe: string;
  tag: string;
};

function resolverEstiloBalao(humor: MascoteHumor, texto: string): EstiloReacaoBalao {
  const txt = texto.toLowerCase();

  if (humor === 'bravo' || humor === 'doidao') {
    return { classe: 'grito', tag: humor === 'doidao' ? '⚡ modo insano' : '🔥 furioso' };
  }
  if (
    humor === 'susto' ||
    humor === 'surpreso' ||
    txt.includes('erro') ||
    txt.includes('falha') ||
    txt.includes('alerta') ||
    txt.includes('cuidado')
  ) {
    return { classe: 'alerta', tag: '⚠️ alerta' };
  }
  if (humor === 'feliz' || humor === 'animado' || humor === 'clicado') {
    if (humor === 'clicado' && (txt.includes('carinho') || txt.includes('❤') || txt.includes('💖'))) {
      return { classe: 'carinho', tag: '💖 carinho' };
    }
    return { classe: 'sucesso', tag: humor === 'clicado' ? '✨ reação' : '🎉 mandou bem' };
  }
  if (humor === 'pensando') {
    return { classe: 'pensamento', tag: '💡 pensando' };
  }
  if (humor === 'tonto' || humor === 'zonzo') {
    return { classe: 'zonzo', tag: '💫 zonzo' };
  }
  if (humor === 'dormindo' || humor === 'triste' || humor === 'morgado') {
    return {
      classe: 'sussurro',
      tag: humor === 'dormindo' ? '💤 cochilando' : humor === 'triste' ? '🌧️ baixo astral' : '🥱 cansado',
    };
  }
  return { classe: 'padrao', tag: '💬 suporte' };
}

export const MascoteWidget: React.FC = () => {
  const [prefs, setPrefs] = useState<MascotePrefs>(lerPrefsMascote);
  const [modalAberto, setModalAberto] = useState(false);
  const [arrastandoJanela, setArrastandoJanela] = useState(false);
  const [olhar, setOlhar] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [acordadoPorMouse, setAcordadoPorMouse] = useState(false);
  const [humorInteracao, setHumorInteracao] = useState<MascoteHumor | null>(null);
  const [pulsoAnimacao, setPulsoAnimacao] = useState(false);
  const [contadorClique, setContadorClique] = useState(0);
  const [rajada, setRajada] = useState<MascoteRajada | null>(null);

  const acordarTimerRef = useRef<number | null>(null);
  const humorInteracaoTimerRef = useRef<number | null>(null);
  const pulsoTimerRef = useRef<number | null>(null);
  const duploCliqueTimerRef = useRef<number | null>(null);
  const rajadaTimerRef = useRef<number | null>(null);
  const rajadaIdRef = useRef<number>(0);
  const cliquesRecentesRef = useRef<number[]>([]);
  const cliquesGlobaisRef = useRef<number[]>([]);
  const inversoesMouseRef = useRef<number[]>([]);
  const ultimaDirXRef = useRef<number>(0);
  const zonzoLivreEmRef = useRef<number>(0);
  const alvoPointerDownRef = useRef<AlvoPointerDown>(null);
  const tamanhoJanelaRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const ultimoAtalhoTransformacaoRef = useRef<number>(0);

  const dragJanelaRef = useRef<{
    ativo: boolean;
    moveu: boolean;
    startScreenX: number;
    startScreenY: number;
    lastScreenX: number;
    lastScreenY: number;
    bloqueioCliqueAte: number;
  }>({
    ativo: false,
    moveu: false,
    startScreenX: 0,
    startScreenY: 0,
    lastScreenX: 0,
    lastScreenY: 0,
    bloqueioCliqueAte: 0,
  });

  useEffect(() => {
    const sincronizar = () => setPrefs(lerPrefsMascote());
    window.addEventListener(MASCOTE_PREFS_EVENT, sincronizar);
    return () => window.removeEventListener(MASCOTE_PREFS_EVENT, sincronizar);
  }, []);

  useEffect(() => {
    const alvo = window as unknown as { mascoteFalar?: typeof enviarMensagemMascote };
    alvo.mascoteFalar = enviarMensagemMascote;
    return () => {
      delete alvo.mascoteFalar;
    };
  }, []);

  const atualizarPrefs = useCallback((parcial: Partial<MascotePrefs>) => {
    setPrefs((anterior) => {
      const proximo = { ...anterior, ...parcial };
      salvarPrefsMascote(proximo);
      return proximo;
    });
  }, []);

  const handleSalvarPosicao = useCallback(
    (posicao: MascotePosicao) => {
      atualizarPrefs({ posicao });
    },
    [atualizarPrefs]
  );

  const { humorTeclado, cps } = useTypingMood({
    ativo: prefs.ativo,
    minimizado: prefs.minimizado,
  });

  const { mensagem, dispensar } = useMascoteMensagens(prefs.ativo && !prefs.minimizado);

  const {
    elementoRef,
    posicao,
    modoDesktop,
    arrastando: arrastandoWeb,
    onPointerDown: onPointerDownWeb,
    onPointerMove: onPointerMoveWeb,
    onPointerUp: onPointerUpWeb,
    onPointerCancel: onPointerCancelWeb,
    foiArrastado: foiArrastadoWeb,
  } = useDraggablePosition({
    posicaoSalva: prefs.posicao,
    onSalvarPosicao: handleSalvarPosicao,
  });

  const dispararPulsoVisual = useCallback(() => {
    setPulsoAnimacao(false);
    if (pulsoTimerRef.current) {
      window.clearTimeout(pulsoTimerRef.current);
    }
    requestAnimationFrame(() => {
      setPulsoAnimacao(true);
      pulsoTimerRef.current = window.setTimeout(() => {
        setPulsoAnimacao(false);
      }, 380);
    });
  }, []);

  const dispararRajada = useCallback((tipo: MascoteRajadaTipo) => {
    rajadaIdRef.current += 1;
    setRajada({ id: rajadaIdRef.current, tipo });
    if (rajadaTimerRef.current) {
      window.clearTimeout(rajadaTimerRef.current);
    }
    rajadaTimerRef.current = window.setTimeout(() => {
      setRajada(null);
    }, 1100);
  }, []);

  const aplicarHumorInteracao = useCallback((humor: MascoteHumor, duracaoMs: number) => {
    setHumorInteracao(humor);
    if (humorInteracaoTimerRef.current) {
      window.clearTimeout(humorInteracaoTimerRef.current);
    }
    humorInteracaoTimerRef.current = window.setTimeout(() => {
      setHumorInteracao(null);
    }, duracaoMs);
  }, []);

  const acordarMascote = useCallback((duracaoMs = 2200) => {
    setAcordadoPorMouse(true);
    if (acordarTimerRef.current) {
      window.clearTimeout(acordarTimerRef.current);
    }
    acordarTimerRef.current = window.setTimeout(() => {
      setAcordadoPorMouse(false);
    }, duracaoMs);
  }, []);

  const alterarFormaPersonagem = useCallback(
    (direcao: 'subir' | 'descer') => {
      if (!prefs.ativo || prefs.minimizado) return;
      if (
        prefs.personagem !== 'goku' &&
        prefs.personagem !== 'freeza' &&
        prefs.personagem !== 'sanguinius'
      ) {
        return;
      }

      const agora = Date.now();
      if (agora - ultimoAtalhoTransformacaoRef.current < 160) return;
      ultimoAtalhoTransformacaoRef.current = agora;

      acordarMascote(2800);
      dispararPulsoVisual();

      if (prefs.personagem === 'goku') {
        const atualIdx = GOKU_FORMAS.indexOf(prefs.formaGoku);
        const baseIdx = atualIdx >= 0 ? atualIdx : 0;

        if (direcao === 'subir') {
          const proximoIdx = Math.min(GOKU_FORMAS.length - 1, baseIdx + 1);
          const novaForma: GokuFormaId = GOKU_FORMAS[proximoIdx] ?? 'base';
          const info = GOKU_FORMAS_INFO[novaForma];
          atualizarPrefs({ formaGoku: novaForma });
          aplicarHumorInteracao(
            novaForma === 'ui' || novaForma === 'blue' ? 'animado' : 'doidao',
            1800
          );
          dispararRajada(novaForma === 'ui' ? 'confete' : 'faiscas');
          enviarMensagemMascote(info.falaSubir, 'animado', 2600);
        } else {
          const anteriorIdx = Math.max(0, baseIdx - 1);
          const novaForma: GokuFormaId = GOKU_FORMAS[anteriorIdx] ?? 'base';
          const info = GOKU_FORMAS_INFO[novaForma];
          atualizarPrefs({ formaGoku: novaForma });
          aplicarHumorInteracao('clicado', 1200);
          dispararRajada('poof');
          enviarMensagemMascote(info.falaDescer, 'feliz', 2200);
        }
        return;
      }

      if (prefs.personagem === 'freeza') {
        const atualIdx = FREEZA_FORMAS.indexOf(prefs.formaFreeza);
        const baseIdx = atualIdx >= 0 ? atualIdx : 0;

        if (direcao === 'subir') {
          const proximoIdx = Math.min(FREEZA_FORMAS.length - 1, baseIdx + 1);
          const novaForma: FreezaFormaId = FREEZA_FORMAS[proximoIdx] ?? 'primeira';
          const info = FREEZA_FORMAS_INFO[novaForma];
          atualizarPrefs({ formaFreeza: novaForma });
          aplicarHumorInteracao(novaForma === 'dourado' ? 'animado' : 'doidao', 1800);
          dispararRajada(novaForma === 'dourado' ? 'confete' : 'faiscas');
          enviarMensagemMascote(info.falaSubir, 'animado', 2600);
        } else {
          const anteriorIdx = Math.max(0, baseIdx - 1);
          const novaForma: FreezaFormaId = FREEZA_FORMAS[anteriorIdx] ?? 'primeira';
          const info = FREEZA_FORMAS_INFO[novaForma];
          atualizarPrefs({ formaFreeza: novaForma });
          aplicarHumorInteracao('clicado', 1200);
          dispararRajada('poof');
          enviarMensagemMascote(info.falaDescer, 'feliz', 2200);
        }
        return;
      }

      const atualIdx = SANGUINIUS_FORMAS.indexOf(prefs.formaSanguinius);
      const baseIdx = atualIdx >= 0 ? atualIdx : 0;

      if (direcao === 'subir') {
        const proximoIdx = Math.min(SANGUINIUS_FORMAS.length - 1, baseIdx + 1);
        const novaForma: SanguiniusFormaId = SANGUINIUS_FORMAS[proximoIdx] ?? 'base';
        const info = SANGUINIUS_FORMAS_INFO[novaForma];
        atualizarPrefs({ formaSanguinius: novaForma });
        aplicarHumorInteracao(novaForma === 'ascensao' ? 'animado' : 'doidao', 1800);
        dispararRajada(novaForma === 'ascensao' ? 'confete' : 'faiscas');
        enviarMensagemMascote(info.falaSubir, 'animado', 2600);
      } else {
        const anteriorIdx = Math.max(0, baseIdx - 1);
        const novaForma: SanguiniusFormaId = SANGUINIUS_FORMAS[anteriorIdx] ?? 'base';
        const info = SANGUINIUS_FORMAS_INFO[novaForma];
        atualizarPrefs({ formaSanguinius: novaForma });
        aplicarHumorInteracao('clicado', 1200);
        dispararRajada('poof');
        enviarMensagemMascote(info.falaDescer, 'feliz', 2200);
      }
    },
    [
      acordarMascote,
      aplicarHumorInteracao,
      atualizarPrefs,
      dispararPulsoVisual,
      dispararRajada,
      prefs.ativo,
      prefs.formaFreeza,
      prefs.formaGoku,
      prefs.formaSanguinius,
      prefs.minimizado,
      prefs.personagem,
    ]
  );

  useEffect(() => {
    if (!prefs.ativo || prefs.minimizado) return;
    if (
      prefs.personagem !== 'goku' &&
      prefs.personagem !== 'freeza' &&
      prefs.personagem !== 'sanguinius'
    ) {
      return;
    }

    const aoKeydownLocal = (e: KeyboardEvent) => {
      if (!e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopImmediatePropagation();
        alterarFormaPersonagem('subir');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopImmediatePropagation();
        alterarFormaPersonagem('descer');
      }
    };

    window.addEventListener('keydown', aoKeydownLocal, { capture: true });
    const cancelarGlobal = obterBridge()?.onTeclaGlobal?.((ev) => {
      if (!ev?.ctrlKey || ev?.altKey || ev?.metaKey) return;
      if (ev.keycode === KEYCODE_ARROW_UP) {
        alterarFormaPersonagem('subir');
      } else if (ev.keycode === KEYCODE_ARROW_DOWN) {
        alterarFormaPersonagem('descer');
      }
    });

    return () => {
      window.removeEventListener('keydown', aoKeydownLocal, { capture: true });
      if (typeof cancelarGlobal === 'function') cancelarGlobal();
    };
  }, [alterarFormaPersonagem, prefs.ativo, prefs.minimizado, prefs.personagem]);

  const registrarMovimentoMouse = useCallback(
    (dx: number, olharX: number, olharY: number, moveu: boolean) => {
      setOlhar({ x: olharX, y: olharY });

      if (!moveu) return;
      acordarMascote(2200);

      const agora = Date.now();
      const dirX = Math.abs(dx) >= 18 ? Math.sign(dx) : 0;

      if (dirX !== 0 && ultimaDirXRef.current !== 0 && dirX !== ultimaDirXRef.current) {
        inversoesMouseRef.current.push(agora);
      }
      if (dirX !== 0) {
        ultimaDirXRef.current = dirX;
      }

      inversoesMouseRef.current = inversoesMouseRef.current.filter((t) => agora - t <= 1000);

      if (inversoesMouseRef.current.length >= 4 && agora >= zonzoLivreEmRef.current) {
        inversoesMouseRef.current = [];
        zonzoLivreEmRef.current = agora + 5000;
        setContadorClique((c) => c + 1);
        aplicarHumorInteracao('zonzo', 2600);
      }
    },
    [acordarMascote, aplicarHumorInteracao]
  );

  const registrarCliqueBoneco = useCallback(() => {
    const agora = Date.now();
    cliquesRecentesRef.current = cliquesRecentesRef.current.filter((t) => agora - t <= 1600);
    cliquesRecentesRef.current.push(agora);
    const quantidade = cliquesRecentesRef.current.length;

    if (mensagem) dispensar();
    setContadorClique((c) => c + 1);
    acordarMascote(2600);
    dispararPulsoVisual();

    if (quantidade >= 8) {
      aplicarHumorInteracao('bravo', 2600);
      dispararRajada('raiva');
      return;
    }
    if (quantidade >= 3) {
      aplicarHumorInteracao('tonto', 2300);
      return;
    }
    aplicarHumorInteracao('clicado', 1600);
    dispararRajada('poof');
  }, [acordarMascote, aplicarHumorInteracao, dispararPulsoVisual, dispararRajada, dispensar, mensagem]);

  const tratarCliquePalco = useCallback(() => {
    registrarCliqueBoneco();

    if (duploCliqueTimerRef.current) {
      window.clearTimeout(duploCliqueTimerRef.current);
      duploCliqueTimerRef.current = null;
    }

    const t = cliquesRecentesRef.current;
    const n = t.length;
    const ultimoRapido = n >= 2 && (t[n - 1] ?? 0) - (t[n - 2] ?? 0) <= 350;
    const anteriorLento = n < 3 || (t[n - 2] ?? 0) - (t[n - 3] ?? 0) > 350;

    if (ultimoRapido && anteriorLento) {
      duploCliqueTimerRef.current = window.setTimeout(() => {
        setModalAberto(true);
        duploCliqueTimerRef.current = null;
      }, 380);
    }
  }, [registrarCliqueBoneco]);

  useEffect(() => {
    return () => {
      if (acordarTimerRef.current) window.clearTimeout(acordarTimerRef.current);
      if (humorInteracaoTimerRef.current) window.clearTimeout(humorInteracaoTimerRef.current);
      if (pulsoTimerRef.current) window.clearTimeout(pulsoTimerRef.current);
      if (duploCliqueTimerRef.current) window.clearTimeout(duploCliqueTimerRef.current);
      if (rajadaTimerRef.current) window.clearTimeout(rajadaTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!prefs.ativo || prefs.minimizado) return;

    const bridge = obterBridge();
    if (bridge?.onMouseGlobal) {
      return bridge.onMouseGlobal((payload) => {
        registrarMovimentoMouse(
          payload.dx ?? 0,
          payload.olharX ?? 0,
          payload.olharY ?? 0,
          Boolean(payload.moveu)
        );
      });
    }

    let ultimoClientX: number | null = null;
    const onWindowMouseMove = (e: MouseEvent) => {
      const rect = elementoRef.current?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
      const ox = limitar((e.clientX - cx) / 220);
      const oy = limitar((e.clientY - cy) / 220);
      const dx = ultimoClientX === null ? 0 : e.clientX - ultimoClientX;
      ultimoClientX = e.clientX;
      registrarMovimentoMouse(dx, Number(ox.toFixed(2)), Number(oy.toFixed(2)), true);
    };

    window.addEventListener('mousemove', onWindowMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onWindowMouseMove);
  }, [prefs.ativo, prefs.minimizado, registrarMovimentoMouse, elementoRef]);

  useEffect(() => {
    if (!prefs.ativo || prefs.minimizado) return;

    const bridge = obterBridge();
    if (!bridge?.onCliqueGlobal) return;

    return bridge.onCliqueGlobal((payload) => {
      if (payload.dentro) return;

      const agora = Date.now();
      cliquesGlobaisRef.current = cliquesGlobaisRef.current.filter((t) => agora - t <= 1500);
      cliquesGlobaisRef.current.push(agora);

      acordarMascote(2000);

      const largura = window.innerWidth || LARGURA_JANELA;
      const altura = window.innerHeight || ALTURA_MINIMA_JANELA;
      setOlhar({
        x: Number(limitar((payload.relX - largura / 2) / 240).toFixed(2)),
        y: Number(limitar((payload.relY - altura / 2) / 240).toFixed(2)),
      });

      if (payload.button === 2) {
        aplicarHumorInteracao('pensando', 1300);
        return;
      }

      if (cliquesGlobaisRef.current.length >= 6) {
        cliquesGlobaisRef.current = [];
        aplicarHumorInteracao('animado', 1800);
        dispararRajada('confete');
        dispararPulsoVisual();
      }
    });
  }, [
    prefs.ativo,
    prefs.minimizado,
    acordarMascote,
    aplicarHumorInteracao,
    dispararPulsoVisual,
    dispararRajada,
  ]);

  const foiArrastadoJanela = useCallback(() => {
    const st = dragJanelaRef.current;
    return st.moveu || Date.now() < st.bloqueioCliqueAte;
  }, []);

  const onPointerDownJanela = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo?.closest('button, .mascote-acoes, .mascote-modal-backdrop')) return;

      acordarMascote(2400);
      dragJanelaRef.current = {
        ativo: true,
        moveu: false,
        startScreenX: e.screenX,
        startScreenY: e.screenY,
        lastScreenX: e.screenX,
        lastScreenY: e.screenY,
        bloqueioCliqueAte: 0,
      };
      setArrastandoJanela(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    [acordarMascote]
  );

  const onPointerMoveJanela = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const st = dragJanelaRef.current;
    if (!st.ativo) return;

    if (!st.moveu) {
      const dist = Math.hypot(e.screenX - st.startScreenX, e.screenY - st.startScreenY);
      if (dist < 5) return;
      st.moveu = true;
    }

    const dx = e.screenX - st.lastScreenX;
    const dy = e.screenY - st.lastScreenY;

    if (Math.abs(dx) >= 1 || Math.abs(dy) >= 1) {
      st.lastScreenX = e.screenX;
      st.lastScreenY = e.screenY;
      obterBridge()?.moverJanela?.(dx, dy);
    }
  }, []);

  const finalizarArrasteJanela = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const st = dragJanelaRef.current;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignora se já liberado
      }
    }

    if (st.moveu) {
      st.bloqueioCliqueAte = Date.now() + 180;
    }
    st.ativo = false;
    setArrastandoJanela(false);
    window.setTimeout(() => {
      dragJanelaRef.current.moveu = false;
    }, 0);
  }, []);

  const arrastando = modoDesktop ? arrastandoJanela : arrastandoWeb;
  const foiArrastado = modoDesktop ? foiArrastadoJanela : foiArrastadoWeb;
  const handlePointerDown = modoDesktop ? onPointerDownJanela : onPointerDownWeb;
  const handlePointerMove = modoDesktop ? onPointerMoveJanela : onPointerMoveWeb;
  const handlePointerUp = modoDesktop ? finalizarArrasteJanela : onPointerUpWeb;
  const handlePointerCancel = modoDesktop ? finalizarArrasteJanela : onPointerCancelWeb;

  const onPointerDownRaiz = (e: React.PointerEvent<HTMLDivElement>) => {
    const alvo = e.target as HTMLElement;
    if (e.button !== 0 || alvo.closest('button, .mascote-acoes')) {
      alvoPointerDownRef.current = null;
    } else if (alvo.closest('.mascote-palco')) {
      alvoPointerDownRef.current = 'palco';
      acordarMascote(2400);
    } else if (alvo.closest('.mascote-balao-wrap')) {
      alvoPointerDownRef.current = 'balao';
    } else {
      alvoPointerDownRef.current = null;
    }
    handlePointerDown(e);
  };

  const onPointerUpRaiz = (e: React.PointerEvent<HTMLDivElement>) => {
    const alvo = alvoPointerDownRef.current;
    alvoPointerDownRef.current = null;
    handlePointerUp(e);

    if (e.button !== 0 || !alvo || foiArrastado()) return;
    if (alvo === 'palco') {
      tratarCliquePalco();
    } else if (alvo === 'balao' && mensagem) {
      dispensar();
    }
  };

  const onContextMenuPalco = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (foiArrastado()) return;
    if (mensagem) dispensar();
    setContadorClique((c) => c + 1);
    acordarMascote(2400);
    dispararPulsoVisual();
    aplicarHumorInteracao('feliz', 2200);
    dispararRajada('coracoes');
  };

  const humorMensagem: MascoteHumor | null =
    mensagem && mensagem.humor !== 'digitando' ? mensagem.humor : null;

  const humorBase: MascoteHumor =
    humorInteracao ??
    humorMensagem ??
    (!arrastando && acordadoPorMouse && humorTeclado === 'dormindo'
      ? 'digitando'
      : humorTeclado);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fraseHumor = useMemo(
    () => escolherFrase(humorBase, prefs.personagem),
    [humorBase, contadorClique, prefs.personagem]
  );

  const textoBalao = mensagem ? mensagem.texto : fraseHumor;
  const estiloBalao = resolverEstiloBalao(humorBase, textoBalao);
  const falando = Boolean(mensagem) || humorInteracao !== null;

  useEffect(() => {
    if (!modoDesktop) return;
    const bridge = obterBridge();
    if (!bridge?.redimensionar) return;
    const el = elementoRef.current;
    if (!el) return;

    const frame = window.requestAnimationFrame(() => {
      let largura = LARGURA_JANELA;
      let altura: number;

      if (modalAberto) {
        largura = JANELA_MODAL.largura;
        altura = JANELA_MODAL.altura;
      } else {
        const estiloRaiz = window.getComputedStyle(el);
        let total = numeroOuZero(estiloRaiz.paddingTop) + numeroOuZero(estiloRaiz.paddingBottom);

        Array.from(el.children).forEach((filho) => {
          const item = filho as HTMLElement;
          const estilo = window.getComputedStyle(item);
          total +=
            item.offsetHeight + numeroOuZero(estilo.marginTop) + numeroOuZero(estilo.marginBottom);
        });

        altura = Math.max(ALTURA_MINIMA_JANELA, Math.ceil(total) + 36);
      }

      const ultimo = tamanhoJanelaRef.current;
      if (ultimo.w === largura && Math.abs(ultimo.h - altura) < 4) return;

      tamanhoJanelaRef.current = { w: largura, h: altura };
      bridge.redimensionar?.(largura, altura);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [
    modoDesktop,
    modalAberto,
    textoBalao,
    estiloBalao.classe,
    prefs.minimizado,
    prefs.ativo,
    prefs.personagem,
    elementoRef,
  ]);

  const estiloPosicao: React.CSSProperties = {
    ...(!modoDesktop && posicao
      ? {
          left: 0,
          top: 0,
          right: 'auto',
          bottom: 'auto',
          transform: `translate3d(${Math.round(posicao.x)}px, ${Math.round(posicao.y)}px, 0)`,
        }
      : {}),
    '--olhar-x': String(olhar.x),
    '--olhar-y': String(olhar.y),
  } as React.CSSProperties;

  if (!prefs.ativo) {
    return (
      <MascoteSeletorModal
        aberto={modalAberto}
        ativo={prefs.ativo}
        personagemAtual={prefs.personagem}
        formaGoku={prefs.formaGoku}
        formaFreeza={prefs.formaFreeza}
        formaSanguinius={prefs.formaSanguinius}
        onSelecionarPersonagem={(personagem: MascotePersonagemId) =>
          atualizarPrefs({ personagem })
        }
        onAlternarAtivo={(ativo) => atualizarPrefs({ ativo })}
        onFechar={() => setModalAberto(false)}
      />
    );
  }

  if (prefs.minimizado) {
    const iconeMin =
      prefs.personagem === 'goku'
        ? '🔥'
        : prefs.personagem === 'sanguinius'
          ? '🪽'
          : prefs.personagem === 'manteiga'
            ? '🧈'
            : prefs.personagem === 'faustao'
              ? '🎤'
              : '🤖';

    return (
      <div
        ref={elementoRef}
        style={estiloPosicao}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        className={`mascote-pill-minimizado ${modoDesktop ? 'mascote-desktop-root' : ''} ${
          arrastando ? 'mascote-arrastando' : ''
        }`}
      >
        <button
          type="button"
          className="mascote-pill-btn"
          onClick={() => {
            if (!foiArrastado()) atualizarPrefs({ minimizado: false });
          }}
          title="Clique para restaurar ou arraste para mover"
        >
          <span>{iconeMin}</span>
          <span>Mascote</span>
        </button>
      </div>
    );
  }

  const labelStatus =
    prefs.personagem === 'goku'
      ? `${GOKU_FORMAS_INFO[prefs.formaGoku].nome} (Ctrl+↑/↓)`
      : prefs.personagem === 'freeza'
        ? `${FREEZA_FORMAS_INFO[prefs.formaFreeza].nome} (Ctrl+↑/↓)`
        : prefs.personagem === 'sanguinius'
          ? `${SANGUINIUS_FORMAS_INFO[prefs.formaSanguinius].nome} (Ctrl+↑/↓)`
          : cps > 0
            ? `${cps} t/s`
            : humorBase;

  return (
    <>
      <div
        ref={elementoRef}
        style={estiloPosicao}
        onPointerDown={onPointerDownRaiz}
        onPointerMove={handlePointerMove}
        onPointerUp={onPointerUpRaiz}
        onPointerCancel={handlePointerCancel}
        className={`mascote-flutuante mascote-box-${humorBase} ${
          modoDesktop ? 'mascote-desktop-root' : ''
        } ${arrastando ? 'mascote-arrastando' : ''}`}
      >
        <div className="mascote-hover-bar" title="Arraste para mover">
          <span className="mascote-cps">⠿ {labelStatus}</span>
          <div className="mascote-acoes">
            <button type="button" onClick={() => setModalAberto(true)} title="Escolher boneco">
              🎭
            </button>
            <button
              type="button"
              onClick={() => atualizarPrefs({ minimizado: true })}
              title="Minimizar"
            >
              —
            </button>
            <button
              type="button"
              onClick={() => atualizarPrefs({ ativo: false })}
              title="Fechar mascote"
            >
              ✕
            </button>
          </div>
        </div>

        <div
          key={`${estiloBalao.classe}:${textoBalao}`}
          className={`mascote-balao-wrap mascote-balao-${estiloBalao.classe}`}
          title={mensagem ? 'Clique para dispensar a mensagem' : undefined}
        >
          <div className="mascote-balao">
            <span className="mascote-balao-tag">{estiloBalao.tag}</span>
            <span>{textoBalao}</span>
          </div>
        </div>

        <div className="mascote-cena">
          <div
            className={`mascote-palco mascote-palco-3d ${
              pulsoAnimacao ? 'mascote-pulso-clique' : ''
            }`}
            onContextMenu={onContextMenuPalco}
            title="Clique para interagir, clique rápido para deixar tonto, clique direito para carinho, duplo clique para trocar boneco"
          >
            <MascoteCena3D
              personagem={prefs.personagem}
              humor={humorBase}
              formaGoku={prefs.formaGoku}
              formaFreeza={prefs.formaFreeza}
              formaSanguinius={prefs.formaSanguinius}
              size={136}
              falando={falando}
              olhar={olhar}
            />
          </div>

          <MascoteEfeitos humor={humorBase} rajada={rajada} />
        </div>
      </div>

      <MascoteSeletorModal
        aberto={modalAberto}
        ativo={prefs.ativo}
        personagemAtual={prefs.personagem}
        formaGoku={prefs.formaGoku}
        formaFreeza={prefs.formaFreeza}
        formaSanguinius={prefs.formaSanguinius}
        onSelecionarPersonagem={(personagem) => atualizarPrefs({ personagem })}
        onAlternarAtivo={(ativo) => atualizarPrefs({ ativo })}
        onFechar={() => setModalAberto(false)}
      />
    </>
  );
};