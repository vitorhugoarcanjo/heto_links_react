// Caminho: frontend/src/features/mascote/components/rig/MascoteRosto.tsx
import {
  useEffect,
  useMemo,
  useRef,
  type FC,
  type MutableRefObject,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Group,
  type Mesh,
} from 'three';
import type { MascoteHumor } from '../core/tipos/MascoteEstado';
import { createAnimeToonMaterial, updateAnimeToonMaterial } from './materials';
import type {
  MascoteRostoProporcoes,
  RigAnimationTargets,
} from './types';

export interface MascoteRostoProps {
  humor: MascoteHumor;
  pele: string;
  cabelo: string;
  olho: string;
  corEsclera?: string;
  brilhoEmissivo?: string;
  intensidadeEmissiva?: number;
  rimCor?: string;
  rimIntensidade?: number;
  mostrarNariz?: boolean;
  escalaNariz?: number;
  mostrarSobrancelhas?: boolean;
  mostrarBochechas?: boolean;
  proporcoes?: MascoteRostoProporcoes;
  /** Slot opcional para detalhes acima/ao redor dos olhos específicos de cada personagem */
  acimaDosOlhos?: ReactNode;
  targetsRef: MutableRefObject<RigAnimationTargets>;
}

interface OlhoMontadoProps {
  lado: -1 | 1;
  grupoRef: RefObject<Group | null>;
  pupilaRef: RefObject<Mesh | null>;
  palpebraRef: RefObject<Mesh | null>;
  escleraMat: MeshBasicMaterial;
  irisMat: MeshStandardMaterial;
  pupilaMat: MeshBasicMaterial;
  brilhoOlhoMat: MeshBasicMaterial;
  peleMat: ReturnType<typeof createAnimeToonMaterial>;
  palpebraRepousoY: number;
}

const OlhoMontado: FC<OlhoMontadoProps> = ({
  lado,
  grupoRef,
  pupilaRef,
  palpebraRef,
  escleraMat,
  irisMat,
  pupilaMat,
  brilhoOlhoMat,
  peleMat,
  palpebraRepousoY,
}) => (
  <group
    ref={grupoRef}
    position={[lado * 0.145, 0.048, 0.352]}
    rotation={[0, lado * 0.14, 0]}
  >
    <mesh scale={[1.05, 0.92, 0.36]} material={escleraMat}>
      <sphereGeometry args={[0.09, 20, 20]} />
    </mesh>
    <mesh
      ref={pupilaRef}
      position={[0, 0, 0.025]}
      scale={[0.92, 1.08, 0.38]}
      material={irisMat}
    >
      <sphereGeometry args={[0.048, 16, 16]} />
      <mesh
        position={[0, 0, 0.022]}
        scale={[0.45, 0.45, 0.6]}
        material={pupilaMat}
      >
        <sphereGeometry args={[0.045, 10, 10]} />
      </mesh>
      <mesh position={[0.022, 0.022, 0.032]} material={brilhoOlhoMat}>
        <sphereGeometry args={[0.011, 8, 8]} />
      </mesh>
    </mesh>
    <mesh
      ref={palpebraRef}
      position={[0, palpebraRepousoY, 0.01]}
      scale={[1.1, 0.42, 0.42]}
      material={peleMat}
    >
      <sphereGeometry args={[0.09, 14, 10]} />
    </mesh>
  </group>
);

export const MascoteRosto: FC<MascoteRostoProps> = ({
  humor,
  pele,
  cabelo,
  olho,
  corEsclera = '#f8fafc',
  brilhoEmissivo = '#38bdf8',
  intensidadeEmissiva = 0,
  rimCor = '#ffffff',
  rimIntensidade = 0.22,
  mostrarNariz = true,
  escalaNariz = 1,
  mostrarSobrancelhas = true,
  mostrarBochechas = false,
  proporcoes,
  acimaDosOlhos,
  targetsRef,
}) => {
  const boca = useRef<Mesh>(null);
  const olhoEsq = useRef<Group>(null);
  const olhoDir = useRef<Group>(null);
  const pupEsq = useRef<Mesh>(null);
  const pupDir = useRef<Mesh>(null);
  const palpebraEsq = useRef<Mesh>(null);
  const palpebraDir = useRef<Mesh>(null);
  const sobrEsq = useRef<Mesh>(null);
  const sobrDir = useRef<Mesh>(null);
  const bochechaEsq = useRef<Mesh>(null);
  const bochechaDir = useRef<Mesh>(null);

  const palpebraRepousoY = proporcoes?.palpebraRepousoY ?? 0.085;
  const sobrancelhaY = proporcoes?.sobrancelhaY ?? 0.176;
  const bocaY = proporcoes?.bocaY ?? -0.18;

  useEffect(() => {
    targetsRef.current = {
      ...targetsRef.current,
      mouth: boca.current,
      leftEye: olhoEsq.current,
      rightEye: olhoDir.current,
      leftPupil: pupEsq.current,
      rightPupil: pupDir.current,
      leftEyelid: palpebraEsq.current,
      rightEyelid: palpebraDir.current,
      leftBrow: sobrEsq.current,
      rightBrow: sobrDir.current,
      leftCheek: bochechaEsq.current,
      rightCheek: bochechaDir.current,
    };

    return () => {
      targetsRef.current = {
        ...targetsRef.current,
        mouth: null,
        leftEye: null,
        rightEye: null,
        leftPupil: null,
        rightPupil: null,
        leftEyelid: null,
        rightEyelid: null,
        leftBrow: null,
        rightBrow: null,
        leftCheek: null,
        rightCheek: null,
      };
    };
  }, [targetsRef, mostrarSobrancelhas]);

  const corBoca =
    humor === 'bravo' || humor === 'doidao' || humor === 'susto'
      ? '#9f1239'
      : humor === 'feliz' || humor === 'animado'
        ? '#be123c'
        : '#31102f';
  const corBochecha = humor === 'bravo' ? '#ef4444' : '#fb7185';

  const peleMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: pele,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.8,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const sobrMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: cabelo,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.5,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const escleraMat = useMemo(
    () => new MeshBasicMaterial({ color: corEsclera }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const pupilaMat = useMemo(
    () => new MeshBasicMaterial({ color: '#090d16' }),
    []
  );
  const brilhoOlhoMat = useMemo(
    () => new MeshBasicMaterial({ color: '#ffffff' }),
    []
  );
  const irisMat = useMemo(
    () =>
      new MeshStandardMaterial({
        color: olho,
        emissive: olho,
        emissiveIntensity: intensidadeEmissiva > 0 ? 0.55 : 0.12,
        roughness: 0.2,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const bochechaMat = useMemo(
    () =>
      new MeshBasicMaterial({
        color: corBochecha,
        transparent: true,
        opacity: 0.55,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const bocaMat = useMemo(
    () => new MeshBasicMaterial({ color: corBoca }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    updateAnimeToonMaterial(peleMat, {
      color: pele,
      emissive: brilhoEmissivo,
      emissiveIntensity: intensidadeEmissiva * 0.08,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.8,
    });
    updateAnimeToonMaterial(sobrMat, {
      color: cabelo,
      emissive: brilhoEmissivo,
      emissiveIntensity: intensidadeEmissiva * 0.25,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.6,
    });
  }, [
    peleMat,
    sobrMat,
    pele,
    cabelo,
    brilhoEmissivo,
    intensidadeEmissiva,
    rimCor,
    rimIntensidade,
  ]);

  useEffect(() => {
    escleraMat.color.set(corEsclera);
  }, [escleraMat, corEsclera]);

  useEffect(() => {
    irisMat.color.set(olho);
    irisMat.emissive.set(olho);
    irisMat.emissiveIntensity = intensidadeEmissiva > 0 ? 0.55 : 0.12;
  }, [irisMat, olho, intensidadeEmissiva]);

  useEffect(() => {
    bochechaMat.color.set(corBochecha);
  }, [bochechaMat, corBochecha]);

  useEffect(() => {
    bocaMat.color.set(corBoca);
  }, [bocaMat, corBoca]);

  useEffect(() => {
    return () => {
      peleMat.dispose();
      sobrMat.dispose();
      escleraMat.dispose();
      pupilaMat.dispose();
      brilhoOlhoMat.dispose();
      irisMat.dispose();
      bochechaMat.dispose();
      bocaMat.dispose();
    };
  }, [
    peleMat,
    sobrMat,
    escleraMat,
    pupilaMat,
    brilhoOlhoMat,
    irisMat,
    bochechaMat,
    bocaMat,
  ]);

  return (
    <>
      {acimaDosOlhos}

      <OlhoMontado
        lado={-1}
        grupoRef={olhoEsq}
        pupilaRef={pupEsq}
        palpebraRef={palpebraEsq}
        escleraMat={escleraMat}
        irisMat={irisMat}
        pupilaMat={pupilaMat}
        brilhoOlhoMat={brilhoOlhoMat}
        peleMat={peleMat}
        palpebraRepousoY={palpebraRepousoY}
      />
      <OlhoMontado
        lado={1}
        grupoRef={olhoDir}
        pupilaRef={pupDir}
        palpebraRef={palpebraDir}
        escleraMat={escleraMat}
        irisMat={irisMat}
        pupilaMat={pupilaMat}
        brilhoOlhoMat={brilhoOlhoMat}
        peleMat={peleMat}
        palpebraRepousoY={palpebraRepousoY}
      />

      {mostrarNariz && (
        <mesh
          position={[0, -0.038, 0.415]}
          rotation={[0.4, 0, 0]}
          scale={[0.6 * escalaNariz, escalaNariz, 0.7 * escalaNariz]}
          material={peleMat}
        >
          <coneGeometry args={[0.032, 0.065, 4]} />
        </mesh>
      )}

      {([-1, 1] as const).map((lado) => (
        <mesh
          key={`cheek-${lado}`}
          ref={lado === -1 ? bochechaEsq : bochechaDir}
          position={[lado * 0.21, -0.055, 0.335]}
          scale={[1.2, 0.7, 0.35]}
          visible={mostrarBochechas}
          material={bochechaMat}
        >
          <sphereGeometry args={[0.04, 12, 12]} />
        </mesh>
      ))}

      {mostrarSobrancelhas &&
        ([-1, 1] as const).map((lado) => (
          <mesh
            key={`brow-${lado}`}
            ref={lado === -1 ? sobrEsq : sobrDir}
            position={[lado * 0.145, sobrancelhaY, 0.372]}
            material={sobrMat}
          >
            <boxGeometry args={[0.13, 0.028, 0.032]} />
          </mesh>
        ))}

      <mesh
        ref={boca}
        position={[0, bocaY, 0.372]}
        scale={[1, 0.36, 0.25]}
        material={bocaMat}
      >
        <sphereGeometry args={[0.075, 16, 12]} />
      </mesh>
    </>
  );
};