// Caminho: frontend/src/features/mascote/personagens/fudencio/Fudencio3D.tsx
import { useEffect, useMemo, type FC } from 'react';
import * as THREE from 'three';
import type { MascoteHumor } from '../../types/mascote';
import { RigHumanoide } from '../../components/rig/RigHumanoide';
import {
  getBootGeometry,
  getWideSleeveGeometry,
} from '../../components/rig/geometries';
import { createAnimeToonMaterial } from '../../components/rig/materials';
import { FUDENCIO_EFEITOS } from './config';
import { createFudencioTackGeometry } from './geometries';
import { FudencioEfeitos } from './efeitos';

export interface Fudencio3DProps {
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
  glbUrl?: string;
}

export const FUDENCIO_CONFIG_EFEITOS = FUDENCIO_EFEITOS;

const TACHINHAS_POS: Array<{ pos: [number, number, number]; rotX: number }> = [
  { pos: [0, 0.33, 0.22], rotX: 0.56 },
  { pos: [0, 0.39, 0.11], rotX: 0.26 },
  { pos: [0, 0.415, -0.01], rotX: 0.0 },
  { pos: [0, 0.4, -0.13], rotX: -0.28 },
  { pos: [0, 0.34, -0.25], rotX: -0.58 },
  { pos: [0, 0.25, -0.34], rotX: -0.88 },
];

export const Fudencio3D: FC<Fudencio3DProps> = ({
  humor,
  falando = false,
  olhar,
}) => {
  const tackGeo = useMemo(() => createFudencioTackGeometry(0.04, 0.145), []);
  const sleeveGeo = useMemo(() => getWideSleeveGeometry(), []);
  const bootGeo = useMemo(() => getBootGeometry(), []);

  const roupaMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#18181b',
        rimColor: '#f87171',
        rimIntensity: 0.32,
      }),
    []
  );
  const botaMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#09090b',
        rimColor: '#f87171',
        rimIntensity: 0.2,
      }),
    []
  );
  const solaMat = useMemo(
    () => new THREE.MeshToonMaterial({ color: '#0f172a' }),
    []
  );

  useEffect(() => {
    return () => {
      tackGeo.dispose();
      roupaMat.dispose();
      botaMat.dispose();
      solaMat.dispose();
    };
  }, [tackGeo, roupaMat, botaMat, solaMat]);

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
      personagemId="fudencio"
      humor={humor}
      falando={falando}
      olhar={olhar}
      pele="#dfd99b"
      corTronco="#18181b"
      corBraco="#dfd99b"
      corMao="#dfd99b"
      corPerna="#18181b"
      corPe="#09090b"
      cabelo="#09090b"
      olho="#09090b"
      rimCor="#f87171"
      rimIntensidade={0.32}
      escalaTronco={[0.84, 0.82, 0.84]}
      escalaCabeca={[1.2, 1.14, 1.16]}
      escalaPerna={[0.84, 0.82, 0.84]}
      bochechasVisiveis
      atrasTronco={<FudencioEfeitos humor={humor} />}
      noBracoEsq={manga}
      noBracoDir={manga}
      noPeEsq={bota}
      noPeDir={bota}
      noTronco={
        <>
          <mesh position={[0, 0.01, 0.165]}>
            <boxGeometry args={[0.17, 0.33, 0.095]} />
            <meshToonMaterial color="#dc2626" />
          </mesh>
          <mesh position={[0, -0.34, 0]} scale={[1.04, 1, 0.78]}>
            <cylinderGeometry args={[0.232, 0.23, 0.07, 22]} />
            <meshToonMaterial color="#09090b" />
          </mesh>
          {[-0.12, -0.04, 0.04, 0.12].map((x, idx) => (
            <mesh key={idx} position={[x, -0.34, 0.185]}>
              <sphereGeometry args={[0.018, 8, 8]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.85} />
            </mesh>
          ))}
        </>
      }
      naCabeca={
        <>
          <mesh position={[-0.21, -0.1, 0.28]}>
            <sphereGeometry args={[0.105, 12, 12]} />
            <meshToonMaterial color="#dfd99b" />
          </mesh>
          <mesh position={[0.21, -0.1, 0.28]}>
            <sphereGeometry args={[0.105, 12, 12]} />
            <meshToonMaterial color="#dfd99b" />
          </mesh>

          {TACHINHAS_POS.map((t, idx) => (
            <group key={idx} position={t.pos} rotation={[t.rotX, 0, 0]}>
              <mesh position={[0, 0.058, 0]} geometry={tackGeo}>
                <meshStandardMaterial color="#e2e8f0" roughness={0.16} metalness={0.9} />
              </mesh>
            </group>
          ))}

          <mesh position={[-0.145, -0.012, 0.354]} scale={[1.2, 0.45, 0.32]}>
            <sphereGeometry args={[0.078, 12, 10]} />
            <meshBasicMaterial color="#64748b" transparent opacity={0.48} />
          </mesh>
          <mesh position={[0.145, -0.012, 0.354]} scale={[1.2, 0.45, 0.32]}>
            <sphereGeometry args={[0.078, 12, 10]} />
            <meshBasicMaterial color="#64748b" transparent opacity={0.48} />
          </mesh>
        </>
      }
    />
  );
};