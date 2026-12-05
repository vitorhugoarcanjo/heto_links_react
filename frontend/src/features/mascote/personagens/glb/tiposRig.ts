// Caminho: frontend/src/features/mascote/personagens/glb/tiposRig.ts
import type { MascoteHumor } from '../../types/mascote';

/** Rotação em graus: [x, y, z] */
export type Graus = [number, number, number];

/**
 * Movimento do arraste, medido por useMovimentoArraste.
 * Convenção de tela: vx > 0 = direita, vy > 0 = para baixo. Valores de -1 a 1.
 */
export interface MovimentoArraste {
  ativo: boolean;
  vx: number;
  vy: number;
}

/** Ref só de leitura: o rig lê a cada quadro, sem re-render a cada pixel */
export interface RefMovimento {
  readonly current: MovimentoArraste;
}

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
  /** Velocidade horizontal suavizada do arraste (-1 a 1, direita positiva) */
  vx: number;
  /** Velocidade vertical suavizada do arraste (-1 a 1, para baixo positivo) */
  vy: number;
  /** Módulo da velocidade (0 a 1) */
  velocidade: number;
  /** Fase da batida de asas, em radianos. Acumulada pelo motor: não dá salto quando a velocidade muda */
  fase: number;
}

export type GeradorPose = (ctx: ContextoPose) => PoseRig;

export interface ConfigRig {
  /**
   * Animações disponíveis. "idle" é obrigatória.
   * "arrastar" é opcional: se existir, é usada enquanto o boneco é arrastado.
   */
  poses: Record<string, GeradorPose> & { idle: GeradorPose };
  /** Qual animação cada humor (inclusive os vindos da IA) dispara */
  humores: Partial<Record<MascoteHumor | string, string>>;
  /** Nome do osso que segue o cursor e balança na fala */
  ossoCabeca?: string;
  /** Osso do tronco, que acompanha o olhar de leve */
  ossoTronco?: string;
  /** Ajustes opcionais do arraste (radianos). Padrão: giro 0.85 e inclinação 0.35 */
  arraste?: { giroMax?: number; inclinacaoMax?: number };
  altura: number;
  baseY: number;
}
