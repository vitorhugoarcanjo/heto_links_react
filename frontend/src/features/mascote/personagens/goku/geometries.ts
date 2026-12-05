// Caminho: frontend/src/features/mascote/personagens/goku/geometries.ts
import * as THREE from 'three';
import {
  createHairSpikeGeometry,
  createSsj3ManeGeometry,
} from '../../components/rig/geometries';

export function createGokuSpikeGeometry(
  curveZ = 0,
  curveX = 0
): THREE.BufferGeometry {
  return createHairSpikeGeometry(curveZ, curveX);
}

export function createGokuSsj3ManeGeometry(
  xOffset: number,
  length: number,
  curveOut: number
): THREE.BufferGeometry {
  return createSsj3ManeGeometry(xOffset, length, curveOut);
}