// Caminho: frontend/src/features/mascote/personagens/faustao/geometries.ts
import * as THREE from 'three';

export function createFaustaoMicSphereGeometry(radius = 0.102): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(radius, 20, 18);
  geo.computeVertexNormals();
  return geo;
}