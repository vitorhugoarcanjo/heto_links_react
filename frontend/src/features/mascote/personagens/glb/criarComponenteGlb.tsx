// Caminho: frontend/src/features/mascote/personagens/glb/criarComponenteGlb.tsx
import { Suspense, type ComponentType } from 'react';
import { useGLTF } from '@react-three/drei';
import type { MascotePersonagem3DProps } from '../registroPersonagens';
import { ModeloRiggado } from './ModeloRiggado';
import type { ConfigRig } from './tiposRig';

/** Cria o componente 3D de um novo boneco só com o .glb e a configuração do rig */
export function criarComponenteGlb(
  url: string,
  config: ConfigRig
): ComponentType<MascotePersonagem3DProps> {
  useGLTF.preload(url);

  return function BonecoGlb({
    humor,
    forma,
    falando,
    olhar,
    movimento,
  }: MascotePersonagem3DProps) {
    return (
      <Suspense fallback={null}>
        <ModeloRiggado
          url={url}
          config={config}
          humor={humor}
          forma={forma}
          falando={falando}
          olhar={olhar}
          movimento={movimento}
        />
      </Suspense>
    );
  };
}
