// Caminho: frontend/src/features/mascote/hooks/interacoes/useMovimentoArraste.ts
import { useEffect, useMemo } from 'react';
import type {
  MovimentoArraste,
  RefMovimento,
} from '../../personagens/glb/tiposRig';

/** Distância (px) a partir da qual o gesto vira "arraste" (igual ao arraste da janela) */
const LIMIAR_PX = 5;
/** Velocidade que vale 1 (px por segundo). Acima disso o valor é limitado a 1 */
const VELOCIDADE_REFERENCIA_PX_S = 800;
/** Quanto maior, mais rápido o valor acompanha o mouse (1/s) */
const SUAVIZACAO = 14;

/** Só o que precisamos do evento: serve para evento React e nativo */
interface PontoPointer {
  screenX: number;
  screenY: number;
  buttons: number;
}

export interface ControleMovimentoArraste {
  /** Ref estável lida pelo rig a cada quadro. Mudar o valor NÃO causa re-render */
  movimentoRef: RefMovimento;
  iniciarArraste: (e: PontoPointer) => void;
  moverArraste: (e: PontoPointer) => void;
  finalizarArraste: () => void;
}

const limitar = (v: number) =>
  Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0;

/**
 * Mede a velocidade do arraste do mascote (vx/vy de -1 a 1, suavizada).
 * Usa screenX/screenY, que funcionam na web e no Electron (onde a janela se move).
 * Convenção de tela: vx > 0 = direita, vy > 0 = para baixo.
 */
export function useMovimentoArraste(): ControleMovimentoArraste {
  const controle = useMemo<ControleMovimentoArraste>(() => {
    const movimento: MovimentoArraste = { ativo: false, vx: 0, vy: 0 };
    const movimentoRef: RefMovimento = { current: movimento };

    let segurando = false;
    let moveu = false;
    let inicioX = 0;
    let inicioY = 0;
    let ultimoX = 0;
    let ultimoY = 0;
    let acumX = 0;
    let acumY = 0;
    let ultimoQuadro = 0;
    let raf: number | null = null;

    function quadro(agora: number) {
      if (!segurando) {
        raf = null;
        return;
      }

      const dt = Math.min(Math.max((agora - ultimoQuadro) / 1000, 0), 0.05);
      ultimoQuadro = agora;

      if (dt > 0) {
        const alvoX = limitar(acumX / dt / VELOCIDADE_REFERENCIA_PX_S);
        const alvoY = limitar(acumY / dt / VELOCIDADE_REFERENCIA_PX_S);
        const k = 1 - Math.exp(-SUAVIZACAO * dt);
        movimento.vx = limitar(movimento.vx + (alvoX - movimento.vx) * k);
        movimento.vy = limitar(movimento.vy + (alvoY - movimento.vy) * k);
        acumX = 0;
        acumY = 0;
      }

      movimento.ativo = moveu;
      if (typeof requestAnimationFrame !== 'undefined') {
        raf = requestAnimationFrame(quadro);
      }
    }

    // Rede de segurança: soltar fora da janela ou perder o foco também encerra
    function aoSoltarGlobal() {
      finalizarArraste();
    }

    function iniciarArraste(e: PontoPointer) {
      if (segurando) return;
      if (!Number.isFinite(e.screenX) || !Number.isFinite(e.screenY)) return;

      segurando = true;
      moveu = false;
      inicioX = ultimoX = e.screenX;
      inicioY = ultimoY = e.screenY;
      acumX = 0;
      acumY = 0;
      movimento.ativo = false;
      movimento.vx = 0;
      movimento.vy = 0;
      ultimoQuadro = typeof performance !== 'undefined' ? performance.now() : Date.now();

      if (typeof window !== 'undefined') {
        window.addEventListener('pointerup', aoSoltarGlobal);
        window.addEventListener('pointercancel', aoSoltarGlobal);
        window.addEventListener('blur', aoSoltarGlobal);
      }

      if (typeof requestAnimationFrame !== 'undefined') {
        raf = requestAnimationFrame(quadro);
      }
    }

    function moverArraste(e: PontoPointer) {
      if (!segurando) return;
      if (e.buttons === 0) {
        finalizarArraste();
        return;
      }
      if (!Number.isFinite(e.screenX) || !Number.isFinite(e.screenY)) return;

      acumX += e.screenX - ultimoX;
      acumY += e.screenY - ultimoY;
      ultimoX = e.screenX;
      ultimoY = e.screenY;

      if (
        !moveu &&
        Math.hypot(e.screenX - inicioX, e.screenY - inicioY) >= LIMIAR_PX
      ) {
        moveu = true;
      }
    }

    function finalizarArraste() {
      if (typeof window !== 'undefined') {
        window.removeEventListener('pointerup', aoSoltarGlobal);
        window.removeEventListener('pointercancel', aoSoltarGlobal);
        window.removeEventListener('blur', aoSoltarGlobal);
      }
      if (raf !== null && typeof cancelAnimationFrame !== 'undefined') {
        cancelAnimationFrame(raf);
        raf = null;
      }
      segurando = false;
      moveu = false;
      acumX = 0;
      acumY = 0;
      movimento.ativo = false;
      movimento.vx = 0;
      movimento.vy = 0;
    }

    return { movimentoRef, iniciarArraste, moverArraste, finalizarArraste };
  }, []);

  useEffect(() => controle.finalizarArraste, [controle]);

  return controle;
}