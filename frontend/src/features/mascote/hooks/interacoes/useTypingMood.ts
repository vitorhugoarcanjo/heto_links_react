// frontend/src/features/mascote/hooks/interacoes/useTypingMood.ts
import { useEffect, useRef, useState } from 'react';
import type { MascoteHumor } from '../../types/mascote';

export interface UseTypingMoodParams {
  ativo: boolean;
  minimizado: boolean;
  cpsRapido?: number;
  tempoDormindoMs?: number;
  tempoMorgadoMs?: number;
}

export interface UseTypingMoodResult {
  humorTeclado: MascoteHumor;
  cps: number;
}

interface TecladoGlobalPayload {
  key?: string;
}

interface MascoteTecladoBridge {
  onTeclaGlobal?: (cb: (payload: TecladoGlobalPayload) => void) => () => void;
}

const TECLAS_IGNORADAS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'Tab',
  'Escape',
]);

const JANELA_CPS_MS = 2500;
const HISTERESE_HUMOR_MS = 1400;
const DURACAO_SUSTO_MS = 1600;

const obterBridgeTeclado = () =>
  (window as unknown as { mascoteDesktop?: MascoteTecladoBridge }).mascoteDesktop;

function ehCampoEditavel(alvo: EventTarget | null): boolean {
  if (!(alvo instanceof HTMLElement)) return false;
  if (alvo.isContentEditable) return true;
  const tag = alvo.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select';
}

export function useTypingMood({
  ativo,
  minimizado,
  cpsRapido = 6,
  tempoDormindoMs = 28000,
  tempoMorgadoMs = 11000,
}: UseTypingMoodParams): UseTypingMoodResult {
  const [humorTeclado, setHumorTeclado] = useState<MascoteHumor>('digitando');
  const [cps, setCps] = useState<number>(0);

  const teclasRecentesRef = useRef<number[]>([]);
  const ultimaTeclaEmRef = useRef<number>(Date.now());
  const estavaDormindoRef = useRef<boolean>(false);
  const sustoTimerRef = useRef<number | null>(null);
  const humorEstavelRef = useRef<MascoteHumor>('digitando');
  const mudancaHumorEmRef = useRef<number>(0);
  const ultimoCpsRef = useRef<number>(0);

  useEffect(() => {
    if (!ativo || minimizado) {
      ultimoCpsRef.current = 0;
      setCps(0);
      setHumorTeclado('digitando');
      humorEstavelRef.current = 'digitando';
      estavaDormindoRef.current = false;
      if (sustoTimerRef.current !== null) {
        window.clearTimeout(sustoTimerRef.current);
        sustoTimerRef.current = null;
      }
      return;
    }

    const registrarTecla = (tecla?: string) => {
      if (tecla && TECLAS_IGNORADAS.has(tecla)) return;

      const agora = Date.now();
      const dormindoAnteriormente =
        estavaDormindoRef.current ||
        agora - ultimaTeclaEmRef.current >= tempoDormindoMs;

      ultimaTeclaEmRef.current = agora;
      teclasRecentesRef.current.push(agora);
      teclasRecentesRef.current = teclasRecentesRef.current.filter(
        (t) => agora - t <= JANELA_CPS_MS
      );

      if (dormindoAnteriormente) {
        estavaDormindoRef.current = false;
        humorEstavelRef.current = 'susto';
        mudancaHumorEmRef.current = agora;
        setHumorTeclado('susto');

        if (sustoTimerRef.current !== null) {
          window.clearTimeout(sustoTimerRef.current);
        }
        sustoTimerRef.current = window.setTimeout(() => {
          sustoTimerRef.current = null;
          humorEstavelRef.current = 'digitando';
          mudancaHumorEmRef.current = Date.now();
          setHumorTeclado('digitando');
        }, DURACAO_SUSTO_MS);
      }
    };

    const aoKeydown = (e: KeyboardEvent) => {
      if (ehCampoEditavel(e.target)) return;
      registrarTecla(e.key);
    };

    const bridge = obterBridgeTeclado();
    const unsubGlobal = bridge?.onTeclaGlobal?.((payload) => {
      if (typeof document !== 'undefined' && document.hasFocus()) return;
      registrarTecla(payload?.key);
    });

    const intervalo = window.setInterval(() => {
      const agora = Date.now();
      teclasRecentesRef.current = teclasRecentesRef.current.filter(
        (t) => agora - t <= JANELA_CPS_MS
      );

      const cpsAtual = Math.round(teclasRecentesRef.current.length / 2.5);
      if (cpsAtual !== ultimoCpsRef.current) {
        ultimoCpsRef.current = cpsAtual;
        setCps(cpsAtual);
      }

      if (sustoTimerRef.current !== null) {
        return;
      }

      let proximoHumor: MascoteHumor;
      if (cpsAtual >= cpsRapido) {
        estavaDormindoRef.current = false;
        proximoHumor = 'doidao';
      } else if (cpsAtual > 0) {
        estavaDormindoRef.current = false;
        proximoHumor = 'digitando';
      } else {
        const paradoHaMs = agora - ultimaTeclaEmRef.current;
        if (paradoHaMs >= tempoDormindoMs) {
          estavaDormindoRef.current = true;
          proximoHumor = 'dormindo';
        } else if (paradoHaMs >= tempoMorgadoMs) {
          proximoHumor = 'morgado';
        } else {
          proximoHumor = 'digitando';
        }
      }

      if (
        proximoHumor !== humorEstavelRef.current &&
        agora - mudancaHumorEmRef.current >= HISTERESE_HUMOR_MS
      ) {
        humorEstavelRef.current = proximoHumor;
        mudancaHumorEmRef.current = agora;
        setHumorTeclado(proximoHumor);
      }
    }, 500);

    window.addEventListener('keydown', aoKeydown, { passive: true });

    return () => {
      window.removeEventListener('keydown', aoKeydown);
      unsubGlobal?.();
      window.clearInterval(intervalo);
      if (sustoTimerRef.current !== null) {
        window.clearTimeout(sustoTimerRef.current);
        sustoTimerRef.current = null;
      }
    };
  }, [ativo, cpsRapido, minimizado, tempoDormindoMs, tempoMorgadoMs]);

  return { humorTeclado, cps };
}