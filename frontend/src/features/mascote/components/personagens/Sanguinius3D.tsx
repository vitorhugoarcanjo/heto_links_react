import { useEffect, useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { MascoteHumor, SanguiniusFormaId } from '../../types/mascote';
import { RigBase } from '../RigBase';
import { SanguiniusAura } from '../mascotCore/effects/SanguiniusAura';
import { getHairCapGeometry } from '../mascotCore/geometries';
import { createAnimeToonMaterial, updateAnimeToonMaterial } from '../mascotCore/materials';
import { SANGUINIUS_FORMAS_CONFIG } from '../mascotCore/sanguiniusFormasConfig';
import {
  createCapeGeometry,
  createHaloRayGeometry,
  createLockGeometry,
  createWingFeatherGeometry,
} from '../mascotCore/sanguiniusGeometries';

export interface Sanguinius3DProps {
  humor: MascoteHumor;
  forma: SanguiniusFormaId;
  falando?: boolean;
  olhar: { x: number; y: number };
}

interface PenaCamada {
  pos: [number, number, number];
  rotZ: number;
  scale: number;
  length: number;
  maxWidth: number;
  lift: number;
  back: number;
}

const PENAS_DIREITA: PenaCamada[] = [
  { pos: [0.01, 0.11, -0.01], rotZ: 0.54, scale: 0.98, length: 0.48, maxWidth: 0.125, lift: 0.11, back: -0.08 },
  { pos: [0.02, 0.06, -0.02], rotZ: 0.36, scale: 0.96, length: 0.46, maxWidth: 0.12, lift: 0.09, back: -0.07 },
  { pos: [0.02, 0.01, -0.03], rotZ: 0.18, scale: 0.94, length: 0.43, maxWidth: 0.115, lift: 0.07, back: -0.06 },
  { pos: [0.02, -0.04, -0.04], rotZ: 0.0, scale: 0.9, length: 0.39, maxWidth: 0.11, lift: 0.05, back: -0.06 },
  { pos: [0.01, -0.08, -0.05], rotZ: -0.18, scale: 0.84, length: 0.34, maxWidth: 0.105, lift: 0.03, back: -0.05 },
  { pos: [0.01, -0.12, -0.06], rotZ: -0.34, scale: 0.78, length: 0.28, maxWidth: 0.095, lift: 0.02, back: -0.04 },
];

const RAIOS_HALO = [-0.88, -0.58, -0.29, 0, 0.29, 0.58, 0.88];

const MECHAS_SANGUINIUS = [
  { x: -0.32, drop: 0.54, back: -0.06 },
  { x: -0.21, drop: 0.6, back: -0.12 },
  { x: -0.08, drop: 0.64, back: -0.18 },
  { x: 0.08, drop: 0.64, back: -0.18 },
  { x: 0.21, drop: 0.6, back: -0.12 },
  { x: 0.32, drop: 0.54, back: -0.06 },
];

export const Sanguinius3D: FC<Sanguinius3DProps> = ({
  humor,
  forma,
  falando = false,
  olhar,
}) => {
  const cfg = SANGUINIUS_FORMAS_CONFIG[forma] ?? SANGUINIUS_FORMAS_CONFIG.base;
  const asaEsqRef = useRef<Group>(null);
  const asaDirRef = useRef<Group>(null);
  const haloRef = useRef<Group>(null);

  const hairCapGeo = useMemo(() => getHairCapGeometry(), []);
  const capeGeo = useMemo(() => createCapeGeometry(), []);
  const haloRayGeo = useMemo(() => createHaloRayGeometry(0.19, 0.038), []);
  const lockGeos = useMemo(
    () => MECHAS_SANGUINIUS.map((m) => createLockGeometry(m.x, m.drop, m.back)),
    []
  );
  const featherGeos = useMemo(
    () =>
      PENAS_DIREITA.map((p) =>
        createWingFeatherGeometry(p.length, p.maxWidth, p.lift, p.back)
      ),
    []
  );

  const peleEscuraMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#d99b72',
        rimColor: cfg.rimCor,
        rimIntensity: cfg.rimIntensidade * 0.6,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const ouroMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#facc15',
        emissive: '#f59e0b',
        emissiveIntensity: 0.2,
        rimColor: cfg.rimCor,
        rimIntensity: cfg.rimIntensidade,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const carmesimMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#991b1b',
        rimColor: cfg.rimCor,
        rimIntensity: cfg.rimIntensidade * 0.85,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const asaMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#e2e8f0',
        rimColor: cfg.rimCor,
        rimIntensity: cfg.rimIntensidade * 0.95,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const cabeloMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: cfg.cabelo,
        emissive: cfg.brilhoEmissivo,
        emissiveIntensity: cfg.intensidadeEmissiva * 0.3,
        rimColor: cfg.rimCor,
        rimIntensity: cfg.rimIntensidade,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    const isFuria = forma === 'furia';
    updateAnimeToonMaterial(peleEscuraMat, {
      color: isFuria ? '#c27d55' : '#d99b72',
      rimColor: cfg.rimCor,
      rimIntensity: cfg.rimIntensidade * 0.6,
    });
    updateAnimeToonMaterial(ouroMat, {
      color: isFuria ? '#eab308' : '#facc15',
      emissive: cfg.brilhoEmissivo,
      emissiveIntensity: cfg.intensidadeEmissiva * 0.35,
      rimColor: cfg.rimCor,
      rimIntensity: cfg.rimIntensidade,
    });
    updateAnimeToonMaterial(carmesimMat, {
      color: isFuria ? '#7f1d1d' : '#991b1b',
      rimColor: cfg.rimCor,
      rimIntensity: cfg.rimIntensidade * 0.85,
    });
    updateAnimeToonMaterial(asaMat, {
      color: isFuria ? '#fecaca' : '#e2e8f0',
      rimColor: cfg.rimCor,
      rimIntensity: cfg.rimIntensidade * 0.95,
    });
    updateAnimeToonMaterial(cabeloMat, {
      color: cfg.cabelo,
      emissive: cfg.brilhoEmissivo,
      emissiveIntensity: cfg.intensidadeEmissiva * 0.3,
      rimColor: cfg.rimCor,
      rimIntensity: cfg.rimIntensidade,
    });
  }, [peleEscuraMat, ouroMat, carmesimMat, asaMat, cabeloMat, forma, cfg]);

  useEffect(() => {
    return () => {
      capeGeo.dispose();
      haloRayGeo.dispose();
      lockGeos.forEach((g) => g.dispose());
      featherGeos.forEach((g) => g.dispose());
      peleEscuraMat.dispose();
      ouroMat.dispose();
      carmesimMat.dispose();
      asaMat.dispose();
      cabeloMat.dispose();
    };
  }, [
    capeGeo,
    haloRayGeo,
    lockGeos,
    featherGeos,
    peleEscuraMat,
    ouroMat,
    carmesimMat,
    asaMat,
    cabeloMat,
  ]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const isEnergetico =
      forma === 'furia' || forma === 'ascensao' || humor === 'animado' || humor === 'doidao';
    const freq = forma === 'furia' ? 8.2 : isEnergetico ? 5.2 : 3.4;
    const amp = forma === 'ascensao' ? 0.2 : forma === 'furia' ? 0.17 : 0.09;
    const baseSpread = forma === 'ascensao' ? 0.34 : forma === 'furia' ? 0.26 : 0.14;
    const flap = Math.sin(t * freq) * amp;

    if (asaEsqRef.current) {
      asaEsqRef.current.rotation.y = -baseSpread + flap;
      asaEsqRef.current.rotation.z = flap * 0.18;
    }
    if (asaDirRef.current) {
      asaDirRef.current.rotation.y = baseSpread - flap;
      asaDirRef.current.rotation.z = -flap * 0.18;
    }
    if (haloRef.current) {
      haloRef.current.rotation.z = Math.sin(t * 2.4) * 0.04;
    }
  });

  const mostrarEfeito =
    cfg.auraOpacidade > 0 || humor === 'animado' || humor === 'doidao' || humor === 'bravo';
  const intensidadeEfeito =
    forma === 'ascensao'
      ? 0.95
      : forma === 'furia' || humor === 'doidao' || humor === 'bravo'
        ? 0.85
        : humor === 'animado'
          ? 0.65
          : 0.45;
  const mostrarRaios = Boolean(cfg.temRaios) || humor === 'doidao' || humor === 'bravo';

  return (
    <RigBase
      humor={humor}
      falando={falando}
      olhar={olhar}
      pele="#f4be96"
      roupa="#facc15"
      detalhe="#991b1b"
      cabelo={cfg.cabelo}
      olho={cfg.olho}
      corMao="#facc15"
      corPe="#991b1b"
      brilhoEmissivo={cfg.brilhoEmissivo}
      intensidadeEmissiva={cfg.intensidadeEmissiva}
      escalaTronco={cfg.escalaTronco}
      rimCor={cfg.rimCor}
      rimIntensidade={cfg.rimIntensidade}
      temBotas
      temMunhequeira
      bochechasVisiveis
      musculoso
      detalheMusculo={
        <>
          <mesh position={[-0.35, 0.12, 0.02]} rotation={[0, 0, 0.24]} material={ouroMat}>
            <boxGeometry args={[0.24, 0.15, 0.23]} />
          </mesh>
          <mesh position={[0.35, 0.12, 0.02]} rotation={[0, 0, -0.24]} material={ouroMat}>
            <boxGeometry args={[0.24, 0.15, 0.23]} />
          </mesh>
          <mesh position={[-0.36, 0.19, 0.08]} material={asaMat}>
            <dodecahedronGeometry args={[0.065, 0]} />
          </mesh>
          <mesh position={[0, -0.32, 0.16]} material={carmesimMat}>
            <boxGeometry args={[0.46, 0.075, 0.11]} />
          </mesh>
          <mesh position={[-0.08, -0.4, 0.18]} material={carmesimMat}>
            <boxGeometry args={[0.065, 0.16, 0.03]} />
          </mesh>
          <mesh position={[0.08, -0.4, 0.18]} material={carmesimMat}>
            <boxGeometry args={[0.065, 0.16, 0.03]} />
          </mesh>
        </>
      }
      naCabeca={
        <group>
          {/* Traços faciais mais definidos para diferenciar do rosto base */}
          <mesh
            position={[-0.135, 0.125, 0.388]}
            rotation={[0.18, -0.1, -0.16]}
            material={peleEscuraMat}
          >
            <boxGeometry args={[0.14, 0.022, 0.04]} />
          </mesh>
          <mesh
            position={[0.135, 0.125, 0.388]}
            rotation={[0.18, 0.1, 0.16]}
            material={peleEscuraMat}
          >
            <boxGeometry args={[0.14, 0.022, 0.04]} />
          </mesh>

          <mesh
            position={[0, -0.02, 0.432]}
            rotation={[0.28, 0, 0]}
            material={peleEscuraMat}
          >
            <coneGeometry args={[0.026, 0.078, 5]} />
          </mesh>

          <mesh position={[0, -0.125, 0.395]} material={peleEscuraMat}>
            <boxGeometry args={[0.055, 0.016, 0.025]} />
          </mesh>

          <mesh
            position={[-0.22, -0.22, 0.25]}
            rotation={[0.15, 0.42, 0.38]}
            material={peleEscuraMat}
          >
            <boxGeometry args={[0.16, 0.03, 0.04]} />
          </mesh>
          <mesh
            position={[0.22, -0.22, 0.25]}
            rotation={[0.15, -0.42, -0.38]}
            material={peleEscuraMat}
          >
            <boxGeometry args={[0.16, 0.03, 0.04]} />
          </mesh>
          <mesh position={[0, -0.325, 0.23]} material={peleEscuraMat}>
            <boxGeometry args={[0.11, 0.032, 0.04]} />
          </mesh>

          {/* Franja lateral emoldurando o rosto */}
          <mesh
            position={[-0.27, 0.04, 0.26]}
            rotation={[0.12, 0.35, -0.24]}
            material={cabeloMat}
          >
            <boxGeometry args={[0.07, 0.28, 0.06]} />
          </mesh>
          <mesh
            position={[0.27, 0.04, 0.26]}
            rotation={[0.12, -0.35, 0.24]}
            material={cabeloMat}
          >
            <boxGeometry args={[0.07, 0.28, 0.06]} />
          </mesh>

          <mesh geometry={hairCapGeo} material={cabeloMat} />
          {lockGeos.map((geo, idx) => (
            <mesh key={idx} geometry={geo} material={cabeloMat} />
          ))}

          <group ref={haloRef} position={[0, 0.14, -0.26]}>
            {RAIOS_HALO.map((ang, idx) => (
              <mesh
                key={idx}
                geometry={haloRayGeo}
                material={ouroMat}
                position={[Math.sin(ang) * 0.24, Math.cos(ang) * 0.24 - 0.12, -0.02]}
                rotation={[0, 0, -ang]}
                scale={idx === 3 ? 1.18 : 0.95}
              />
            ))}
          </group>
        </group>
      }
      atrasTronco={
        <>
          <mesh geometry={capeGeo} material={carmesimMat} />

          <group ref={asaEsqRef} position={[-0.14, 0.07, -0.22]} scale={[-1, 1, 1]}>
            {PENAS_DIREITA.map((p, idx) => (
              <mesh
                key={idx}
                geometry={featherGeos[idx]}
                material={asaMat}
                position={p.pos}
                rotation={[0, 0, p.rotZ]}
                scale={p.scale}
              />
            ))}
          </group>

          <group ref={asaDirRef} position={[0.14, 0.07, -0.22]}>
            {PENAS_DIREITA.map((p, idx) => (
              <mesh
                key={idx}
                geometry={featherGeos[idx]}
                material={asaMat}
                position={p.pos}
                rotation={[0, 0, p.rotZ]}
                scale={p.scale}
              />
            ))}
          </group>

          <SanguiniusAura
            visible={mostrarEfeito}
            intensidade={intensidadeEfeito}
            corPrincipal={cfg.particulasCor}
            corSecundaria={cfg.auraExterna}
            comRaios={mostrarRaios}
            corRaio={cfg.corRaios ?? '#fca5a5'}
          />
        </>
      }
    />
  );
};