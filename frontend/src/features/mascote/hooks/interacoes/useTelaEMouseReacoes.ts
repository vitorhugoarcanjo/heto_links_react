// frontend/src/features/mascote/hooks/interacoes/useTelaEMouseReacoes.ts
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { MascoteHumor, MascoteRajadaTipo } from '../../types/mascote';

interface MouseGlobalPayload {
  x?: number;
  y?: number;
  dx?: number;
  dy?: number;
  olharX?: number;
  olharY?: number;
  moveu?: boolean;
}

interface CliqueGlobalPayload {
  button: number;
  x: number;
  y: number;
  dentro: boolean;
  relX: number;
  relY: number;
}

interface MascoteDesktopBridge {
  onMouseGlobal?: (cb: (payload: MouseGlobalPayload) => void) => () => void;
  onCliqueGlobal?: (cb: (payload: CliqueGlobalPayload) => void) => () => void;
}

const obterBridge = () =>
  (window as unknown as { mascoteDesktop?: MascoteDesktopBridge }).mascoteDesktop;

const limitar = (valor: number) => {
  if (!Number.isFinite(valor)) return 0;
  return Math.max(-1, Math.min(1, valor));
};

export interface UseTelaEMouseReacoesParams {
  ativo: boolean;
  minimizado: boolean;
  elementoRef: RefObject<HTMLElement | null>;
  larguraFallback?: number;
  alturaFallback?: number;
  onAcordar: (duracaoMs?: number) => void;
  onHumorInteracao: (humor: MascoteHumor, duracaoMs: number) => void;
  onRajada: (tipo: MascoteRajadaTipo) => void;
  onPulso: () => void;
  onVariarFrase: () => void;
}

export function useTelaEMouseReacoes({
  ativo,
  minimizado,
  elementoRef,
  larguraFallback = 300,
  alturaFallback = 285,
  onAcordar,
  onHumorInteracao,
  onRajada,
  onPulso,
  onVariarFrase,
}: UseTelaEMouseReacoesParams) {
  const [olhar, setOlhar] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const ultimoOlharRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const cliquesForaRef = useRef<number[]>([]);
  const inversoesMouseRef = useRef<number[]>([]);
  const ultimaDirXRef = useRef<number>(0);
  const zonzoLivreEmRef = useRef<number>(0);

  const atualizarOlharSeguro = useCallback((nx: number, ny: number) => {
    const x = Number(limitar(nx).toFixed(2));
    const y = Number(limitar(ny).toFixed(2));
    const prev = ultimoOlharRef.current;
    if (Math.abs(x - prev.x) < 0.02 && Math.abs(y - prev.y) < 0.02) {
      return;
    }
    ultimoOlharRef.current = { x, y };
    setOlhar({ x, y });
  }, []);

  useEffect(() => {
    if (!ativo || minimizado) {
      cliquesForaRef.current = [];
      inversoesMouseRef.current = [];
      ultimaDirXRef.current = 0;
      ultimoOlharRef.current = { x: 0, y: 0 };
      setOlhar({ x: 0, y: 0 });
    }
  }, [ativo, minimizado]);

  const registrarMovimentoMouse = useCallback(
    (dx: number, olharX: number, olharY: number, moveu: boolean) => {
      atualizarOlharSeguro(olharX, olharY);
      if (!moveu) return;

      onAcordar(2200);

      const agora = Date.now();
      const dxSeguro = Number.isFinite(dx) ? dx : 0;
      const dirX = Math.abs(dxSeguro) >= 18 ? Math.sign(dxSeguro) : 0;

      if (dirX !== 0 && ultimaDirXRef.current !== 0 && dirX !== ultimaDirXRef.current) {
        inversoesMouseRef.current.push(agora);
      }
      if (dirX !== 0) {
        ultimaDirXRef.current = dirX;
      }

      inversoesMouseRef.current = inversoesMouseRef.current.filter(
        (t) => agora - t <= 1000
      );

      if (inversoesMouseRef.current.length >= 4 && agora >= zonzoLivreEmRef.current) {
        inversoesMouseRef.current = [];
        zonzoLivreEmRef.current = agora + 5000;
        onVariarFrase();
        onHumorInteracao('zonzo', 2600);
      }
    },
    [atualizarOlharSeguro, onAcordar, onHumorInteracao, onVariarFrase]
  );

  // Movimento do mouse (Electron global ou janela web)
  useEffect(() => {
    if (!ativo || minimizado) return;

    const bridge = obterBridge();
    if (bridge?.onMouseGlobal) {
      return bridge.onMouseGlobal((payload) => {
        registrarMovimentoMouse(
          payload.dx ?? 0,
          payload.olharX ?? 0,
          payload.olharY ?? 0,
          Boolean(payload.moveu)
        );
      });
    }

    let ultimoClientX: number | null = null;
    const aoMouseMoveWeb = (e: MouseEvent) => {
      const rect = elementoRef.current?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
      const ox = limitar((e.clientX - cx) / 220);
      const oy = limitar((e.clientY - cy) / 220);
      const dx = ultimoClientX === null ? 0 : e.clientX - ultimoClientX;
      ultimoClientX = e.clientX;
      registrarMovimentoMouse(dx, ox, oy, true);
    };

    window.addEventListener('mousemove', aoMouseMoveWeb, { passive: true });
    return () => window.removeEventListener('mousemove', aoMouseMoveWeb);
  }, [ativo, elementoRef, minimizado, registrarMovimentoMouse]);

  // Cliques na tela fora do boneco (Electron global + clique fora no modo web)
  useEffect(() => {
    if (!ativo || minimizado) return;

    const processarCliqueFora = (button: number, relX: number, relY: number) => {
      const agora = Date.now();
      cliquesForaRef.current = cliquesForaRef.current.filter(
        (t) => agora - t <= 1500
      );
      cliquesForaRef.current.push(agora);

      onAcordar(2000);

      const largura = window.innerWidth || larguraFallback;
      const altura = window.innerHeight || alturaFallback;
      atualizarOlharSeguro((relX - largura / 2) / 240, (relY - altura / 2) / 240);

      if (button === 2) {
        onHumorInteracao('pensando', 1300);
        return;
      }

      if (cliquesForaRef.current.length >= 6) {
        cliquesForaRef.current = [];
        onVariarFrase();
        onHumorInteracao('animado', 1800);
        onRajada('confete');
        onPulso();
      }
    };

    const bridge = obterBridge();
    if (bridge?.onCliqueGlobal) {
      return bridge.onCliqueGlobal((payload) => {
        if (payload.dentro) return;
        processarCliqueFora(payload.button, payload.relX, payload.relY);
      });
    }

    const aoPointerDownForaWeb = (e: PointerEvent) => {
      const alvo = e.target as Node | null;
      if (elementoRef.current && alvo && elementoRef.current.contains(alvo)) {
        return;
      }
      processarCliqueFora(e.button, e.clientX, e.clientY);
    };

    window.addEventListener('pointerdown', aoPointerDownForaWeb, { passive: true });
    return () => window.removeEventListener('pointerdown', aoPointerDownForaWeb);
  }, [
    alturaFallback,
    ativo,
    atualizarOlharSeguro,
    elementoRef,
    larguraFallback,
    minimizado,
    onAcordar,
    onHumorInteracao,
    onPulso,
    onRajada,
    onVariarFrase,
  ]);

  return { olhar, setOlhar };
}