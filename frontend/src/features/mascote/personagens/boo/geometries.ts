// Caminho: frontend/src/features/mascote/personagens/boo/geometries.ts
import * as THREE from 'three';

export function createBooAntennaTipGeometry(radius = 0.058): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(radius, 14, 14);
  geo.computeVertexNormals();
  return geo;
}