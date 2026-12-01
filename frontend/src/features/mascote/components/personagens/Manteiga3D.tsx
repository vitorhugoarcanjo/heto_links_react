import { useEffect, useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Group, Mesh } from 'three';
import type { MascoteHumor } from '../../types/mascote';
import { createAnimeToonMaterial, updateAnimeToonMaterial } from '../mascotCore/materials';
import type { RigAnimationTargets } from '../mascotCore/types';
import { useMascotController } from '../mascotCore/useMascotController';

interface Manteiga3DProps {
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
}

function createButterBlockGeometry(w: number, d: number, h: number, radius: number): THREE.ExtrudeGeometry {
  const hw = w / 2 - radius;
  const hd = d / 2 - radius;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd - radius);
  shape.lineTo(hw, -hd - radius);
  shape.quadraticCurveTo(hw + radius, -hd - radius, hw + radius, -hd);
  shape.lineTo(hw + radius, hd);
  shape.quadraticCurveTo(hw + radius, hd + radius, hw, hd + radius);
  shape.lineTo(-hw, hd + radius);
  shape.quadraticCurveTo(-hw - radius, hd + radius, -hw - radius, hd);
  shape.lineTo(-hw - radius, -hd);
  shape.quadraticCurveTo(-hw - radius, -hd - radius, -hw, -hd - radius);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: h,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  // Deita o eixo de extrusão para vertical (Y) e centraliza
  geo.rotateX(-Math.PI / 2);
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

export const Manteiga3D: FC<Manteiga3DProps> = ({ humor, falando = false, olhar }) => {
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

  targetsRef.current = {
    root: figura.current,
    head: null, // o próprio bloco de manteiga gira suavemente no root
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

  useMascotController(targetsRef, {
    humor,
    falando,
    olhar,
    estiloSobrancelha: 'normal',
    temRostoExpressoes: true,
  });

  const derretendoRapido = humor === 'doidao' || humor === 'bravo' || humor === 'animado';

  const blockGeo = useMemo(() => createButterBlockGeometry(0.76, 0.52, 1.12, 0.07), []);
  const wrapperGeo = useMemo(() => createButterBlockGeometry(0.79, 0.55, 0.44, 0.06), []);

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

  useFrame((state) => {
    if (!pocaRef.current) return;
    const t = state.clock.elapsedTime;
    const vel = derretendoRapido ? 7 : 2.2;
    const pulso = 1 + Math.sin(t * vel) * (derretendoRapido ? 0.14 : 0.05);
    pocaRef.current.scale.set(pulso, 1, pulso);
  });

  const corBoca =
    humor === 'bravo' || humor === 'doidao' || humor === 'susto'
      ? '#9f1239'
      : humor === 'feliz' || humor === 'animado'
        ? '#be123c'
        : '#78350f';

  return (
    <group ref={figura} scale={1.04} position={[0, 0.05, 0]}>
      {/* Poça de manteiga derretida no chão */}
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

      {/* Corpo principal: BLOCO REAL DE MANTEIGA chanfrado */}
      <mesh geometry={blockGeo} material={butterMat} position={[0, 0.09, 0]} />

      {/* Embalagem / papel de manteiga embrulhando a parte de baixo */}
      <mesh geometry={wrapperGeo} material={wrapperMat} position={[0, -0.25, 0]} />
      <mesh position={[0, -0.25, 0.318]}>
        <boxGeometry args={[0.72, 0.16, 0.015]} />
        <meshToonMaterial color="#0284c7" />
      </mesh>
      <mesh position={[0, -0.25, 0.328]}>
        <boxGeometry args={[0.42, 0.07, 0.01]} />
        <meshToonMaterial color="#fde047" />
      </mesh>

      {/* Manteiga derretendo no topo do tablete + gotas escorrendo */}
      <mesh position={[0, 0.68, 0]} scale={[1.05, 0.22, 1.05]}>
        <sphereGeometry args={[0.38, 20, 14]} />
        <meshStandardMaterial color="#fef08a" roughness={0.18} />
      </mesh>
      <mesh position={[0.08, 0.77, 0.02]} rotation={[0.08, 0.3, -0.15]}>
        <boxGeometry args={[0.32, 0.13, 0.26]} />
        <meshStandardMaterial color="#fef08a" roughness={0.2} />
      </mesh>

      {/* Gotas escorrendo pela frente e laterais do bloco */}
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

      {/* Rosto diretamente na frente do bloco de manteiga */}
      <group position={[0, 0.25, 0.315]}>
        {/* Olho Esquerdo */}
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

        {/* Olho Direito */}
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

        {/* Sobrancelhas */}
        <mesh ref={sobrEsq} position={[-0.16, 0.176, 0.015]}>
          <boxGeometry args={[0.13, 0.028, 0.025]} />
          <meshToonMaterial color="#b45309" />
        </mesh>
        <mesh ref={sobrDir} position={[0.16, 0.176, 0.015]}>
          <boxGeometry args={[0.13, 0.028, 0.025]} />
          <meshToonMaterial color="#b45309" />
        </mesh>

        {/* Bochechas */}
        <mesh ref={bochechaEsq} position={[-0.24, -0.05, 0]} scale={[1.2, 0.7, 0.3]} visible={false}>
          <sphereGeometry args={[0.042, 10, 10]} />
          <meshBasicMaterial color="#fb7185" transparent opacity={0.6} />
        </mesh>
        <mesh ref={bochechaDir} position={[0.24, -0.05, 0]} scale={[1.2, 0.7, 0.3]} visible={false}>
          <sphereGeometry args={[0.042, 10, 10]} />
          <meshBasicMaterial color="#fb7185" transparent opacity={0.6} />
        </mesh>

        {/* Boca */}
        <mesh ref={boca} position={[0, -0.18, 0.005]} scale={[1, 0.36, 0.25]}>
          <sphereGeometry args={[0.075, 14, 12]} />
          <meshBasicMaterial color={corBoca} />
        </mesh>
      </group>

      {/* Braços curtinhos saindo das laterais do tablete */}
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

      {/* Perninhas curtas embaixo do papel de manteiga */}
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
  );
};