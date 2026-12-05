// Caminho: frontend/src/features/mascote/personagens/freeza/geometries.ts
import * as THREE from 'three';
import { createHairSpikeGeometry } from '../../components/rig/geometries';

export function createFreezaHornGeometry(radius = 0.14, height = 0.06): THREE.BufferGeometry {
  return createHairSpikeGeometry(radius, height);
}