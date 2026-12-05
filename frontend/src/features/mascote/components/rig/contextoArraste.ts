// Caminho: frontend/src/features/mascote/components/rig/contextoArraste.ts
import { createContext } from 'react';
import type { RefMovimento } from '../../personagens/glb/tiposRig';

/** 'bater' = bate os braços como asas; 'voar' = postura de voo (braços para trás, corpo inclinado) */
export type EstiloArraste = 'bater' | 'voar';

export interface ConfigArraste {
  /** Ref do movimento (lida a cada quadro, sem re-render) */
  movimento: RefMovimento;
  /** Força do movimento deste boneco. 1 = padrão */
  intensidade: number;
  estilo: EstiloArraste;
}

/**
 * Leva o arraste até o useMascotController sem passar por RigBase/MascoteRosto.
 * Provido dentro do Canvas pelo MascoteCena3D; fora dele (ou sem arraste) vale null.
 */
export const ContextoArraste = createContext<ConfigArraste | null>(null);
