// Caminho: frontend/src/features/mascote/components/rig/MascoteRosto.tsx
import { useEffect, useMemo, useRef, type FC } from 'react';
import type { Group, Mesh } from 'three';
import type { MascoteHumor } from '../../types/mascote';
import { createAnimeToonMaterial, updateAnimeToonMaterial } from './materials';
import type {
  EstiloSobrancelha,
  MascotIaContexto,
  RigAnimationTargets,
} from './types';
import { useMascotController } from './useMascotController';

export interface MascoteRostoProps {
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
  pele: string;
  cabelo: string;
  olho: string;
  brilhoEmissivo?: string;
  intensidadeEmissiva?: number;
  bochechasVisiveis?: boolean;
  estiloSobrancelha?: EstiloSobrancelha;
  rimCor?: string;
  rimIntensidade?: number;
  iaContexto?: MascotIaContexto;
  targetsRef: React.MutableRefObject<RigAnimationTargets>;
}

export const MascoteRosto: FC<MascoteRostoProps> = ({
  humor,
  falando = false,
  olhar,
  pele,
  cabelo,
  olho,
  brilhoEmissivo = '#38bdf8',
  intensidadeEmissiva = 0,
  bochechasVisiveis = false,
  estiloSobrancelha = 'normal',
  rimCor = '#ffffff',
  rimIntensidade = 0.22,
  iaContexto,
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

  useMascotController(targetsRef, {
    humor,
    falando,
    olhar,
    estiloSobrancelha,
    temRostoExpressoes: bochechasVisiveis,
    iaContexto,
  });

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
  }, [peleMat, sobrMat, pele, cabelo, brilhoEmissivo, intensidadeEmissiva, rimCor, rimIntensidade]);

  useEffect(() => {
    return () => {
      peleMat.dispose();
      sobrMat.dispose();
    };
  }, [peleMat, sobrMat]);

  return (
    <>
      {estiloSobrancelha === 'ssj3' && (
        <group position={[0, 0.155, 0.345]}>
          <mesh position={[-0.12, 0, 0]} rotation={[0.1, 0.18, -0.28]} material={peleMat}>
            <boxGeometry args={[0.145, 0.042, 0.065]} />
          </mesh>
          <mesh position={[0.12, 0, 0]} rotation={[0.1, -0.18, 0.28]} material={peleMat}>
            <boxGeometry args={[0.145, 0.042, 0.065]} />
          </mesh>
        </group>
      )}

      <group ref={olhoEsq} position={[-0.145, 0.048, 0.352]} rotation={[0, -0.14, 0]}>
        <mesh scale={[1.05, 0.92, 0.36]}>
          <sphereGeometry args={[0.09, 20, 20]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
        <mesh ref={pupEsq} position={[0, 0, 0.025]} scale={[0.92, 1.08, 0.38]}>
          <sphereGeometry args={[0.048, 16, 16]} />
          <meshStandardMaterial
            color={olho}
            emissive={olho}
            emissiveIntensity={intensidadeEmissiva > 0 ? 0.55 : 0.12}
            roughness={0.2}
          />
          <mesh position={[0, 0, 0.022]} scale={[0.45, 0.45, 0.6]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshBasicMaterial color="#090d16" />
          </mesh>
          <mesh position={[0.022, 0.022, 0.032]}>
            <sphereGeometry args={[0.011, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </mesh>
        <mesh
          ref={palpebraEsq}
          position={[0, 0.085, 0.01]}
          scale={[1.1, 0.42, 0.42]}
          material={peleMat}
        >
          <sphereGeometry args={[0.09, 14, 10]} />
        </mesh>
      </group>

      <group ref={olhoDir} position={[0.145, 0.048, 0.352]} rotation={[0, 0.14, 0]}>
        <mesh scale={[1.05, 0.92, 0.36]}>
          <sphereGeometry args={[0.09, 20, 20]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
        <mesh ref={pupDir} position={[0, 0, 0.025]} scale={[0.92, 1.08, 0.38]}>
          <sphereGeometry args={[0.048, 16, 16]} />
          <meshStandardMaterial
            color={olho}
            emissive={olho}
            emissiveIntensity={intensidadeEmissiva > 0 ? 0.55 : 0.12}
            roughness={0.2}
          />
          <mesh position={[0, 0, 0.022]} scale={[0.45, 0.45, 0.6]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshBasicMaterial color="#090d16" />
          </mesh>
          <mesh position={[0.022, 0.022, 0.032]}>
            <sphereGeometry args={[0.011, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </mesh>
        <mesh
          ref={palpebraDir}
          position={[0, 0.085, 0.01]}
          scale={[1.1, 0.42, 0.42]}
          material={peleMat}
        >
          <sphereGeometry args={[0.09, 14, 10]} />
        </mesh>
      </group>

      <mesh
        position={[0, -0.038, 0.415]}
        rotation={[0.4, 0, 0]}
        scale={[0.6, 1, 0.7]}
        material={peleMat}
      >
        <coneGeometry args={[0.032, 0.065, 4]} />
      </mesh>

      <mesh
        ref={bochechaEsq}
        position={[-0.21, -0.055, 0.335]}
        scale={[1.2, 0.7, 0.35]}
        visible={false}
      >
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshBasicMaterial color={corBochecha} transparent opacity={0.55} />
      </mesh>
      <mesh
        ref={bochechaDir}
        position={[0.21, -0.055, 0.335]}
        scale={[1.2, 0.7, 0.35]}
        visible={false}
      >
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshBasicMaterial color={corBochecha} transparent opacity={0.55} />
      </mesh>

      <mesh ref={sobrEsq} position={[-0.145, 0.176, 0.372]} material={sobrMat}>
        <boxGeometry args={[0.13, 0.028, 0.032]} />
      </mesh>
      <mesh ref={sobrDir} position={[0.145, 0.176, 0.372]} material={sobrMat}>
        <boxGeometry args={[0.13, 0.028, 0.032]} />
      </mesh>

      <mesh ref={boca} position={[0, -0.18, 0.372]} scale={[1, 0.36, 0.25]}>
        <sphereGeometry args={[0.075, 16, 12]} />
        <meshBasicMaterial color={corBoca} />
      </mesh>
    </>
  );
};