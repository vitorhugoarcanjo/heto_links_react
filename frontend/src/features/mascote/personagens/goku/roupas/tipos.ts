// Caminho: frontend/src/features/mascote/personagens/goku/roupas/tipos.ts
import type { ReactNode, RefObject } from 'react';
import type * as THREE from 'three';
import type { RigHumanoideOcultarPartes } from '../../../components/rig/types';
import type { GokuTrajeMateriais } from './materiais';

export type GokuTrajeSlot =
  | 'acimaDosOlhos'
  | 'tronco'
  | 'cintura'
  | 'bracoEsq'
  | 'bracoDir'
  | 'pernaEsq'
  | 'pernaDir'
  | 'peEsq'
  | 'peDir'
  | 'atrasTronco';

export interface GokuTrajeGeos {
  sleeveGeo: THREE.BufferGeometry;
  tornSleeveGeo: THREE.BufferGeometry;
  bootGeo: THREE.BufferGeometry;
  collarGeo: THREE.BufferGeometry;
  obiTailGeo: THREE.BufferGeometry;
  puffyPantsGeo: THREE.BufferGeometry;
}

export interface GokuTrajeComponenteProps {
  slot: GokuTrajeSlot;
  mat: GokuTrajeMateriais;
  geos: GokuTrajeGeos;
  faixaPontaRef: RefObject<THREE.Group | null>;
  zCostas: number;
}

export interface GokuTrajePaleta {
  gi: string;
  interno: string;
  pele: string;
  sombraMusculo: string;
  pelagem: string;
  bota: string;
  bordaBota: string;
  botaDetalhe: string;
}

export interface GokuTrajeMontado {
  corTronco: string;
  corBraco: string;
  corMao: string;
  corPerna: string;
  corPe: string;
  corEsclera?: string;
  musculoso: boolean;
  ocultarPartes?: RigHumanoideOcultarPartes;
  acimaDosOlhos?: ReactNode;
  noTronco?: ReactNode;
  naCintura?: ReactNode;
  noBracoEsq?: ReactNode;
  noBracoDir?: ReactNode;
  naPernaEsq?: ReactNode;
  naPernaDir?: ReactNode;
  noPeEsq?: ReactNode;
  noPeDir?: ReactNode;
  atrasTronco?: ReactNode;
}