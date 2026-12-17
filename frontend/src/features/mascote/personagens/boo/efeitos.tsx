
import { useEffect, useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MascoteHumor } from '../../types/mascote';
import type { BooFormaId } from './config';
import { createBooMagicParticlesGeometry } from './geometries';

export interface BooEfeitosProps {
  humor: MascoteHumor;
  forma: BooFormaId;
  corAura: string;
  intensidade?: number;
}

export const BooEfeitos: FC<BooEfeitosProps> = ({
  humor,
  forma,
  corAura,
  intensidade = 1,
}) => {
  const grupoRef = useRef<THREE.Group>(null);
  const esferaRef = useRef<THREE.Mesh>(null);
  const anelRef = useRef<THREE.Mesh>(null);

  const geometriaParticulas = useMemo(
    () =>
      createBooMagicParticlesGeometry(
        forma === 'kid' ? 52 : 38,
        forma === 'kid' ? 0.58 : 0.48,
        forma === 'kid' ? 0.92 : 0.78
      ),
    [forma]
  );

  const ativo =
    humor === 'animado' ||
    humor === 'doidao' ||
    humor === 'bravo' ||
    humor === 'surpreso';

  const velocidade =
    humor === 'bravo' || forma === 'kid'
      ? 2.4
      : humor === 'doidao'
        ? 1.9
        : 1.15;

  useEffect(() => {
    return () => {
      geometriaParticulas.dispose();
    };
  }, [geometriaParticulas]);

  useFrame((state) => {
    const grupo = grupoRef.current;
    if (!grupo) return;

    const tempo = state.clock.elapsedTime;
    const pulsacao = 1 + Math.sin(tempo * velocidade * 2.2) * 0.055;

    grupo.rotation.y = tempo * velocidade * 0.28;
    grupo.rotation.z = Math.sin(tempo * velocidade) * 0.035;
    grupo.scale.setScalar(pulsacao);

    if (esferaRef.current) {
      esferaRef.current.scale.set(
        1 + Math.sin(tempo * velocidade * 1.7) * 0.035,
        1 + Math.sin(tempo * velocidade * 1.3) * 0.045,
        1 + Math.sin(tempo * velocidade * 1.7) * 0.035
      );
    }

    if (anelRef.current) {
      anelRef.current.rotation.z = tempo * velocidade * 0.65;
      anelRef.current.rotation.x =
        Math.sin(tempo * velocidade * 0.7) * 0.18;
    }
  });

  if (!ativo) return null;

  return (
    <group ref={grupoRef} position={[0, 0.02, -0.13]}>
      <mesh ref={esferaRef} scale={[0.58, 0.84, 0.44]}>
        <sphereGeometry args={[1, 28, 22]} />
        <meshBasicMaterial
          color={corAura}
          transparent
          opacity={0.09 * intensidade}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>

      <mesh
        ref={anelRef}
        position={[0, -0.12, 0]}
        rotation={[Math.PI / 2.3, 0, 0]}
      >
        <torusGeometry args={[0.49, 0.009, 8, 64]} />
        <meshBasicMaterial
          color={corAura}
          transparent
          opacity={0.48 * intensidade}
          depthWrite={false}
        />
      </mesh>

      <points geometry={geometriaParticulas}>
        <pointsMaterial
          color={corAura}
          size={forma === 'kid' ? 0.052 : 0.042}
          transparent
          opacity={0.82}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {forma === 'buuhan' && (
        <pointLight
          color={corAura}
          intensity={0.65 * intensidade}
          distance={1.7}
          position={[0, 0.2, 0.2]}
        />
      )}
    </group>
  );
};
