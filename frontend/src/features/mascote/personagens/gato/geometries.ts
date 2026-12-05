// Caminho: frontend/src/features/mascote/personagens/gato/geometries.ts
import * as THREE from 'three';

export function createGatoEarGeometry(radius = 0.12, height = 0.27): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(radius, height, 6);
  geo.computeVertexNormals();
  return geo;
}