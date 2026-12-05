// Caminho: frontend/src/features/mascote/personagens/glb/tiposRig.ts
import type { MascoteHumor } from '../../types/mascote';

/** Rotação em graus: [x, y, z] */
export type Graus = [number, number, number];

export interface PoseRig {
  /** Rotação de cada osso, pelo nome que ele tem dentro do .glb */
  ossos: Record<string, Graus>;
  altura?: number;
  tremor?: number;
  inclinacao?: number;
  esticar?: number;
}

export interface ContextoPose {
  /** Tempo total da cena, em segundos */
  t: number;
  /** Tempo desde que a animação atual começou */
  desde: number;
}

export type GeradorPose = (ctx: ContextoPose) => PoseRig;

export interface ConfigRig {
  /** Animações disponíveis. "idle" é obrigatória. */
  poses: Record<string, GeradorPose> & { idle: GeradorPose };
  /** Qual animação cada humor (inclusive os vindos da IA) dispara */
  humores: Partial<Record<MascoteHumor | string, string>>;
  /** Nome do osso que segue o cursor e balança na fala */
  ossoCabeca?: string;
  /** Osso do tronco, que acompanha o olhar de leve */
  ossoTronco?: string;
  altura: number;
  baseY: number;
}
