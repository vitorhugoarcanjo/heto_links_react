// Caminho: frontend/src/features/mascote/components/rig/useMascotController.ts
import { useMemo, type MutableRefObject } from 'react';
import { useMascoteEstado } from '../core/hooks/useMascoteEstado';
import { useMascoteAnimacao } from '../core/hooks/useMascoteAnimacao';
import { useRigHumanoideController } from './useRigHumanoideController';
import type { MascotControlInput, RigAnimationTargets } from './types';

/**
 * Hook de compatibilidade para consumidores legados do RigBase/MascoteRosto.
 * Delega integralmente para o MascoteCore + useRigHumanoideController sem duplicar lógica.
 */
export function useMascotController(
  targetsRef: MutableRefObject<RigAnimationTargets>,
  input: MascotControlInput
): void {
  const estado = useMascoteEstado({
    personagemId: input.iaContexto?.personagemId,
    humor: input.humor,
    falando: input.falando,
    olhar: input.olhar,
    forma: input.iaContexto?.formaAtiva,
    iaContexto: input.iaContexto,
  });

  const controller = useRigHumanoideController(targetsRef, {
    estiloSobrancelha: input.estiloSobrancelha,
    temRostoExpressoes: input.temRostoExpressoes,
    proporcoesRosto: input.proporcoesRosto,
  });

  const raizRef = useMemo(
    () => ({
      get current() {
        return targetsRef.current.root;
      },
    }),
    [targetsRef]
  );

  useMascoteAnimacao({
    estado,
    capacidades: controller.capacidades,
    raizRef,
    controller,
    escalaBase: 1.04,
    posicaoBaseY: 0.05,
    aplicarCinematicaNaRaiz: true,
  });
}