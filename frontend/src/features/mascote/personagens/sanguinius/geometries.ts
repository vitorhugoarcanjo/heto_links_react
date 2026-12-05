// Caminho: frontend/src/features/mascote/personagens/sanguinius/geometries.ts
import * as THREE from 'three';

export function createCapeGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.66, 0.72, 16, 18);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = (0.36 - y) / 0.72;
    const widthSpread = 1 + t * 0.48;
    const wave = Math.sin(x * 11 + t * 2.4) * 0.032 * t;
    const drapeZ = -0.22 - t * 0.14 + wave;
    pos.setXYZ(i, x * widthSpread, y - 0.12, drapeZ);
  }

  geo.computeVertexNormals();
  return geo;
}

export function createWingFeatherGeometry(
  length: number,
  maxWidth: number,
  lift: number,
  back: number
): THREE.BufferGeometry {
  const segs = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const envelope = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const halfW = maxWidth * (0.18 + 0.82 * envelope);
    const px = t * length;
    const py = Math.sin(t * Math.PI * 0.85) * lift - Math.pow(t, 1.9) * 0.06;
    const pz = t * back;

    positions.push(px, py + halfW * 0.55, pz + 0.014);
    positions.push(px, py - halfW * 0.45, pz - 0.008);

    uvs.push(t, 1);
    uvs.push(t, 0);

    if (i < segs) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createHaloRayGeometry(length = 0.2, width = 0.036): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -width * 0.45);
  shape.lineTo(length * 0.72, -width * 0.72);
  shape.lineTo(length, 0);
  shape.lineTo(length * 0.72, width * 0.72);
  shape.lineTo(0, width * 0.45);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -0.007);
  geo.computeVertexNormals();
  return geo;
}

export function createLockGeometry(
  xOffset: number,
  drop: number,
  zBack: number
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(xOffset * 0.78, 0.24, Math.max(0.08, 0.22 + zBack * 0.4)),
    new THREE.Vector3(xOffset * 1.02, 0.02, zBack * 0.55),
    new THREE.Vector3(xOffset * 1.08, 0.24 - drop * 0.58, zBack * 0.85),
    new THREE.Vector3(xOffset * 0.96, 0.24 - drop, zBack),
  ]);

  const segs = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const pt = curve.getPoint(t);
    const taper = (1 - t * 0.78) * (0.055 + Math.abs(xOffset) * 0.04);

    positions.push(pt.x - taper, pt.y, pt.z + 0.012);
    positions.push(pt.x + taper, pt.y, pt.z + 0.012);
    positions.push(pt.x, pt.y, pt.z - 0.018);

    uvs.push(0, t);
    uvs.push(1, t);
    uvs.push(0.5, t);

    if (i < segs) {
      const base = i * 3;
      const next = base + 3;
      indices.push(base, base + 2, next, base + 2, next + 2, next);
      indices.push(base + 2, base + 1, next + 2, base + 1, next + 1, next + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}