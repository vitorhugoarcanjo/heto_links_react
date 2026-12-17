// Caminho: frontend/src/features/mascote/personagens/manteiga/Manteiga3D.tsx
import { useEffect, useMemo, useRef, type FC } from 'react';
import type { Group, Mesh } from 'three';
import type { MascoteHumor } from '../../types/mascote';
import { MascoteCore } from '../../components/core/MascoteCore';
import { criarMascoteControllerComposto } from '../../components/core/MascoteController';
import type { MascoteController } from '../../components/core/tipos/MascoteControllerTypes';
import {
  createAnimeToonMaterial,
  updateAnimeToonMaterial,
} from '../../components/rig/materials';
import type { RigAnimationTargets } from '../../components/rig/types';
import { useRigHumanoideController } from '../../components/rig/useRigHumanoideController';
import { MANTEIGA_EFEITOS } from './config';
import { createButterBlockGeometry } from './geometries';
import { ManteigaEfeitos } from './efeitos';

export interface Manteiga3DProps {
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
  glbUrl?: string;
}

export const MANTEIGA_CONFIG_EFEITOS = MANTEIGA_EFEITOS;

export const Manteiga3D: FC<Manteiga3DProps> = ({
  humor,
  falando = false,
  olhar,
}) => {
  const figura = useRef<Group>(null);
  const bracoEsq = useRef<Group>(null);
  const bracoDir = useRef<Group>(null);
  const pernaEsq = useRef<Group>(null);
  const pernaDir = useRef<Group>(null);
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
  const pocaRef = useRef<Mesh>(null);

  const targetsRef = useRef<RigAnimationTargets>({
    root: null,
    head: null,
    leftArm: null,
    rightArm: null,
    leftLeg: null,
    rightLeg: null,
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
  });

  useEffect(() => {
    targetsRef.current = {
      root: figura.current,
      head: null,
      leftArm: bracoEsq.current,
      rightArm: bracoDir.current,
      leftLeg: pernaEsq.current,
      rightLeg: pernaDir.current,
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
  }, []);

  const membrosController = useRigHumanoideController(targetsRef, {
    mostrarSobrancelhas: true,
    temRostoExpressoes: true,
  });

  const pocaController = useMemo<MascoteController>(
    () => ({
      id: 'manteiga-poca-controller',
      atualizarEstado() {},
      atualizarFrame(frame) {
        const poca = pocaRef.current;
        if (!poca) return;
        const h = frame.estado.humor;
        const rapido = h === 'doidao' || h === 'bravo' || h === 'animado';
        const vel = rapido ? 7 : 2.2;
        const pulso = 1 + Math.sin(frame.tempo * vel) * (rapido ? 0.14 : 0.05);
        poca.scale.set(pulso, 1, pulso);
      },
    }),
    []
  );

  const controller = useMemo(
    () =>
      criarMascoteControllerComposto('manteiga', [
        membrosController,
        pocaController,
      ]),
    [membrosController, pocaController]
  );

  const derretendoRapido =
    humor === 'doidao' || humor === 'bravo' || humor === 'animado';

  const blockGeo = useMemo(
    () => createButterBlockGeometry(0.76, 0.52, 1.12, 0.07),
    []
  );
  const wrapperGeo = useMemo(
    () => createButterBlockGeometry(0.79, 0.55, 0.44, 0.06),
    []
  );

  const butterMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#fde047',
        rimColor: '#fef9c3',
        rimIntensity: 0.52,
      }),
    []
  );

  const wrapperMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#f8fafc',
        rimColor: '#bae6fd',
        rimIntensity: 0.25,
      }),
    []
  );

  useEffect(() => {
    updateAnimeToonMaterial(butterMat, {
      color: '#fde047',
      emissive: '#facc15',
      emissiveIntensity: derretendoRapido ? 0.22 : 0.05,
      rimColor: '#fef9c3',
      rimIntensity: 0.55,
    });
  }, [butterMat, derretendoRapido]);

  useEffect(() => {
    return () => {
      blockGeo.dispose();
      wrapperGeo.dispose();
      butterMat.dispose();
      wrapperMat.dispose();
    };
  }, [blockGeo, wrapperGeo, butterMat, wrapperMat]);

  const corBoca =
    humor === 'bravo' || humor === 'doidao' || humor === 'susto'
      ? '#9f1239'
      : humor === 'feliz' || humor === 'animado'
        ? '#be123c'
        : '#78350f';

  return (
    <MascoteCore
      personagemId="manteiga"
      humor={humor}
      falando={falando}
      olhar={olhar}
      controller={controller}
      raizRef={figura}
      escalaBase={1.04}
      posicaoBaseY={0.05}
      aplicarCinematicaNaRaiz
    >
      <group ref={figura} scale={1.04} position={[0, 0.05, 0]}>
        <ManteigaEfeitos humor={humor} />

        <mesh ref={pocaRef} position={[0, -0.81, 0]}>
          <cylinderGeometry args={[0.58, 0.68, 0.028, 28]} />
          <meshStandardMaterial
            color="#facc15"
            roughness={0.14}
            metalness={0.06}
            emissive="#fde047"
            emissiveIntensity={0.16}
          />
        </mesh>

        <mesh geometry={blockGeo} material={butterMat} position={[0, 0.09, 0]} />

        <mesh
          geometry={wrapperGeo}
          material={wrapperMat}
          position={[0, -0.25, 0]}
        />
        <mesh position={[0, -0.25, 0.318]}>
          <boxGeometry args={[0.72, 0.16, 0.015]} />
          <meshToonMaterial color="#0284c7" />
        </mesh>
        <mesh position={[0, -0.25, 0.328]}>
          <boxGeometry args={[0.42, 0.07, 0.01]} />
          <meshToonMaterial color="#fde047" />
        </mesh>

        <mesh position={[0, 0.68, 0]} scale={[1.05, 0.22, 1.05]}>
          <sphereGeometry args={[0.38, 20, 14]} />
          <meshStandardMaterial color="#fef08a" roughness={0.18} />
        </mesh>
        <mesh position={[0.08, 0.77, 0.02]} rotation={[0.08, 0.3, -0.15]}>
          <boxGeometry args={[0.32, 0.13, 0.26]} />
          <meshStandardMaterial color="#fef08a" roughness={0.2} />
        </mesh>

        <mesh position={[-0.24, 0.56, 0.31]} scale={[0.75, 1.8, 0.55]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color="#facc15" roughness={0.14} />
        </mesh>
        <mesh position={[0.25, 0.53, 0.31]} scale={[0.7, 2.0, 0.55]}>
          <sphereGeometry args={[0.052, 10, 10]} />
          <meshStandardMaterial color="#facc15" roughness={0.14} />
        </mesh>
        <mesh position={[0.02, 0.6, 0.32]} scale={[0.85, 1.4, 0.55]}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <meshStandardMaterial color="#facc15" roughness={0.14} />
        </mesh>

        <group position={[0, 0.25, 0.315]}>
          <group ref={olhoEsq} position={[-0.16, 0.05, 0]}>
            <mesh scale={[1.05, 0.96, 0.36]}>
              <sphereGeometry args={[0.09, 18, 18]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh ref={pupEsq} position={[0, 0, 0.026]} scale={[0.92, 1.08, 0.38]}>
              <sphereGeometry args={[0.048, 14, 14]} />
              <meshStandardMaterial color="#1e293b" roughness={0.2} />
              <mesh position={[0.02, 0.02, 0.03]}>
                <sphereGeometry args={[0.012, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </mesh>
            <mesh
              ref={palpebraEsq}
              position={[0, 0.085, 0.01]}
              scale={[1.1, 0.42, 0.42]}
              material={butterMat}
            >
              <sphereGeometry args={[0.09, 12, 10]} />
            </mesh>
          </group>

          <group ref={olhoDir} position={[0.16, 0.05, 0]}>
            <mesh scale={[1.05, 0.96, 0.36]}>
              <sphereGeometry args={[0.09, 18, 18]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh ref={pupDir} position={[0, 0, 0.026]} scale={[0.92, 1.08, 0.38]}>
              <sphereGeometry args={[0.048, 14, 14]} />
              <meshStandardMaterial color="#1e293b" roughness={0.2} />
              <mesh position={[0.02, 0.02, 0.03]}>
                <sphereGeometry args={[0.012, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </mesh>
            <mesh
              ref={palpebraDir}
              position={[0, 0.085, 0.01]}
              scale={[1.1, 0.42, 0.42]}
              material={butterMat}
            >
              <sphereGeometry args={[0.09, 12, 10]} />
            </mesh>
          </group>

          <mesh ref={sobrEsq} position={[-0.16, 0.176, 0.015]}>
            <boxGeometry args={[0.13, 0.028, 0.025]} />
            <meshToonMaterial color="#b45309" />
          </mesh>
          <mesh ref={sobrDir} position={[0.16, 0.176, 0.015]}>
            <boxGeometry args={[0.13, 0.028, 0.025]} />
            <meshToonMaterial color="#b45309" />
          </mesh>

          <mesh
            ref={bochechaEsq}
            position={[-0.24, -0.05, 0]}
            scale={[1.2, 0.7, 0.3]}
            visible={false}
          >
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshBasicMaterial color="#fb7185" transparent opacity={0.6} />
          </mesh>
          <mesh
            ref={bochechaDir}
            position={[0.24, -0.05, 0]}
            scale={[1.2, 0.7, 0.3]}
            visible={false}
          >
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshBasicMaterial color="#fb7185" transparent opacity={0.6} />
          </mesh>

          <mesh ref={boca} position={[0, -0.18, 0.005]} scale={[1, 0.36, 0.25]}>
            <sphereGeometry args={[0.075, 14, 12]} />
            <meshBasicMaterial color={corBoca} />
          </mesh>
        </group>

        <group ref={bracoEsq} position={[-0.44, 0.02, 0]}>
          <mesh position={[0, -0.14, 0]} material={butterMat}>
            <capsuleGeometry args={[0.068, 0.2, 8, 12]} />
          </mesh>
          <mesh position={[0, -0.29, 0.02]} material={butterMat}>
            <sphereGeometry args={[0.082, 12, 12]} />
          </mesh>
        </group>
        <group ref={bracoDir} position={[0.44, 0.02, 0]}>
          <mesh position={[0, -0.14, 0]} material={butterMat}>
            <capsuleGeometry args={[0.068, 0.2, 8, 12]} />
          </mesh>
          <mesh position={[0, -0.29, 0.02]} material={butterMat}>
            <sphereGeometry args={[0.082, 12, 12]} />
          </mesh>
        </group>

        <group ref={pernaEsq} position={[-0.18, -0.5, 0]}>
          <mesh position={[0, -0.12, 0]} material={butterMat}>
            <capsuleGeometry args={[0.075, 0.14, 8, 12]} />
          </mesh>
          <mesh position={[0, -0.24, 0.04]} material={butterMat}>
            <boxGeometry args={[0.15, 0.08, 0.22]} />
          </mesh>
        </group>
        <group ref={pernaDir} position={[0.18, -0.5, 0]}>
          <mesh position={[0, -0.12, 0]} material={butterMat}>
            <capsuleGeometry args={[0.075, 0.14, 8, 12]} />
          </mesh>
          <mesh position={[0, -0.24, 0.04]} material={butterMat}>
            <boxGeometry args={[0.15, 0.08, 0.22]} />
          </mesh>
        </group>
      </group>
    </MascoteCore>
  );
};