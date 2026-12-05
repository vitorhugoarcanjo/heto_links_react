// Caminho: frontend/src/features/mascote/personagens/fudencio/geometries.ts
import * as THREE from 'three';

export function createFudencioTackGeometry(radius = 0.04, height = 0.145): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(radius, height, 8);
  geo.computeVertexNormals();
  return geo;
}