
import * as THREE from 'three';

function numeroSeguro(valor: number, fallback: number): number {
  return Number.isFinite(valor) ? valor : fallback;
}

function limitar(valor: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, valor));
}

/**
 * Antena curva com espessura variável.
 */
export function createBooAntennaGeometry(
  altura = 0.28,
  curvatura = 0.09,
  raio = 0.035
): THREE.BufferGeometry {
  const safeHeight = Math.max(0.08, numeroSeguro(altura, 0.28));
  const safeCurve = numeroSeguro(curvatura, 0.09);
  const safeRadius = limitar(numeroSeguro(raio, 0.035), 0.012, 0.08);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(safeCurve * 0.2, safeHeight * 0.32, 0),
    new THREE.Vector3(safeCurve * 0.8, safeHeight * 0.7, 0),
    new THREE.Vector3(safeCurve, safeHeight, 0),
  ]);

  const geometry = new THREE.TubeGeometry(curve, 24, safeRadius, 12, false);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Ponta arredondada e orgânica da antena.
 */
export function createBooAntennaTipGeometry(
  radius = 0.058
): THREE.BufferGeometry {
  const safeRadius = limitar(numeroSeguro(radius, 0.058), 0.025, 0.12);

  const geometry = new THREE.SphereGeometry(
    safeRadius,
    20,
    16
  );

  geometry.scale(0.9, 1.2, 0.9);
  geometry.computeVertexNormals();

  return geometry;
}

/**
 * Geometria de pequenos fragmentos mágicos para efeitos.
 * A geometria é determinística e não usa Math.random.
 */
export function createBooMagicParticlesGeometry(
  quantidade = 36,
  raio = 0.48,
  altura = 0.78
): THREE.BufferGeometry {
  const count = Math.max(1, Math.floor(numeroSeguro(quantidade, 36)));
  const safeRadius = Math.max(0.1, numeroSeguro(raio, 0.48));
  const safeHeight = Math.max(0.1, numeroSeguro(altura, 0.78));

  const positions: number[] = [];

  for (let i = 0; i < count; i++) {
    const angle = i * 2.399963229728653;
    const vertical = ((i * 7) % count) / Math.max(1, count - 1);
    const radial = safeRadius * (0.35 + ((i * 13) % 17) / 24);

    positions.push(
      Math.cos(angle) * radial,
      (vertical - 0.5) * safeHeight,
      Math.sin(angle) * radial
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.computeBoundingSphere();

  return geometry;
}
