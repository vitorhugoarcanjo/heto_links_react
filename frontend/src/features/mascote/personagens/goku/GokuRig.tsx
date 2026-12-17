// Caminho: frontend/src/features/mascote/personagens/goku/GokuRig.tsx
import { useEffect, useMemo, useRef, type FC } from 'react';
import * as THREE from 'three';
import type { MascoteHumor } from '../../types/mascote';
import { RigHumanoide } from '../../components/rig/RigHumanoide';
import { getHairCapGeometry } from '../../components/rig/geometries';
import {
  createAnimeToonMaterial,
  updateAnimeToonMaterial,
} from '../../components/rig/materials';
import {
  GOKU_FORMAS_CONFIG,
  GOKU_PERFIL_IA,
  type GokuFormaId,
} from './config';
import {
  createGokuSpikeGeometry,
  createGokuSsj3HairCapGeometry,
  createGokuSsj3ManeGeometry,
  createGokuTailGeometry,
} from './geometries';
import { GokuEfeitos } from './efeitos';
import { useGokuController } from './GokuController';
import { useGokuTraje } from './roupas';

interface MechaSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: [number, number, number];
  curveZ: number;
  curveX?: number;
  liftFactor: number;
}

const MECHAS_BASE: MechaSpec[] = [
  {
    pos: [-0.23, 0.25, 0.28],
    rot: [0.85, -0.35, 0.65],
    scale: [0.16, 0.31, 0.14],
    curveZ: 0.2,
    liftFactor: 0.7,
  },
  {
    pos: [-0.09, 0.29, 0.31],
    rot: [0.95, -0.1, 0.22],
    scale: [0.17, 0.33, 0.15],
    curveZ: 0.24,
    liftFactor: 0.85,
  },
  {
    pos: [0.05, 0.29, 0.31],
    rot: [0.92, 0.12, -0.24],
    scale: [0.17, 0.32, 0.15],
    curveZ: 0.22,
    liftFactor: 0.85,
  },
  {
    pos: [0.22, 0.26, 0.28],
    rot: [0.82, 0.36, -0.62],
    scale: [0.16, 0.3, 0.14],
    curveZ: 0.2,
    liftFactor: 0.7,
  },
  {
    pos: [-0.26, 0.2, 0.04],
    rot: [0.12, -0.18, 1.05],
    scale: [0.24, 0.56, 0.2],
    curveZ: -0.16,
    curveX: -0.12,
    liftFactor: 1,
  },
  {
    pos: [-0.3, 0.04, 0.02],
    rot: [0.08, -0.22, 1.38],
    scale: [0.22, 0.48, 0.18],
    curveZ: -0.12,
    liftFactor: 0.9,
  },
  {
    pos: [0.26, 0.22, 0.05],
    rot: [0.1, 0.18, -1.02],
    scale: [0.24, 0.54, 0.2],
    curveZ: -0.16,
    curveX: 0.12,
    liftFactor: 1,
  },
  {
    pos: [0.31, 0.05, 0.02],
    rot: [0.08, 0.22, -1.36],
    scale: [0.21, 0.46, 0.18],
    curveZ: -0.12,
    liftFactor: 0.9,
  },
  {
    pos: [-0.13, 0.36, 0.08],
    rot: [-0.08, -0.1, 0.45],
    scale: [0.23, 0.52, 0.2],
    curveZ: -0.18,
    liftFactor: 1.1,
  },
  {
    pos: [0.02, 0.39, 0.04],
    rot: [-0.15, 0, -0.08],
    scale: [0.25, 0.58, 0.22],
    curveZ: -0.22,
    liftFactor: 1.15,
  },
  {
    pos: [0.16, 0.35, 0.08],
    rot: [-0.08, 0.1, -0.48],
    scale: [0.22, 0.5, 0.2],
    curveZ: -0.18,
    liftFactor: 1.1,
  },
  {
    pos: [-0.21, 0.18, -0.24],
    rot: [-0.88, -0.35, 0.48],
    scale: [0.24, 0.54, 0.19],
    curveZ: -0.2,
    liftFactor: 0.75,
  },
  {
    pos: [0.21, 0.18, -0.24],
    rot: [-0.88, 0.35, -0.48],
    scale: [0.24, 0.54, 0.19],
    curveZ: -0.2,
    liftFactor: 0.75,
  },
  {
    pos: [-0.1, 0.24, -0.29],
    rot: [-0.95, -0.14, 0.16],
    scale: [0.25, 0.56, 0.2],
    curveZ: -0.22,
    liftFactor: 0.8,
  },
  {
    pos: [0.1, 0.24, -0.29],
    rot: [-0.95, 0.14, -0.16],
    scale: [0.25, 0.56, 0.2],
    curveZ: -0.22,
    liftFactor: 0.8,
  },
  {
    pos: [0, 0.02, -0.36],
    rot: [-1.45, 0, 0],
    scale: [0.22, 0.44, 0.17],
    curveZ: -0.16,
    liftFactor: 0.5,
  },
];

const SSJ3_MANE_SPECS: Array<[number, number, number, number]> = [
  [-0.56, 1.12, 0.1, 0.078],
  [-0.43, 1.24, 0.15, 0.084],
  [-0.29, 1.32, 0.2, 0.09],
  [-0.145, 1.35, 0.24, 0.096],
  [0, 1.36, 0.26, 0.1],
  [0.145, 1.35, 0.24, 0.096],
  [0.29, 1.32, 0.2, 0.09],
  [0.43, 1.24, 0.15, 0.084],
  [0.56, 1.12, 0.1, 0.078],
];

const INDICES_MECHAS_TOPO_SSJ3 = [0, 1, 2, 3, 8, 9, 10];

export interface GokuRigProps {
  humor: MascoteHumor;
  forma?: string;
  falando?: boolean;
  olhar: { x: number; y: number };
}

export const GokuRig: FC<GokuRigProps> = ({
  humor,
  forma,
  falando = false,
  olhar,
}) => {
  const formaId = (
    forma && forma in GOKU_FORMAS_CONFIG ? forma : 'base'
  ) as GokuFormaId;
  const cfg = GOKU_FORMAS_CONFIG[formaId];

  const cabeloRef = useRef<THREE.Group>(null);
  const caudaRef = useRef<THREE.Group>(null);
  const faixaPontaRef = useRef<THREE.Group>(null);

  const isSsj3 = formaId === 'ssj3';
  const isSsj4 = formaId === 'ssj4';
  const temCauda = formaId === 'base' || isSsj4;

  const hairCapGeo = useMemo(() => getHairCapGeometry(), []);
  const ssj3HairCapGeo = useMemo(() => createGokuSsj3HairCapGeometry(), []);
  const spikeGeos = useMemo(
    () =>
      MECHAS_BASE.map((mecha) =>
        createGokuSpikeGeometry(mecha.curveZ, mecha.curveX ?? 0)
      ),
    []
  );
  const ssj3ManeGeos = useMemo(
    () =>
      SSJ3_MANE_SPECS.map(([offset, length, curveOut, width]) =>
        createGokuSsj3ManeGeometry(offset, length, curveOut, width)
      ),
    []
  );
  const tailGeo = useMemo(() => createGokuTailGeometry(0, 1), []);
  const tailTipGeo = useMemo(() => createGokuTailGeometry(0.78, 1), []);

  const hairMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: cfg.cabelo,
        emissive: cfg.brilhoEmissivo,
        emissiveIntensity: cfg.intensidadeEmissiva * 0.35,
        rimColor: cfg.rimCor,
        rimIntensity: cfg.rimIntensidade * 1.1,
        rimStart: 0.48,
        rimEnd: 0.9,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const tailMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#b91c1c',
        emissive: '#7f1d1d',
        emissiveIntensity: 0.08,
        rimColor: '#f87171',
        rimIntensity: 0.85,
      }),
    []
  );
  const tailTipMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#1f1720',
        rimColor: '#7f1d1d',
        rimIntensity: 0.35,
      }),
    []
  );
  const baseTailMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#451a03',
        rimColor: '#92400e',
        rimIntensity: 0.25,
      }),
    []
  );

  useEffect(() => {
    updateAnimeToonMaterial(hairMat, {
      color: cfg.cabelo,
      emissive: cfg.brilhoEmissivo,
      emissiveIntensity: cfg.intensidadeEmissiva * 0.35,
      rimColor: cfg.rimCor,
      rimIntensity: cfg.rimIntensidade * 1.1,
    });
  }, [hairMat, cfg]);

  useEffect(() => {
    return () => {
      ssj3HairCapGeo.dispose();
      spikeGeos.forEach((geometry) => geometry.dispose());
      ssj3ManeGeos.forEach((geometry) => geometry.dispose());
      tailGeo.dispose();
      tailTipGeo.dispose();

      hairMat.dispose();
      tailMat.dispose();
      tailTipMat.dispose();
      baseTailMat.dispose();
    };
  }, [
    ssj3HairCapGeo,
    spikeGeos,
    ssj3ManeGeos,
    tailGeo,
    tailTipGeo,
    hairMat,
    tailMat,
    tailTipMat,
    baseTailMat,
  ]);

  const gokuController = useGokuController({
    formaId,
    cabeloRef,
    caudaRef,
    faixaPontaRef,
  });

  const traje = useGokuTraje(formaId, cfg, faixaPontaRef);

  const iaContexto = useMemo(
    () => ({
      personagemId: 'goku',
      estiloIa: GOKU_PERFIL_IA.estiloIa,
      humoresPreferidos: GOKU_PERFIL_IA.humoresPreferidos,
      formaAtiva: formaId,
    }),
    [formaId]
  );

  const indicesMechasVisiveis = isSsj3
    ? INDICES_MECHAS_TOPO_SSJ3
    : MECHAS_BASE.map((_, index) => index);

  const zCauda = -0.23 * cfg.escalaTronco;

  return (
    <RigHumanoide
      personagemId="goku"
      humor={humor}
      falando={falando}
      olhar={olhar}
      forma={formaId}
      energia={formaId === 'base' ? 1 : 1.1}
      iaContexto={iaContexto}
      controllerExtra={gokuController}
      pele={isSsj4 ? '#e9a77e' : '#f4be96'}
      corTronco={traje.corTronco}
      corBraco={traje.corBraco}
      corMao={traje.corMao}
      corPerna={traje.corPerna}
      corPe={traje.corPe}
      corEsclera={traje.corEsclera}
      cabelo={cfg.cabelo}
      olho={cfg.olho}
      brilhoEmissivo={cfg.brilhoEmissivo}
      intensidadeEmissiva={cfg.intensidadeEmissiva}
      escalaTronco={cfg.escalaTronco}
      rimCor={cfg.rimCor}
      rimIntensidade={cfg.rimIntensidade}
      mostrarSobrancelhas={!cfg.semSobrancelhas}
      bochechasVisiveis
      musculoso={traje.musculoso}
      ocultarPartes={traje.ocultarPartes}
      acimaDosOlhos={traje.acimaDosOlhos}
      noTronco={traje.noTronco}
      naCintura={traje.naCintura}
      noBracoEsq={traje.noBracoEsq}
      noBracoDir={traje.noBracoDir}
      naPernaEsq={traje.naPernaEsq}
      naPernaDir={traje.naPernaDir}
      noPeEsq={traje.noPeEsq}
      noPeDir={traje.noPeDir}
      naCabeca={
        <group ref={cabeloRef}>
          <mesh
            geometry={isSsj3 ? ssj3HairCapGeo : hairCapGeo}
            material={hairMat}
          />

          {indicesMechasVisiveis.map((index) => {
            const mecha = MECHAS_BASE[index];
            const lengthScale = 1 + (cfg.escalaPonta - 1) * mecha.liftFactor;
            const widthScale =
              formaId === 'ssj2'
                ? 0.92
                : 1 + (cfg.escalaPonta - 1) * 0.25;
            const tiltX =
              mecha.rot[0] + cfg.inclinacaoCabelo * mecha.liftFactor;
            const spreadZ =
              mecha.rot[2] +
              Math.sign(mecha.rot[2] || 0) * cfg.aberturaCabelo * 0.35;

            return (
              <mesh
                key={`goku-spike-${index}`}
                geometry={spikeGeos[index]}
                material={hairMat}
                position={mecha.pos}
                rotation={[tiltX, mecha.rot[1], spreadZ]}
                scale={[
                  mecha.scale[0] * widthScale,
                  mecha.scale[1] * lengthScale,
                  mecha.scale[2] * widthScale,
                ]}
              />
            );
          })}

          {isSsj3 &&
            ssj3ManeGeos.map((geometry, index) => (
              <mesh
                key={`goku-ssj3-mane-${index}`}
                geometry={geometry}
                material={hairMat}
              />
            ))}
        </group>
      }
      atrasTronco={
        <>
          {temCauda &&
            (isSsj4 ? (
              <group
                ref={caudaRef}
                position={[0, -0.32, zCauda]}
                rotation={[0.12, 0, -0.08]}
              >
                <mesh geometry={tailGeo} material={tailMat} />
                <mesh geometry={tailTipGeo} material={tailTipMat} />
              </group>
            ) : (
              <group
                ref={caudaRef}
                position={[0, -0.34, zCauda]}
                rotation={[0.72, 0, 0]}
              >
                <mesh material={baseTailMat}>
                  <capsuleGeometry args={[0.04, 0.28, 6, 12]} />
                </mesh>
              </group>
            ))}

          {traje.atrasTronco}

          <GokuEfeitos cfg={cfg} />
        </>
      }
    />
  );
};