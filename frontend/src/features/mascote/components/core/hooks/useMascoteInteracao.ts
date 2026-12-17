// Caminho: frontend/src/features/mascote/components/core/hooks/useMascoteInteracao.ts
import { useCallback, useEffect, useRef } from 'react';
import { useMascoteCoreContext } from '../MascoteContext';
import type {
  MascoteEvento,
  MascoteEventoListener,
} from '../tipos/MascoteEventos';

export interface UseMascoteInteracaoOptions {
  onEvento?: MascoteEventoListener;
}

export function useMascoteInteracao(options?: UseMascoteInteracaoOptions) {
  const ctx = useMascoteCoreContext();
  const listenersLocaisRef = useRef<Set<MascoteEventoListener>>(new Set());

  useEffect(() => {
    const cb = options?.onEvento;
    if (!cb) return;

    if (ctx) {
      return ctx.inscreverEventos(cb);
    }

    const listeners = listenersLocaisRef.current;
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  }, [ctx, options?.onEvento]);

  const emitirEvento = useCallback(
    (evento: MascoteEvento) => {
      if (ctx) {
        ctx.emitirEvento(evento);
        return;
      }
      for (const listener of listenersLocaisRef.current) {
        listener(evento);
      }
    },
    [ctx]
  );

  const dispararAnimacao = useCallback(
    (animacao: string, duracaoMs?: number) => {
      emitirEvento({
        tipo: 'comando:animar',
        animacao,
        duracaoMs,
      });
    },
    [emitirEvento]
  );

  return {
    emitirEvento,
    dispararAnimacao,
  };
}