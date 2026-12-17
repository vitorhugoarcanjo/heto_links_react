// Caminho: frontend/src/features/mascote/hooks/interacoes/useFocoMascote.ts
import { useCallback, useEffect, useState, type RefObject } from 'react';
import { ehAreaInterativaMascote } from '../../utils/areaInterativaMascote';

interface CliqueGlobalPayload {
  button: number;
  x: number;
  y: number;
  dentro: boolean;
  relX: number;
  relY: number;
}

interface MascoteDesktopBridge {
  onCliqueGlobal?: (cb: (payload: CliqueGlobalPayload) => void) => () => void;
}

const obterBridge = () =>
  typeof window === 'undefined'
    ? undefined
    : (window as unknown as { mascoteDesktop?: MascoteDesktopBridge }).mascoteDesktop;

export interface UseFocoMascoteParams {
  ativo: boolean;
  minimizado: boolean;
  elementoRef: RefObject<HTMLElement | null>;
}

export function useFocoMascote({
  ativo,
  minimizado,
  elementoRef,
}: UseFocoMascoteParams) {
  const [controlesAtivos, setControlesAtivos] = useState(false);

  const ativarControles = useCallback(() => {
    setControlesAtivos(true);
  }, []);

  const desativarControles = useCallback(() => {
    setControlesAtivos(false);
  }, []);

  useEffect(() => {
    if (!ativo || minimizado) {
      setControlesAtivos(false);
    }
  }, [ativo, minimizado]);

  useEffect(() => {
    if (!ativo || minimizado || !controlesAtivos) return;

    const bridge = obterBridge();
    if (bridge?.onCliqueGlobal) {
      return bridge.onCliqueGlobal((payload) => {
        // Área transparente da janela também conta como "fora"
        const noMascote =
          payload.dentro &&
          ehAreaInterativaMascote(
            document.elementFromPoint(payload.relX, payload.relY)
          );
        if (!noMascote) {
          setControlesAtivos(false);
        }
      });
    }

    const aoPointerDownFora = (e: PointerEvent) => {
      const alvo = e.target as Node | null;
      if (elementoRef.current && alvo && elementoRef.current.contains(alvo)) {
        return;
      }
      setControlesAtivos(false);
    };

    window.addEventListener('pointerdown', aoPointerDownFora, { passive: true });
    return () => window.removeEventListener('pointerdown', aoPointerDownFora);
  }, [ativo, controlesAtivos, elementoRef, minimizado]);

  return {
    controlesAtivos,
    ativarControles,
    desativarControles,
  };
}