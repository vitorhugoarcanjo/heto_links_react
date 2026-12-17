// Caminho: frontend/src/features/mascote/components/rig/types.ts
import type { Group, Mesh } from 'three';
import type {
  MascoteHumor,
  MascoteIaContexto,
  MascoteOlhar,
} from '../core/tipos/MascoteEstado';

export type EstiloSobrancelha = 'normal' | 'oculta';

/**
 * Proporções configuráveis para adaptação de expressão facial sem hardcoded rígido.
 */
export interface MascoteRostoProporcoes {
  bocaY?: number;
  bocaTristeY?: number;
  sobrancelhaY?: number;
  palpebraRepousoY?: number;
  amplitudePupilaX?: number;
  amplitudePupilaY?: number;
}

/**
 * Controle de visibilidade das malhas base do RigHumanoide,
 * permitindo que roupas ou membros próprios substituam partes específicas.
 */
export interface RigHumanoideOcultarPartes {
  tronco?: boolean;
  pescoco?: boolean;
  bracoEsq?: boolean;
  bracoDir?: boolean;
  maoEsq?: boolean;
  maoDir?: boolean;
  pernaEsq?: boolean;
  pernaDir?: boolean;
  peEsq?: boolean;
  peDir?: boolean;
  cabeca?: boolean;
  orelhas?: boolean;
  rosto?: boolean;
}

/**
 * Alvos de junta e expressão para o RigHumanoide e avatares compatíveis.
 */
export interface RigAnimationTargets {
  root: Group | null;
  head: Group | null;
  leftArm: Group | null;
  rightArm: Group | null;
  leftLeg: Group | null;
  rightLeg: Group | null;
  mouth: Mesh | null;
  leftEye: Group | null;
  rightEye: Group | null;
  leftPupil: Mesh | null;
  rightPupil: Mesh | null;
  leftEyelid: Mesh | null;
  rightEyelid: Mesh | null;
  leftBrow: Mesh | null;
  rightBrow: Mesh | null;
  leftCheek: Mesh | null;
  rightCheek: Mesh | null;
}

export type MascotIaContexto = MascoteIaContexto;

export interface MascotControlInput {
  humor: MascoteHumor;
  falando: boolean;
  olhar: MascoteOlhar;
  estiloSobrancelha?: EstiloSobrancelha;
  temRostoExpressoes?: boolean;
  iaContexto?: MascotIaContexto;
  proporcoesRosto?: MascoteRostoProporcoes;
}