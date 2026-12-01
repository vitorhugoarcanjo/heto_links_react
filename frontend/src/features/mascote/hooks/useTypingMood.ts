import { useCallback, useEffect, useRef, useState } from 'react';
import type { MascoteHumor } from '../types/mascote';

interface UseTypingMoodOptions {
  ativo: boolean;
  minimizado: boolean;
}

interface TeclaGlobalPayload {
  keycode?: number;
  ctrlKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
}

interface MouseGlobalPayload {
  moveu?: boolean;
}

interface MascoteDesktopBridge {
  onTeclaGlobal?: (callback: (payload: TeclaGlobalPayload) => void) => (() => void) | void;
  onMouseGlobal?: (callback: (payload: MouseGlobalPayload) => void) => (() => void) | void;
}

const TECLAS_IGNORADAS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'Tab',
  'Escape',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

const KEYCODES_IGNORADOS = new Set([57416, 57424]);

export function useTypingMood({ ativo, minimizado }: UseTypingMoodOptions) {
  const [humorTeclado, setHumorTeclado] = useState<MascoteHumor>('digitando');
  const [cps, setCps] = useState<number>(0);

  const timestampsRef = useRef<number[]>([]);
  const ultimaAtividadeRef = useRef<number>(Date.now());
  const humorRef = useRef<MascoteHumor>('digitando');
  const sustoTimeoutRef = useRef<number | null>(null);

  humorRef.current = humorTeclado;

  const ativarSusto = useCallback((duracaoMs = 1150) => {
    setHumorTeclado('susto');
    if (sustoTimeoutRef.current) {
      window.clearTimeout(sustoTimeoutRef.current);
    }
    sustoTimeoutRef.current = window.setTimeout(() => {
      setHumorTeclado('digitando');
    }, duracaoMs);
  }, []);

  const acordarPorAtividade = useCallback(
    (comSusto = false) => {
      ultimaAtividadeRef.current = Date.now();

      if (humorRef.current === 'dormindo' || humorRef.current === 'morgado') {
        if (comSusto) {
          ativarSusto(1100);
        } else {
          setHumorTeclado('digitando');
        }
      }
    },
    [ativarSusto]
  );

  useEffect(() => {
    if (!ativo || minimizado) return;

    const registrarPulso = (ctrlKey = false, altKey = false, metaKey = false) => {
      if (ctrlKey || altKey || metaKey) return;

      const agora = Date.now();
      timestampsRef.current.push(agora);
      ultimaAtividadeRef.current = agora;

      if (humorRef.current === 'dormindo') {
        ativarSusto(1200);
      }
    };

    const aoKeydownJanela = (e: KeyboardEvent) => {
      if (TECLAS_IGNORADAS.has(e.key)) return;
      registrarPulso(e.ctrlKey, e.altKey, e.metaKey);
    };

    const aoMouseMoveJanela = () => {
      acordarPorAtividade(true);
    };

    const aoPointerDownJanela = () => {
      acordarPorAtividade(false);
    };

    window.addEventListener('keydown', aoKeydownJanela, { passive: true });
    window.addEventListener('mousemove', aoMouseMoveJanela, { passive: true });
    window.addEventListener('pointerdown', aoPointerDownJanela, { passive: true });

    const bridge = (window as unknown as { mascoteDesktop?: MascoteDesktopBridge }).mascoteDesktop;
    const cancelarTecla = bridge?.onTeclaGlobal?.((ev) => {
      if (ev?.keycode && KEYCODES_IGNORADOS.has(ev.keycode)) return;
      registrarPulso(Boolean(ev?.ctrlKey), Boolean(ev?.altKey), Boolean(ev?.metaKey));
    });
    const cancelarMouse = bridge?.onMouseGlobal?.((ev) => {
      if (ev?.moveu) {
        acordarPorAtividade(true);
      }
    });

    const intervalo = window.setInterval(() => {
      const agora = Date.now();
      timestampsRef.current = timestampsRef.current.filter((t) => agora - t <= 2000);
      const velocidade = Number((timestampsRef.current.length / 2).toFixed(1));
      setCps(velocidade);

      if (humorRef.current === 'susto') return;

      if (velocidade >= 4.5) {
        setHumorTeclado('doidao');
        return;
      }

      if (velocidade > 0) {
        setHumorTeclado('digitando');
        return;
      }

      const tempoParado = agora - ultimaAtividadeRef.current;
      if (tempoParado >= 35000) {
        setHumorTeclado('dormindo');
      } else if (tempoParado >= 12000) {
        setHumorTeclado('morgado');
      } else {
        setHumorTeclado('digitando');
      }
    }, 400);

    return () => {
      window.removeEventListener('keydown', aoKeydownJanela);
      window.removeEventListener('mousemove', aoMouseMoveJanela);
      window.removeEventListener('pointerdown', aoPointerDownJanela);
      if (typeof cancelarTecla === 'function') cancelarTecla();
      if (typeof cancelarMouse === 'function') cancelarMouse();
      window.clearInterval(intervalo);
      if (sustoTimeoutRef.current) {
        window.clearTimeout(sustoTimeoutRef.current);
      }
    };
  }, [acordarPorAtividade, ativarSusto, ativo, minimizado]);

  return { humorTeclado, cps, acordarPorAtividade };
}