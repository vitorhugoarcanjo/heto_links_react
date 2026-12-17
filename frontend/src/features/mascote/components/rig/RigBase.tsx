// Caminho: frontend/src/features/mascote/components/rig/RigBase.tsx
import { useEffect, useMemo, type FC, type ReactNode } from 'react';
import { MeshToonMaterial } from 'three';
import type { MascoteHumor } from '../core/tipos/MascoteEstado';
import {
  getBootGeometry,
  getWideSleeveGeometry,
} from './geometries';
import { createAnimeToonMaterial, updateAnimeToonMaterial } from './materials';
import { RigHumanoide, type EscalaTripla } from './RigHumanoide';
import type { EstiloSobrancelha, MascotIaContexto } from './types';

export type { EscalaTripla };

export interface RigBaseProps {
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
  pele: string;
  roupa: string;
  detalhe: string;
  cabelo: string;
  olho: string;
  corMao?: string;
  corPe?: string;
  brilhoEmissivo?: string;
  intensidadeEmissiva?: number;
  escalaTronco?: number | EscalaTripla;
  escalaCabeca?: number | EscalaTripla;
  escalaPerna?: number | EscalaTripla;
  temBotas?: boolean;
  corBordaBota?: string;
  temMangaLarga?: boolean;
  temMunhequeira?: boolean;
  bochechasVisiveis?: boolean;
  musculoso?: boolean;
  estiloSobrancelha?: EstiloSobrancelha;
  rimCor?: string;
  rimIntensidade?: number;
  detalheMusculo?: ReactNode;
  iaContexto?: MascotIaContexto;
  children?: ReactNode;
  atrasTronco?: ReactNode;
  naCabeca?: ReactNode;
  naMaoEsq?: ReactNode;
  naMaoDir?: ReactNode;
}

/**
 * Wrapper temporário genérico sobre o RigHumanoide sem referências a personagens específicos.
 */
export const RigBase: FC<RigBaseProps> = ({
  humor,
  falando = false,
  olhar,
  pele,
  roupa,
  detalhe,
  cabelo,
  olho,
  corMao,
  corPe,
  brilhoEmissivo = '#38bdf8',
  intensidadeEmissiva = 0,
  escalaTronco,
  escalaCabeca,
  escalaPerna,
  temBotas = true,
  corBordaBota,
  temMangaLarga = false,
  temMunhequeira = false,
  bochechasVisiveis = false,
  musculoso = false,
  estiloSobrancelha = 'normal',
  rimCor = '#ffffff',
  rimIntensidade = 0.22,
  detalheMusculo,
  iaContexto,
  children,
  atrasTronco,
  naCabeca,
  naMaoEsq,
  naMaoDir,
}) => {
  const peMaterialCor = corPe ?? (temBotas ? detalhe : pele);
  const bordaBotaCor = corBordaBota ?? roupa;

  const sleeveGeo = useMemo(() => getWideSleeveGeometry(), []);
  const bootGeo = useMemo(() => getBootGeometry(), []);

  const roupaMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: roupa,
        rimColor: rimCor,
        rimIntensity: rimIntensidade,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const detalheMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: detalhe,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.9,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const peMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: peMaterialCor,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.6,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const bordaBotaMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: bordaBotaCor,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.8,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const solaBotaMat = useMemo(
    () => new MeshToonMaterial({ color: '#0f172a' }),
    []
  );

  useEffect(() => {
    updateAnimeToonMaterial(roupaMat, {
      color: roupa,
      emissive: brilhoEmissivo,
      emissiveIntensity: intensidadeEmissiva * 0.14,
      rimColor: rimCor,
      rimIntensity: rimIntensidade,
    });
    updateAnimeToonMaterial(detalheMat, {
      color: detalhe,
      emissive: brilhoEmissivo,
      emissiveIntensity: intensidadeEmissiva * 0.12,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.9,
    });
    updateAnimeToonMaterial(peMat, {
      color: peMaterialCor,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.6,
    });
    updateAnimeToonMaterial(bordaBotaMat, {
      color: bordaBotaCor,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.8,
    });
  }, [
    roupaMat,
    detalheMat,
    peMat,
    bordaBotaMat,
    roupa,
    detalhe,
    peMaterialCor,
    bordaBotaCor,
    brilhoEmissivo,
    intensidadeEmissiva,
    rimCor,
    rimIntensidade,
  ]);

  useEffect(() => {
    return () => {
      roupaMat.dispose();
      detalheMat.dispose();
      peMat.dispose();
      bordaBotaMat.dispose();
      solaBotaMat.dispose();
    };
  }, [roupaMat, detalheMat, peMat, bordaBotaMat, solaBotaMat]);

  const acessoriosBraco =
    temMangaLarga || temMunhequeira ? (
      <>
        {temMangaLarga && (
          <>
            <mesh
              position={[0, 0.015, 0]}
              scale={[1, 0.95, 1]}
              material={roupaMat}
            >
              <sphereGeometry args={[0.116, 18, 14]} />
            </mesh>
            <mesh geometry={sleeveGeo} material={roupaMat} />
          </>
        )}
        {temMunhequeira && (
          <mesh position={[0, -0.355, 0]} material={detalheMat}>
            <cylinderGeometry args={[0.077, 0.071, 0.085, 16]} />
          </mesh>
        )}
      </>
    ) : undefined;

  const bota = temBotas ? (
    <>
      <mesh geometry={bootGeo} material={peMat} />
      <mesh position={[0, 0.062, 0.02]} material={bordaBotaMat}>
        <cylinderGeometry args={[0.104, 0.102, 0.018, 18]} />
      </mesh>
      <mesh position={[0, -0.1, 0.055]} material={solaBotaMat}>
        <boxGeometry args={[0.175, 0.024, 0.25]} />
      </mesh>
    </>
  ) : undefined;

  return (
    <RigHumanoide
      personagemId={iaContexto?.personagemId}
      humor={humor}
      falando={falando}
      olhar={olhar}
      forma={iaContexto?.formaAtiva}
      iaContexto={iaContexto}
      pele={pele}
      corTronco={roupa}
      corBraco={pele}
      corMao={corMao ?? pele}
      corPerna={roupa}
      corPe={peMaterialCor}
      cabelo={cabelo}
      olho={olho}
      brilhoEmissivo={brilhoEmissivo}
      intensidadeEmissiva={intensidadeEmissiva}
      rimCor={rimCor}
      rimIntensidade={rimIntensidade}
      escalaTronco={escalaTronco}
      escalaCabeca={escalaCabeca}
      escalaPerna={escalaPerna}
      musculoso={musculoso}
      estiloSobrancelha={estiloSobrancelha}
      mostrarSobrancelhas={estiloSobrancelha === 'normal'}
      bochechasVisiveis={bochechasVisiveis}
      atrasTronco={atrasTronco}
      noTronco={detalheMusculo}
      noBracoEsq={acessoriosBraco}
      noBracoDir={acessoriosBraco}
      noPeEsq={bota}
      noPeDir={bota}
      naCabeca={naCabeca}
      naMaoEsq={naMaoEsq}
      naMaoDir={naMaoDir}
    >
      {children}
    </RigHumanoide>
  );
};