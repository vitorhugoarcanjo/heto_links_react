// Caminho: frontend/src/features/mascote/hooks/interacoes/useHitTestBoneco.ts
import { useCallback, useEffect, useRef, type RefObject } from 'react';

const SELETOR_PALCO = '[data-mascote-palco="true"]';
/** Folga (px CSS) ao redor do desenho: facilita pegar bordas finas (dedos, orelhas, cabelo). */
const RAIO_TOLERANCIA_PX = 3;
/** Alpha mínimo (0-255) para considerar o pixel "boneco". */
const ALPHA_MINIMO = 20;
/** O boneco anima sem o mouse mexer, então revalida enquanto o ponteiro está parado. */
const REVALIDAR_MS = 100;

interface UseHitTestBonecoParams {
  ativo: boolean;
  elementoRef: RefObject<HTMLElement | null>;
}

/**
 * Faz só os pixels realmente desenhados do boneco capturarem o mouse.
 *
 * - Mouse: liga/desliga `pointer-events` do palco via data-mascote-hit.
 *   Fora do desenho o clique atravessa para o que estiver embaixo.
 * - Qualquer ponteiro: `pontoSobreBoneco` serve de guarda no pointerdown.
 *
 * Requer `preserveDrawingBuffer: true` no <Canvas>, senão o buffer vem vazio.
 */
export function useHitTestBoneco({ ativo, elementoRef }: UseHitTestBonecoParams) {
  const scratchRef = useRef<{
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
  } | null>(null);

  const obterScratch = useCallback(() => {
    if (scratchRef.current) return scratchRef.current;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    scratchRef.current = { canvas, ctx };
    return scratchRef.current;
  }, []);

  const pontoSobreBoneco = useCallback(
    (clientX: number, clientY: number): boolean => {
      const palco = elementoRef.current?.querySelector<HTMLElement>(SELETOR_PALCO);
      if (!palco) return false;

      const canvas = palco.querySelector('canvas');

      // Sem WebGL: o fallback é um card 2D, então vale a caixa dele.
      if (!canvas) {
        const r = palco.getBoundingClientRect();
        return (
          clientX >= r.left &&
          clientX <= r.right &&
          clientY >= r.top &&
          clientY <= r.bottom
        );
      }

      // getBoundingClientRect já considera scale/translate do CSS (hover, pulso).
      const r = canvas.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;

      const x = clientX - r.left;
      const y = clientY - r.top;
      if (
        x < -RAIO_TOLERANCIA_PX ||
        y < -RAIO_TOLERANCIA_PX ||
        x > r.width + RAIO_TOLERANCIA_PX ||
        y > r.height + RAIO_TOLERANCIA_PX
      ) {
        return false;
      }

      // CSS px -> pixels reais do drawing buffer (DPR, scale).
      const escX = canvas.width / r.width;
      const escY = canvas.height / r.height;
      const cx = Math.round(x * escX);
      const cy = Math.round(y * escY);
      const rx = Math.max(1, Math.round(RAIO_TOLERANCIA_PX * escX));
      const ry = Math.max(1, Math.round(RAIO_TOLERANCIA_PX * escY));

      const x0 = Math.max(0, cx - rx);
      const y0 = Math.max(0, cy - ry);
      const x1 = Math.min(canvas.width, cx + rx + 1);
      const y1 = Math.min(canvas.height, cy + ry + 1);
      const w = x1 - x0;
      const h = y1 - y0;
      if (w <= 0 || h <= 0) return false;

      const scratch = obterScratch();
      if (!scratch) return true; // sem 2D: não bloqueia o usuário

      const { canvas: sc, ctx } = scratch;
      if (sc.width !== w || sc.height !== h) {
        sc.width = w; // redimensionar já limpa
        sc.height = h;
      } else {
        ctx.clearRect(0, 0, w, h);
      }

      try {
        ctx.drawImage(canvas, x0, y0, w, h, 0, 0, w, h);
        const dados = ctx.getImageData(0, 0, w, h).data;
        for (let i = 3; i < dados.length; i += 4) {
          if (dados[i] >= ALPHA_MINIMO) return true;
        }
        return false;
      } catch {
        return true; // canvas "tainted" etc.: prefere não travar o clique
      }
    },
    [elementoRef, obterScratch]
  );

  useEffect(() => {
    if (!ativo || typeof window === 'undefined') return;

    let ultimo: { x: number; y: number } | null = null;
    let pressionado = false;
    let raf = 0;

    const aplicar = (sobre: boolean) => {
      const palco = elementoRef.current?.querySelector<HTMLElement>(SELETOR_PALCO);
      if (!palco) return;
      const valor = sobre ? 'true' : 'false';
      if (palco.dataset.mascoteHit !== valor) palco.dataset.mascoteHit = valor;
    };

    const avaliar = () => {
      raf = 0;
      if (!ultimo || pressionado) return;
      aplicar(pontoSobreBoneco(ultimo.x, ultimo.y));
    };

    const aoMover = (e: PointerEvent) => {
      // Botão apertado = arraste em curso: mantém o estado travado.
      if (e.buttons !== 0 || e.pointerType === 'touch') return;
      ultimo = { x: e.clientX, y: e.clientY };
      if (!raf) raf = requestAnimationFrame(avaliar);
    };

    const aoApertar = () => {
      pressionado = true;
    };
    const aoSoltar = () => {
      pressionado = false;
    };
    const aoSairDaJanela = () => {
      ultimo = null;
      aplicar(false);
    };

    window.addEventListener('pointermove', aoMover, { passive: true });
    window.addEventListener('pointerdown', aoApertar, true);
    window.addEventListener('pointerup', aoSoltar, true);
    window.addEventListener('pointercancel', aoSoltar, true);
    document.documentElement.addEventListener('mouseleave', aoSairDaJanela);

    const timer = window.setInterval(() => {
      if (ultimo && !pressionado && !document.hidden) avaliar();
    }, REVALIDAR_MS);

    return () => {
      window.removeEventListener('pointermove', aoMover);
      window.removeEventListener('pointerdown', aoApertar, true);
      window.removeEventListener('pointerup', aoSoltar, true);
      window.removeEventListener('pointercancel', aoSoltar, true);
      document.documentElement.removeEventListener('mouseleave', aoSairDaJanela);
      window.clearInterval(timer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ativo, elementoRef, pontoSobreBoneco]);

  return { pontoSobreBoneco };
}
