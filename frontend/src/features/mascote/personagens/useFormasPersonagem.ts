// Caminho: frontend/src/features/mascote/personagens/useFormasPersonagem.ts
import { useCallback, useEffect, useMemo, useRef } from 'react';
import type {
  MascoteHumor,
  MascotePersonagemId,
  MascotePrefs,
  MascoteRajadaTipo,
} from '../types/mascote';
import { enviarMensagemMascote } from '../utils/mascoteMensagens';
import {
  obterDefinicaoPersonagem,
  resolverFormaPersonagem,
} from './registroPersonagens';

const KEYCODE_ARROW_UP = 57416;
const KEYCODE_ARROW_DOWN = 57424;

const COOLDOWN_TROCA_FORMA_MS = 180;
const DURACAO_ACORDAR_MS = 2800;

interface TeclaGlobalPayload {
  keycode?: number;
  ctrlKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
}

interface BridgeAtalhos {
  onTeclaGlobal?: (cb: (payload: TeclaGlobalPayload) => void) => () => void;
}

const obterBridge = (): BridgeAtalhos | undefined =>
  typeof window === 'undefined'
    ? undefined
    : (
        window as unknown as {
          mascoteDesktop?: BridgeAtalhos;
        }
      ).mascoteDesktop;

export interface UseFormasPersonagemParams {
  ativo: boolean;
  minimizado: boolean;
  personagem: MascotePersonagemId;
  formaAtual?: string;

  onAlterarFormaPersonagem?: (
    personagemId: MascotePersonagemId,
    novaFormaId: string
  ) => void;

  onAtualizarPrefs: (parcial: Partial<MascotePrefs>) => void;
  onAcordar: (duracaoMs?: number) => void;
  onPulso: () => void;
  onHumorInteracao: (humor: MascoteHumor, duracaoMs: number) => void;
  onRajada: (tipo: MascoteRajadaTipo) => void;
}

export function montarPatchFormaPersonagem(
  personagem: MascotePersonagemId,
  novaFormaId: string
): Partial<MascotePrefs> {
  const chave = personagem.trim().toLowerCase();
  return {
    formasPorPersonagem: {
      [chave]: novaFormaId,
    },
  };
}

export function useFormasPersonagem({
  ativo,
  minimizado,
  personagem,
  formaAtual,
  onAlterarFormaPersonagem,
  onAtualizarPrefs,
  onAcordar,
  onPulso,
  onHumorInteracao,
  onRajada,
}: UseFormasPersonagemParams) {
  const ultimoAtalhoRef = useRef<{
    timestamp: number;
    direcao: 'subir' | 'descer' | null;
  }>({
    timestamp: 0,
    direcao: null,
  });

  const definicao = useMemo(
    () => obterDefinicaoPersonagem(personagem),
    [personagem]
  );

  const formas = useMemo(
    () => definicao.formas ?? [],
    [definicao.formas]
  );

  const idsFormas = useMemo(
    () => formas.map((forma) => forma.id),
    [formas]
  );

  const temFormas = idsFormas.length > 1;

  const alterarForma = useCallback(
    (direcao: 'subir' | 'descer') => {
      if (!ativo || minimizado || !temFormas) {
        return;
      }

      const agora = Date.now();
      const anterior = ultimoAtalhoRef.current;

      if (
        agora - anterior.timestamp < COOLDOWN_TROCA_FORMA_MS &&
        anterior.direcao === direcao
      ) {
        return;
      }

      ultimoAtalhoRef.current = {
        timestamp: agora,
        direcao,
      };

      const formaEfetiva =
        resolverFormaPersonagem(definicao.id, formaAtual) ?? idsFormas[0];

      const idxAtual = Math.max(0, idsFormas.indexOf(formaEfetiva));

      const proximoIdx =
        direcao === 'subir'
          ? Math.min(idsFormas.length - 1, idxAtual + 1)
          : Math.max(0, idxAtual - 1);

      if (proximoIdx === idxAtual) {
        return;
      }

      const novaFormaId = idsFormas[proximoIdx];
      const info = formas[proximoIdx];

      if (!novaFormaId || !info) {
        return;
      }

      onAcordar(DURACAO_ACORDAR_MS);
      onPulso();

      if (onAlterarFormaPersonagem) {
        onAlterarFormaPersonagem(definicao.id, novaFormaId);
      } else {
        onAtualizarPrefs(
          montarPatchFormaPersonagem(definicao.id, novaFormaId)
        );
      }

      if (direcao === 'subir') {
        const ehFormaMaxima = proximoIdx >= idsFormas.length - 1;

        onHumorInteracao(ehFormaMaxima ? 'animado' : 'doidao', 1800);
        onRajada(info.rajadaSubir ?? 'faiscas');

        enviarMensagemMascote({
          texto: info.falaSubir ?? `${info.nome} ativado!`,
          humor: 'animado',
          prioridade: 'alta',
          duracaoMs: 2600,
          chaveDeduplicacao: `forma:${definicao.id}:${novaFormaId}`,
          cooldownMs: 1200,
        });
      } else {
        onHumorInteracao('clicado', 1200);
        onRajada(info.rajadaDescer ?? 'poof');

        enviarMensagemMascote({
          texto: info.falaDescer ?? `Voltando para ${info.nome}.`,
          humor: 'feliz',
          prioridade: 'alta',
          duracaoMs: 2200,
          chaveDeduplicacao: `forma:${definicao.id}:${novaFormaId}`,
          cooldownMs: 1200,
        });
      }
    },
    [
      ativo,
      minimizado,
      temFormas,
      definicao.id,
      formaAtual,
      idsFormas,
      formas,
      onAcordar,
      onPulso,
      onAlterarFormaPersonagem,
      onAtualizarPrefs,
      onHumorInteracao,
      onRajada,
    ]
  );

  useEffect(() => {
    if (!ativo || minimizado || !temFormas) {
      return;
    }

    const aoKeydownLocal = (e: KeyboardEvent) => {
      if (!e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) {
        return;
      }

      const alvo = e.target as HTMLElement | null;

      if (
        alvo?.closest?.(
          'input, textarea, select, [contenteditable]:not([contenteditable="false"])'
        )
      ) {
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopImmediatePropagation();
        alterarForma('subir');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopImmediatePropagation();
        alterarForma('descer');
      }
    };

    window.addEventListener('keydown', aoKeydownLocal, { capture: true });

    const cancelarGlobal = obterBridge()?.onTeclaGlobal?.((ev) => {
      if (!ev?.ctrlKey || ev.altKey || ev.metaKey || ev.shiftKey) {
        return;
      }

      if (document.hasFocus()) {
        return;
      }

      if (ev.keycode === KEYCODE_ARROW_UP) {
        alterarForma('subir');
      } else if (ev.keycode === KEYCODE_ARROW_DOWN) {
        alterarForma('descer');
      }
    });

    return () => {
      window.removeEventListener('keydown', aoKeydownLocal, { capture: true });

      if (typeof cancelarGlobal === 'function') {
        cancelarGlobal();
      }
    };
  }, [alterarForma, ativo, minimizado, temFormas]);

  return {
    definicao,
    formas,
    temFormas,
    alterarForma,
  };
}