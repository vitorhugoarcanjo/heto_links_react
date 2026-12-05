// Caminho: frontend/src/features/mascote/personagens/robo/Robo3D.tsx
import { useEffect, useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { MascoteHumor } from '../../types/mascote';
import { RigBase } from '../../components/rig/RigBase';
import { ROBO_EFEITOS } from './config';
import { createRoboAntennaBulbGeometry } from './geometries';
import { RoboEfeitos } from './efeitos';

export interface Robo3DProps {
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
  glbUrl?: string;
}

export const ROBO_CONFIG_EFEITOS = ROBO_EFEITOS;

export const Robo3D: FC<Robo3DProps> = ({ humor, falando = false, olhar }) => {
  const antenaRef = useRef<Group>(null);
  const bulbGeo = useMemo(() => createRoboAntennaBulbGeometry(0.068), []);

  useEffect(() => {
    return () => {
      bulbGeo.dispose();
    };
  }, [bulbGeo]);

  const corPonta =
    humor === 'bravo' || humor === 'doidao' || humor === 'susto'
      ? '#ef4444'
      : humor === 'tonto' || humor === 'zonzo'
        ? '#facc15'
        : humor === 'dormindo'
          ? '#64748b'
          : '#22c55e';

  useFrame((state) => {
    if (!antenaRef.current) return;
    const t = state.clock.elapsedTime;
    const freq = humor === 'doidao' || humor === 'bravo' ? 18 : 3.5;
    antenaRef.current.rotation.z = Math.sin(t * freq) * 0.2;
  });

  return (
    <RigBase
      humor={humor}
      falando={falando}
      olhar={olhar}
      pele="#38bdf8"
      roupa="#0284c7"
      detalhe="#0f172a"
      cabelo="#94a3b8"
      olho="#22d3ee"
      corMao="#94a3b8"
      corPe="#0f172a"
      brilhoEmissivo="#22d3ee"
      intensidadeEmissiva={0.28}
      rimCor="#7dd3fc"
      rimIntensidade={0.55}
      escalaTronco={[1.05, 1, 0.98]}
      escalaCabeca={[1, 0.98, 1]}
      temBotas
      temMunhequeira
      atrasTronco={<RoboEfeitos humor={humor} />}
      detalheMusculo={
        <group position={[0, -0.02, 0.22]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.105, 0.105, 0.04, 18]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.068, 0.068, 0.03, 16]} />
            <meshStandardMaterial
              color={corPonta}
              emissive={corPonta}
              emissiveIntensity={1.1}
              roughness={0.2}
            />
          </mesh>
        </group>
      }
      naCabeca={
        <>
          <group ref={antenaRef} position={[0, 0.41, 0]}>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.02, 0.032, 0.24, 10]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.28} metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.25, 0]} geometry={bulbGeo}>
              <meshStandardMaterial
                color={corPonta}
                emissive={corPonta}
                emissiveIntensity={0.85}
                roughness={0.2}
              />
            </mesh>
          </group>

          <mesh position={[-0.41, 0.01, -0.02]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.095, 0.095, 0.06, 14]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.75} />
          </mesh>
          <mesh position={[0.41, 0.01, -0.02]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.095, 0.095, 0.06, 14]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.75} />
          </mesh>
        </>
      }
    />
  );
};
