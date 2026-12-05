// Caminho: frontend/src/features/mascote/personagens/sanguinius/Sanguinius3D.tsx
import { Suspense, type FC } from 'react';
import { useGLTF } from '@react-three/drei';
import sanguiniusGlbUrl from './Sanguinius.glb?url';
import type { MascoteHumor } from '../../types/mascote';
import type { SanguiniusFormaId } from './config';
import { SanguiniusGlbBoundary } from './SanguiniusGlbBoundary';
import { SanguiniusModeloGlb } from './SanguiniusModeloGlb';
import { SanguiniusProcedural } from './SanguiniusProcedural';

useGLTF.preload(sanguiniusGlbUrl);

export interface Sanguinius3DProps {
  humor: MascoteHumor;
  forma?: SanguiniusFormaId | string;
  falando?: boolean;
  olhar: { x: number; y: number };
  glbUrl?: string;
}

export const Sanguinius3D: FC<Sanguinius3DProps> = ({
  humor,
  forma = 'base',
  falando = false,
  olhar,
  glbUrl,
}) => {
  const formaId = (forma as SanguiniusFormaId) ?? 'base';
  const urlResolvida = glbUrl ?? sanguiniusGlbUrl;
  const procedural = (
    <SanguiniusProcedural
      humor={humor}
      formaId={formaId}
      falando={falando}
      olhar={olhar}
    />
  );

  if (!urlResolvida) return procedural;

  return (
    <SanguiniusGlbBoundary fallback={procedural}>
      <Suspense fallback={procedural}>
        <SanguiniusModeloGlb
          url={urlResolvida}
          humor={humor}
          formaId={formaId}
          falando={falando}
          olhar={olhar}
        />
      </Suspense>
    </SanguiniusGlbBoundary>
  );
};
