// Caminho: frontend/src/features/mascote/personagens/boo/roupas/tipos.ts
import type { ReactNode, RefObject } from 'react';
import type * as THREE from 'three';
import type { RigHumanoideOcultarPartes } from '../../../components/rig/types';
import type { BooTrajeMateriais } from './materiais';

export type BooTrajeSlot =
  | 'acimaDosOlhos'
  | 'tronco'
  | 'cintura'
  | 'bracoEsq'
  | 'bracoDir'
  | 'maoEsq'
  | 'maoDir'
  | 'pernaEsq'
  | 'pernaDir'
  | 'peEsq'
  | 'peDir'
  | 'atrasTronco';

export interface BooTrajeGeos {
  bootGeo: THREE.BufferGeometry;
  collarGeo: THREE.BufferGeometry;
  puffyPantsGeo: THREE.BufferGeometry;
  capeGeo: THREE.BufferGeometry;
}

export interface BooTrajeComponenteProps {
  slot: BooTrajeSlot;
  mat: BooTrajeMateriais;
  geos: BooTrajeGeos;
  capaRef: RefObject<THREE.Group | null>;
}

export interface BooTrajePaleta {
  pele: string;
  calca: string;
  trajePrincipal: string;
  trajeSecundario: string;
  fivela: string;
  capa: string;
  bracelete: string;
  bota: string;
  bordaBota: string;
  poro: string;
}

export interface BooTrajeMontado {
  corTronco: string;
  corBraco: string;
  corMao: string;
  corPerna: string;
  corPe: string;
  corEsclera: string;
  corOlho: string;
  ocultarPartes?: RigHumanoideOcultarPartes;
  acimaDosOlhos?: ReactNode;
  noTronco?: ReactNode;
  naCintura?: ReactNode;
  noBracoEsq?: ReactNode;
  noBracoDir?: ReactNode;
  naMaoEsq?: ReactNode;
  naMaoDir?: ReactNode;
  naPernaEsq?: ReactNode;
  naPernaDir?: ReactNode;
  noPeEsq?: ReactNode;
  noPeDir?: ReactNode;
  atrasTronco?: ReactNode;
}