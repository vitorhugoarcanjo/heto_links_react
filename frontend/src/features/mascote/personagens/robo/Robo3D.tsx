// Caminho: frontend/src/features/mascote/personagens/robo/Robo3D.tsx
import { useEffect, useMemo, useRef, type FC } from 'react';
import type { Group } from 'three';
import * as THREE from 'three';
import type { MascoteHumor } from '../../types/mascote';
import type { MascoteController } from '../../components/core/tipos/MascoteControllerTypes';
import { RigHumanoide } from '../../components/rig/RigHumanoide';
import { getBootGeometry } from '../../components/rig/geometries';
import { createAnimeToonMaterial } from '../../components/rig/materials';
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
  const bootGeo = useMemo(() => getBootGeometry(), []);

  const botaMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#0f172a',
        rimColor: '#7dd3fc',
        rimIntensity: 0.35,
      }),
    []
  );
  const bordaBotaMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#0284c7',
        rimColor: '#7dd3fc',
        rimIntensity: 0.45,
      }),
    []
  );
  const munhequeiraMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#0f172a',
        rimColor: '#7dd3fc',
        rimIntensity: 0.4,
      }),
    []
  );
  const solaMat = useMemo(
    () => new THREE.MeshToonMaterial({ color: '#0f172a' }),
    []
  );

  useEffect(() => {
    return () => {
      bulbGeo.dispose();
      botaMat.dispose();
      bordaBotaMat.dispose();
      munhequeiraMat.dispose();
      solaMat.dispose();
    };
  }, [bulbGeo, botaMat, bordaBotaMat, munhequeiraMat, solaMat]);

  const roboController = useMemo<MascoteController>(
    () => ({
      id: 'robo-controller',
      atualizarEstado() {},
      atualizarFrame(frame) {
        const antena = antenaRef.current;
        if (!antena) return;
        const h = frame.estado.humor;
        const freq = h === 'doidao' || h === 'bravo' ? 18 : 3.5;
        antena.rotation.z =
          Math.sin(frame.tempo * freq) * 0.2 -
          frame.arraste.vx * 0.25 * frame.arraste.peso;
      },
    }),
    []
  );

  const corPonta =
    humor === 'bravo' || humor === 'doidao' || humor === 'susto'
      ? '#ef4444'
      : humor === 'tonto' || humor === 'zonzo'
        ? '#facc15'
        : humor === 'dormindo'
          ? '#64748b'
          : '#22c55e';

  const munhequeira = (
    <mesh position={[0, -0.355, 0]} material={munhequeiraMat}>
      <cylinderGeometry args={[0.077, 0.071, 0.085, 16]} />
    </mesh>
  );

  const bota = (
    <>
      <mesh geometry={bootGeo} material={botaMat} />
      <mesh position={[0, 0.062, 0.02]} material={bordaBotaMat}>
        <cylinderGeometry args={[0.104, 0.102, 0.018, 18]} />
      </mesh>
      <mesh position={[0, -0.1, 0.055]} material={solaMat}>
        <boxGeometry args={[0.175, 0.024, 0.25]} />
      </mesh>
    </>
  );

  return (
    <RigHumanoide
      personagemId="robo"
      humor={humor}
      falando={falando}
      olhar={olhar}
      controllerExtra={roboController}
      pele="#38bdf8"
      corTronco="#0284c7"
      corBraco="#38bdf8"
      corMao="#94a3b8"
      corPerna="#0284c7"
      corPe="#0f172a"
      cabelo="#94a3b8"
      olho="#22d3ee"
      brilhoEmissivo="#22d3ee"
      intensidadeEmissiva={0.28}
      rimCor="#7dd3fc"
      rimIntensidade={0.55}
      escalaTronco={[1.05, 1, 0.98]}
      escalaCabeca={[1, 0.98, 1]}
      atrasTronco={<RoboEfeitos humor={humor} />}
      noBracoEsq={munhequeira}
      noBracoDir={munhequeira}
      noPeEsq={bota}
      noPeDir={bota}
      noTronco={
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