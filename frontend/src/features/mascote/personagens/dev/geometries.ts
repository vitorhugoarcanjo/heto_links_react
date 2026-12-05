// Caminho: frontend/src/features/mascote/personagens/dev/geometries.ts
import * as THREE from 'three';
import { createHairSpikeGeometry } from '../../components/rig/geometries';

export function createDevTopeteGeometry(): THREE.BufferGeometry {
  return createHairSpikeGeometry(0.18, 0.04);
}