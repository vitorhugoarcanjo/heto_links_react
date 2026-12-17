
import * as THREE from 'three';
import { createHairSpikeGeometry } from '../../components/rig/geometries';

function numeroSeguro(valor: number, fallback: number): number {
  return Number.isFinite(valor) ? valor : fallback;
}

function limitar(valor: number, minimo: number, maximo: number): number {
  return Math.max(minimo, Math.min(maximo, valor));
}

/**
 * Mechas convencionais do Goku.
 */
export function createGokuSpikeGeometry(
  curveZ = 0,
  curveX = 0
): THREE.BufferGeometry {
  return createHairSpikeGeometry(
    numeroSeguro(curveZ, 0),
    numeroSeguro(curveX, 0)
  );
}

/**
 * Juba longa do Goku SSJ3.
 *
 * As raízes acompanham a superfície posterior do crânio,
 * criando uma conexão visual entre o topo da cabeça e
 * as mechas longas que descem pelas costas.
 */
export function createGokuSsj3ManeGeometry(
  xOffset: number,
  length: number,
  curveOut: number,
  width = 0.075
): THREE.BufferGeometry {
  const safeOffset = numeroSeguro(xOffset, 0);
  const safeLength = Math.max(0.15, numeroSeguro(length, 0.6));
  const safeCurve = numeroSeguro(curveOut, 0.1);
  const safeWidth = limitar(numeroSeguro(width, 0.075), 0.025, 0.13);

  const longitudinalSegments = 48;
  const radialSegments = 16;
  const headRadius = 0.415;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const lado = safeOffset < -0.025 ? -1 : 1;

  for (let i = 0; i <= longitudinalSegments; i++) {
    const t = i / longitudinalSegments;

    // A abertura acontece gradualmente para manter as raízes unidas.
    const abertura = THREE.MathUtils.smoothstep(t, 0.04, 0.72);

    // Preserva volume na raiz e afina progressivamente até a ponta.
    const taper = Math.pow(1 - t, 0.72);

    const raizX = safeOffset * 0.62;
    const pontaX = safeOffset + lado * safeCurve;

    const centerX =
      THREE.MathUtils.lerp(raizX, pontaX, abertura) +
      Math.sin(t * Math.PI) * safeCurve * 0.12 * lado;

    // A juba começa na parte superior e desce pelas costas.
    const centerY = 0.34 - safeLength * t;

    const raizVolume = 1.38 - abertura * 0.16;

    const radiusX =
      safeWidth * taper * raizVolume + 0.0025;

    const radiusZ =
      safeWidth * 0.92 * taper * raizVolume + 0.0025;

    /*
     * Calcula a profundidade da superfície traseira do crânio.
     *
     * Isso faz a raiz acompanhar o formato esférico da cabeça,
     * evitando que a juba comece solta ou enterrada no crânio.
     */
    const alturaDentroDaCabeca = limitar(
      centerY,
      -headRadius,
      headRadius
    );

    const xDentroDaCabeca = limitar(
      centerX,
      -headRadius,
      headRadius
    );

    const profundidadeDisponivel = Math.max(
      0,
      headRadius * headRadius -
        alturaDentroDaCabeca * alturaDentroDaCabeca -
        xDentroDaCabeca * xDentroDaCabeca
    );

    const profundidadeCraneo = Math.sqrt(profundidadeDisponivel);

    // Posiciona o volume da mecha ligeiramente atrás da superfície.
    const centerZ =
      -profundidadeCraneo -
      radiusZ * 0.72 -
      Math.pow(t, 1.2) * 0.12;

    for (let j = 0; j <= radialSegments; j++) {
      const angle = (j / radialSegments) * Math.PI * 2;

      const x = centerX + Math.cos(angle) * radiusX;
      const z = centerZ + Math.sin(angle) * radiusZ;

      positions.push(x, centerY, z);
      uvs.push(j / radialSegments, t);
    }
  }

  for (let i = 0; i < longitudinalSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = a + radialSegments + 1;
      const c = b + 1;
      const d = a + 1;

      indices.push(a, b, d, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );

  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(uvs, 2)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  return geometry;
}

/**
 * Cauda curva do SSJ4.
 */
export function createGokuTailGeometry(
  startT = 0,
  endT = 1
): THREE.BufferGeometry {
  const start = limitar(numeroSeguro(startT, 0), 0, 1);
  const end = limitar(numeroSeguro(endT, 1), start + 0.001, 1);

  const longitudinalSegments = 32;
  const radialSegments = 10;

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.12, 0.13, -0.12),
    new THREE.Vector3(0.22, 0.12, -0.28),
    new THREE.Vector3(0.16, -0.08, -0.43),
    new THREE.Vector3(0.04, -0.17, -0.51),
  ]);

  const frames = curve.computeFrenetFrames(
    longitudinalSegments,
    false
  );

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= longitudinalSegments; i++) {
    const localT = i / longitudinalSegments;
    const t = THREE.MathUtils.lerp(start, end, localT);

    const point = curve.getPointAt(t);

    const frameIndex = Math.min(
      longitudinalSegments,
      Math.round(t * longitudinalSegments)
    );

    const normal = frames.normals[frameIndex];
    const binormal = frames.binormals[frameIndex];

    const radius = 0.038 * Math.pow(1 - t, 0.72) + 0.0015;

    for (let j = 0; j <= radialSegments; j++) {
      const angle = (j / radialSegments) * Math.PI * 2;

      const normalOffset = Math.cos(angle) * radius;
      const binormalOffset = Math.sin(angle) * radius;

      const vertex = point
        .clone()
        .addScaledVector(normal, normalOffset)
        .addScaledVector(binormal, binormalOffset);

      positions.push(vertex.x, vertex.y, vertex.z);
      uvs.push(j / radialSegments, localT);
    }
  }

  for (let i = 0; i < longitudinalSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = a + radialSegments + 1;
      const c = b + 1;
      const d = a + 1;

      indices.push(a, b, d, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );

  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(uvs, 2)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  return geometry;
}

/**
 * Cobertura exclusiva do crânio do Goku SSJ3.
 *
 * Desce mais na região posterior para cobrir a nuca
 * e criar uma transição visual com a juba longa.
 *
 * Não altera a geometria compartilhada dos outros mascotes.
 */
export function createGokuSsj3HairCapGeometry(): THREE.BufferGeometry {
  const uSegs = 48;
  const vSegs = 24;
  const radius = 0.426;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const theta = (u - 0.5) * Math.PI * 2;

      const frontFactor = Math.cos(theta);
      const sideFactor = Math.abs(Math.sin(theta));

      const widowsPeak =
        0.045 * Math.exp(-theta * theta * 14);

      const sideburn =
        0.08 *
        Math.exp(-Math.pow(Math.abs(theta) - 1.25, 2) * 18);

      // Extensão maior e gradual na região posterior.
      const backNape =
        Math.pow(Math.max(0, -frontFactor), 1.15) * 0.92;

      const phiMax =
        Math.PI * 0.36 +
        widowsPeak +
        sideburn +
        backNape +
        sideFactor * 0.1;

      const phi = v * phiMax;

      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);

      const x = radius * sinP * Math.sin(theta) * 0.995;
      const y = radius * cosP;
      const z = radius * sinP * Math.cos(theta);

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

      indices.push(a, d, c, a, c, b);
    }
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );

  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(uvs, 2)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  return geometry;
}
