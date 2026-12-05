// Caminho: frontend/src/features/mascote/personagens/manteiga/efeitos.tsx
import { useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MascoteHumor } from '../../types/mascote';

export interface ManteigaEfeitosProps {
  humor: MascoteHumor;
}

export const ManteigaEfeitos: FC<ManteigaEfeitosProps> = ({ humor }) => {
  const ref = useRef<THREE.Points>(null);
  const ativo = humor === 'doidao' || humor === 'bravo' || humor === 'animado';

  const geo = useMemo(() => {
    const count = 14;
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      pts[i * 3] = Math.cos(ang) * 0.48;
      pts[i * 3 + 1] = -0.35 + ((i % 4) / 4) * 0.8;
      pts[i * 3 + 2] = Math.sin(ang) * 0.36;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    return g;
  }, []);

  useFrame((state) => {
    if (!ativo || !ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 1.2;
  });

  if (!ativo) return null;

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#fde047" size={0.042} transparent opacity={0.8} />
    </points>
  );
};