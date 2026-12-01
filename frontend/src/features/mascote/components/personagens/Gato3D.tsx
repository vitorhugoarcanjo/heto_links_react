import { useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { MascoteHumor } from '../../types/mascote';
import { RigBase } from '../RigBase';

interface Gato3DProps {
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
}

export const Gato3D: FC<Gato3DProps> = ({ humor, falando = false, olhar }) => {
  const orelhaEsqRef = useRef<Group>(null);
  const orelhaDirRef = useRef<Group>(null);
  const caudaRef = useRef<Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const alerta = humor === 'surpreso' || humor === 'susto' || humor === 'bravo';
    const giroOrelha = alerta ? Math.sin(t * 14) * 0.14 : Math.sin(t * 2.5) * 0.05;

    if (orelhaEsqRef.current) orelhaEsqRef.current.rotation.z = 0.34 + giroOrelha;
    if (orelhaDirRef.current) orelhaDirRef.current.rotation.z = -0.34 - giroOrelha;

    if (caudaRef.current) {
      const velCauda = humor === 'feliz' || humor === 'animado' ? 8.5 : 3.4;
      caudaRef.current.rotation.y = Math.sin(t * velCauda) * 0.45;
      caudaRef.current.rotation.x = -0.25 + Math.cos(t * 2.2) * 0.1;
    }
  });

  return (
    <RigBase
      humor={humor}
      falando={falando}
      olhar={olhar}
      pele="#f59e0b"
      roupa="#d97706"
      detalhe="#78350f"
      cabelo="#78350f"
      olho="#10b981"
      corMao="#fef3c7"
      corPe="#fef3c7"
      rimCor="#fde68a"
      rimIntensidade={0.3}
      escalaTronco={[0.98, 0.98, 0.94]}
      escalaCabeca={[1.05, 0.98, 1]}
      bochechasVisiveis
      temBotas={false}
      atrasTronco={
        <group ref={caudaRef} position={[0, -0.38, -0.19]}>
          <mesh position={[0, 0.11, -0.19]} rotation={[-0.65, 0, 0]}>
            <capsuleGeometry args={[0.045, 0.34, 8, 14]} />
            <meshToonMaterial color="#f59e0b" />
          </mesh>
        </group>
      }
      naCabeca={
        <>
          {/* Orelha esquerda + parte interna rosa */}
          <group ref={orelhaEsqRef} position={[-0.27, 0.36, 0.02]} rotation={[0, 0, 0.34]}>
            <mesh>
              <coneGeometry args={[0.12, 0.27, 6]} />
              <meshToonMaterial color="#f59e0b" />
            </mesh>
            <mesh position={[0, -0.02, 0.045]} scale={[0.58, 0.68, 0.4]}>
              <coneGeometry args={[0.11, 0.22, 6]} />
              <meshToonMaterial color="#fda4af" />
            </mesh>
          </group>

          {/* Orelha direita + parte interna rosa */}
          <group ref={orelhaDirRef} position={[0.27, 0.36, 0.02]} rotation={[0, 0, -0.34]}>
            <mesh>
              <coneGeometry args={[0.12, 0.27, 6]} />
              <meshToonMaterial color="#f59e0b" />
            </mesh>
            <mesh position={[0, -0.02, 0.045]} scale={[0.58, 0.68, 0.4]}>
              <coneGeometry args={[0.11, 0.22, 6]} />
              <meshToonMaterial color="#fda4af" />
            </mesh>
          </group>

          {/* Bigodinhos */}
          <group position={[0, -0.075, 0.37]}>
            <mesh position={[-0.22, 0.015, 0]} rotation={[0, 0, 0.12]}>
              <boxGeometry args={[0.14, 0.012, 0.012]} />
              <meshBasicMaterial color="#78350f" />
            </mesh>
            <mesh position={[-0.22, -0.02, 0]} rotation={[0, 0, -0.1]}>
              <boxGeometry args={[0.14, 0.012, 0.012]} />
              <meshBasicMaterial color="#78350f" />
            </mesh>
            <mesh position={[0.22, 0.015, 0]} rotation={[0, 0, -0.12]}>
              <boxGeometry args={[0.14, 0.012, 0.012]} />
              <meshBasicMaterial color="#78350f" />
            </mesh>
            <mesh position={[0.22, -0.02, 0]} rotation={[0, 0, 0.1]}>
              <boxGeometry args={[0.14, 0.012, 0.012]} />
              <meshBasicMaterial color="#78350f" />
            </mesh>
          </group>
        </>
      }
    />
  );
};