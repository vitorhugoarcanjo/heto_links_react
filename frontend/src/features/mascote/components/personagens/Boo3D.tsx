import { useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { MascoteHumor } from '../../types/mascote';
import { RigBase } from '../RigBase';

interface Boo3DProps {
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
}

export const Boo3D: FC<Boo3DProps> = ({ humor, falando = false, olhar }) => {
  const antenaRef = useRef<Group>(null);

  useFrame((state) => {
    if (!antenaRef.current) return;
    const t = state.clock.elapsedTime;
    const agitacao = humor === 'bravo' || humor === 'doidao' || humor === 'animado' ? 9 : 3.2;
    antenaRef.current.rotation.z = Math.sin(t * agitacao) * 0.25;
    antenaRef.current.rotation.x = Math.cos(t * 2.4) * 0.12;
  });

  return (
    <RigBase
      humor={humor}
      falando={falando}
      olhar={olhar}
      pele="#f472b6"
      roupa="#f472b6"
      detalhe="#1e1b4b"
      cabelo="#f472b6"
      olho="#0f172a"
      corMao="#f472b6"
      corPe="#312e81"
      brilhoEmissivo="#f472b6"
      intensidadeEmissiva={0.08}
      rimCor="#fbcfe8"
      rimIntensidade={0.32}
      escalaTronco={[1.22, 1.04, 1.18]}
      escalaCabeca={[1.04, 1.02, 1.04]}
      bochechasVisiveis
      temBotas
      detalheMusculo={
        <>
          {/* Colete escuro aberto do Majin Boo */}
          <mesh position={[-0.22, 0.02, 0.04]} rotation={[0, 0, 0.08]}>
            <boxGeometry args={[0.16, 0.34, 0.34]} />
            <meshToonMaterial color="#1e1b4b" />
          </mesh>
          <mesh position={[0.22, 0.02, 0.04]} rotation={[0, 0, -0.08]}>
            <boxGeometry args={[0.16, 0.34, 0.34]} />
            <meshToonMaterial color="#1e1b4b" />
          </mesh>

          {/* Cinto preto + fivela dourada Majin */}
          <mesh position={[0, -0.34, 0]} scale={[1.06, 1, 0.8]}>
            <cylinderGeometry args={[0.242, 0.248, 0.078, 24]} />
            <meshToonMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0, -0.34, 0.2]}>
            <boxGeometry args={[0.12, 0.085, 0.045]} />
            <meshToonMaterial color="#facc15" />
          </mesh>
        </>
      }
      naCabeca={
        <group ref={antenaRef} position={[0.04, 0.39, -0.03]} rotation={[0, 0, -0.45]}>
          <mesh position={[0.1, 0.11, 0]} rotation={[0, 0, -0.7]}>
            <cylinderGeometry args={[0.03, 0.056, 0.26, 12]} />
            <meshToonMaterial color="#f472b6" />
          </mesh>
          <mesh position={[0.19, 0.2, 0]}>
            <sphereGeometry args={[0.058, 14, 14]} />
            <meshToonMaterial color="#f9a8d4" />
          </mesh>
        </group>
      }
    />
  );
};