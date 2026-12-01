import { useEffect, useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface LightningArcsProps {
  visible: boolean;
  color?: string;
  intensity?: number;
}

const BOLT_COUNT = 5;
const SEGMENTS_PER_BOLT = 8;
const VERTS_PER_BOLT = (SEGMENTS_PER_BOLT + 1) * 2;
const INDICES_PER_BOLT = SEGMENTS_PER_BOLT * 6;

function writeBoltRibbon(
  posArr: Float32Array,
  boltIdx: number,
  start: THREE.Vector3,
  end: THREE.Vector3,
  jitter: number,
  width: number
): void {
  const baseVertex = boltIdx * VERTS_PER_BOLT;
  const dir = new THREE.Vector3().subVectors(end, start);
  const side = new THREE.Vector3(-dir.y, dir.x, dir.z * 0.3).normalize();
  const side2 = new THREE.Vector3().crossVectors(dir, side).normalize();

  for (let i = 0; i <= SEGMENTS_PER_BOLT; i++) {
    const t = i / SEGMENTS_PER_BOLT;
    const envelope = Math.sin(t * Math.PI); // pontas finas, centro mais largo
    const pt = new THREE.Vector3().lerpVectors(start, end, t);

    if (i > 0 && i < SEGMENTS_PER_BOLT) {
      pt.addScaledVector(side, (Math.random() - 0.5) * jitter * envelope);
      pt.addScaledVector(side2, (Math.random() - 0.5) * jitter * 0.7 * envelope);
    }

    const halfW = width * (0.35 + 0.85 * envelope);
    const vLeft = (baseVertex + i * 2) * 3;
    const vRight = (baseVertex + i * 2 + 1) * 3;

    posArr[vLeft] = pt.x - side.x * halfW;
    posArr[vLeft + 1] = pt.y - side.y * halfW;
    posArr[vLeft + 2] = pt.z - side.z * halfW;

    posArr[vRight] = pt.x + side.x * halfW;
    posArr[vRight + 1] = pt.y + side.y * halfW;
    posArr[vRight + 2] = pt.z + side.z * halfW;
  }
}

export const LightningArcs: FC<LightningArcsProps> = ({
  visible,
  color = '#7dd3fc',
  intensity = 1,
}) => {
  const timerRef = useRef(0);
  const lightRef = useRef<THREE.PointLight>(null);

  const { coreGeo, haloGeo } = useMemo(() => {
    const makeGeo = () => {
      const positions = new Float32Array(BOLT_COUNT * VERTS_PER_BOLT * 3);
      const indices: number[] = [];
      for (let b = 0; b < BOLT_COUNT; b++) {
        const vBase = b * VERTS_PER_BOLT;
        for (let s = 0; s < SEGMENTS_PER_BOLT; s++) {
          const a = vBase + s * 2;
          const c = a + 1;
          const d = a + 2;
          const e = a + 3;
          indices.push(a, c, d, c, e, d);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      g.setIndex(indices);
      return g;
    };

    return { coreGeo: makeGeo(), haloGeo: makeGeo() };
  }, []);

  useEffect(() => {
    return () => {
      coreGeo.dispose();
      haloGeo.dispose();
    };
  }, [coreGeo, haloGeo]);

  useFrame((_, rawDelta) => {
    if (!visible) return;
    const dt = Math.min(rawDelta, 0.05);
    timerRef.current += dt;

    // Cadência de anime (~13 FPS) para estalos elétricos nítidos
    if (timerRef.current < 0.075) return;
    timerRef.current = 0;

    const corePos = (coreGeo.attributes.position as THREE.BufferAttribute).array as Float32Array;
    const haloPos = (haloGeo.attributes.position as THREE.BufferAttribute).array as Float32Array;

    const start = new THREE.Vector3();
    const end = new THREE.Vector3();

    let activeCount = 0;
    for (let b = 0; b < BOLT_COUNT; b++) {
      // Alguns arcos desligam brevemente para criar ritmo orgânico
      const active = Math.random() < 0.45 + intensity * 0.3;
      if (!active) {
        const base = b * VERTS_PER_BOLT * 3;
        corePos.fill(0, base, base + VERTS_PER_BOLT * 3);
        haloPos.fill(0, base, base + VERTS_PER_BOLT * 3);
        continue;
      }

      activeCount++;
      const a1 = Math.random() * Math.PI * 2;
      const a2 = a1 + (Math.random() - 0.5) * 1.4;
      const r1 = 0.44 + Math.random() * 0.28;
      const r2 = 0.46 + Math.random() * 0.3;
      const y1 = -0.5 + Math.random() * 1.35;
      const y2 = y1 + (Math.random() - 0.5) * 0.75;

      start.set(Math.cos(a1) * r1, y1, Math.sin(a1) * r1 * 0.75 + 0.08);
      end.set(Math.cos(a2) * r2, y2, Math.sin(a2) * r2 * 0.75 + 0.08);

      writeBoltRibbon(corePos, b, start, end, 0.24, 0.011 * intensity);
      writeBoltRibbon(haloPos, b, start, end, 0.24, 0.032 * intensity);
    }

    (coreGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (haloGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;

    if (lightRef.current) {
      lightRef.current.intensity = activeCount > 0 ? (0.4 + Math.random() * 0.9) * intensity : 0;
    }
  });

  if (!visible) return null;

  return (
    <group>
      <pointLight ref={lightRef} position={[0, 0.25, 0.45]} color={color} distance={3.5} decay={2} />
      <mesh geometry={haloGeo}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={coreGeo}>
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};