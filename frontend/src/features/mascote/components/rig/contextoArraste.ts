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
 * Provê os dados de arraste dentro do Canvas para o motor de animação do Core.
 */
export const ContextoArraste = createContext<ConfigArraste | null>(null);