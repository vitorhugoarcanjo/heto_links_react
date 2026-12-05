// Caminho: frontend/src/features/mascote/personagens/useFormasPersonagem.ts
import { useCallback, useEffect, useMemo, useRef } from 'react';
import type {
  MascoteHumor,
  MascotePersonagemId,
  MascotePrefs,
  MascoteRajadaTipo,
} from '../types/mascote';
import { enviarMensagemMascote } from '../utils/mascoteMensagens';
import { obterDefinicaoPersonagem } from './registroPersonagens';

const KEYCODE_ARROW_UP = 57416;
const KEYCODE_ARROW_DOWN = 57424;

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

const obterBridge = () =>
  (window as unknown as { mascoteDesktop?: BridgeAtalhos }).mascoteDesktop;

type PrefsComFormas = MascotePrefs & {
  formas?: Partial<Record<MascotePersonagemId, string>>;
  formasPorPersonagem?: Partial<Record<MascotePersonagemId, string>>;
};

export interface UseFormasPersonagemParams {
  ativo: boolean;
  minimizado: boolean;
  personagem: MascotePersonagemId;
  formaAtual?: string;
  onAlterarFormaPersonagem?: (personagemId: MascotePersonagemId, novaFormaId: string) => void;
  onAtualizarPrefs: (parcial: Partial<PrefsComFormas>) => void;
  onAcordar: (duracaoMs?: number) => void;
  onPulso: () => void;
  onHumorInteracao: (humor: MascoteHumor, duracaoMs: number) => void;
  onRajada: (tipo: MascoteRajadaTipo) => void;
}

function montarPatchForma(
  personagem: MascotePersonagemId,
  novaFormaId: string
): Partial<PrefsComFormas> {
  const patch: Partial<PrefsComFormas> = {
    formas: { [personagem]: novaFormaId },
    formasPorPersonagem: { [personagem]: novaFormaId },
  };
  if (personagem === 'goku') patch.formaGoku = novaFormaId as MascotePrefs['formaGoku'];
  if (personagem === 'freeza') patch.formaFreeza = novaFormaId as MascotePrefs['formaFreeza'];
  if (personagem === 'sanguinius') {
    patch.formaSanguinius = novaFormaId as MascotePrefs['formaSanguinius'];
  }
  return patch;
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
  const ultimoAtalhoRef = useRef<number>(0);
  const definicao = useMemo(() => obterDefinicaoPersonagem(personagem), [personagem]);
  const formas = useMemo(() => definicao.formas ?? [], [definicao.formas]);
  const temFormas = formas.length > 0;

  const alterarForma = useCallback(
    (direcao: 'subir' | 'descer') => {
      if (!ativo || minimizado || !temFormas) return;

      const agora = Date.now();
      if (agora - ultimoAtalhoRef.current < 160) return;
      ultimoAtalhoRef.current = agora;

      const idsFormas = formas.map((f) => f.id);
      const formaEfetiva =
        formaAtual && idsFormas.includes(formaAtual) ? formaAtual : idsFormas[0];
      const idxAtual = Math.max(0, idsFormas.indexOf(formaEfetiva));

      const proximoIdx =
        direcao === 'subir'
          ? Math.min(idsFormas.length - 1, idxAtual + 1)
          : Math.max(0, idxAtual - 1);

      if (proximoIdx === idxAtual) return;

      const novaFormaId = idsFormas[proximoIdx];
      if (!novaFormaId) return;

      const info = formas[proximoIdx];

      onAcordar(2800);
      onPulso();

      if (onAlterarFormaPersonagem) {
        onAlterarFormaPersonagem(personagem, novaFormaId);
      } else {
        onAtualizarPrefs(montarPatchForma(personagem, novaFormaId));
      }

      if (direcao === 'subir') {
        const ehFormaMaxima = proximoIdx >= idsFormas.length - 1;
        onHumorInteracao(ehFormaMaxima ? 'animado' : 'doidao', 1800);
        onRajada(info?.rajadaSubir ?? 'faiscas');
        enviarMensagemMascote({
          texto: info?.falaSubir ?? 'Forma ativada!',
          humor: 'animado',
          duracaoMs: 2600,
        });
      } else {
        onHumorInteracao('clicado', 1200);
        onRajada(info?.rajadaDescer ?? 'poof');
        enviarMensagemMascote({
          texto: info?.falaDescer ?? 'Forma reduzida.',
          humor: 'feliz',
          duracaoMs: 2200,
        });
      }
    },
    [
      ativo,
      formaAtual,
      formas,
      minimizado,
      onAcordar,
      onAlterarFormaPersonagem,
      onAtualizarPrefs,
      onHumorInteracao,
      onPulso,
      onRajada,
      personagem,
      temFormas,
    ]
  );

  useEffect(() => {
    if (!ativo || minimizado || !temFormas) return;

    const aoKeydownLocal = (e: KeyboardEvent) => {
      if (!e.ctrlKey || e.altKey || e.metaKey) return;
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
      if (!ev?.ctrlKey || ev?.altKey || ev?.metaKey) return;
      if (ev.keycode === KEYCODE_ARROW_UP) {
        alterarForma('subir');
      } else if (ev.keycode === KEYCODE_ARROW_DOWN) {
        alterarForma('descer');
      }
    });

    return () => {
      window.removeEventListener('keydown', aoKeydownLocal, { capture: true });
      if (typeof cancelarGlobal === 'function') cancelarGlobal();
    };
  }, [alterarForma, ativo, minimizado, temFormas]);

  return { definicao, temFormas, alterarForma };
}