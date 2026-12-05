// Caminho: frontend/src/features/mascote/personagens/dev/Dev3D.tsx
import { useEffect, useMemo, type FC } from 'react';
import type { MascoteHumor } from '../../types/mascote';
import { RigBase } from '../../components/rig/RigBase';
import { getHairCapGeometry } from '../../components/rig/geometries';
import { createDevTopeteGeometry } from './geometries';
import { DevEfeitos } from './efeitos';

export interface Dev3DProps {
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
  glbUrl?: string;
}

export const Dev3D: FC<Dev3DProps> = ({ humor, falando = false, olhar }) => {
  const hairCapGeo = useMemo(() => getHairCapGeometry(), []);
  const topeteGeo = useMemo(() => createDevTopeteGeometry(), []);

  useEffect(() => {
    return () => {
      topeteGeo.dispose();
    };
  }, [topeteGeo]);

  return (
    <RigBase
      humor={humor}
      falando={falando}
      olhar={olhar}
      pele="#f2c49b"
      roupa="#312e81"
      detalhe="#1e293b"
      cabelo="#1e293b"
      olho="#0f172a"
      corMao="#f2c49b"
      corPe="#1e293b"
      brilhoEmissivo="#6366f1"
      intensidadeEmissiva={0.05}
      rimCor="#818cf8"
      rimIntensidade={0.28}
      escalaTronco={[1.03, 1, 0.94]}
      escalaCabeca={[1, 1, 1]}
      temBotas
      temMangaGi
      atrasTronco={<DevEfeitos humor={humor} />}
      naCabeca={
        <>
          <mesh geometry={hairCapGeo}>
            <meshToonMaterial color="#1e293b" />
          </mesh>
          <mesh
            geometry={topeteGeo}
            position={[-0.08, 0.34, 0.24]}
            rotation={[0.85, -0.15, 0.22]}
            scale={[0.17, 0.24, 0.14]}
          >
            <meshToonMaterial color="#1e293b" />
          </mesh>
          <mesh
            geometry={topeteGeo}
            position={[0.07, 0.36, 0.22]}
            rotation={[0.75, 0.2, -0.25]}
            scale={[0.15, 0.22, 0.13]}
          >
            <meshToonMaterial color="#1e293b" />
          </mesh>

          <group position={[0, 0.052, 0.385]}>
            <mesh position={[-0.145, 0, 0]}>
              <boxGeometry args={[0.17, 0.115, 0.024]} />
              <meshStandardMaterial
                color="#0f172a"
                roughness={0.25}
                metalness={0.6}
                transparent
                opacity={0.35}
              />
            </mesh>
            <mesh position={[0.145, 0, 0]}>
              <boxGeometry args={[0.17, 0.115, 0.024]} />
              <meshStandardMaterial
                color="#0f172a"
                roughness={0.25}
                metalness={0.6}
                transparent
                opacity={0.35}
              />
            </mesh>
            <mesh position={[0, 0.02, 0.005]}>
              <boxGeometry args={[0.11, 0.02, 0.02]} />
              <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.7} />
            </mesh>
          </group>
        </>
      }
    />
  );
};
