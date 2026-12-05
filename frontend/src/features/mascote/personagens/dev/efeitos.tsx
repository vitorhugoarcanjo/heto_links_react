// Caminho: frontend/src/features/mascote/personagens/dev/efeitos.tsx
import { useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MascoteHumor } from '../../types/mascote';

export interface DevEfeitosProps {
  humor: MascoteHumor;
}

export const DevEfeitos: FC<DevEfeitosProps> = ({ humor }) => {
  const ref = useRef<THREE.Points>(null);
  const ativo = humor === 'digitando' || humor === 'pensando' || humor === 'animado';

  const geo = useMemo(() => {
    const count = 14;
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      pts[i * 3] = Math.cos(ang) * 0.45;
      pts[i * 3 + 1] = -0.1 + ((i % 4) / 4) * 0.8;
      pts[i * 3 + 2] = Math.sin(ang) * 0.35;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    return g;
  }, []);

  useFrame((state) => {
    if (!ativo || !ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.9;
  });

  if (!ativo) return null;

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#818cf8" size={0.038} transparent opacity={0.75} />
    </points>
  );
};