// Caminho: frontend/src/features/mascote/personagens/sanguinius/efeitos.tsx
import { useEffect, useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface SanguiniusAuraProps {
  visible: boolean;
  intensidade: number;
  corPrincipal: string;
  corSecundaria: string;
  comRaios?: boolean;
  corRaio?: string;
}

const QTD = 40;

/** Textura redonda e suave, usada no clarão e nas partículas */
function criarTexturaBrilho(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.4, 'rgba(255,255,255,0.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(canvas);
}

export const SanguiniusAura: FC<SanguiniusAuraProps> = ({
  visible,
  intensidade,
  corPrincipal,
  corSecundaria,
  comRaios = false,
  corRaio = '#fca5a5',
}) => {
  const claraoRef = useRef<THREE.Sprite>(null);
  const raioRef = useRef<THREE.PointLight>(null);
  const textura = useMemo(criarTexturaBrilho, []);

  const geometria = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(QTD * 3), 3));
    return geo;
  }, []);

  useEffect(
    () => () => {
      textura.dispose();
      geometria.dispose();
    },
    [textura, geometria]
  );

  useFrame((state) => {
    if (!visible) return;
    const t = state.clock.elapsedTime;
    const pos = geometria.attributes.position as THREE.BufferAttribute;

    // brasas subindo em volta do boneco
    for (let i = 0; i < QTD; i++) {
      const vida = (t * (0.25 + (i % 5) * 0.06) + i / QTD) % 1;
      const ang = i * 2.4 + t * 0.5;
      const raio = 0.55 + (i % 7) * 0.07;
      pos.setXYZ(i, Math.cos(ang) * raio, -1.1 + vida * 2.3, Math.sin(ang) * raio * 0.5);
    }
    pos.needsUpdate = true;

    const pulso = 1 + Math.sin(t * 5) * 0.06;
    claraoRef.current?.scale.set(2.4 * pulso, 2.8 * pulso, 1);

    if (raioRef.current) {
      raioRef.current.intensity = Math.sin(t * 23) * Math.sin(t * 7) > 0.55 ? 6 : 0;
    }
  });

  if (!visible) return null;

  return (
    <group>
      <sprite ref={claraoRef} position={[0, 0, -0.7]}>
        <spriteMaterial
          map={textura}
          color={corSecundaria}
          transparent
          opacity={Math.min(0.8, intensidade * 0.7)}
          depthWrite={false}
        />
      </sprite>

      <points geometry={geometria} frustumCulled={false}>
        <pointsMaterial
          map={textura}
          color={corPrincipal}
          size={0.13}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {comRaios && (
        <pointLight ref={raioRef} position={[0.6, 0.6, 1]} distance={4} color={corRaio} />
      )}
    </group>
  );
};