// Caminho: frontend/src/features/mascote/personagens/freeza/efeitos.tsx
import { useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface FreezaAuraProps {
  visible: boolean;
  outerColor: string;
  innerColor: string;
  opacity: number;
  speed: number;
  turbulence: number;
  particleColor: string;
  particleCount: number;
}

export const FreezaAura: FC<FreezaAuraProps> = ({
  visible,
  outerColor,
  innerColor,
  opacity,
  speed,
  turbulence,
  particleColor,
  particleCount,
}) => {
  const grupoRef = useRef<THREE.Group>(null);
  const anelRef = useRef<THREE.Mesh>(null);

  const particlesGeo = useMemo(() => {
    const qtd = Math.max(8, particleCount);
    const pts = new Float32Array(qtd * 3);
    for (let i = 0; i < qtd; i++) {
      const ang = (i / qtd) * Math.PI * 2;
      const r = 0.44 + (i % 5) * 0.08;
      pts[i * 3] = Math.cos(ang) * r;
      pts[i * 3 + 1] = -0.25 + ((i % 6) / 6) * 1.15;
      pts[i * 3 + 2] = Math.sin(ang) * r * 0.72;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    return g;
  }, [particleCount]);

  useFrame((state) => {
    if (!visible || !grupoRef.current) return;
    const t = state.clock.elapsedTime;
    grupoRef.current.rotation.y = t * speed * 0.45;
    if (anelRef.current) {
      const s = 0.96 + Math.sin(t * speed * 1.8) * 0.05 * turbulence;
      anelRef.current.scale.set(s, s, 1);
    }
  });

  if (!visible) return null;

  return (
    <group ref={grupoRef} position={[0, 0.08, -0.05]}>
      <mesh ref={anelRef} position={[0, 0.12, -0.15]}>
        <torusGeometry args={[0.52, 0.015 * Math.max(0.5, turbulence), 10, 32]} />
        <meshBasicMaterial
          color={innerColor}
          transparent
          opacity={Math.min(0.8, opacity * 0.6)}
        />
      </mesh>
      <points geometry={particlesGeo}>
        <pointsMaterial
          color={particleColor}
          size={0.042}
          transparent
          opacity={Math.min(0.95, opacity * 0.85)}
        />
      </points>
      <mesh position={[0, 0.05, -0.1]}>
        <cylinderGeometry args={[0.42, 0.48, 1.15, 20, 1, true]} />
        <meshBasicMaterial
          color={outerColor}
          transparent
          opacity={Math.min(0.32, opacity * 0.25)}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};