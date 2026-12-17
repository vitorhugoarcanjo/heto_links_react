// Caminho: frontend/src/features/mascote/personagens/dev/Dev3D.tsx
import { useEffect, useMemo, type FC } from 'react';
import * as THREE from 'three';
import type { MascoteHumor } from '../../types/mascote';
import { RigHumanoide } from '../../components/rig/RigHumanoide';
import {
  getBootGeometry,
  getHairCapGeometry,
  getWideSleeveGeometry,
} from '../../components/rig/geometries';
import { createAnimeToonMaterial } from '../../components/rig/materials';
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
  const sleeveGeo = useMemo(() => getWideSleeveGeometry(), []);
  const bootGeo = useMemo(() => getBootGeometry(), []);
  const topeteGeo = useMemo(() => createDevTopeteGeometry(), []);

  const roupaMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#312e81',
        emissive: '#6366f1',
        emissiveIntensity: 0.007,
        rimColor: '#818cf8',
        rimIntensity: 0.28,
      }),
    []
  );
  const botaMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#1e293b',
        rimColor: '#818cf8',
        rimIntensity: 0.18,
      }),
    []
  );
  const solaMat = useMemo(
    () => new THREE.MeshToonMaterial({ color: '#0f172a' }),
    []
  );

  useEffect(() => {
    return () => {
      topeteGeo.dispose();
      roupaMat.dispose();
      botaMat.dispose();
      solaMat.dispose();
    };
  }, [topeteGeo, roupaMat, botaMat, solaMat]);

  const manga = (
    <>
      <mesh position={[0, 0.015, 0]} scale={[1, 0.95, 1]} material={roupaMat}>
        <sphereGeometry args={[0.116, 18, 14]} />
      </mesh>
      <mesh geometry={sleeveGeo} material={roupaMat} />
    </>
  );

  const bota = (
    <>
      <mesh geometry={bootGeo} material={botaMat} />
      <mesh position={[0, 0.062, 0.02]} material={roupaMat}>
        <cylinderGeometry args={[0.104, 0.102, 0.018, 18]} />
      </mesh>
      <mesh position={[0, -0.1, 0.055]} material={solaMat}>
        <boxGeometry args={[0.175, 0.024, 0.25]} />
      </mesh>
    </>
  );

  return (
    <RigHumanoide
      personagemId="dev"
      humor={humor}
      falando={falando}
      olhar={olhar}
      pele="#f2c49b"
      corTronco="#312e81"
      corBraco="#f2c49b"
      corMao="#f2c49b"
      corPerna="#312e81"
      corPe="#1e293b"
      cabelo="#1e293b"
      olho="#0f172a"
      brilhoEmissivo="#6366f1"
      intensidadeEmissiva={0.05}
      rimCor="#818cf8"
      rimIntensidade={0.28}
      escalaTronco={[1.03, 1, 0.94]}
      escalaCabeca={[1, 1, 1]}
      atrasTronco={<DevEfeitos humor={humor} />}
      noBracoEsq={manga}
      noBracoDir={manga}
      noPeEsq={bota}
      noPeDir={bota}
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