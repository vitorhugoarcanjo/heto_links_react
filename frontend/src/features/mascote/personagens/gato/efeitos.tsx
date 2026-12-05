// Caminho: frontend/src/features/mascote/personagens/gato/efeitos.tsx
import { useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MascoteHumor } from '../../types/mascote';

export interface GatoEfeitosProps {
  humor: MascoteHumor;
}

export const GatoEfeitos: FC<GatoEfeitosProps> = ({ humor }) => {
  const ref = useRef<THREE.Points>(null);
  const ativo = humor === 'feliz' || humor === 'animado';

  const geo = useMemo(() => {
    const count = 12;
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      pts[i * 3] = Math.cos(ang) * 0.42;
      pts[i * 3 + 1] = -0.1 + ((i % 4) / 4) * 0.75;
      pts[i * 3 + 2] = Math.sin(ang) * 0.34;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    return g;
  }, []);

  useFrame((state) => {
    if (!ativo || !ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.7;
  });

  if (!ativo) return null;

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#fda4af" size={0.04} transparent opacity={0.75} />
    </points>
  );
};