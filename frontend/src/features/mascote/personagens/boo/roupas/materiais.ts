// Caminho: frontend/src/features/mascote/personagens/boo/roupas/materiais.ts
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  createAnimeToonMaterial,
  updateAnimeToonMaterial,
} from '../../../components/rig/materials';
import type { BooFormaSpec } from '../config';
import type { BooTrajePaleta } from './tipos';

export interface BooTrajeMateriais {
  peleMat: THREE.MeshToonMaterial;
  calcaMat: THREE.MeshToonMaterial;
  trajePrincipalMat: THREE.MeshToonMaterial;
  trajeSecundarioMat: THREE.MeshToonMaterial;
  fivelaMat: THREE.MeshToonMaterial;
  capaMat: THREE.MeshToonMaterial;
  braceleteMat: THREE.MeshToonMaterial;
  botaMat: THREE.MeshToonMaterial;
  bordaBotaMat: THREE.MeshToonMaterial;
  solaMat: THREE.MeshToonMaterial;
  detalhePeleMat: THREE.MeshToonMaterial;
  poroMat: THREE.MeshToonMaterial;
}

export function useBooTrajeMateriais(
  paleta: BooTrajePaleta,
  cfg: BooFormaSpec
): BooTrajeMateriais {
  const materiais = useMemo<BooTrajeMateriais>(
    () => ({
      peleMat: createAnimeToonMaterial({
        color: paleta.pele,
        emissive: cfg.corAura,
        emissiveIntensity: cfg.intensidadeAura * 0.06,
        rimColor: cfg.rimCor,
        rimIntensity: 0.34,
      }),
      calcaMat: createAnimeToonMaterial({
        color: paleta.calca,
        rimColor: cfg.rimCor,
        rimIntensity: 0.24,
      }),
      trajePrincipalMat: createAnimeToonMaterial({
        color: paleta.trajePrincipal,
        rimColor: cfg.rimCor,
        rimIntensity: 0.3,
      }),
      trajeSecundarioMat: createAnimeToonMaterial({
        color: paleta.trajeSecundario,
        rimColor: cfg.rimCor,
        rimIntensity: 0.28,
      }),
      fivelaMat: createAnimeToonMaterial({
        color: paleta.fivela,
        emissive: '#713f12',
        emissiveIntensity: 0.1,
        rimColor: '#fef08a',
        rimIntensity: 0.45,
      }),
      capaMat: new THREE.MeshToonMaterial({
        color: paleta.capa,
        side: THREE.DoubleSide,
      }),
      braceleteMat: createAnimeToonMaterial({
        color: paleta.bracelete,
        rimColor: cfg.rimCor,
        rimIntensity: 0.26,
      }),
      botaMat: createAnimeToonMaterial({
        color: paleta.bota,
        rimColor: cfg.rimCor,
        rimIntensity: 0.24,
      }),
      bordaBotaMat: createAnimeToonMaterial({
        color: paleta.bordaBota,
        rimColor: cfg.rimCor,
        rimIntensity: 0.34,
      }),
      solaMat: new THREE.MeshToonMaterial({ color: '#0f172a' }),
      detalhePeleMat: createAnimeToonMaterial({
        color: '#f9a8d4',
        rimColor: cfg.rimCor,
        rimIntensity: 0.28,
      }),
      poroMat: new THREE.MeshToonMaterial({ color: paleta.poro }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    updateAnimeToonMaterial(materiais.peleMat, {
      color: paleta.pele,
      emissive: cfg.corAura,
      emissiveIntensity: cfg.intensidadeAura * 0.06,
      rimColor: cfg.rimCor,
      rimIntensity: 0.34,
    });
    updateAnimeToonMaterial(materiais.calcaMat, {
      color: paleta.calca,
      rimColor: cfg.rimCor,
      rimIntensity: 0.24,
    });
    updateAnimeToonMaterial(materiais.trajePrincipalMat, {
      color: paleta.trajePrincipal,
      rimColor: cfg.rimCor,
      rimIntensity: 0.3,
    });
    updateAnimeToonMaterial(materiais.trajeSecundarioMat, {
      color: paleta.trajeSecundario,
      rimColor: cfg.rimCor,
      rimIntensity: 0.28,
    });
    updateAnimeToonMaterial(materiais.fivelaMat, {
      color: paleta.fivela,
      emissive: '#713f12',
      emissiveIntensity: 0.1,
      rimColor: '#fef08a',
      rimIntensity: 0.45,
    });
    materiais.capaMat.color.set(paleta.capa);
    updateAnimeToonMaterial(materiais.braceleteMat, {
      color: paleta.bracelete,
      rimColor: cfg.rimCor,
      rimIntensity: 0.26,
    });
    updateAnimeToonMaterial(materiais.botaMat, {
      color: paleta.bota,
      rimColor: cfg.rimCor,
      rimIntensity: 0.24,
    });
    updateAnimeToonMaterial(materiais.bordaBotaMat, {
      color: paleta.bordaBota,
      rimColor: cfg.rimCor,
      rimIntensity: 0.34,
    });
    updateAnimeToonMaterial(materiais.detalhePeleMat, {
      color: '#f9a8d4',
      rimColor: cfg.rimCor,
      rimIntensity: 0.28,
    });
    materiais.poroMat.color.set(paleta.poro);
  }, [materiais, paleta, cfg]);

  useEffect(() => {
    return () => {
      materiais.peleMat.dispose();
      materiais.calcaMat.dispose();
      materiais.trajePrincipalMat.dispose();
      materiais.trajeSecundarioMat.dispose();
      materiais.fivelaMat.dispose();
      materiais.capaMat.dispose();
      materiais.braceleteMat.dispose();
      materiais.botaMat.dispose();
      materiais.bordaBotaMat.dispose();
      materiais.solaMat.dispose();
      materiais.detalhePeleMat.dispose();
      materiais.poroMat.dispose();
    };
  }, [materiais]);

  return materiais;
}