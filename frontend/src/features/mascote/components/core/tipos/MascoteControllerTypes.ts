// Caminho: frontend/src/features/mascote/components/core/tipos/MascoteControllerTypes.ts
import type {
  MascoteArrasteFrame,
  MascoteCapacidades,
  MascoteEstado,
} from './MascoteEstado';
import type { MascoteEvento } from './MascoteEventos';

/**
 * Saída cinemática genérica calculada pelo Core por frame.
 * Aplicável a qualquer objeto raiz 3D sem pressupor anatomia.
 */
export interface MascoteCinematicaRaiz {
  posicaoX: number;
  posicaoY: number;
  rotacaoX: number;
  rotacaoY: number;
  rotacaoZ: number;
  escalaX: number;
  escalaY: number;
  escalaZ: number;
  ordemRotacao: 'XYZ' | 'ZYX';
  piscando: boolean;
  intensidadeFala: number;
}

export interface MascoteFrameContext {
  tempo: number;
  dt: number;
  estado: MascoteEstado;
  capacidades: Required<MascoteCapacidades>;
  arraste: MascoteArrasteFrame;
  cinematica: MascoteCinematicaRaiz;
}

/**
 * Contrato genérico de adaptador/controlador de personagem.
 */
export interface MascoteController {
  readonly id?: string;
  readonly capacidades?: MascoteCapacidades;
  atualizarEstado(estado: MascoteEstado): void;
  atualizarFrame?(frame: MascoteFrameContext): void;
  executarEvento?(evento: MascoteEvento): void;
  destruir?(): void;
}