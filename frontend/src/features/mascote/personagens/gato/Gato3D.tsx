// Caminho: frontend/src/features/mascote/personagens/gato/Gato3D.tsx
import { useEffect, useMemo, useRef, type FC } from 'react';
import type { Group } from 'three';
import type { MascoteHumor } from '../../types/mascote';
import type { MascoteController } from '../../components/core/tipos/MascoteControllerTypes';
import { RigHumanoide } from '../../components/rig/RigHumanoide';
import { GATO_EFEITOS } from './config';
import { createGatoEarGeometry } from './geometries';
import { GatoEfeitos } from './efeitos';

export interface Gato3DProps {
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
  glbUrl?: string;
}

export const GATO_CONFIG_EFEITOS = GATO_EFEITOS;

export const Gato3D: FC<Gato3DProps> = ({ humor, falando = false, olhar }) => {
  const orelhaEsqRef = useRef<Group>(null);
  const orelhaDirRef = useRef<Group>(null);
  const caudaRef = useRef<Group>(null);
  const earGeo = useMemo(() => createGatoEarGeometry(0.12, 0.27), []);

  useEffect(() => {
    return () => {
      earGeo.dispose();
    };
  }, [earGeo]);

  const gatoController = useMemo<MascoteController>(
    () => ({
      id: 'gato-controller',
      atualizarEstado() {},
      atualizarFrame(frame) {
        const t = frame.tempo;
        const h = frame.estado.humor;
        const alerta = h === 'surpreso' || h === 'susto' || h === 'bravo';
        const giroOrelha = alerta
          ? Math.sin(t * 14) * 0.14
          : Math.sin(t * 2.5) * 0.05;

        if (orelhaEsqRef.current) {
          orelhaEsqRef.current.rotation.z = 0.34 + giroOrelha;
        }
        if (orelhaDirRef.current) {
          orelhaDirRef.current.rotation.z = -0.34 - giroOrelha;
        }

        if (caudaRef.current) {
          const velCauda = h === 'feliz' || h === 'animado' ? 8.5 : 3.4;
          caudaRef.current.rotation.y =
            Math.sin(t * velCauda) * 0.45 -
            frame.arraste.vx * 0.3 * frame.arraste.peso;
          caudaRef.current.rotation.x = -0.25 + Math.cos(t * 2.2) * 0.1;
        }
      },
    }),
    []
  );

  return (
    <RigHumanoide
      personagemId="gato"
      humor={humor}
      falando={falando}
      olhar={olhar}
      controllerExtra={gatoController}
      pele="#f59e0b"
      corTronco="#d97706"
      corBraco="#f59e0b"
      corMao="#fef3c7"
      corPerna="#d97706"
      corPe="#fef3c7"
      cabelo="#78350f"
      olho="#10b981"
      rimCor="#fde68a"
      rimIntensidade={0.3}
      escalaTronco={[0.98, 0.98, 0.94]}
      escalaCabeca={[1.05, 0.98, 1]}
      bochechasVisiveis
      atrasTronco={
        <>
          <group ref={caudaRef} position={[0, -0.38, -0.19]}>
            <mesh position={[0, 0.11, -0.19]} rotation={[-0.65, 0, 0]}>
              <capsuleGeometry args={[0.045, 0.34, 8, 14]} />
              <meshToonMaterial color="#f59e0b" />
            </mesh>
          </group>
          <GatoEfeitos humor={humor} />
        </>
      }
      naCabeca={
        <>
          <group
            ref={orelhaEsqRef}
            position={[-0.27, 0.36, 0.02]}
            rotation={[0, 0, 0.34]}
          >
            <mesh geometry={earGeo}>
              <meshToonMaterial color="#f59e0b" />
            </mesh>
            <mesh
              position={[0, -0.02, 0.045]}
              scale={[0.58, 0.68, 0.4]}
              geometry={earGeo}
            >
              <meshToonMaterial color="#fda4af" />
            </mesh>
          </group>

          <group
            ref={orelhaDirRef}
            position={[0.27, 0.36, 0.02]}
            rotation={[0, 0, -0.34]}
          >
            <mesh geometry={earGeo}>
              <meshToonMaterial color="#f59e0b" />
            </mesh>
            <mesh
              position={[0, -0.02, 0.045]}
              scale={[0.58, 0.68, 0.4]}
              geometry={earGeo}
            >
              <meshToonMaterial color="#fda4af" />
            </mesh>
          </group>

          <group position={[0, -0.075, 0.37]}>
            <mesh position={[-0.22, 0.015, 0]} rotation={[0, 0, 0.12]}>
              <boxGeometry args={[0.14, 0.012, 0.012]} />
              <meshBasicMaterial color="#78350f" />
            </mesh>
            <mesh position={[-0.22, -0.02, 0]} rotation={[0, 0, -0.1]}>
              <boxGeometry args={[0.14, 0.012, 0.012]} />
              <meshBasicMaterial color="#78350f" />
            </mesh>
            <mesh position={[0.22, 0.015, 0]} rotation={[0, 0, -0.12]}>
              <boxGeometry args={[0.14, 0.012, 0.012]} />
              <meshBasicMaterial color="#78350f" />
            </mesh>
            <mesh position={[0.22, -0.02, 0]} rotation={[0, 0, 0.1]}>
              <boxGeometry args={[0.14, 0.012, 0.012]} />
              <meshBasicMaterial color="#78350f" />
            </mesh>
          </group>
        </>
      }
    />
  );
};