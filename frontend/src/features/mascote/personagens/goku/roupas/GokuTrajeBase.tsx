// Caminho: frontend/src/features/mascote/personagens/goku/roupas/GokuTrajeBase.tsx
import type { FC } from 'react';
import type { GokuTrajeComponenteProps } from './tipos';
import {
  GokuBotas,
  GokuCalcaBufante,
  GokuFaixaObi,
  GokuMangaGiCompleta,
  GokuSimboloGo,
  GokuSimboloKame,
} from './GokuTrajeComum';

export const GokuTrajeBase: FC<GokuTrajeComponenteProps> = ({
  slot,
  mat,
  geos,
  faixaPontaRef,
  zCostas,
}) => {
  switch (slot) {
    case 'tronco':
      return (
        <>
          <mesh
            position={[0, 0.12, 0.145]}
            rotation={[-0.22, 0, 0]}
            material={mat.internoMat}
          >
            <cylinderGeometry args={[0.155, 0.08, 0.19, 16]} />
          </mesh>
          <mesh
            geometry={geos.collarGeo}
            material={mat.giMat}
            position={[0, 0.045, 0.172]}
            rotation={[-0.2, 0, 0]}
          />
          <GokuSimboloGo
            brancoMat={mat.emblemaBrancoMat}
            escuroMat={mat.emblemaEscuroMat}
          />
        </>
      );
    case 'cintura':
      return (
        <GokuFaixaObi
          internoMat={mat.internoMat}
          obiTailGeo={geos.obiTailGeo}
          faixaPontaRef={faixaPontaRef}
        />
      );
    case 'bracoEsq':
    case 'bracoDir':
      return (
        <GokuMangaGiCompleta
          sleeveGeo={geos.sleeveGeo}
          giMat={mat.giMat}
          munhequeiraMat={mat.internoMat}
        />
      );
    case 'pernaEsq':
    case 'pernaDir':
      return (
        <GokuCalcaBufante
          puffyPantsGeo={geos.puffyPantsGeo}
          giMat={mat.giMat}
          internoMat={mat.internoMat}
        />
      );
    case 'peEsq':
    case 'peDir':
      return (
        <GokuBotas
          bootGeo={geos.bootGeo}
          botaMat={mat.botaMat}
          bordaMat={mat.bordaBotaMat}
          detalheMat={mat.botaDetalheMat}
          solaMat={mat.solaMat}
        />
      );
    case 'atrasTronco':
      return (
        <GokuSimboloKame
          z={zCostas}
          brancoMat={mat.emblemaBrancoMat}
          escuroMat={mat.emblemaEscuroMat}
        />
      );
    default:
      return null;
  }
};