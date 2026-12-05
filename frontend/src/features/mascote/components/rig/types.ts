// Caminho: frontend/src/features/mascote/components/rig/types.ts
import type { Group, Mesh } from 'three';
import type { MascoteHumor, MascotePersonagemId } from '../../types/mascote';

export type EstiloSobrancelha = 'normal' | 'ssj3' | 'oculta';

/**
 * Contrato genérico de juntas/alvos para animação.
 * Tanto o RigBase procedural quanto um avatar .glb (via useGLTF + Bones)
 * preenchem essas mesmas refs para reutilizar o comportamento de animação.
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

/**
 * Contexto opcional de personalidade/IA para modular humores ou reações
 * sem acoplar o controller 3D a chamadas de rede ou estado de UI.
 */
export interface MascotIaContexto {
  personagemId?: MascotePersonagemId;
  estiloIa?: string;
  humoresPreferidos?: readonly MascoteHumor[];
  formaAtiva?: string;
}

export interface MascotControlInput {
  humor: MascoteHumor;
  falando: boolean;
  olhar: { x: number; y: number };
  estiloSobrancelha?: EstiloSobrancelha;
  temRostoExpressoes?: boolean;
  iaContexto?: MascotIaContexto;
}

export interface FormaVisualConfig<TId extends string = string> {
  id: TId;
  cabelo: string;
  olho: string;
  auraExterna: string;
  auraInterna: string;
  auraOpacidade: number;
  auraVelocidade: number;
  auraTurbulencia: number;
  particulasCor: string;
  particulasQtd: number;
  rimCor: string;
  rimIntensidade: number;
  brilhoEmissivo: string;
  intensidadeEmissiva: number;
  escalaPonta: number;
  aberturaCabelo: number;
  inclinacaoCabelo: number;
  escalaTronco: [number, number, number];
  cabeloLongoSsj3?: boolean;
  semSobrancelhas?: boolean;
  temRaios?: boolean;
  corRaios?: string;
  intensidadeRaios?: number;
}