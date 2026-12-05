// Caminho: frontend/src/features/mascote/personagens/robo/geometries.ts
import * as THREE from 'three';

export function createRoboAntennaBulbGeometry(radius = 0.068): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(radius, 16, 16);
  geo.computeVertexNormals();
  return geo;
}