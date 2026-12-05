// Caminho: frontend/src/features/mascote/personagens/boo/efeitos.tsx
import { useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MascoteHumor } from '../../types/mascote';

export interface BooEfeitosProps {
  humor: MascoteHumor;
}

export const BooEfeitos: FC<BooEfeitosProps> = ({ humor }) => {
  const grupoRef = useRef<THREE.Group>(null);
  const ativo = humor === 'animado' || humor === 'doidao' || humor === 'bravo';

  const geo = useMemo(() => {
    const count = 18;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const r = 0.42 + (i % 3) * 0.08;
      arr[i * 3] = Math.cos(ang) * r;
      arr[i * 3 + 1] = -0.15 + ((i % 5) / 5) * 0.95;
      arr[i * 3 + 2] = Math.sin(ang) * r * 0.7;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);

  useFrame((state) => {
    if (!ativo || !grupoRef.current) return;
    grupoRef.current.rotation.y = state.clock.elapsedTime * 1.4;
  });

  if (!ativo) return null;

  return (
    <group ref={grupoRef}>
      <points geometry={geo}>
        <pointsMaterial
          color={humor === 'bravo' ? '#fb7185' : '#f9a8d4'}
          size={0.045}
          transparent
          opacity={0.8}
        />
      </points>
    </group>
  );
};