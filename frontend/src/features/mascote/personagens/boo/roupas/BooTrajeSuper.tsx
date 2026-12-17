// Caminho: frontend/src/features/mascote/personagens/boo/roupas/BooTrajeSuper.tsx
import type { FC } from 'react';
import type { BooTrajeComponenteProps } from './tipos';
import {
  BooBracelete,
  BooCalcaBufante,
  BooCintoMajin,
  BooPeitoralDefinido,
  BooTracosMalignosOlhos,
} from './BooTrajeComum';

export const BooTrajeSuper: FC<BooTrajeComponenteProps> = ({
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
          escalaX={1}
          zFivela={0.225}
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
        <>
          <mesh position={[0, -0.02, 0.025]} material={mat.botaMat}>
            <boxGeometry args={[0.165, 0.096, 0.232]} />
          </mesh>
          <mesh position={[0, 0.044, 0.012]} material={mat.braceleteMat}>
            <cylinderGeometry args={[0.1, 0.094, 0.04, 16]} />
          </mesh>
        </>
      );
    default:
      return null;
  }
};