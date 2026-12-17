// Caminho: frontend/src/features/mascote/personagens/goku/Goku3D.tsx
import type { FC } from 'react';
import type { MascoteHumor } from '../../types/mascote';
import { GokuRig } from './GokuRig';

export interface Goku3DProps {
  humor: MascoteHumor;
  forma?: string;
  falando?: boolean;
  olhar: { x: number; y: number };
  glbUrl?: string;
}

export const Goku3D: FC<Goku3DProps> = ({
  humor,
  forma,
  falando = false,
  olhar,
}) => {
  return (
    <GokuRig
      humor={humor}
      forma={forma}
      falando={falando}
      olhar={olhar}
    />
  );
};