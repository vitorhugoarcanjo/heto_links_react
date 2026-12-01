import { useEffect, useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import {
  FREEZA_FORMAS_INFO,
  type FreezaFormaId,
  type MascoteHumor,
} from '../../types/mascote';
import { RigBase } from '../RigBase';
import { EnergyAura } from '../mascotCore/effects/EnergyAura';
import { createHairSpikeGeometry } from '../mascotCore/geometries';

interface Freeza3DProps {
  humor: MascoteHumor;
  forma?: FreezaFormaId;
  falando?: boolean;
  olhar: { x: number; y: number };
}

export const Freeza3D: FC<Freeza3DProps> = ({
  humor,
  forma = 'final',
  falando = false,
  olhar,
}) => {
  const caudaRef = useRef<Group>(null);
  const info = FREEZA_FORMAS_INFO[forma] ?? FREEZA_FORMAS_INFO.final;
  const isDourado = forma === 'dourado';
  const isLargo = forma === 'segunda' || forma === 'terceira';
  const temChifres = forma === 'primeira' || forma === 'segunda' || forma === 'terceira';

  const chifreGeo = useMemo(() => createHairSpikeGeometry(0.14, 0.06), []);

  useEffect(() => {
    return () => {
      chifreGeo.dispose();
    };
  }, [chifreGeo]);

  useFrame((state) => {
    if (!caudaRef.current) return;
    const t = state.clock.elapsedTime;
    const vel = humor === 'bravo' || humor === 'doidao' ? 8 : 3.6;
    caudaRef.current.rotation.y = Math.sin(t * vel) * 0.42;
    caudaRef.current.rotation.x = -0.28 + Math.cos(t * 2.6) * 0.1;
  });

  const auraCorExterna = isDourado ? '#eab308' : forma === 'final' ? '#c084fc' : '#9333ea';
  const auraCorInterna = isDourado ? '#fef9c3' : forma === 'final' ? '#f8fafc' : '#e9d5ff';
  const rimCor = isDourado ? '#fde047' : '#d8b4fe';

  return (
    <RigBase
      humor={humor}
      falando={falando}
      olhar={olhar}
      pele={info.corCorpo}
      roupa={info.corCorpo}
      detalhe={info.corDetalhe}
      cabelo={info.corDetalhe}
      olho={info.corOlho}
      corMao={info.corCorpo}
      corPe={info.corDetalhe}
      brilhoEmissivo={isDourado ? '#facc15' : '#c084fc'}
      intensidadeEmissiva={isDourado ? 0.35 : 0.08}
      rimCor={rimCor}
      rimIntensidade={isDourado ? 0.8 : 0.45}
      escalaTronco={isLargo ? [1.14, 1.05, 1.04] : [0.92, 1, 0.9]}
      escalaCabeca={[0.96, 1.03, 1]}
      temBotas={false}
      peitoFreeza
      detalheMusculo={
        /* Gema roxa brilhante no centro do peito */
        <mesh position={[0, -0.05, 0.22]} scale={[1.15, 0.85, 0.55]}>
          <sphereGeometry args={[0.09, 18, 16]} />
          <meshStandardMaterial
            color={info.corDetalhe}
            emissive={info.corDetalhe}
            emissiveIntensity={0.25}
            roughness={0.18}
            metalness={0.3}
          />
        </mesh>
      }
      atrasTronco={
        <>
          <group ref={caudaRef} position={[0, -0.36, -0.19]}>
            <mesh position={[0, 0.04, -0.22]} rotation={[-0.75, 0, 0]}>
              <capsuleGeometry args={[0.068, 0.42, 8, 14]} />
              <meshStandardMaterial
                color={info.corCorpo}
                roughness={isDourado ? 0.22 : 0.36}
                metalness={isDourado ? 0.65 : 0.12}
              />
            </mesh>
          </group>

          <EnergyAura
            visible={forma !== 'primeira'}
            outerColor={auraCorExterna}
            innerColor={auraCorInterna}
            opacity={isDourado ? 0.88 : forma === 'final' ? 0.55 : 0.65}
            speed={isDourado ? 2.8 : 2.1}
            turbulence={isDourado ? 1.35 : 1.1}
            particleColor={auraCorInterna}
            particleCount={isDourado ? 28 : 16}
          />
        </>
      }
      naCabeca={
        <>
          {/* Domo cranial roxo liso clássico do Freeza */}
          <mesh position={[0, 0.26, 0.0]} scale={[0.72, 0.48, 0.82]}>
            <sphereGeometry args={[0.38, 22, 18]} />
            <meshStandardMaterial
              color={info.corDetalhe}
              roughness={0.18}
              metalness={0.28}
              emissive={info.corDetalhe}
              emissiveIntensity={0.12}
            />
          </mesh>

          {temChifres && (
            <>
              <mesh
                geometry={chifreGeo}
                position={[-0.24, 0.31, 0.02]}
                rotation={[0.08, 0, 0.72]}
                scale={[0.14, 0.34, 0.14]}
              >
                <meshToonMaterial color={info.corDetalhe} />
              </mesh>
              <mesh
                geometry={chifreGeo}
                position={[0.24, 0.31, 0.02]}
                rotation={[0.08, 0, -0.72]}
                scale={[-0.14, 0.34, 0.14]}
              >
                <meshToonMaterial color={info.corDetalhe} />
              </mesh>
            </>
          )}
        </>
      }
    />
  );
};