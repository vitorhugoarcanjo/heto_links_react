// Caminho: frontend/src/features/mascote/personagens/freeza/Freeza3D.tsx
import { useEffect, useMemo, useRef, type FC } from 'react';
import type { Group } from 'three';
import type { MascoteHumor } from '../../types/mascote';
import type { MascoteController } from '../../components/core/tipos/MascoteControllerTypes';
import { RigHumanoide } from '../../components/rig/RigHumanoide';
import { createAnimeToonMaterial, updateAnimeToonMaterial } from '../../components/rig/materials';
import { FREEZA_FORMAS_CONFIG, type FreezaFormaId } from './config';
import { createFreezaHornGeometry } from './geometries';
import { FreezaAura } from './efeitos';

export interface Freeza3DProps {
  humor: MascoteHumor;
  forma?: FreezaFormaId;
  falando?: boolean;
  olhar: { x: number; y: number };
  glbUrl?: string;
}

export const Freeza3D: FC<Freeza3DProps> = ({
  humor,
  forma = 'final',
  falando = false,
  olhar,
}) => {
  const caudaRef = useRef<Group>(null);
  const info = FREEZA_FORMAS_CONFIG[forma] ?? FREEZA_FORMAS_CONFIG.final;
  const isDourado = forma === 'dourado';
  const isLargo = forma === 'segunda' || forma === 'terceira';
  const temChifres =
    forma === 'primeira' || forma === 'segunda' || forma === 'terceira';

  const chifreGeo = useMemo(() => createFreezaHornGeometry(), []);

  const auraCorExterna = isDourado
    ? '#eab308'
    : forma === 'final'
      ? '#c084fc'
      : '#9333ea';
  const auraCorInterna = isDourado
    ? '#fef9c3'
    : forma === 'final'
      ? '#f8fafc'
      : '#e9d5ff';
  const rimCor = isDourado ? '#fde047' : '#d8b4fe';

  const detalheMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: info.corDetalhe,
        emissive: isDourado ? '#facc15' : '#c084fc',
        emissiveIntensity: (isDourado ? 0.35 : 0.08) * 0.12,
        rimColor: rimCor,
        rimIntensity: (isDourado ? 0.8 : 0.45) * 0.9,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    updateAnimeToonMaterial(detalheMat, {
      color: info.corDetalhe,
      emissive: isDourado ? '#facc15' : '#c084fc',
      emissiveIntensity: (isDourado ? 0.35 : 0.08) * 0.12,
      rimColor: rimCor,
      rimIntensity: (isDourado ? 0.8 : 0.45) * 0.9,
    });
  }, [detalheMat, info.corDetalhe, isDourado, rimCor]);

  useEffect(() => {
    return () => {
      chifreGeo.dispose();
      detalheMat.dispose();
    };
  }, [chifreGeo, detalheMat]);

  const freezaController = useMemo<MascoteController>(
    () => ({
      id: 'freeza-controller',
      atualizarEstado() {},
      atualizarFrame(frame) {
        const cauda = caudaRef.current;
        if (!cauda) return;
        const t = frame.tempo;
        const h = frame.estado.humor;
        const vel = h === 'bravo' || h === 'doidao' ? 8 : 3.6;
        cauda.rotation.y =
          Math.sin(t * vel) * 0.42 -
          frame.arraste.vx * 0.3 * frame.arraste.peso;
        cauda.rotation.x = -0.28 + Math.cos(t * 2.6) * 0.1;
      },
    }),
    []
  );

  return (
    <RigHumanoide
      personagemId="freeza"
      humor={humor}
      falando={falando}
      olhar={olhar}
      forma={forma}
      controllerExtra={freezaController}
      pele={info.corCorpo}
      corTronco={info.corCorpo}
      corBraco={info.corCorpo}
      corMao={info.corCorpo}
      corPerna={info.corCorpo}
      corPe={info.corDetalhe}
      cabelo={info.corDetalhe}
      olho={info.corOlho}
      brilhoEmissivo={isDourado ? '#facc15' : '#c084fc'}
      intensidadeEmissiva={isDourado ? 0.35 : 0.08}
      rimCor={rimCor}
      rimIntensidade={isDourado ? 0.8 : 0.45}
      escalaTronco={isLargo ? [1.14, 1.05, 1.04] : [0.92, 1, 0.9]}
      escalaCabeca={[0.96, 1.03, 1]}
      noTronco={
        <>
          <mesh position={[0, -0.06, 0.19]} material={detalheMat}>
            <boxGeometry args={[0.31, 0.22, 0.1]} />
          </mesh>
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
        </>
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

          <FreezaAura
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
          <mesh position={[0, 0.26, 0]} scale={[0.72, 0.48, 0.82]}>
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
                material={detalheMat}
              />
              <mesh
                geometry={chifreGeo}
                position={[0.24, 0.31, 0.02]}
                rotation={[0.08, 0, -0.72]}
                scale={[-0.14, 0.34, 0.14]}
                material={detalheMat}
              />
            </>
          )}
        </>
      }
    />
  );
};