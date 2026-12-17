// Caminho: frontend/src/features/mascote/components/MascoteWidget.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MascoteSeletorModal } from './MascoteSeletorModal';
import { MascoteConfigTagsModal } from './MascoteConfigTagsModal';
import { MascoteBarraSuperior } from './MascoteBarraSuperior';
import { MascoteBarraInferior } from './MascoteBarraInferior';
import { MascotePalco } from './MascotePalco';
import { MascotePillMinimizado } from './MascotePillMinimizado';
import { MascoteBalao } from './balao/MascoteBalao';
import baseStyles from '../styles/base.module.css';
import widgetStyles from '../styles/widget.module.css';
import cena3dStyles from '../styles/cena3d.module.css';
import type {
  MascoteHumor,
  MascoteModoBalao,
  MascotePersonagemId,
  MascotePosicao,
  MascotePrefs,
  MascoteRajada,
  MascoteRajadaTipo,
} from '../types/mascote';
import { useTypingMood } from '../hooks/interacoes/useTypingMood';
import { useTelaEMouseReacoes } from '../hooks/interacoes/useTelaEMouseReacoes';
import { useArrasteMascote } from '../hooks/interacoes/useArrasteMascote';
import { useFocoMascote } from '../hooks/interacoes/useFocoMascote';
import { useFilaFrasesMascote } from '../hooks/interacoes/useFilaFrasesMascote';
import { useRedimensionarJanelaDesktop } from '../hooks/interacoes/useRedimensionarJanelaDesktop';
import { useMascoteMensagens } from '../hooks/interacoes/useMascoteMensagens';
import { useFiscalMonitor } from '../hooks/interacoes/useFiscalMonitor';
import { useCliqueAtravessa } from '../hooks/interacoes/useCliqueAtravessa';
import { useHitTestBoneco } from '../hooks/interacoes/useHitTestBoneco';
import { useMascoteIa } from '../hooks/ia/useMascoteIa';
import {
  montarPatchFormaPersonagem,
  useFormasPersonagem,
} from '../personagens/useFormasPersonagem';
import {
  obterDefinicaoPersonagem,
  resolverFormaPersonagem,
} from '../personagens/registroPersonagens';
import {
  lerPrefsMascote,
  MASCOTE_PREFS_EVENT,
  salvarPrefsMascote,
} from '../utils/mascoteStorage';
import { enviarMensagemMascote } from '../utils/mascoteMensagens';
import { TAMANHO_BONECO } from '../config/tamanho';
import { resolverIconePersonagem } from './shared/iconePersonagem';
import { lerTagsAtivas, salvarTagsAtivas } from './shared/tagsSuporte';

const LARGURA_JANELA = Math.max(300, TAMANHO_BONECO + 40);
const ALTURA_MINIMA_JANELA = TAMANHO_BONECO + 110;
const JANELA_MODAL = { largura: 680, altura: 610 };

const API_BASE_URL = (
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_API_BASE_URL || 'http://127.0.0.1:5000'
).replace(/\/+$/, '');

type AlvoPointerDown = 'palco' | null;
type ChaveTimer = 'acordar' | 'humor' | 'pulso' | 'rajada';

export const MascoteWidget: React.FC = () => {
  const [prefs, setPrefs] = useState<MascotePrefs>(lerPrefsMascote);
  const [modalAberto, setModalAberto] = useState(false);
  const [configTagsAberto, setConfigTagsAberto] = useState(false);
  const [tagsAtivas, setTagsAtivas] = useState<Record<string, boolean>>(lerTagsAtivas);
  const [acordadoPorMouse, setAcordadoPorMouse] = useState(false);
  const [humorInteracao, setHumorInteracao] = useState<MascoteHumor | null>(null);
  const [pulsoAnimacao, setPulsoAnimacao] = useState(false);
  const [rajada, setRajada] = useState<MascoteRajada | null>(null);

  const timersRef = useRef<Record<ChaveTimer, number | null>>({
    acordar: null,
    humor: null,
    pulso: null,
    rajada: null,
  });
  const rajadaIdRef = useRef(0);
  const cliquesRef = useRef<number[]>([]);
  const alvoPointerRef = useRef<AlvoPointerDown>(null);

  useEffect(() => {
    const sync = () => setPrefs(lerPrefsMascote());
    window.addEventListener(MASCOTE_PREFS_EVENT, sync);
    return () => window.removeEventListener(MASCOTE_PREFS_EVENT, sync);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      (Object.keys(timers) as ChaveTimer[]).forEach((chave) => {
        const id = timers[chave];
        if (id !== null) window.clearTimeout(id);
      });
    };
  }, []);

  const agendarReset = useCallback((chave: ChaveTimer, fn: () => void, ms: number) => {
    const atual = timersRef.current[chave];
    if (atual !== null) window.clearTimeout(atual);
    timersRef.current[chave] = window.setTimeout(() => {
      timersRef.current[chave] = null;
      fn();
    }, ms);
  }, []);

  const atualizarPrefs = useCallback((parcial: Partial<MascotePrefs>) => {
    setPrefs((ant) => {
      const prox: MascotePrefs = {
        ...ant,
        ...parcial,
        formasPorPersonagem:
          parcial.formasPorPersonagem || ant.formasPorPersonagem
            ? {
                ...(ant.formasPorPersonagem ?? {}),
                ...(parcial.formasPorPersonagem ?? {}),
              }
            : undefined,
      };
      salvarPrefsMascote(prox);
      return prox;
    });
  }, []);

  const dispararPulsoVisual = useCallback(() => {
    setPulsoAnimacao(false);
    requestAnimationFrame(() => {
      setPulsoAnimacao(true);
      agendarReset('pulso', () => setPulsoAnimacao(false), 380);
    });
  }, [agendarReset]);

  const dispararRajada = useCallback(
    (tipo: MascoteRajadaTipo) => {
      rajadaIdRef.current += 1;
      setRajada({ id: rajadaIdRef.current, tipo });
      agendarReset('rajada', () => setRajada(null), 1100);
    },
    [agendarReset]
  );

  const aplicarHumorInteracao = useCallback(
    (humor: MascoteHumor, duracaoMs: number) => {
      setHumorInteracao(humor);
      agendarReset('humor', () => setHumorInteracao(null), duracaoMs);
    },
    [agendarReset]
  );

  const acordarMascote = useCallback(
    (duracaoMs = 2200) => {
      setAcordadoPorMouse(true);
      agendarReset('acordar', () => setAcordadoPorMouse(false), duracaoMs);
    },
    [agendarReset]
  );

  const definicaoAtual = useMemo(
    () => obterDefinicaoPersonagem(prefs.personagem),
    [prefs.personagem]
  );
  const personagemAtivoId = definicaoAtual.id;

  const formaAtualConfig = useMemo(() => {
    const formas = definicaoAtual.formas;
    if (!formas || formas.length === 0) return undefined;
    const idAtivo = resolverFormaPersonagem(personagemAtivoId, undefined, prefs);
    return formas.find((f) => f.id === idAtivo) ?? formas[0];
  }, [definicaoAtual.formas, personagemAtivoId, prefs]);

  const handleAlterarFormaPersonagem = useCallback(
    (personagemId: MascotePersonagemId, novaFormaId: string) => {
      atualizarPrefs(montarPatchFormaPersonagem(personagemId, novaFormaId));
    },
    [atualizarPrefs]
  );

  const { definicao: definicaoPersonagem, temFormas, alterarForma } =
    useFormasPersonagem({
      ativo: prefs.ativo,
      minimizado: prefs.minimizado,
      personagem: personagemAtivoId,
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

  const modoBalaoAtual: MascoteModoBalao = prefs.modoBalao ?? 'inteligente';
  const { mensagem, dispensar, pausarTimer, retomarTimer, pausado } =
    useMascoteMensagens(prefs.ativo && !prefs.minimizado, modoBalaoAtual);

  const mensagemFiltrada = useMemo(() => {
    if (!mensagem?.tag) return mensagem;
    const chave = mensagem.tag.trim().toLowerCase();
    if (
      Object.prototype.hasOwnProperty.call(tagsAtivas, chave) &&
      !tagsAtivas[chave]
    ) {
      return null;
    }
    return mensagem;
  }, [mensagem, tagsAtivas]);

  const humorMensagem =
    mensagemFiltrada && mensagemFiltrada.humor !== 'digitando'
      ? mensagemFiltrada.humor
      : null;

  const humorBase: MascoteHumor =
    humorInteracao ??
    humorMensagem ??
    (acordadoPorMouse && humorTeclado === 'dormindo' ? 'digitando' : humorTeclado);

  const { variarFrase } = useFilaFrasesMascote({
    ativo: prefs.ativo,
    personagem: personagemAtivoId,
    formaId: formaAtualConfig?.id,
    humorTeclado,
    humorAtual: humorBase,
    baseUrl: API_BASE_URL,
  });

  const handleVariarFrase = useCallback(() => {
    variarFrase(false);
  }, [variarFrase]);

  const { perguntarIa } = useMascoteIa({
    ativo: prefs.ativo,
    personagem: personagemAtivoId,
    formaAtual: formaAtualConfig?.id,
    baseUrl: API_BASE_URL,
  });

  useEffect(() => {
    const w = window as unknown as {
      mascoteFalar?: typeof enviarMensagemMascote;
      mascotePerguntarIa?: typeof perguntarIa;
    };
    w.mascoteFalar = enviarMensagemMascote;
    w.mascotePerguntarIa = perguntarIa;
    return () => {
      delete w.mascoteFalar;
      delete w.mascotePerguntarIa;
    };
  }, [perguntarIa]);

  useFiscalMonitor({
    enabled: prefs.ativo,
    baseUrl: API_BASE_URL,
    perguntarIa,
  });

  const handleSalvarPosicao = useCallback(
    (posicao: MascotePosicao) => atualizarPrefs({ posicao }),
    [atualizarPrefs]
  );

  const {
    elementoRef,
    posicao,
    modoDesktop,
    movimentoRef,
    iniciarArraste,
    moverArraste,
    finalizarArraste,
    arrastando,
    foiArrastado,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
  } = useArrasteMascote(prefs.posicao, handleSalvarPosicao, acordarMascote);

  // Só os pixels realmente desenhados do boneco capturam o mouse
  const { pontoSobreBoneco } = useHitTestBoneco({
    ativo: prefs.ativo && !prefs.minimizado,
    elementoRef,
  });

  // Marca o <html> no modo desktop para manter o fundo 100% transparente sem depender de :has()
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (modoDesktop) {
      document.documentElement.dataset.mascoteDesktop = 'true';
    } else {
      delete document.documentElement.dataset.mascoteDesktop;
    }
    return () => {
      delete document.documentElement.dataset.mascoteDesktop;
    };
  }, [modoDesktop]);

  const { controlesAtivos, ativarControles, desativarControles } = useFocoMascote({
    ativo: prefs.ativo,
    minimizado: prefs.minimizado,
    elementoRef,
  });

  useEffect(() => {
    if (modoDesktop && !prefs.ativo) atualizarPrefs({ ativo: true });
  }, [atualizarPrefs, modoDesktop, prefs.ativo]);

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
    onVariarFrase: handleVariarFrase,
  });

  useCliqueAtravessa();

  useRedimensionarJanelaDesktop({
    modoDesktop,
    elementoRef,
    larguraPadrao: LARGURA_JANELA,
    alturaMinima: ALTURA_MINIMA_JANELA,
    modalAberto: modalAberto || configTagsAberto,
    tamanhoModal: JANELA_MODAL,
    deps: [
      mensagemFiltrada?.texto,
      mensagemFiltrada?.url,
      prefs.minimizado,
      prefs.ativo,
      personagemAtivoId,
    ],
  });

  const registrarCliqueBoneco = useCallback(() => {
    const agora = Date.now();
    cliquesRef.current = cliquesRef.current.filter((t) => agora - t <= 1600);
    cliquesRef.current.push(agora);
    const qtd = cliquesRef.current.length;

    ativarControles();
    acordarMascote(2600);
    dispararPulsoVisual();

    if (qtd >= 8) {
      aplicarHumorInteracao('bravo', 2600);
      dispararRajada(definicaoEfetiva.efeitos.rajadaRaiva);
      return;
    }
    if (qtd >= 3) {
      aplicarHumorInteracao('tonto', 2300);
      return;
    }
    aplicarHumorInteracao('clicado', 1600);
    dispararRajada(definicaoEfetiva.efeitos.rajadaClique);
  }, [
    acordarMascote,
    aplicarHumorInteracao,
    ativarControles,
    definicaoEfetiva.efeitos.rajadaClique,
    definicaoEfetiva.efeitos.rajadaRaiva,
    dispararPulsoVisual,
    dispararRajada,
  ]);

  const handlePointerDownRaiz = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const alvo = e.target as HTMLElement;
      const bloqueado = Boolean(
        alvo.closest('button, a, [data-mascote-bloqueia-drag="true"]')
      );

      // Pixel transparente dentro do palco (ex.: toque no celular): ignora
      const noPalco = Boolean(alvo.closest('[data-mascote-palco="true"]'));
      if (noPalco && !pontoSobreBoneco(e.clientX, e.clientY)) {
        alvoPointerRef.current = null;
        return;
      }

      if (e.button === 0 && !bloqueado) {
        iniciarArraste(e);
        onPointerDown(e);
        if (alvo.closest('[data-mascote-palco="true"]')) {
          alvoPointerRef.current = 'palco';
          acordarMascote(2400);
        } else {
          alvoPointerRef.current = null;
        }
        return;
      }

      alvoPointerRef.current = null;
    },
    [acordarMascote, iniciarArraste, onPointerDown, pontoSobreBoneco]
  );

  const handlePointerUpRaiz = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const alvo = alvoPointerRef.current;
      alvoPointerRef.current = null;
      finalizarArraste();
      onPointerUp(e);

      if (e.button === 0 && alvo === 'palco' && !foiArrastado()) {
        registrarCliqueBoneco();
      }
    },
    [finalizarArraste, foiArrastado, onPointerUp, registrarCliqueBoneco]
  );

  const handleContextMenuPalco = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (foiArrastado()) return;
      ativarControles();
      acordarMascote(2400);
      dispararPulsoVisual();
      aplicarHumorInteracao('feliz', 2200);
      dispararRajada(definicaoEfetiva.efeitos.rajadaCarinho);
    },
    [
      acordarMascote,
      aplicarHumorInteracao,
      ativarControles,
      definicaoEfetiva.efeitos.rajadaCarinho,
      dispararPulsoVisual,
      dispararRajada,
      foiArrastado,
    ]
  );

  const estiloPosicao = useMemo<React.CSSProperties>(
    () =>
      ({
        ...(!modoDesktop && posicao
          ? {
              left: 0,
              top: 0,
              right: 'auto',
              bottom: 'auto',
              transform: `translate3d(${Math.round(posicao.x)}px, ${Math.round(
                posicao.y
              )}px, 0)`,
            }
          : {}),
        '--olhar-x': String(olhar.x),
        '--olhar-y': String(olhar.y),
      }) as React.CSSProperties,
    [modoDesktop, posicao, olhar.x, olhar.y]
  );

  const fecharModais = useCallback(() => {
    setModalAberto(false);
    setConfigTagsAberto(false);
    desativarControles();
  }, [desativarControles]);

  const handleDescerForma = useCallback(
    () => alterarForma('descer'),
    [alterarForma]
  );
  const handleSubirForma = useCallback(
    () => alterarForma('subir'),
    [alterarForma]
  );
  const handleAbrirConfig = useCallback(() => {
    cliquesRef.current = [];
    setModalAberto(false);
    setConfigTagsAberto(true);
  }, []);
  const handleAbrirSeletor = useCallback(() => {
    cliquesRef.current = [];
    setConfigTagsAberto(false);
    setModalAberto(true);
  }, []);
  const handleMinimizar = useCallback(
    () => atualizarPrefs({ minimizado: true }),
    [atualizarPrefs]
  );
  const handleRestaurar = useCallback(
    () => atualizarPrefs({ minimizado: false }),
    [atualizarPrefs]
  );
  const handleFecharMascote = useCallback(
    () => atualizarPrefs({ ativo: false }),
    [atualizarPrefs]
  );
  const handleSelecionarPersonagem = useCallback(
    (personagem: MascotePersonagemId) => atualizarPrefs({ personagem }),
    [atualizarPrefs]
  );
  const handleAlternarAtivo = useCallback(
    (ativo: boolean) => atualizarPrefs({ ativo }),
    [atualizarPrefs]
  );
  const handleAlterarModoBalao = useCallback(
    (modoBalao: MascoteModoBalao) => atualizarPrefs({ modoBalao }),
    [atualizarPrefs]
  );
  const handleAlternarTag = useCallback((tagId: string) => {
    setTagsAtivas((atual) => {
      const proximo = {
        ...atual,
        [tagId]: !(atual[tagId] ?? true),
      };
      salvarTagsAtivas(proximo);
      return proximo;
    });
  }, []);

  if (!prefs.ativo) {
    return (
      <MascoteSeletorModal
        aberto={modalAberto}
        ativo={prefs.ativo}
        modoBalao={modoBalaoAtual}
        personagemAtual={personagemAtivoId}
        formasAtivas={prefs.formasPorPersonagem}
        onSelecionarPersonagem={handleSelecionarPersonagem}
        onAlternarAtivo={handleAlternarAtivo}
        onAlterarModoBalao={handleAlterarModoBalao}
        onFechar={fecharModais}
      />
    );
  }

  if (prefs.minimizado) {
    return (
      <MascotePillMinimizado
        elementoRef={elementoRef}
        estilo={estiloPosicao}
        modoDesktop={modoDesktop}
        arrastando={arrastando}
        icone={resolverIconePersonagem(definicaoEfetiva)}
        nome={definicaoEfetiva.nome}
        onRestaurar={handleRestaurar}
        foiArrastado={foiArrastado}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      />
    );
  }

  const indicadorAtividade = cps > 0 ? `${cps} t/s` : humorBase;
  const labelStatus = formaAtualConfig
    ? `${formaAtualConfig.nome} • ${indicadorAtividade}`
    : indicadorAtividade;

  return (
    <>
      <div
        ref={elementoRef}
        style={estiloPosicao}
        onPointerDown={handlePointerDownRaiz}
        onPointerMove={(e) => {
          moverArraste(e);
          onPointerMove(e);
        }}
        onPointerUp={handlePointerUpRaiz}
        onPointerCancel={(e) => {
          finalizarArraste();
          onPointerCancel(e);
        }}
        className={`${baseStyles.escopo} ${widgetStyles.flutuante} ${
          modoDesktop ? widgetStyles.desktopRoot : ''
        } ${controlesAtivos ? widgetStyles.controlesAtivos : ''} ${
          arrastando ? widgetStyles.arrastando : ''
        }`}
      >
        <div data-mascote-bloqueia-drag="true">
          <MascoteBarraSuperior
            labelStatus={labelStatus}
            temFormas={temFormas}
            onDescerForma={handleDescerForma}
            onSubirForma={handleSubirForma}
            onAbrirConfig={handleAbrirConfig}
            onAbrirSeletor={handleAbrirSeletor}
            onMinimizar={handleMinimizar}
            onFechar={handleFecharMascote}
          />
        </div>

        {mensagemFiltrada && (
          <div
            data-mascote-balao="true"
            data-mascote-bloqueia-drag="true"
            className={cena3dStyles.balaoOlhar}
          >
            <MascoteBalao
              humor={humorBase}
              texto={mensagemFiltrada.texto}
              mensagem={mensagemFiltrada}
              modoBalao={modoBalaoAtual}
              pausado={pausado}
              onMouseEnter={pausarTimer}
              onMouseLeave={retomarTimer}
              onDispensar={dispensar}
            />
          </div>
        )}

        <MascotePalco
          personagem={personagemAtivoId}
          humor={humorBase}
          formaId={formaAtualConfig?.id}
          pulsoAnimacao={pulsoAnimacao}
          falando={Boolean(mensagemFiltrada)}
          olhar={olhar}
          movimento={movimentoRef}
          rajada={rajada}
          onContextMenu={handleContextMenuPalco}
        />

        <MascoteBarraInferior onAtivarControles={ativarControles} />
      </div>

      <MascoteConfigTagsModal
        aberto={configTagsAberto}
        modoBalao={modoBalaoAtual}
        tagsAtivas={tagsAtivas}
        onAlterarModoBalao={handleAlterarModoBalao}
        onAlternarTag={handleAlternarTag}
        onFechar={fecharModais}
      />

      <MascoteSeletorModal
        aberto={modalAberto}
        ativo={prefs.ativo}
        modoBalao={modoBalaoAtual}
        personagemAtual={personagemAtivoId}
        formasAtivas={prefs.formasPorPersonagem}
        onSelecionarPersonagem={handleSelecionarPersonagem}
        onAlternarAtivo={handleAlternarAtivo}
        onAlterarModoBalao={handleAlterarModoBalao}
        onFechar={fecharModais}
      />
    </>
  );
};