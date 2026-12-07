// Caminho: frontend/src/features/mascote/components/MascoteWidget.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MascoteSeletorModal } from './MascoteSeletorModal';
import { MascoteCena3D } from './MascoteCena3D';
import { MascoteEfeitos } from './efeitos/MascoteEfeitos';
import { MascoteBalao } from './balao/MascoteBalao';
import { buscarFrasesMascoteIa } from '../services/mascoteApi';
import type {
  FreezaFormaId,
  GokuFormaId,
  MascoteHumor,
  MascotePersonagemId,
  MascotePosicao,
  MascotePrefs,
  MascoteRajada,
  MascoteRajadaTipo,
  SanguiniusFormaId,
} from '../types/mascote';
import { useTypingMood } from '../hooks/interacoes/useTypingMood';
import { useTelaEMouseReacoes } from '../hooks/interacoes/useTelaEMouseReacoes';
import { useDraggablePosition } from '../hooks/interacoes/useDraggablePosition';
import { useMovimentoArraste } from '../hooks/interacoes/useMovimentoArraste';
import { useMascoteMensagens } from '../hooks/interacoes/useMascoteMensagens';
import { useFiscalMonitor } from '../hooks/interacoes/useFiscalMonitor';
import { useMascoteIa } from '../hooks/ia/useMascoteIa';
import { useFormasPersonagem } from '../personagens/useFormasPersonagem';
import { obterDefinicaoPersonagem } from '../personagens/registroPersonagens';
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
const COOLDOWN_VARIAR_FRASE_MS = 1800;

const API_BASE_URL = (
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_API_BASE_URL || 'http://127.0.0.1:5000'
).replace(/\/+$/, '');

interface MascoteDesktopBridge {
  moverJanela?: (deltaX: number, deltaY: number) => void;
  minimizar?: () => void;
  fechar?: () => void;
  redimensionar?: (largura: number, altura: number) => void;
}

const obterBridge = () =>
  (window as unknown as { mascoteDesktop?: MascoteDesktopBridge }).mascoteDesktop;

const numeroOuZero = (valor: string) => Number.parseFloat(valor) || 0;
type AlvoPointerDown = 'palco' | 'balao' | null;

const ICONE_POR_AMBIENTE: Record<
  'aura' | 'faiscas' | 'asas' | 'calmo' | 'caos',
  string
> = {
  aura: '🔥',
  asas: '🪽',
  faiscas: '🤖',
  calmo: '🐾',
  caos: '⚡',
};

function resolverIdFormaAtiva(
  personagem: MascotePersonagemId,
  prefs: MascotePrefs
): string | undefined {
  const estendido = prefs as MascotePrefs & {
    formas?: Record<string, string>;
    formasPorPersonagem?: Record<string, string>;
  };
  if (estendido.formas?.[personagem]) return estendido.formas[personagem];
  if (estendido.formasPorPersonagem?.[personagem]) {
    return estendido.formasPorPersonagem[personagem];
  }

  if (personagem === 'goku') return prefs.formaGoku;
  if (personagem === 'freeza') return prefs.formaFreeza;
  if (personagem === 'sanguinius') return prefs.formaSanguinius;
  return undefined;
}

export const MascoteWidget: React.FC = () => {
  const [prefs, setPrefs] = useState<MascotePrefs>(lerPrefsMascote);
  const [modalAberto, setModalAberto] = useState(false);
  const [arrastandoJanela, setArrastandoJanela] = useState(false);
  const [acordadoPorMouse, setAcordadoPorMouse] = useState(false);
  const [humorInteracao, setHumorInteracao] = useState<MascoteHumor | null>(null);
  const [pulsoAnimacao, setPulsoAnimacao] = useState(false);
  const [contadorFrase, setContadorFrase] = useState(0);
  const [fraseApiAtual, setFraseApiAtual] = useState<string | null>(null);
  const [rajada, setRajada] = useState<MascoteRajada | null>(null);

  const acordarTimerRef = useRef<number | null>(null);
  const humorInteracaoTimerRef = useRef<number | null>(null);
  const pulsoTimerRef = useRef<number | null>(null);
  const duploCliqueTimerRef = useRef<number | null>(null);
  const rajadaTimerRef = useRef<number | null>(null);
  const rajadaIdRef = useRef<number>(0);
  const cliquesBonecoRef = useRef<number[]>([]);
  const alvoPointerDownRef = useRef<AlvoPointerDown>(null);
  const tamanhoJanelaRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const ultimoVariarFraseRef = useRef<number>(0);
  const filaApiRef = useRef<string[]>([]);
  const usadasHistoricoRef = useRef<Set<string>>(new Set());
  const buscandoApiRef = useRef<boolean>(false);
  const escopoAnteriorRef = useRef<string>('');
  const humorRitmoAnteriorRef = useRef<MascoteHumor | null>(null);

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

  const atualizarPrefs = useCallback((parcial: Partial<MascotePrefs>) => {
    setPrefs((anterior) => {
      const estAnterior = anterior as MascotePrefs & {
        formas?: Record<string, string>;
        formasPorPersonagem?: Record<string, string>;
      };
      const estParcial = parcial as Partial<MascotePrefs> & {
        formas?: Record<string, string>;
        formasPorPersonagem?: Record<string, string>;
      };

      const proximo: MascotePrefs & {
        formas?: Record<string, string>;
        formasPorPersonagem?: Record<string, string>;
      } = {
        ...anterior,
        ...parcial,
        ...(estParcial.formas || estAnterior.formas
          ? {
              formas: {
                ...(estAnterior.formas ?? {}),
                ...(estParcial.formas ?? {}),
              },
            }
          : {}),
        ...(estParcial.formasPorPersonagem || estAnterior.formasPorPersonagem
          ? {
              formasPorPersonagem: {
                ...(estAnterior.formasPorPersonagem ?? {}),
                ...(estParcial.formasPorPersonagem ?? {}),
              },
            }
          : {}),
      };

      salvarPrefsMascote(proximo);
      return proximo;
    });
  }, []);

  const dispararPulsoVisual = useCallback(() => {
    setPulsoAnimacao(false);
    if (pulsoTimerRef.current) window.clearTimeout(pulsoTimerRef.current);
    requestAnimationFrame(() => {
      setPulsoAnimacao(true);
      pulsoTimerRef.current = window.setTimeout(() => setPulsoAnimacao(false), 380);
    });
  }, []);

  const dispararRajada = useCallback((tipo: MascoteRajadaTipo) => {
    rajadaIdRef.current += 1;
    setRajada({ id: rajadaIdRef.current, tipo });
    if (rajadaTimerRef.current) window.clearTimeout(rajadaTimerRef.current);
    rajadaTimerRef.current = window.setTimeout(() => setRajada(null), 1100);
  }, []);

  const aplicarHumorInteracao = useCallback((humor: MascoteHumor, duracaoMs: number) => {
    setHumorInteracao(humor);
    if (humorInteracaoTimerRef.current) window.clearTimeout(humorInteracaoTimerRef.current);
    humorInteracaoTimerRef.current = window.setTimeout(
      () => setHumorInteracao(null),
      duracaoMs
    );
  }, []);

  const acordarMascote = useCallback((duracaoMs = 2200) => {
    setAcordadoPorMouse(true);
    if (acordarTimerRef.current) window.clearTimeout(acordarTimerRef.current);
    acordarTimerRef.current = window.setTimeout(() => setAcordadoPorMouse(false), duracaoMs);
  }, []);

  const definicaoAtual = useMemo(
    () => obterDefinicaoPersonagem(prefs.personagem),
    [prefs.personagem]
  );

  const formaAtualConfig = useMemo(() => {
    const formas = definicaoAtual.formas;
    if (!formas || formas.length === 0) return undefined;
    const idAtivo = resolverIdFormaAtiva(prefs.personagem, prefs);
    return formas.find((f) => f.id === idAtivo) ?? formas[0];
  }, [definicaoAtual.formas, prefs]);

  const handleAlterarFormaPersonagem = useCallback(
    (personagemId: MascotePersonagemId, novaFormaId: string) => {
      atualizarPrefs({
        ...(personagemId === 'goku' ? { formaGoku: novaFormaId as GokuFormaId } : {}),
        ...(personagemId === 'freeza'
          ? { formaFreeza: novaFormaId as FreezaFormaId }
          : {}),
        ...(personagemId === 'sanguinius'
          ? { formaSanguinius: novaFormaId as SanguiniusFormaId }
          : {}),
        ...({
          formas: { [personagemId]: novaFormaId },
          formasPorPersonagem: { [personagemId]: novaFormaId },
        } as Partial<MascotePrefs>),
      });
    },
    [atualizarPrefs]
  );

  const {
    definicao: definicaoPersonagem,
    temFormas,
    alterarForma,
  } = useFormasPersonagem({
    ativo: prefs.ativo,
    minimizado: prefs.minimizado,
    personagem: prefs.personagem,
    formaAtual: formaAtualConfig?.id,
    onAlterarFormaPersonagem: handleAlterarFormaPersonagem,
    onAtualizarPrefs: atualizarPrefs,
    onAcordar: acordarMascote,
    onPulso: dispararPulsoVisual,
    onHumorInteracao: aplicarHumorInteracao,
    onRajada: dispararRajada,
  });

  const definicaoEfetiva = definicaoPersonagem ?? definicaoAtual;

  const { humorTeclado, cps } = useTypingMood({
    ativo: prefs.ativo,
    minimizado: prefs.minimizado,
  });

  const { mensagem, dispensar, pausarTimer, retomarTimer } = useMascoteMensagens(
    prefs.ativo && !prefs.minimizado
  );

  const humorMensagem: MascoteHumor | null =
    mensagem && mensagem.humor !== 'digitando' ? mensagem.humor : null;

  const humorBase: MascoteHumor =
    humorInteracao ??
    humorMensagem ??
    (!arrastandoJanela && acordadoPorMouse && humorTeclado === 'dormindo'
      ? 'digitando'
      : humorTeclado);

  const recarregarFilaApi = useCallback(
    async (humorAlvo: MascoteHumor, forcarRefresh = false): Promise<string[]> => {
      if (!prefs.ativo || buscandoApiRef.current) return [];
      buscandoApiRef.current = true;
      try {
        const frases = await buscarFrasesMascoteIa(
          {
            personagem: prefs.personagem,
            forma: formaAtualConfig?.id ?? 'padrao',
            humor: humorAlvo,
            categoria: 'suporte',
            quantidade: 10,
            refresh: forcarRefresh,
          },
          API_BASE_URL
        );

        const chaveEscopo = `${prefs.personagem}:${formaAtualConfig?.id ?? 'padrao'}:${humorAlvo}`;
        const novasUnicas: string[] = [];
        for (const f of frases) {
          const limpo = f.trim();
          if (!limpo) continue;
          const marker = `${chaveEscopo}:${limpo.toLowerCase()}`;
          if (!usadasHistoricoRef.current.has(marker) && !filaApiRef.current.includes(limpo)) {
            novasUnicas.push(limpo);
          }
        }

        if (novasUnicas.length > 0) {
          filaApiRef.current = [...filaApiRef.current, ...novasUnicas].slice(0, 30);
        }
        return novasUnicas;
      } catch {
        return [];
      } finally {
        buscandoApiRef.current = false;
      }
    },
    [formaAtualConfig?.id, prefs.ativo, prefs.personagem]
  );

  const consumirProximaFraseApi = useCallback(
    async (humorAlvo: MascoteHumor): Promise<string | null> => {
      const chaveEscopo = `${prefs.personagem}:${formaAtualConfig?.id ?? 'padrao'}:${humorAlvo}`;

      while (filaApiRef.current.length > 0) {
        const candidata = filaApiRef.current.shift()!;
        const marker = `${chaveEscopo}:${candidata.toLowerCase()}`;
        if (!usadasHistoricoRef.current.has(marker)) {
          usadasHistoricoRef.current.add(marker);
          if (filaApiRef.current.length <= 2) {
            void recarregarFilaApi(humorAlvo, false);
          }
          return candidata;
        }
      }

      const recarregadas = await recarregarFilaApi(humorAlvo, false);
      while (filaApiRef.current.length > 0) {
        const candidata = filaApiRef.current.shift()!;
        const marker = `${chaveEscopo}:${candidata.toLowerCase()}`;
        if (!usadasHistoricoRef.current.has(marker)) {
          usadasHistoricoRef.current.add(marker);
          return candidata;
        }
      }

      if (recarregadas.length > 0) {
        const primeira = recarregadas[0]!;
        usadasHistoricoRef.current.add(`${chaveEscopo}:${primeira.toLowerCase()}`);
        return primeira;
      }
      return null;
    },
    [formaAtualConfig?.id, prefs.personagem, recarregarFilaApi]
  );

  const variarFrase = useCallback(
    (ignorarCooldown = false) => {
      const agora = Date.now();
      if (!ignorarCooldown && agora - ultimoVariarFraseRef.current < COOLDOWN_VARIAR_FRASE_MS) {
        return;
      }
      ultimoVariarFraseRef.current = agora;
      setContadorFrase((c) => c + 1);

      void consumirProximaFraseApi(humorBase).then((daFila) => {
        if (daFila) {
          setFraseApiAtual(daFila);
        }
      });
    },
    [consumirProximaFraseApi, humorBase]
  );

  useEffect(() => {
    if (!prefs.ativo) return;
    const escopoAtual = `${prefs.personagem}:${formaAtualConfig?.id ?? 'padrao'}`;
    const mudouEscopo = escopoAnteriorRef.current !== escopoAtual;
    const mudouHumorRitmo = humorRitmoAnteriorRef.current !== humorTeclado;

    escopoAnteriorRef.current = escopoAtual;
    humorRitmoAnteriorRef.current = humorTeclado;

    if (mudouEscopo) {
      filaApiRef.current = [];
      setFraseApiAtual(null);
      void consumirProximaFraseApi(humorBase).then((primeira) => {
        if (primeira) setFraseApiAtual(primeira);
      });
      return;
    }

    if (mudouHumorRitmo && humorInteracao === null && !mensagem) {
      void consumirProximaFraseApi(humorBase).then((nova) => {
        if (nova) setFraseApiAtual(nova);
      });
    }
  }, [
    consumirProximaFraseApi,
    formaAtualConfig?.id,
    humorBase,
    humorInteracao,
    humorTeclado,
    mensagem,
    prefs.ativo,
    prefs.personagem,
  ]);

  const { perguntarIa } = useMascoteIa({
    ativo: prefs.ativo,
    personagem: prefs.personagem,
    formaAtual: formaAtualConfig?.id,
    baseUrl: API_BASE_URL,
    onLoteSincronizado: () => variarFrase(false),
  });

  useEffect(() => {
    const alvo = window as unknown as {
      mascoteFalar?: typeof enviarMensagemMascote;
      mascotePerguntarIa?: typeof perguntarIa;
    };
    alvo.mascoteFalar = enviarMensagemMascote;
    alvo.mascotePerguntarIa = perguntarIa;
    return () => {
      delete alvo.mascoteFalar;
      delete alvo.mascotePerguntarIa;
    };
  }, [perguntarIa]);

  useFiscalMonitor({
    enabled: prefs.ativo,
    baseUrl: API_BASE_URL,
  });

  const handleSalvarPosicao = useCallback(
    (posicao: MascotePosicao) => atualizarPrefs({ posicao }),
    [atualizarPrefs]
  );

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

  useEffect(() => {
    if (modoDesktop && !prefs.ativo) {
      atualizarPrefs({ ativo: true });
    }
  }, [atualizarPrefs, modoDesktop, prefs.ativo]);

  // velocidade do arraste para o rig (ref: não re-renderiza a cada pixel)
  const { movimentoRef, iniciarArraste, moverArraste, finalizarArraste } =
    useMovimentoArraste();

  const { olhar } = useTelaEMouseReacoes({
    ativo: prefs.ativo,
    minimizado: prefs.minimizado,
    elementoRef,
    larguraFallback: LARGURA_JANELA,
    alturaFallback: ALTURA_MINIMA_JANELA,
    onAcordar: acordarMascote,
    onHumorInteracao: aplicarHumorInteracao,
    onRajada: dispararRajada,
    onPulso: dispararPulsoVisual,
    onVariarFrase: () => variarFrase(false),
  });

  const registrarCliqueBoneco = useCallback(() => {
    const agora = Date.now();
    cliquesBonecoRef.current = cliquesBonecoRef.current.filter((t) => agora - t <= 1600);
    cliquesBonecoRef.current.push(agora);
    const quantidade = cliquesBonecoRef.current.length;

    variarFrase(true);
    acordarMascote(2600);
    dispararPulsoVisual();

    if (quantidade >= 8) {
      aplicarHumorInteracao('bravo', 2600);
      dispararRajada(definicaoEfetiva.efeitos.rajadaRaiva);
      return;
    }
    if (quantidade >= 3) {
      aplicarHumorInteracao('tonto', 2300);
      return;
    }
    aplicarHumorInteracao('clicado', 1600);
    dispararRajada(definicaoEfetiva.efeitos.rajadaClique);
  }, [
    acordarMascote,
    aplicarHumorInteracao,
    definicaoEfetiva.efeitos.rajadaClique,
    definicaoEfetiva.efeitos.rajadaRaiva,
    dispararPulsoVisual,
    dispararRajada,
    variarFrase,
  ]);

  const tratarCliquePalco = useCallback(() => {
    registrarCliqueBoneco();

    if (duploCliqueTimerRef.current) {
      window.clearTimeout(duploCliqueTimerRef.current);
      duploCliqueTimerRef.current = null;
    }

    const t = cliquesBonecoRef.current;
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

  const foiArrastadoJanela = useCallback(() => {
    const st = dragJanelaRef.current;
    return st.moveu || Date.now() < st.bloqueioCliqueAte;
  }, []);

  const onPointerDownJanela = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo?.closest('button, a, .mascote-acoes, .mascote-modal-backdrop')) return;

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

    if (st.moveu) st.bloqueioCliqueAte = Date.now() + 180;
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
    if (e.button !== 0 || alvo.closest('button, a, .mascote-acoes')) {
      alvoPointerDownRef.current = null;
    } else if (alvo.closest('.mascote-palco')) {
      alvoPointerDownRef.current = 'palco';
      acordarMascote(2400);
    } else if (alvo.closest('.mascote-balao-wrap')) {
      alvoPointerDownRef.current = 'balao';
    } else {
      alvoPointerDownRef.current = null;
    }
    if (e.button === 0 && !alvo.closest('button, a, .mascote-acoes')) {
      iniciarArraste(e);
    }
    handlePointerDown(e);
  };

  const onPointerMoveRaiz = (e: React.PointerEvent<HTMLDivElement>) => {
    moverArraste(e);
    handlePointerMove(e);
  };

  const onPointerCancelRaiz = (e: React.PointerEvent<HTMLDivElement>) => {
    finalizarArraste();
    handlePointerCancel(e);
  };

  const onPointerUpRaiz = (e: React.PointerEvent<HTMLDivElement>) => {
    const alvo = alvoPointerDownRef.current;
    alvoPointerDownRef.current = null;
    finalizarArraste();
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
    variarFrase(true);
    acordarMascote(2400);
    dispararPulsoVisual();
    aplicarHumorInteracao('feliz', 2200);
    dispararRajada(definicaoEfetiva.efeitos.rajadaCarinho);
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fraseFallbackLocal = useMemo(
    () => escolherFrase(humorBase, prefs.personagem),
    [humorBase, contadorFrase, prefs.personagem]
  );

  const textoBalao = mensagem ? mensagem.texto : fraseApiAtual || fraseFallbackLocal;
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
        let total =
          numeroOuZero(estiloRaiz.paddingTop) + numeroOuZero(estiloRaiz.paddingBottom);

        Array.from(el.children).forEach((filho) => {
          const item = filho as HTMLElement;
          const estilo = window.getComputedStyle(item);
          total +=
            item.offsetHeight +
            numeroOuZero(estilo.marginTop) +
            numeroOuZero(estilo.marginBottom);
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
    mensagem?.url,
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
        formaGoku={prefs.formaGoku as GokuFormaId | undefined}
        formaFreeza={prefs.formaFreeza as FreezaFormaId | undefined}
        formaSanguinius={prefs.formaSanguinius as SanguiniusFormaId | undefined}
        onSelecionarPersonagem={(personagem: MascotePersonagemId) =>
          atualizarPrefs({ personagem })
        }
        onAlternarAtivo={(ativo) => atualizarPrefs({ ativo })}
        onFechar={() => setModalAberto(false)}
      />
    );
  }

  if (prefs.minimizado) {
    const iconeMin = ICONE_POR_AMBIENTE[definicaoEfetiva.efeitos.efeitoAmbiente] ?? '🤖';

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
          <span>{definicaoEfetiva.nome}</span>
        </button>
      </div>
    );
  }

  const labelStatus = formaAtualConfig
    ? `${formaAtualConfig.nome} (Ctrl+↑/↓)`
    : cps > 0
      ? `${cps} t/s`
      : humorBase;

  return (
    <>
      <div
        ref={elementoRef}
        style={estiloPosicao}
        onPointerDown={onPointerDownRaiz}
        onPointerMove={onPointerMoveRaiz}
        onPointerUp={onPointerUpRaiz}
        onPointerCancel={onPointerCancelRaiz}
        className={`mascote-flutuante mascote-box-${humorBase} ${
          modoDesktop ? 'mascote-desktop-root' : ''
        } ${arrastando ? 'mascote-arrastando' : ''}`}
      >
        <div className="mascote-hover-bar" title="Arraste para mover">
          <span className="mascote-cps">⠿ {labelStatus}</span>
          <div className="mascote-acoes">
            {temFormas && (
              <>
                <button
                  type="button"
                  onClick={() => alterarForma('descer')}
                  title="Forma anterior (Ctrl + Seta para baixo)"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => alterarForma('subir')}
                  title="Próxima forma (Ctrl + Seta para cima)"
                >
                  ↑
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setModalAberto(true)}
              title="Escolher boneco"
            >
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

        <MascoteBalao
          humor={humorBase}
          texto={textoBalao}
          mensagem={mensagem}
          onMouseEnter={pausarTimer}
          onMouseLeave={retomarTimer}
          onDispensar={mensagem ? dispensar : undefined}
        />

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
              formaGoku={formaAtualConfig?.id as GokuFormaId | undefined}
              formaFreeza={formaAtualConfig?.id as FreezaFormaId | undefined}
              formaSanguinius={formaAtualConfig?.id as SanguiniusFormaId | undefined}
              size={136}
              falando={falando}
              olhar={olhar}
              movimento={movimentoRef}
            />
          </div>

          <MascoteEfeitos humor={humorBase} rajada={rajada} />
        </div>
      </div>

      <MascoteSeletorModal
        aberto={modalAberto}
        ativo={prefs.ativo}
        personagemAtual={prefs.personagem}
        formaGoku={prefs.formaGoku as GokuFormaId | undefined}
        formaFreeza={prefs.formaFreeza as FreezaFormaId | undefined}
        formaSanguinius={prefs.formaSanguinius as SanguiniusFormaId | undefined}
        onSelecionarPersonagem={(personagem) => atualizarPrefs({ personagem })}
        onAlternarAtivo={(ativo) => atualizarPrefs({ ativo })}
        onFechar={() => setModalAberto(false)}
      />
    </>
  );
};