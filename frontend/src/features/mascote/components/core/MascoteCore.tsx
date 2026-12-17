// Caminho: frontend/src/features/mascote/components/core/MascoteCore.tsx
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type FC,
  type ReactNode,
  type RefObject,
} from 'react';
import type * as THREE from 'three';
import { MascoteContext, type MascoteCoreContextValue } from './MascoteContext';
import { normalizarCapacidades } from './MascoteController';
import { useMascoteEstado } from './hooks/useMascoteEstado';
import { useMascoteAnimacao } from './hooks/useMascoteAnimacao';
import type {
  MascoteCapacidades,
  MascoteHumor,
  MascoteIaContexto,
  MascoteOlhar,
} from './tipos/MascoteEstado';
import type {
  MascoteEvento,
  MascoteEventoListener,
} from './tipos/MascoteEventos';
import type { MascoteController } from './tipos/MascoteControllerTypes';

export interface MascoteCoreProps {
  personagemId?: string;
  humor: MascoteHumor;
  falando?: boolean;
  olhar: MascoteOlhar;
  forma?: string;
  energia?: number;
  iaContexto?: MascoteIaContexto;
  capacidades?: MascoteCapacidades;
  controller?: MascoteController | null;
  raizRef?: RefObject<THREE.Group | null>;
  escalaBase?: number;
  posicaoBaseY?: number;
  aplicarCinematicaNaRaiz?: boolean;
  onEvento?: MascoteEventoListener;
  children?: ReactNode;
}

/**
 * Núcleo compartilhado do sistema de mascotes.
 * Gerencia estado comportamental, capacidades, eventos e cinemática genérica,
 * sem depender da anatomia ou identidade visual de nenhum personagem.
 */
export const MascoteCore: FC<MascoteCoreProps> = ({
  personagemId,
  humor,
  falando = false,
  olhar,
  forma,
  energia,
  iaContexto,
  capacidades,
  controller,
  raizRef,
  escalaBase = 1,
  posicaoBaseY = 0,
  aplicarCinematicaNaRaiz = true,
  onEvento,
  children,
}) => {
  const controllersRegistradosRef = useRef<Set<MascoteController>>(new Set());
  const listenersRef = useRef<Set<MascoteEventoListener>>(new Set());

  const estado = useMascoteEstado({
    personagemId,
    humor,
    falando,
    olhar,
    forma,
    energia,
    iaContexto,
  });

  const capacidadesNormalizadas = useMemo(
    () =>
      normalizarCapacidades({
        ...controller?.capacidades,
        ...capacidades,
      }),
    [capacidades, controller?.capacidades]
  );

  const emitirEvento = useCallback(
    (evento: MascoteEvento) => {
      controller?.executarEvento?.(evento);
      for (const ctrl of controllersRegistradosRef.current) {
        ctrl.executarEvento?.(evento);
      }
      onEvento?.(evento);
      for (const listener of listenersRef.current) {
        listener(evento);
      }
    },
    [controller, onEvento]
  );

  const inscreverEventos = useCallback((listener: MascoteEventoListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const registrarController = useCallback(
    (ctrl: MascoteController | null) => {
      if (!ctrl) return () => {};
      controllersRegistradosRef.current.add(ctrl);
      ctrl.atualizarEstado(estado);
      return () => {
        controllersRegistradosRef.current.delete(ctrl);
        ctrl.destruir?.();
      };
    },
    [estado]
  );

  useEffect(() => {
    return () => {
      controller?.destruir?.();
    };
  }, [controller]);

  const handleEventoAnimacao = useCallback(
    (ev: MascoteEvento) => {
      onEvento?.(ev);
      for (const listener of listenersRef.current) {
        listener(ev);
      }
    },
    [onEvento]
  );

  useMascoteAnimacao({
    estado,
    capacidades: capacidadesNormalizadas,
    raizRef,
    controller,
    extraControllersRef: controllersRegistradosRef,
    escalaBase,
    posicaoBaseY,
    aplicarCinematicaNaRaiz,
    onEvento: handleEventoAnimacao,
  });

  const contextoValor = useMemo<MascoteCoreContextValue>(
    () => ({
      estado,
      capacidades: capacidadesNormalizadas,
      registrarController,
      emitirEvento,
      inscreverEventos,
    }),
    [
      capacidadesNormalizadas,
      emitirEvento,
      estado,
      inscreverEventos,
      registrarController,
    ]
  );

  return (
    <MascoteContext.Provider value={contextoValor}>
      {children}
    </MascoteContext.Provider>
  );
};