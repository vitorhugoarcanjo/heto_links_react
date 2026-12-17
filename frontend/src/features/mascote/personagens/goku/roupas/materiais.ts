// Caminho: frontend/src/features/mascote/personagens/goku/roupas/materiais.ts
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  createAnimeToonMaterial,
  updateAnimeToonMaterial,
} from '../../../components/rig/materials';
import type { GokuFormaSpec } from '../config';
import type { GokuTrajePaleta } from './tipos';

export interface GokuTrajeMateriais {
  giMat: THREE.MeshToonMaterial;
  internoMat: THREE.MeshToonMaterial;
  peleMat: THREE.MeshToonMaterial;
  sombraMusculoMat: THREE.MeshToonMaterial;
  pelagemMat: THREE.MeshToonMaterial;
  botaMat: THREE.MeshToonMaterial;
  bordaBotaMat: THREE.MeshToonMaterial;
  botaDetalheMat: THREE.MeshToonMaterial;
  solaMat: THREE.MeshToonMaterial;
  emblemaBrancoMat: THREE.MeshToonMaterial;
  emblemaEscuroMat: THREE.MeshToonMaterial;
}

export function useGokuTrajeMateriais(
  paleta: GokuTrajePaleta,
  cfg: GokuFormaSpec
): GokuTrajeMateriais {
  const materiais = useMemo<GokuTrajeMateriais>(
    () => ({
      giMat: createAnimeToonMaterial({
        color: paleta.gi,
        emissive: cfg.brilhoEmissivo,
        emissiveIntensity: cfg.intensidadeEmissiva * 0.14,
        rimColor: cfg.rimCor,
        rimIntensity: cfg.rimIntensidade,
      }),
      internoMat: createAnimeToonMaterial({
        color: paleta.interno,
        emissive: cfg.brilhoEmissivo,
        emissiveIntensity: cfg.intensidadeEmissiva * 0.12,
        rimColor: cfg.rimCor,
        rimIntensity: cfg.rimIntensidade * 0.9,
      }),
      peleMat: createAnimeToonMaterial({
        color: paleta.pele,
        emissive: cfg.brilhoEmissivo,
        emissiveIntensity: cfg.intensidadeEmissiva * 0.08,
        rimColor: cfg.rimCor,
        rimIntensity: cfg.rimIntensidade * 0.75,
      }),
      sombraMusculoMat: createAnimeToonMaterial({
        color: paleta.sombraMusculo,
        rimColor: cfg.rimCor,
        rimIntensity: cfg.rimIntensidade * 0.25,
      }),
      pelagemMat: createAnimeToonMaterial({
        color: paleta.pelagem,
        emissive: '#7f1d1d',
        emissiveIntensity: 0.06,
        rimColor: '#f87171',
        rimIntensity: 0.8,
      }),
      botaMat: createAnimeToonMaterial({
        color: paleta.bota,
        rimColor: cfg.rimCor,
        rimIntensity: cfg.rimIntensidade * 0.6,
      }),
      bordaBotaMat: createAnimeToonMaterial({
        color: paleta.bordaBota,
        rimColor: cfg.rimCor,
        rimIntensity: cfg.rimIntensidade * 0.8,
      }),
      botaDetalheMat: createAnimeToonMaterial({
        color: paleta.botaDetalhe,
        rimColor: cfg.rimCor,
        rimIntensity: cfg.rimIntensidade * 0.65,
      }),
      solaMat: new THREE.MeshToonMaterial({ color: '#0f172a' }),
      emblemaBrancoMat: new THREE.MeshToonMaterial({ color: '#fff7ed' }),
      emblemaEscuroMat: new THREE.MeshToonMaterial({ color: '#111827' }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    updateAnimeToonMaterial(materiais.giMat, {
      color: paleta.gi,
      emissive: cfg.brilhoEmissivo,
      emissiveIntensity: cfg.intensidadeEmissiva * 0.14,
      rimColor: cfg.rimCor,
      rimIntensity: cfg.rimIntensidade,
    });
    updateAnimeToonMaterial(materiais.internoMat, {
      color: paleta.interno,
      emissive: cfg.brilhoEmissivo,
      emissiveIntensity: cfg.intensidadeEmissiva * 0.12,
      rimColor: cfg.rimCor,
      rimIntensity: cfg.rimIntensidade * 0.9,
    });
    updateAnimeToonMaterial(materiais.peleMat, {
      color: paleta.pele,
      emissive: cfg.brilhoEmissivo,
      emissiveIntensity: cfg.intensidadeEmissiva * 0.08,
      rimColor: cfg.rimCor,
      rimIntensity: cfg.rimIntensidade * 0.75,
    });
    updateAnimeToonMaterial(materiais.sombraMusculoMat, {
      color: paleta.sombraMusculo,
      rimColor: cfg.rimCor,
      rimIntensity: cfg.rimIntensidade * 0.25,
    });
    updateAnimeToonMaterial(materiais.botaMat, {
      color: paleta.bota,
      rimColor: cfg.rimCor,
      rimIntensity: cfg.rimIntensidade * 0.6,
    });
    updateAnimeToonMaterial(materiais.bordaBotaMat, {
      color: paleta.bordaBota,
      rimColor: cfg.rimCor,
      rimIntensity: cfg.rimIntensidade * 0.8,
    });
    updateAnimeToonMaterial(materiais.botaDetalheMat, {
      color: paleta.botaDetalhe,
      rimColor: cfg.rimCor,
      rimIntensity: cfg.rimIntensidade * 0.65,
    });
  }, [materiais, paleta, cfg]);

  useEffect(() => {
    return () => {
      materiais.giMat.dispose();
      materiais.internoMat.dispose();
      materiais.peleMat.dispose();
      materiais.sombraMusculoMat.dispose();
      materiais.pelagemMat.dispose();
      materiais.botaMat.dispose();
      materiais.bordaBotaMat.dispose();
      materiais.botaDetalheMat.dispose();
      materiais.solaMat.dispose();
      materiais.emblemaBrancoMat.dispose();
      materiais.emblemaEscuroMat.dispose();
    };
  }, [materiais]);

  return materiais;
}