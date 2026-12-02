import * as THREE from 'three';

export function createWingFeatherGeometry(
  length = 0.44,
  maxWidth = 0.13,
  curveLift = 0.08,
  curveBack = -0.07
): THREE.BufferGeometry {
  const segs = 12;
  const radial = 6;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = t * length;
    const y = Math.sin(t * Math.PI * 0.85) * curveLift + t * 0.04;
    const z = t * t * curveBack;

    const quillProfile =
      Math.sin(Math.min(1, t * 1.18) * Math.PI) * (1 - t * 0.68) + (1 - t) * 0.28;
    const halfH = Math.max(0.007, maxWidth * 0.5 * quillProfile);
    const halfZ = Math.max(0.005, 0.019 * (1 - t * 0.6));

    for (let j = 0; j <= radial; j++) {
      const u = j / radial;
      const theta = u * Math.PI * 2;
      const py = y + Math.sin(theta) * halfH;
      const pz = z + Math.cos(theta) * halfZ;
      positions.push(x, py, pz);
      uvs.push(u, t);
    }
  }

  const stride = radial + 1;
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j + 1;
      const d = (i + 1) * stride + j;
      indices.push(a, b, c, a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createHaloRayGeometry(length = 0.22, baseWidth = 0.042): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-baseWidth * 0.5, 0);
  shape.lineTo(baseWidth * 0.5, 0);
  shape.lineTo(baseWidth * 0.16, length);
  shape.lineTo(-baseWidth * 0.16, length);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.computeVertexNormals();
  return geo;
}

export function createCapeGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.12, -0.17),
    new THREE.Vector3(0, -0.12, -0.23),
    new THREE.Vector3(0, -0.36, -0.27),
    new THREE.Vector3(0, -0.58, -0.23),
  ]);

  const uSegs = 14;
  const vSegs = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    const pt = curve.getPoint(v);
    const halfWidth = 0.19 + v * 0.12;

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const nx = (u - 0.5) * 2;
      const waveZ = Math.sin(nx * Math.PI * 2 + v * 2.4) * 0.02 * v;
      positions.push(nx * halfWidth, pt.y, pt.z + waveZ);
      uvs.push(u, v);
    }
  }

  const stride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = (iv + 1) * stride + iu + 1;
      const d = (iv + 1) * stride + iu;
      indices.push(a, d, c, a, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createLockGeometry(
  xOffset: number,
  dropY: number,
  backZ: number
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(xOffset * 0.45, 0.13, -0.04),
    new THREE.Vector3(xOffset * 0.85, -dropY * 0.35, -0.2 + backZ * 0.35),
    new THREE.Vector3(xOffset, -dropY * 0.72, -0.24 + backZ),
    new THREE.Vector3(xOffset * 0.88, -dropY, -0.16 + backZ * 0.45),
  ]);

  const segs = 12;
  const radial = 6;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const points = curve.getPoints(segs);
  const upRef = new THREE.Vector3(0, 1, 0);
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const front = new THREE.Vector3();

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = points[i];

    if (i < segs) {
      tangent.subVectors(points[i + 1], p).normalize();
    } else {
      tangent.subVectors(p, points[i - 1]).normalize();
    }

    side.crossVectors(tangent, upRef).normalize();
    if (side.lengthSq() < 0.001) side.set(1, 0, 0);
    front.crossVectors(side, tangent).normalize();

    const taper = (1 - t * 0.82) * (0.85 + 0.25 * Math.sin(t * Math.PI));
    const rx = 0.072 * taper;
    const rz = 0.042 * taper;

    for (let j = 0; j <= radial; j++) {
      const u = j / radial;
      const theta = u * Math.PI * 2;
      const cx = Math.cos(theta) * rx;
      const cz = Math.sin(theta) * rz;

      positions.push(
        p.x + side.x * cx + front.x * cz,
        p.y + side.y * cx + front.y * cz,
        p.z + side.z * cx + front.z * cz
      );
      uvs.push(u, t);
    }
  }

  const stride = radial + 1;
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j + 1;
      const d = (i + 1) * stride + j;
      indices.push(a, b, c, a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}