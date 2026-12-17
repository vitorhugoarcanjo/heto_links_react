// Caminho: frontend/src/features/mascote/personagens/goku/roupas/index.ts
import {
  createElement,
  useEffect,
  useMemo,
  type FC,
  type RefObject,
} from 'react';
import type * as THREE from 'three';
import {
  getBootGeometry,
  getWideSleeveGeometry,
} from '../../../components/rig/geometries';
import type { RigHumanoideOcultarPartes } from '../../../components/rig/types';
import type { GokuFormaId, GokuFormaSpec } from '../config';
import {
  createGokuGiCollarGeometry,
  createGokuObiTailGeometry,
  createGokuPuffyPantsGeometry,
  createGokuTornSleeveGeometry,
} from './geometries';
import { useGokuTrajeMateriais } from './materiais';
import { GokuTrajeBase } from './GokuTrajeBase';
import { GokuTrajeSsj1 } from './GokuTrajeSsj1';
import { GokuTrajeSsj2 } from './GokuTrajeSsj2';
import { GokuTrajeSsj3 } from './GokuTrajeSsj3';
import { GokuTrajeSsj4 } from './GokuTrajeSsj4';
import { GokuTrajeSsg } from './GokuTrajeSsg';
import { GokuTrajeBlue } from './GokuTrajeBlue';
import { GokuTrajeUi } from './GokuTrajeUi';
import type {
  GokuTrajeComponenteProps,
  GokuTrajeGeos,
  GokuTrajeMontado,
  GokuTrajePaleta,
} from './tipos';

const COMPONENTE_POR_FORMA: Record<
  GokuFormaId,
  FC<GokuTrajeComponenteProps>
> = {
  base: GokuTrajeBase,
  ssj1: GokuTrajeSsj1,
  ssj2: GokuTrajeSsj2,
  ssj3: GokuTrajeSsj3,
  ssj4: GokuTrajeSsj4,
  ssg: GokuTrajeSsg,
  blue: GokuTrajeBlue,
  ui: GokuTrajeUi,
};

interface GokuCorpoBaseSpec {
  corTronco: string;
  corBraco: string;
  corMao: string;
  corPerna: string;
  corPe: string;
  corEsclera?: string;
  musculoso: boolean;
  ocultarPartes?: RigHumanoideOcultarPartes;
}

const CORPO_BASE_POR_FORMA: Record<GokuFormaId, GokuCorpoBaseSpec> = {
  base: {
    corTronco: '#f97316',
    corBraco: '#f4be96',
    corMao: '#f4be96',
    corPerna: '#f97316',
    corPe: '#1e40af',
    musculoso: true,
    ocultarPartes: { pernaEsq: true, pernaDir: true },
  },
  ssj1: {
    corTronco: '#f97316',
    corBraco: '#f4be96',
    corMao: '#f4be96',
    corPerna: '#f97316',
    corPe: '#1e40af',
    musculoso: true,
    ocultarPartes: { pernaEsq: true, pernaDir: true },
  },
  ssj2: {
    corTronco: '#f97316',
    corBraco: '#f4be96',
    corMao: '#f4be96',
    corPerna: '#f97316',
    corPe: '#1e40af',
    musculoso: true,
    ocultarPartes: { pernaEsq: true, pernaDir: true },
  },
  ssj3: {
    corTronco: '#f97316',
    corBraco: '#f4be96',
    corMao: '#f4be96',
    corPerna: '#f97316',
    corPe: '#1e40af',
    musculoso: true,
    ocultarPartes: { pernaEsq: true, pernaDir: true },
  },
  ssj4: {
    corTronco: '#991b1b',
    corBraco: '#991b1b',
    corMao: '#e9a77e',
    corPerna: '#ca8a04',
    corPe: '#111827',
    musculoso: true,
    ocultarPartes: {
      bracoEsq: true,
      bracoDir: true,
      pernaEsq: true,
      pernaDir: true,
    },
  },
  ssg: {
    corTronco: '#ea580c',
    corBraco: '#f4be96',
    corMao: '#f4be96',
    corPerna: '#ea580c',
    corPe: '#1e40af',
    musculoso: false,
    ocultarPartes: { pernaEsq: true, pernaDir: true },
  },
  blue: {
    corTronco: '#f97316',
    corBraco: '#f4be96',
    corMao: '#f4be96',
    corPerna: '#f97316',
    corPe: '#1d4ed8',
    musculoso: true,
    ocultarPartes: { pernaEsq: true, pernaDir: true },
  },
  ui: {
    corTronco: '#f4be96',
    corBraco: '#f4be96',
    corMao: '#f4be96',
    corPerna: '#f97316',
    corPe: '#1e40af',
    corEsclera: '#f1f5f9',
    musculoso: true,
    ocultarPartes: { pernaEsq: true, pernaDir: true },
  },
};

function resolverPaletaGoku(formaId: GokuFormaId): GokuTrajePaleta {
  switch (formaId) {
    case 'ssj4':
      return {
        gi: '#ca8a04',
        interno: '#2563eb',
        pele: '#e9a77e',
        sombraMusculo: '#a65d4b',
        pelagem: '#991b1b',
        bota: '#111827',
        bordaBota: '#0f172a',
        botaDetalhe: '#3b82f6',
      };
    case 'ssg':
      return {
        gi: '#ea580c',
        interno: '#1e40af',
        pele: '#f4be96',
        sombraMusculo: '#c78a67',
        pelagem: '#991b1b',
        bota: '#1e40af',
        bordaBota: '#facc15',
        botaDetalhe: '#dc2626',
      };
    case 'blue':
      return {
        gi: '#f97316',
        interno: '#1d4ed8',
        pele: '#f4be96',
        sombraMusculo: '#c78a67',
        pelagem: '#991b1b',
        bota: '#1d4ed8',
        bordaBota: '#e0f2fe',
        botaDetalhe: '#38bdf8',
      };
    case 'ui':
      return {
        gi: '#f97316',
        interno: '#1e3a8a',
        pele: '#f4be96',
        sombraMusculo: '#b97b58',
        pelagem: '#991b1b',
        bota: '#1e40af',
        bordaBota: '#e2e8f0',
        botaDetalhe: '#f8fafc',
      };
    default:
      return {
        gi: '#f97316',
        interno: '#1e40af',
        pele: '#f4be96',
        sombraMusculo: '#c78a67',
        pelagem: '#991b1b',
        bota: '#1e40af',
        bordaBota: '#facc15',
        botaDetalhe: '#ef4444',
      };
  }
}

export function useGokuTraje(
  formaId: GokuFormaId,
  cfg: GokuFormaSpec,
  faixaPontaRef: RefObject<THREE.Group | null>
): GokuTrajeMontado {
  const paleta = useMemo(() => resolverPaletaGoku(formaId), [formaId]);
  const mat = useGokuTrajeMateriais(paleta, cfg);

  const sleeveGeo = useMemo(() => getWideSleeveGeometry(), []);
  const bootGeo = useMemo(() => getBootGeometry(), []);
  const collarGeo = useMemo(() => createGokuGiCollarGeometry(), []);
  const obiTailGeo = useMemo(() => createGokuObiTailGeometry(), []);
  const puffyPantsGeo = useMemo(() => createGokuPuffyPantsGeometry(), []);
  const tornSleeveGeo = useMemo(() => createGokuTornSleeveGeometry(), []);

  useEffect(() => {
    return () => {
      collarGeo.dispose();
      obiTailGeo.dispose();
      puffyPantsGeo.dispose();
      tornSleeveGeo.dispose();
    };
  }, [collarGeo, obiTailGeo, puffyPantsGeo, tornSleeveGeo]);

  const geos = useMemo<GokuTrajeGeos>(
    () => ({
      sleeveGeo,
      tornSleeveGeo,
      bootGeo,
      collarGeo,
      obiTailGeo,
      puffyPantsGeo,
    }),
    [
      sleeveGeo,
      tornSleeveGeo,
      bootGeo,
      collarGeo,
      obiTailGeo,
      puffyPantsGeo,
    ]
  );

  const Comp = COMPONENTE_POR_FORMA[formaId];
  const corpoBase = CORPO_BASE_POR_FORMA[formaId];
  const zCostas = -0.228 * cfg.escalaTronco;

  const renderSlot = (slot: GokuTrajeComponenteProps['slot']) =>
    createElement(Comp, {
      slot,
      mat,
      geos,
      faixaPontaRef,
      zCostas,
    });

  return {
    corTronco: corpoBase.corTronco,
    corBraco: corpoBase.corBraco,
    corMao: corpoBase.corMao,
    corPerna: corpoBase.corPerna,
    corPe: corpoBase.corPe,
    corEsclera: corpoBase.corEsclera,
    musculoso: corpoBase.musculoso,
    ocultarPartes: corpoBase.ocultarPartes,
    acimaDosOlhos: renderSlot('acimaDosOlhos'),
    noTronco: renderSlot('tronco'),
    naCintura: renderSlot('cintura'),
    noBracoEsq: renderSlot('bracoEsq'),
    noBracoDir: renderSlot('bracoDir'),
    naPernaEsq: renderSlot('pernaEsq'),
    naPernaDir: renderSlot('pernaDir'),
    noPeEsq: renderSlot('peEsq'),
    noPeDir: renderSlot('peDir'),
    atrasTronco: renderSlot('atrasTronco'),
  };
}

export type { GokuTrajeMontado, GokuTrajePaleta } from './tipos';