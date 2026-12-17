// Caminho: frontend/src/features/mascote/personagens/boo/roupas/BooTrajeKid.tsx
import type { FC } from 'react';
import type { BooTrajeComponenteProps } from './tipos';
import {
  BooBotas,
  BooBracelete,
  BooCalcaBufante,
  BooCintoMajin,
  BooPeitoralDefinido,
  BooTracosMalignosOlhos,
} from './BooTrajeComum';

export const BooTrajeKid: FC<BooTrajeComponenteProps> = ({
  slot,
  mat,
  geos,
}) => {
  switch (slot) {
    case 'acimaDosOlhos':
      return (
        <BooTracosMalignosOlhos
          peleMat={mat.peleMat}
          poroMat={mat.poroMat}
        />
      );
    case 'tronco':
      return (
        <BooPeitoralDefinido
          peleMat={mat.peleMat}
          detalhePeleMat={mat.detalhePeleMat}
          poroMat={mat.poroMat}
        />
      );
    case 'cintura':
      return (
        <BooCintoMajin
          cintoMat={mat.trajePrincipalMat}
          fivelaMat={mat.fivelaMat}
          detalheMat={mat.trajePrincipalMat}
          escalaX={0.96}
          zFivela={0.215}
        />
      );
    case 'bracoEsq':
    case 'bracoDir':
      return (
        <BooBracelete
          braceleteMat={mat.braceleteMat}
          bordaMat={mat.fivelaMat}
        />
      );
    case 'pernaEsq':
    case 'pernaDir':
      return (
        <BooCalcaBufante
          puffyPantsGeo={geos.puffyPantsGeo}
          calcaMat={mat.calcaMat}
          punhoMat={mat.trajePrincipalMat}
        />
      );
    case 'peEsq':
    case 'peDir':
      return (
        <BooBotas
          bootGeo={geos.bootGeo}
          botaMat={mat.botaMat}
          bordaMat={mat.bordaBotaMat}
          solaMat={mat.solaMat}
        />
      );
    default:
      return null;
  }
};