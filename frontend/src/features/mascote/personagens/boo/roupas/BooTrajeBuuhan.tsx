// Caminho: frontend/src/features/mascote/personagens/boo/roupas/BooTrajeBuuhan.tsx
import type { FC } from 'react';
import type { BooTrajeComponenteProps } from './tipos';
import {
  BooBotas,
  BooBracelete,
  BooCalcaBufante,
  BooCintoMajin,
  BooTracosMalignosOlhos,
} from './BooTrajeComum';

export const BooTrajeBuuhan: FC<BooTrajeComponenteProps> = ({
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
        <group>
          <mesh
            position={[0, 0.125, 0.145]}
            rotation={[-0.22, 0, 0]}
            material={mat.trajeSecundarioMat}
          >
            <cylinderGeometry args={[0.15, 0.08, 0.185, 16]} />
          </mesh>
          <mesh
            geometry={geos.collarGeo}
            material={mat.trajePrincipalMat}
            position={[0, 0.045, 0.172]}
            rotation={[-0.2, 0, 0]}
          />
          <mesh
            position={[0, 0.04, 0.02]}
            scale={[1.05, 0.96, 1.05]}
            material={mat.trajePrincipalMat}
          >
            <boxGeometry args={[0.52, 0.32, 0.34]} />
          </mesh>
        </group>
      );
    case 'cintura':
      return (
        <BooCintoMajin
          cintoMat={mat.trajePrincipalMat}
          fivelaMat={mat.fivelaMat}
          detalheMat={mat.trajePrincipalMat}
          escalaX={1.03}
          zFivela={0.235}
        />
      );
    case 'bracoEsq':
    case 'bracoDir':
      return (
        <>
          <mesh
            position={[0, 0.015, 0]}
            scale={[0.96, 0.88, 0.96]}
            material={mat.trajePrincipalMat}
          >
            <sphereGeometry args={[0.114, 16, 12]} />
          </mesh>
          <BooBracelete
            braceleteMat={mat.braceleteMat}
            bordaMat={mat.fivelaMat}
          />
        </>
      );
    case 'maoEsq':
    case 'maoDir':
      return (
        <mesh position={[0, -0.015, 0.02]} material={mat.braceleteMat}>
          <cylinderGeometry args={[0.09, 0.09, 0.055, 16]} />
        </mesh>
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