// Caminho: frontend/src/features/mascote/hooks/interacoes/useDraggablePosition.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MascotePosicao } from '../../types/mascote';

interface BridgeDesktop {
  isDesktop?: boolean;
  isDesktopMascote?: boolean;
  moverJanela?: (deltaX: number, deltaY: number) => void;
  dragStart?: (screenX: number, screenY: number) => void;
  dragMove?: (screenX: number, screenY: number) => void;
  dragEnd?: () => void;
}

interface UseDraggablePositionOptions {
  posicaoSalva: MascotePosicao | null;
  onSalvarPosicao: (pos: MascotePosicao) => void;
  margem?: number;
}

const obterBridgeDesktop = (): BridgeDesktop | undefined => {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { mascoteDesktop?: BridgeDesktop }).mascoteDesktop;
};

function clampPosicao(
  x: number,
  y: number,
  largura: number,
  altura: number,
  margem: number
): MascotePosicao {
  if (typeof window === 'undefined') {
    return {
      x: Number.isFinite(x) ? x : margem,
      y: Number.isFinite(y) ? y : margem,
    };
  }
  const safeX = Number.isFinite(x) ? x : margem;
  const safeY = Number.isFinite(y) ? y : margem;
  const maxX = Math.max(margem, window.innerWidth - largura - margem);
  const maxY = Math.max(margem, window.innerHeight - altura - margem);
  return {
    x: Math.min(Math.max(margem, safeX), maxX),
    y: Math.min(Math.max(margem, safeY), maxY),
  };
}

export function useDraggablePosition({
  posicaoSalva,
  onSalvarPosicao,
  margem = 10,
}: UseDraggablePositionOptions) {
  const elementoRef = useRef<HTMLDivElement | null>(null);
  const salvarRef = useRef(onSalvarPosicao);
  const resetMoveuTimerRef = useRef<number | null>(null);

  const [posicao, setPosicao] = useState<MascotePosicao | null>(posicaoSalva);
  const [arrastando, setArrastando] = useState(false);

  const bridge = obterBridgeDesktop();
  const modoDesktop = Boolean(bridge?.isDesktopMascote || bridge?.isDesktop);

  useEffect(() => {
    salvarRef.current = onSalvarPosicao;
  }, [onSalvarPosicao]);

  useEffect(() => {
    return () => {
      if (resetMoveuTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(resetMoveuTimerRef.current);
        resetMoveuTimerRef.current = null;
      }
    };
  }, []);

  const estadoArrasteRef = useRef<{
    ativo: boolean;
    moveuDeFato: boolean;
    pointerId: number | null;
    offsetX: number;
    offsetY: number;
    lastScreenX: number;
    lastScreenY: number;
    atual: MascotePosicao;
  }>({
    ativo: false,
    moveuDeFato: false,
    pointerId: null,
    offsetX: 0,
    offsetY: 0,
    lastScreenX: 0,
    lastScreenY: 0,
    atual: posicaoSalva ?? { x: 0, y: 0 },
  });

  useEffect(() => {
    if (!estadoArrasteRef.current.ativo) {
      setPosicao(posicaoSalva);
      if (posicaoSalva) {
        estadoArrasteRef.current.atual = posicaoSalva;
      }
    }
  }, [posicaoSalva]);

  const ajustarParaJanela = useCallback(() => {
    if (modoDesktop || typeof window === 'undefined') return;
    const el = elementoRef.current;
    const atual = estadoArrasteRef.current.atual;
    if (!el || (!posicaoSalva && !atual.x && !atual.y)) return;
    const rect = el.getBoundingClientRect();
    const clamped = clampPosicao(atual.x, atual.y, rect.width, rect.height, margem);
    estadoArrasteRef.current.atual = clamped;
    setPosicao(clamped);
    salvarRef.current(clamped);
  }, [margem, modoDesktop, posicaoSalva]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.addEventListener('resize', ajustarParaJanela);
    return () => window.removeEventListener('resize', ajustarParaJanela);
  }, [ajustarParaJanela]);

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.target as HTMLElement;
    if (target.closest('button, input, label, .mascote-acoes, .mascote-modal-backdrop')) {
      return;
    }

    const el = elementoRef.current;
    if (!el) return;

    if (resetMoveuTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(resetMoveuTimerRef.current);
      resetMoveuTimerRef.current = null;
    }

    const rect = el.getBoundingClientRect();
    const baseX = posicao ? posicao.x : rect.left;
    const baseY = posicao ? posicao.y : rect.top;

    estadoArrasteRef.current = {
      ativo: true,
      moveuDeFato: false,
      pointerId: e.pointerId,
      offsetX: e.clientX - baseX,
      offsetY: e.clientY - baseY,
      lastScreenX: e.screenX,
      lastScreenY: e.screenY,
      atual: { x: baseX, y: baseY },
    };

    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // ignora erro de captura
    }

    setArrastando(true);

    if (modoDesktop) {
      bridge?.dragStart?.(e.screenX, e.screenY);
    } else if (!posicao) {
      setPosicao({ x: baseX, y: baseY });
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const st = estadoArrasteRef.current;
    if (!st.ativo || st.pointerId !== e.pointerId) return;

    if (modoDesktop) {
      const dx = e.screenX - st.lastScreenX;
      const dy = e.screenY - st.lastScreenY;
      if (Math.abs(dx) >= 1 || Math.abs(dy) >= 1) {
        st.moveuDeFato = true;
        st.lastScreenX = e.screenX;
        st.lastScreenY = e.screenY;
        if (bridge?.moverJanela) {
          bridge.moverJanela(dx, dy);
        } else {
          bridge?.dragMove?.(e.screenX, e.screenY);
        }
      }
      return;
    }

    const el = elementoRef.current;
    const rect = el ? el.getBoundingClientRect() : { width: 180, height: 180 };
    const clamped = clampPosicao(
      e.clientX - st.offsetX,
      e.clientY - st.offsetY,
      rect.width,
      rect.height,
      margem
    );

    if (Math.abs(clamped.x - st.atual.x) > 3 || Math.abs(clamped.y - st.atual.y) > 3) {
      st.moveuDeFato = true;
    }

    st.atual = clamped;
    setPosicao(clamped);
  };

  const finalizarArraste = (e: React.PointerEvent<HTMLElement>) => {
    const st = estadoArrasteRef.current;
    if (!st.ativo || st.pointerId !== e.pointerId) return;

    const el = elementoRef.current;
    if (el) {
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        // ignora erro ao soltar captura
      }
    }

    const moveu = st.moveuDeFato;
    const finalPos = st.atual;

    st.ativo = false;
    st.pointerId = null;
    setArrastando(false);

    if (modoDesktop) {
      bridge?.dragEnd?.();
    } else if (moveu) {
      salvarRef.current(finalPos);
    }

    if (typeof window !== 'undefined') {
      resetMoveuTimerRef.current = window.setTimeout(() => {
        estadoArrasteRef.current.moveuDeFato = false;
        resetMoveuTimerRef.current = null;
      }, 50);
    } else {
      estadoArrasteRef.current.moveuDeFato = false;
    }
  };

  const foiArrastado = () => estadoArrasteRef.current.moveuDeFato;

  return {
    elementoRef,
    posicao,
    modoDesktop,
    arrastando,
    onPointerDown,
    onPointerMove,
    onPointerUp: finalizarArraste,
    onPointerCancel: finalizarArraste,
    foiArrastado,
  };
}