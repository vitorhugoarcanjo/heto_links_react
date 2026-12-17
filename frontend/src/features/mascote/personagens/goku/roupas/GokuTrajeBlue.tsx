// Caminho: frontend/src/features/mascote/personagens/goku/roupas/GokuTrajeBlue.tsx
import type { FC } from 'react';
import type { GokuTrajeComponenteProps } from './tipos';
import {
  GokuBotas,
  GokuCalcaBufante,
  GokuFaixaObi,
  GokuMangaGiCompleta,
  GokuSimboloWhis,
} from './GokuTrajeComum';

export const GokuTrajeBlue: FC<GokuTrajeComponenteProps> = ({
  slot,
  mat,
  geos,
  faixaPontaRef,
}) => {
  switch (slot) {
    case 'tronco':
      return (
        <>
          <mesh
            position={[0, 0.115, 0.148]}
            rotation={[-0.22, 0, 0]}
            material={mat.peleMat}
          >
            <cylinderGeometry args={[0.142, 0.072, 0.18, 16]} />
          </mesh>
          <mesh
            geometry={geos.collarGeo}
            material={mat.giMat}
            position={[0, 0.045, 0.172]}
            rotation={[-0.2, 0, 0]}
          />
          <GokuSimboloWhis escuroMat={mat.emblemaEscuroMat} />
        </>
      );
    case 'cintura':
      return (
        <GokuFaixaObi
          internoMat={mat.internoMat}
          obiTailGeo={geos.obiTailGeo}
          faixaPontaRef={faixaPontaRef}
          deslocarLateral={-0.13}
        />
      );
    case 'bracoEsq':
    case 'bracoDir':
      return (
        <GokuMangaGiCompleta
          sleeveGeo={geos.sleeveGeo}
          giMat={mat.giMat}
          munhequeiraMat={mat.internoMat}
          alturaMunhequeira={0.115}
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
          estiloWhis
        />
      );
    default:
      return null;
  }
};