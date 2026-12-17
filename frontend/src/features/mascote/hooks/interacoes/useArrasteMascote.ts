// Caminho: frontend/src/features/mascote/hooks/interacoes/useArrasteMascote.ts
import { useCallback, useRef, useState } from 'react';
import type React from 'react';
import type { MascotePosicao } from '../../types/mascote';
import { useDraggablePosition } from './useDraggablePosition';
import { useMovimentoArraste } from './useMovimentoArraste';

interface MascoteDesktopBridge {
  moverJanela?: (deltaX: number, deltaY: number) => void;
}

const obterBridge = () =>
  typeof window === 'undefined'
    ? undefined
    : (window as unknown as { mascoteDesktop?: MascoteDesktopBridge }).mascoteDesktop;

export function useArrasteMascote(
  posicaoSalva: MascotePosicao | null | undefined,
  onSalvarPosicao: (pos: MascotePosicao) => void,
  onAcordar: (ms?: number) => void
) {
  const [arrastandoJanela, setArrastandoJanela] = useState(false);
  const dragJanelaRef = useRef({
    ativo: false,
    moveu: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    bloqueioCliqueAte: 0,
  });

  const web = useDraggablePosition({
    posicaoSalva: posicaoSalva ?? null,
    onSalvarPosicao,
  });
  const { movimentoRef, iniciarArraste, moverArraste, finalizarArraste } =
    useMovimentoArraste();

  const onPointerDownJanela = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo?.closest('button, a, [data-mascote-bloqueia-drag="true"]')) {
        return;
      }
      onAcordar(2400);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignora erro de captura
      }
      dragJanelaRef.current = {
        ativo: true,
        moveu: false,
        startX: e.screenX,
        startY: e.screenY,
        lastX: e.screenX,
        lastY: e.screenY,
        bloqueioCliqueAte: 0,
      };
      setArrastandoJanela(true);
    },
    [onAcordar]
  );

  const encerrarArrasteJanela = useCallback(() => {
    const st = dragJanelaRef.current;
    if (!st.ativo) return;
    if (st.moveu) st.bloqueioCliqueAte = Date.now() + 180;
    st.ativo = false;
    setArrastandoJanela(false);
    window.setTimeout(() => {
      dragJanelaRef.current.moveu = false;
    }, 50);
  }, []);

  const onPointerMoveJanela = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const st = dragJanelaRef.current;
      if (!st.ativo) return;
      if (e.buttons === 0) {
        encerrarArrasteJanela();
        return;
      }
      if (!st.moveu && Math.hypot(e.screenX - st.startX, e.screenY - st.startY) < 5) {
        return;
      }
      st.moveu = true;
      const dx = Math.round(e.screenX - st.lastX);
      const dy = Math.round(e.screenY - st.lastY);
      if (dx !== 0 || dy !== 0) {
        st.lastX += dx;
        st.lastY += dy;
        obterBridge()?.moverJanela?.(dx, dy);
      }
    },
    [encerrarArrasteJanela]
  );

  const onPointerUpJanela = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          // ignora se já solto
        }
      }
      encerrarArrasteJanela();
    },
    [encerrarArrasteJanela]
  );

  const foiArrastadoJanela = useCallback(() => {
    const st = dragJanelaRef.current;
    return st.moveu || Date.now() < st.bloqueioCliqueAte;
  }, []);

  return {
    elementoRef: web.elementoRef,
    posicao: web.posicao,
    modoDesktop: web.modoDesktop,
    movimentoRef,
    iniciarArraste,
    moverArraste,
    finalizarArraste,
    arrastando: web.modoDesktop ? arrastandoJanela : web.arrastando,
    foiArrastado: web.modoDesktop ? foiArrastadoJanela : web.foiArrastado,
    onPointerDown: web.modoDesktop ? onPointerDownJanela : web.onPointerDown,
    onPointerMove: web.modoDesktop ? onPointerMoveJanela : web.onPointerMove,
    onPointerUp: web.modoDesktop ? onPointerUpJanela : web.onPointerUp,
    onPointerCancel: web.modoDesktop ? onPointerUpJanela : web.onPointerCancel,
  };
}