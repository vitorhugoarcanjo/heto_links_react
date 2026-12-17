// Caminho: frontend/src/features/mascote/personagens/boo/Boo3D.tsx
import type { FC } from 'react';
import type { MascoteHumor } from '../../types/mascote';
import { BooRig } from './BooRig';

export interface Boo3DProps {
  humor: MascoteHumor;
  forma?: string;
  falando?: boolean;
  olhar: { x: number; y: number };
  glbUrl?: string;
}

export const Boo3D: FC<Boo3DProps> = ({
  humor,
  forma,
  falando = false,
  olhar,
}) => {
  return (
    <BooRig
      humor={humor}
      forma={forma}
      falando={falando}
      olhar={olhar}
    />
  );
};