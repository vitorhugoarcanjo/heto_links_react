// Caminho: frontend/src/features/mascote/personagens/boo/roupas/index.ts
import {
  createElement,
  useEffect,
  useMemo,
  type FC,
  type RefObject,
} from 'react';
import type * as THREE from 'three';
import { getBootGeometry } from '../../../components/rig/geometries';
import type { BooFormaId, BooFormaSpec } from '../config';
import {
  createBooCapeGeometry,
  createBooCollarGeometry,
  createBooPuffyPantsGeometry,
} from './geometries';
import { useBooTrajeMateriais } from './materiais';
import { BooTrajeMajin } from './BooTrajeMajin';
import { BooTrajeEvil } from './BooTrajeEvil';
import { BooTrajeSuper } from './BooTrajeSuper';
import { BooTrajeBuutenks } from './BooTrajeBuutenks';
import { BooTrajeBuuhan } from './BooTrajeBuuhan';
import { BooTrajeKid } from './BooTrajeKid';
import type {
  BooTrajeComponenteProps,
  BooTrajeGeos,
  BooTrajeMontado,
  BooTrajePaleta,
} from './tipos';

const COMPONENTE_POR_FORMA: Record<
  BooFormaId,
  FC<BooTrajeComponenteProps>
> = {
  majin: BooTrajeMajin,
  evil: BooTrajeEvil,
  super: BooTrajeSuper,
  buutenks: BooTrajeBuutenks,
  buuhan: BooTrajeBuuhan,
  kid: BooTrajeKid,
};

function resolverPaletaBoo(
  formaId: BooFormaId,
  cfg: BooFormaSpec
): BooTrajePaleta {
  switch (formaId) {
    case 'majin':
      return {
        pele: cfg.pele,
        calca: '#f8fafc',
        trajePrincipal: '#171226',
        trajeSecundario: '#312e81',
        fivela: '#facc15',
        capa: '#7e22ce',
        bracelete: '#171226',
        bota: '#312e81',
        bordaBota: '#facc15',
        poro: '#9d174d',
      };
    case 'evil':
      return {
        pele: cfg.pele,
        calca: '#d9dce2',
        trajePrincipal: '#392a55',
        trajeSecundario: '#27272a',
        fivela: '#94a3b8',
        capa: '#4b354e',
        bracelete: '#27272a',
        bota: '#34264d',
        bordaBota: '#64748b',
        poro: '#27272a',
      };
    case 'super':
      return {
        pele: cfg.pele,
        calca: '#f8fafc',
        trajePrincipal: '#20172e',
        trajeSecundario: '#33204f',
        fivela: '#facc15',
        capa: '#33204f',
        bracelete: '#20172e',
        bota: cfg.corPe,
        bordaBota: '#20172e',
        poro: '#9d174d',
      };
    case 'buutenks':
      return {
        pele: cfg.pele,
        calca: '#f8fafc',
        trajePrincipal: '#1e293b',
        trajeSecundario: '#facc15',
        fivela: '#facc15',
        capa: '#3346a1',
        bracelete: '#1e293b',
        bota: '#1e3a8a',
        bordaBota: '#facc15',
        poro: '#9d174d',
      };
    case 'buuhan':
      return {
        pele: cfg.pele,
        calca: '#f1edf4',
        trajePrincipal: '#3b2454',
        trajeSecundario: '#e9d5ff',
        fivela: '#e9d5ff',
        capa: '#4c2867',
        bracelete: '#2e1065',
        bota: '#2e1065',
        bordaBota: '#ddd6fe',
        poro: '#9d174d',
      };
    case 'kid':
      return {
        pele: cfg.pele,
        calca: '#f4edf3',
        trajePrincipal: '#20172e',
        trajeSecundario: '#334155',
        fivela: '#facc15',
        capa: '#20172e',
        bracelete: '#20172e',
        bota: '#20172e',
        bordaBota: '#f8fafc',
        poro: '#9d174d',
      };
  }
}

export function useBooTraje(
  formaId: BooFormaId,
  cfg: BooFormaSpec,
  capaRef: RefObject<THREE.Group | null>
): BooTrajeMontado {
  const paleta = useMemo(
    () => resolverPaletaBoo(formaId, cfg),
    [formaId, cfg]
  );
  const mat = useBooTrajeMateriais(paleta, cfg);

  const bootGeo = useMemo(() => getBootGeometry(), []);
  const collarGeo = useMemo(() => createBooCollarGeometry(), []);
  const puffyPantsGeo = useMemo(() => createBooPuffyPantsGeometry(), []);
  const capeGeo = useMemo(
    () =>
      createBooCapeGeometry(
        formaId === 'evil' ? 0.48 : 0.62,
        formaId === 'evil' ? 0.76 : 0.74
      ),
    [formaId]
  );

  useEffect(() => {
    return () => {
      collarGeo.dispose();
      puffyPantsGeo.dispose();
    };
  }, [collarGeo, puffyPantsGeo]);

  useEffect(() => {
    return () => {
      capeGeo.dispose();
    };
  }, [capeGeo]);

  const geos = useMemo<BooTrajeGeos>(
    () => ({
      bootGeo,
      collarGeo,
      puffyPantsGeo,
      capeGeo,
    }),
    [bootGeo, collarGeo, puffyPantsGeo, capeGeo]
  );

  const Comp = COMPONENTE_POR_FORMA[formaId];
  const isMajin = formaId === 'majin';

  const renderSlot = (slot: BooTrajeComponenteProps['slot']) =>
    createElement(Comp, {
      slot,
      mat,
      geos,
      capaRef,
    });

  return {
    corTronco: formaId === 'buuhan' ? '#3b2454' : cfg.pele,
    corBraco: cfg.pele,
    corMao: isMajin ? '#171226' : cfg.corMao,
    corPerna: paleta.calca,
    corPe: paleta.bota,
    corEsclera: isMajin ? '#f8fafc' : '#09090b',
    corOlho: isMajin ? cfg.olho : '#ef4444',
    ocultarPartes: {
      pernaEsq: true,
      pernaDir: true,
    },
    acimaDosOlhos: renderSlot('acimaDosOlhos'),
    noTronco: renderSlot('tronco'),
    naCintura: renderSlot('cintura'),
    noBracoEsq: renderSlot('bracoEsq'),
    noBracoDir: renderSlot('bracoDir'),
    naMaoEsq: renderSlot('maoEsq'),
    naMaoDir: renderSlot('maoDir'),
    naPernaEsq: renderSlot('pernaEsq'),
    naPernaDir: renderSlot('pernaDir'),
    noPeEsq: renderSlot('peEsq'),
    noPeDir: renderSlot('peDir'),
    atrasTronco: renderSlot('atrasTronco'),
  };
}

export type { BooTrajeMontado, BooTrajePaleta } from './tipos';