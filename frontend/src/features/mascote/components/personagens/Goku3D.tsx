import { useEffect, useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { GokuFormaId, MascoteHumor } from '../../types/mascote';
import { RigBase } from '../RigBase';
import { EnergyAura } from '../mascotCore/effects/EnergyAura';
import { LightningArcs } from '../mascotCore/effects/LightningArcs';
import { GOKU_FORMAS } from '../mascotCore/formasConfig';
import {
  createHairSpikeGeometry,
  createSsj3ManeGeometry,
  getHairCapGeometry,
} from '../mascotCore/geometries';
import { createAnimeToonMaterial, updateAnimeToonMaterial } from '../mascotCore/materials';

export interface Goku3DProps {
  humor: MascoteHumor;
  forma: GokuFormaId;
  falando?: boolean;
  olhar: { x: number; y: number };
}

interface MechaSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: [number, number, number];
  curveZ: number;
  curveX?: number;
  liftFactor: number;
}

const MECHAS_BASE: MechaSpec[] = [
  { pos: [-0.23, 0.25, 0.28], rot: [0.85, -0.35, 0.65], scale: [0.16, 0.31, 0.14], curveZ: 0.2, liftFactor: 0.7 },
  { pos: [-0.09, 0.29, 0.31], rot: [0.95, -0.1, 0.22], scale: [0.17, 0.33, 0.15], curveZ: 0.24, liftFactor: 0.85 },
  { pos: [0.05, 0.29, 0.31], rot: [0.92, 0.12, -0.24], scale: [0.17, 0.32, 0.15], curveZ: 0.22, liftFactor: 0.85 },
  { pos: [0.22, 0.26, 0.28], rot: [0.82, 0.36, -0.62], scale: [0.16, 0.3, 0.14], curveZ: 0.2, liftFactor: 0.7 },

  { pos: [-0.26, 0.2, 0.04], rot: [0.12, -0.18, 1.05], scale: [0.24, 0.56, 0.2], curveZ: -0.16, curveX: -0.12, liftFactor: 1.0 },
  { pos: [-0.3, 0.04, 0.02], rot: [0.08, -0.22, 1.38], scale: [0.22, 0.48, 0.18], curveZ: -0.12, liftFactor: 0.9 },
  { pos: [0.26, 0.22, 0.05], rot: [0.1, 0.18, -1.02], scale: [0.24, 0.54, 0.2], curveZ: -0.16, curveX: 0.12, liftFactor: 1.0 },
  { pos: [0.31, 0.05, 0.02], rot: [0.08, 0.22, -1.36], scale: [0.21, 0.46, 0.18], curveZ: -0.12, liftFactor: 0.9 },

  { pos: [-0.13, 0.36, 0.08], rot: [-0.08, -0.1, 0.45], scale: [0.23, 0.52, 0.2], curveZ: -0.18, liftFactor: 1.1 },
  { pos: [0.02, 0.39, 0.04], rot: [-0.15, 0, -0.08], scale: [0.25, 0.58, 0.22], curveZ: -0.22, liftFactor: 1.15 },
  { pos: [0.16, 0.35, 0.08], rot: [-0.08, 0.1, -0.48], scale: [0.22, 0.5, 0.2], curveZ: -0.18, liftFactor: 1.1 },

  { pos: [-0.21, 0.18, -0.24], rot: [-0.88, -0.35, 0.48], scale: [0.24, 0.54, 0.19], curveZ: -0.2, liftFactor: 0.75 },
  { pos: [0.21, 0.18, -0.24], rot: [-0.88, 0.35, -0.48], scale: [0.24, 0.54, 0.19], curveZ: -0.2, liftFactor: 0.75 },
  { pos: [-0.1, 0.24, -0.29], rot: [-0.95, -0.14, 0.16], scale: [0.25, 0.56, 0.2], curveZ: -0.22, liftFactor: 0.8 },
  { pos: [0.1, 0.24, -0.29], rot: [-0.95, 0.14, -0.16], scale: [0.25, 0.56, 0.2], curveZ: -0.22, liftFactor: 0.8 },
  { pos: [0, 0.02, -0.36], rot: [-1.45, 0, 0], scale: [0.22, 0.44, 0.17], curveZ: -0.16, liftFactor: 0.5 },
];

export const Goku3D: FC<Goku3DProps> = ({ humor, forma, falando = false, olhar }) => {
  const cfg = GOKU_FORMAS[forma] ?? GOKU_FORMAS.base;
  const cabeloRef = useRef<Group>(null);
  const isSsj4 = forma === 'ssj4';

  const hairCapGeo = useMemo(() => getHairCapGeometry(), []);
  const spikeGeos = useMemo(
    () => MECHAS_BASE.map((m) => createHairSpikeGeometry(m.curveZ, m.curveX ?? 0)),
    []
  );
  const ssj3ManeGeos = useMemo(
    () => [
      createSsj3ManeGeometry(-0.68, 1.12, 0.1),
      createSsj3ManeGeometry(-0.52, 1.24, 0.15),
      createSsj3ManeGeometry(-0.34, 1.32, 0.2),
      createSsj3ManeGeometry(-0.16, 1.35, 0.24),
      createSsj3ManeGeometry(0.0, 1.36, 0.26),
      createSsj3ManeGeometry(0.16, 1.35, 0.24),
      createSsj3ManeGeometry(0.34, 1.32, 0.2),
      createSsj3ManeGeometry(0.52, 1.24, 0.15),
      createSsj3ManeGeometry(0.68, 1.12, 0.1),
    ],
    []
  );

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
      hairMat.dispose();
      spikeGeos.forEach((g) => g.dispose());
      ssj3ManeGeos.forEach((g) => g.dispose());
    };
  }, [hairMat, spikeGeos, ssj3ManeGeos]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (cabeloRef.current) {
      cabeloRef.current.position.y = forma !== 'base' ? Math.sin(t * 17) * 0.008 : 0;
    }
  });

  return (
    <RigBase
      humor={humor}
      falando={falando}
      olhar={olhar}
      pele="#f4be96"
      roupa={isSsj4 ? '#be123c' : '#ea580c'}
      detalhe={isSsj4 ? '#f59e0b' : '#1d4ed8'}
      cabelo={cfg.cabelo}
      olho={cfg.olho}
      corMao="#f4be96"
      corPe="#1d4ed8"
      brilhoEmissivo={cfg.brilhoEmissivo}
      intensidadeEmissiva={cfg.intensidadeEmissiva}
      escalaTronco={cfg.escalaTronco}
      rimCor={cfg.rimCor}
      rimIntensidade={cfg.rimIntensidade}
      estiloSobrancelha={cfg.semSobrancelhas ? 'ssj3' : 'normal'}
      temBotas
      temFaixaGoku
      temMangaGi={!isSsj4}
      temMunhequeira
      bochechasVisiveis
      musculoso
      naCabeca={
        <group ref={cabeloRef}>
          <mesh geometry={hairCapGeo} material={hairMat} />

          {MECHAS_BASE.map((m, idx) => {
            const lengthScale = 1 + (cfg.escalaPonta - 1) * m.liftFactor;
            const widthScale = forma === 'ssj2' ? 0.92 : 1 + (cfg.escalaPonta - 1) * 0.25;
            const tiltX = m.rot[0] + cfg.inclinacaoCabelo * m.liftFactor;
            const spreadZ = m.rot[2] + Math.sign(m.rot[2] || 0) * cfg.aberturaCabelo * 0.35;

            return (
              <mesh
                key={idx}
                geometry={spikeGeos[idx]}
                material={hairMat}
                position={m.pos}
                rotation={[tiltX, m.rot[1], spreadZ]}
                scale={[m.scale[0] * widthScale, m.scale[1] * lengthScale, m.scale[2] * widthScale]}
              />
            );
          })}

          {cfg.cabeloLongoSsj3 &&
            ssj3ManeGeos.map((geo, idx) => (
              <mesh key={`ssj3-mane-${idx}`} geometry={geo} material={hairMat} />
            ))}
        </group>
      }
      atrasTronco={
        <>
          {(forma === 'base' || forma === 'ssj4') && (
            <mesh position={[0, -0.34, -0.25]} rotation={[0.72, 0, 0]}>
              <capsuleGeometry args={[0.04, 0.28, 6, 12]} />
              <meshToonMaterial color={isSsj4 ? '#be123c' : '#451a03'} />
            </mesh>
          )}

          <EnergyAura
            visible={cfg.auraOpacidade > 0}
            outerColor={cfg.auraExterna}
            innerColor={cfg.auraInterna}
            opacity={cfg.auraOpacidade}
            speed={cfg.auraVelocidade}
            turbulence={cfg.auraTurbulencia}
            particleColor={cfg.particulasCor}
            particleCount={cfg.particulasQtd}
          />

          <LightningArcs
            visible={Boolean(cfg.temRaios)}
            color={cfg.corRaios}
            intensity={cfg.intensidadeRaios}
          />
        </>
      }
    />
  );
};