import * as THREE from 'three';

type RingSample = {
  y: number;
  rx: number;
  rz: number;
  chestBoost?: number;
};

function buildLoftedGeometry(
  rings: number,
  radialSegs: number,
  sampleFn: (t: number, theta: number) => [number, number, number]
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      const [x, y, z] = sampleFn(t, theta);
      positions.push(x, y, z);
      uvs.push(u, t);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j + 1;
      const d = (i + 1) * stride + j;
      indices.push(a, b, c, a, c, d);
    }
  }

  // Tampas fechadas
  const bottomCenterIdx = positions.length / 3;
  const [bx, by, bz] = sampleFn(0, 0);
  positions.push(0, by, 0);
  uvs.push(0.5, 0);
  void bx;
  void bz;
  for (let j = 0; j < radialSegs; j++) {
    indices.push(bottomCenterIdx, j + 1, j);
  }

  const topRingStart = rings * stride;
  const topCenterIdx = positions.length / 3;
  const [, ty] = sampleFn(1, 0);
  positions.push(0, ty, 0);
  uvs.push(0.5, 1);
  for (let j = 0; j < radialSegs; j++) {
    indices.push(topCenterIdx, topRingStart + j, topRingStart + j + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function lerpRing(stops: RingSample[], t: number): Required<RingSample> {
  const clamped = Math.max(0, Math.min(1, t));
  const maxIdx = stops.length - 1;
  const scaled = clamped * maxIdx;
  const i0 = Math.floor(scaled);
  const i1 = Math.min(maxIdx, i0 + 1);
  const alpha = scaled - i0;
  // Smoothstep para transição orgânica sem quina dura
  const s = alpha * alpha * (3 - 2 * alpha);
  const a = stops[i0];
  const b = stops[i1];
  return {
    y: THREE.MathUtils.lerp(a.y, b.y, s),
    rx: THREE.MathUtils.lerp(a.rx, b.rx, s),
    rz: THREE.MathUtils.lerp(a.rz, b.rz, s),
    chestBoost: THREE.MathUtils.lerp(a.chestBoost ?? 0, b.chestBoost ?? 0, s),
  };
}

let torsoGeoCache: THREE.BufferGeometry | null = null;
export function getTorsoGeometry(): THREE.BufferGeometry {
  if (torsoGeoCache) return torsoGeoCache;

  const stops: RingSample[] = [
    { y: -0.44, rx: 0.248, rz: 0.188, chestBoost: 0 }, // Quadril
    { y: -0.34, rx: 0.222, rz: 0.168, chestBoost: 0 }, // Cintura seca (sem botijão)
    { y: -0.14, rx: 0.278, rz: 0.196, chestBoost: 0.012 }, // Costelas / dorsal
    { y: 0.07, rx: 0.342, rz: 0.218, chestBoost: 0.032 }, // Peitoral / largura ombros
    { y: 0.17, rx: 0.255, rz: 0.178, chestBoost: 0.014 }, // Trapézio
    { y: 0.23, rx: 0.125, rz: 0.118, chestBoost: 0 }, // Base do pescoço
  ];

  torsoGeoCache = buildLoftedGeometry(22, 32, (t, theta) => {
    const r = lerpRing(stops, t);
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const front = Math.max(0, cosT);
    const back = Math.max(0, -cosT);

    // Volume peitoral sutil integrado + sulco discreto na coluna
    const pec = r.chestBoost * Math.pow(front, 1.6);
    const spine = -0.014 * Math.pow(back, 3) * Math.sin(t * Math.PI);
    // Leve achatamento lateral de caixa torácica
    const x = r.rx * sinT;
    const z = r.rz * cosT + pec + spine;
    return [x, r.y, z];
  });

  return torsoGeoCache;
}

let armGeoCache: THREE.BufferGeometry | null = null;
export function getArmGeometry(): THREE.BufferGeometry {
  if (armGeoCache) return armGeoCache;

  const stops: RingSample[] = [
    { y: 0.05, rx: 0.088, rz: 0.084 }, // Encaixe interno no ombro
    { y: -0.03, rx: 0.098, rz: 0.094 }, // Deltoide
    { y: -0.14, rx: 0.088, rz: 0.084 }, // Bíceps
    { y: -0.22, rx: 0.076, rz: 0.074 }, // Cotovelo
    { y: -0.31, rx: 0.084, rz: 0.08 }, // Antebraço
    { y: -0.4, rx: 0.066, rz: 0.062 }, // Pulso
  ];

  armGeoCache = buildLoftedGeometry(16, 20, (t, theta) => {
    const r = lerpRing(stops, t);
    return [r.rx * Math.sin(theta), r.y, r.rz * Math.cos(theta)];
  });

  return armGeoCache;
}

let giSleeveGeoCache: THREE.BufferGeometry | null = null;
export function getGiSleeveGeometry(): THREE.BufferGeometry {
  if (giSleeveGeoCache) return giSleeveGeoCache;

  const stops: RingSample[] = [
    { y: 0.04, rx: 0.105, rz: 0.1 },
    { y: -0.05, rx: 0.122, rz: 0.114 },
    { y: -0.135, rx: 0.132, rz: 0.122 },
  ];

  giSleeveGeoCache = buildLoftedGeometry(8, 20, (t, theta) => {
    const r = lerpRing(stops, t);
    return [r.rx * Math.sin(theta), r.y, r.rz * Math.cos(theta)];
  });
  return giSleeveGeoCache;
}

let legPantsGeoCache: THREE.BufferGeometry | null = null;
export function getLegPantsGeometry(): THREE.BufferGeometry {
  if (legPantsGeoCache) return legPantsGeoCache;

  const stops: RingSample[] = [
    { y: 0.05, rx: 0.122, rz: 0.118 }, // Encaixe quadril
    { y: -0.05, rx: 0.132, rz: 0.128 }, // Coxa larga (calça gi folgada)
    { y: -0.15, rx: 0.118, rz: 0.114 }, // Dobra acima da bota
    { y: -0.21, rx: 0.095, rz: 0.095 }, // Entra na bota
  ];

  legPantsGeoCache = buildLoftedGeometry(10, 20, (t, theta) => {
    const r = lerpRing(stops, t);
    return [r.rx * Math.sin(theta), r.y, r.rz * Math.cos(theta)];
  });
  return legPantsGeoCache;
}

let bootGeoCache: THREE.BufferGeometry | null = null;
export function getBootGeometry(): THREE.BufferGeometry {
  if (bootGeoCache) return bootGeoCache;

  // Bota estilizada: cano + peito do pé projetado para frente (+Z)
  const stops: RingSample[] = [
    { y: -0.095, rx: 0.098, rz: 0.135 }, // Base perto da sola
    { y: -0.05, rx: 0.096, rz: 0.128 },
    { y: 0.01, rx: 0.094, rz: 0.096 }, // Tornozelo
    { y: 0.065, rx: 0.102, rz: 0.102 }, // Cano superior
  ];

  bootGeoCache = buildLoftedGeometry(10, 20, (t, theta) => {
    const r = lerpRing(stops, t);
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const toePush = cosT > 0 && t < 0.65 ? (1 - t / 0.65) * 0.065 * cosT : 0;
    return [r.rx * sinT, r.y, r.rz * cosT + toePush + 0.02];
  });
  return bootGeoCache;
}

let animeHeadGeoCache: THREE.BufferGeometry | null = null;
export function getAnimeHeadGeometry(): THREE.BufferGeometry {
  if (animeHeadGeoCache) return animeHeadGeoCache;

  const geo = new THREE.SphereGeometry(0.415, 36, 28);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    // Afina levemente mandíbula e projeta suavemente o queixo para estilo anime
    if (y < 0) {
      const jawT = Math.min(1, -y / 0.415);
      const taperX = 1 - jawT * 0.16;
      const taperZ = 1 - jawT * 0.1;
      x *= taperX;
      z *= taperZ;
      if (z > 0) {
        z += jawT * 0.035 * (1 - Math.min(1, Math.abs(x) / 0.25));
      }
    } else {
      // Leve achatamento frontal nas têmporas
      x *= 0.99;
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  animeHeadGeoCache = geo;
  return geo;
}

let giCollarGeoCache: THREE.BufferGeometry | null = null;
export function getGiCollarGeometry(): THREE.BufferGeometry {
  if (giCollarGeoCache) return giCollarGeoCache;

  // Lapela em V do gi apoiada no peito superior
  const shape = new THREE.Shape();
  shape.moveTo(-0.15, 0.19);
  shape.lineTo(-0.08, 0.21);
  shape.lineTo(0, -0.02);
  shape.lineTo(0.08, 0.21);
  shape.lineTo(0.15, 0.19);
  shape.lineTo(0.035, -0.09);
  shape.lineTo(-0.035, -0.09);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.computeVertexNormals();
  giCollarGeoCache = geo;
  return geo;
}

let obiTailGeoCache: THREE.BufferGeometry | null = null;
export function getObiTailGeometry(): THREE.BufferGeometry {
  if (obiTailGeoCache) return obiTailGeoCache;

  const shape = new THREE.Shape();
  shape.moveTo(-0.026, 0);
  shape.lineTo(0.026, 0);
  shape.lineTo(0.044, -0.22);
  shape.lineTo(0.0, -0.25);
  shape.lineTo(-0.042, -0.21);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.computeVertexNormals();
  obiTailGeoCache = geo;
  return geo;
}

let hairCapGeoCache: THREE.BufferGeometry | null = null;
/**
 * Touca anatômica de cabelo: segue exatamente o contorno de testa (com pico sutil),
 * costeletas e nuca, evitando "capacete flutuante" e sem deixar careca exposta nos vãos.
 */
export function getHairCapGeometry(): THREE.BufferGeometry {
  if (hairCapGeoCache) return hairCapGeoCache;

  const uSegs = 40;
  const vSegs = 18;
  const rBase = 0.422;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      // theta = 0 é frente (+Z); +/-PI é nuca (-Z)
      const theta = (u - 0.5) * Math.PI * 2;
      const frontFactor = Math.cos(theta); // +1 frente, -1 trás
      const sideFactor = Math.abs(Math.sin(theta));

      // Define onde a linha capilar termina conforme o ângulo da cabeça
      const widowsPeak = 0.045 * Math.exp(-theta * theta * 14);
      const sideburn = 0.08 * Math.exp(-Math.pow(Math.abs(theta) - 1.25, 2) * 18);
      const backNape = Math.max(0, -frontFactor) * 0.34;
      const phiMax = Math.PI * 0.36 + widowsPeak + sideburn + backNape + sideFactor * 0.1;

      const phi = v * phiMax;
      const r = rBase * (1 + v * 0.006);
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);

      const x = r * sinP * Math.sin(theta) * 0.995;
      const y = r * cosP;
      const z = r * sinP * Math.cos(theta);

      positions.push(x, y, z);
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
      // Orientação consistente com (sin(theta), cos(theta))
      indices.push(a, d, c, a, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  hairCapGeoCache = geo;
  return geo;
}

/**
 * Mecha prismática curva estilo anime com PIVÔ NA RAIZ (y = 0 -> y = 1).
 * Seção em losango facetado para que luz/sombra marquem a crista central.
 */
export function createHairSpikeGeometry(curveZ = 0.18, curveX = 0): THREE.BufferGeometry {
  const ySegs = 9;
  const radial = 6;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= ySegs; i++) {
    const t = i / ySegs;
    // Base firme na raiz (0.85), leve volume no corpo e ponta afiada em t=1
    const envelope = (1 - t) * (0.85 + 0.52 * Math.sin(t * Math.PI * 0.85));
    const centerZ = curveZ * t * t;
    const centerX = curveX * t * t;
    const y = t;

    for (let j = 0; j <= radial; j++) {
      const u = j / radial;
      const theta = u * Math.PI * 2;
      // Seção em lâmina: mais larga em X, crista afiada na frente/trás
      const bladeBias = 1 + 0.22 * Math.abs(Math.cos(theta));
      const rx = 0.56 * envelope;
      const rz = 0.34 * envelope * bladeBias;
      const x = centerX + rx * Math.sin(theta);
      const z = centerZ + rz * Math.cos(theta);
      positions.push(x, y, z);
      uvs.push(u, t);
    }
  }

  const stride = radial + 1;
  for (let i = 0; i < ySegs; i++) {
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

/**
 * Mecha longa do SSJ3 varrida em curva S controlada, sem estourar o enquadramento.
 */
export function createSsj3ManeGeometry(
  spreadX: number,
  lengthDrop: number,
  backArc: number
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(spreadX * 0.22, 0.1, -0.28),
    new THREE.Vector3(spreadX * 0.78, -lengthDrop * 0.26, -0.38 - backArc * 0.4),
    new THREE.Vector3(spreadX * 1.0, -lengthDrop * 0.6, -0.44 - backArc),
    new THREE.Vector3(spreadX * 0.84, -lengthDrop * 0.86, -0.36 - backArc * 0.45),
    new THREE.Vector3(spreadX * 0.58, -lengthDrop, -0.24),
  ]);

  const segs = 18;
  const radial = 6;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const points = curve.getPoints(segs);
  const rightRef = new THREE.Vector3(1, 0, 0);
  const tangent = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const normal = new THREE.Vector3();

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = points[i];

    if (i < segs) {
      tangent.subVectors(points[i + 1], p).normalize();
    } else {
      tangent.subVectors(p, points[i - 1]).normalize();
    }

    binormal.crossVectors(tangent, rightRef).normalize();
    normal.crossVectors(binormal, tangent).normalize();

    const envelope = (1 - t) * (0.78 + 0.68 * Math.sin(t * Math.PI * 0.78));
    const widthX = 0.185 * envelope;
    const thickZ = 0.105 * envelope;

    for (let j = 0; j <= radial; j++) {
      const u = j / radial;
      const theta = u * Math.PI * 2;
      const lx = Math.cos(theta) * widthX;
      const lz = Math.sin(theta) * thickZ;

      positions.push(
        p.x + normal.x * lx + binormal.x * lz,
        p.y + normal.y * lx + binormal.y * lz,
        p.z + normal.z * lx + binormal.z * lz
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

let auraShellGeoCache: THREE.BufferGeometry | null = null;
/**
 * Casulo aberto contornado ao redor da silhueta para o shader de aura orgânica.
 */
export function getAuraShellGeometry(): THREE.BufferGeometry {
  if (auraShellGeoCache) return auraShellGeoCache;

  const pts = [
    new THREE.Vector2(0.46, -0.82),
    new THREE.Vector2(0.62, -0.45),
    new THREE.Vector2(0.76, -0.02),
    new THREE.Vector2(0.74, 0.45),
    new THREE.Vector2(0.6, 0.92),
    new THREE.Vector2(0.36, 1.38),
    new THREE.Vector2(0.14, 1.66),
  ];
  auraShellGeoCache = new THREE.LatheGeometry(pts, 32);
  return auraShellGeoCache;
}