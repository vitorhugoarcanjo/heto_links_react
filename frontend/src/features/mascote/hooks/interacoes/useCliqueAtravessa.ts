// Caminho: frontend/src/features/mascote/hooks/interacoes/useCliqueAtravessa.ts
import { useEffect } from 'react';
import { ehAreaInterativaMascote } from '../../utils/areaInterativaMascote';

interface MascoteDesktopBridge {
  ignorarMouse?: (ignorar: boolean) => void;
}

const obterBridge = () =>
  (window as unknown as { mascoteDesktop?: MascoteDesktopBridge }).mascoteDesktop;

/**
 * No app desktop, deixa o clique atravessar a parte transparente da janela.
 * O mouse só é capturado quando está em cima do mascote.
 */
export function useCliqueAtravessa() {
  useEffect(() => {
    const bridge = obterBridge();
    if (!bridge?.ignorarMouse) return;

    let ignorando: boolean | null = null;
    const definir = (ignorar: boolean) => {
      if (ignorar === ignorando) return;
      ignorando = ignorar;
      bridge.ignorarMouse?.(ignorar);
    };

    const aoMover = (e: MouseEvent) => {
      // Durante um arraste (botão apertado) não muda nada
      if (e.buttons !== 0) return;
      definir(!ehAreaInterativaMascote(e.target));
    };

    window.addEventListener('mousemove', aoMover, { passive: true });
    return () => {
      window.removeEventListener('mousemove', aoMover);
      definir(false);
    };
  }, []);
}
