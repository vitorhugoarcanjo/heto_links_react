// Caminho: frontend/src/features/mascote/personagens/boo/roupas/BooTrajeEvil.tsx
import type { FC } from 'react';
import type { BooTrajeComponenteProps } from './tipos';
import {
  BooBracelete,
  BooCalcaBufante,
  BooCapaAnimada,
  BooCintoMajin,
  BooTracosMalignosOlhos,
} from './BooTrajeComum';

export const BooTrajeEvil: FC<BooTrajeComponenteProps> = ({
  slot,
  mat,
  geos,
  capaRef,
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
          <mesh position={[0, 0.075, 0.185]} material={mat.trajePrincipalMat}>
            <boxGeometry args={[0.34, 0.068, 0.048]} />
          </mesh>
          {([-1, 1] as const).map((lado) => (
            <mesh
              key={`evil-strap-${lado}`}
              position={[lado * 0.16, 0.15, 0.1]}
              rotation={[0, 0, -lado * 0.18]}
              material={mat.trajePrincipalMat}
            >
              <boxGeometry args={[0.095, 0.165, 0.215]} />
            </mesh>
          ))}
        </group>
      );
    case 'cintura':
      return (
        <BooCintoMajin
          cintoMat={mat.trajeSecundarioMat}
          fivelaMat={mat.trajePrincipalMat}
          detalheMat={mat.fivelaMat}
          escalaX={0.96}
          zFivela={0.22}
        />
      );
    case 'bracoEsq':
    case 'bracoDir':
      return <BooBracelete braceleteMat={mat.braceleteMat} />;
    case 'pernaEsq':
    case 'pernaDir':
      return (
        <BooCalcaBufante
          puffyPantsGeo={geos.puffyPantsGeo}
          calcaMat={mat.calcaMat}
          punhoMat={mat.trajeSecundarioMat}
        />
      );
    case 'peEsq':
    case 'peDir':
      return (
        <>
          <mesh position={[0, -0.025, 0.03]} material={mat.botaMat}>
            <boxGeometry args={[0.155, 0.09, 0.225]} />
          </mesh>
          <mesh position={[0, 0.028, 0.015]} material={mat.trajeSecundarioMat}>
            <cylinderGeometry args={[0.096, 0.092, 0.055, 16]} />
          </mesh>
        </>
      );
    case 'atrasTronco':
      return (
        <BooCapaAnimada
          capaRef={capaRef}
          capeGeo={geos.capeGeo}
          capaMat={mat.capaMat}
          fechoMat={mat.trajePrincipalMat}
          posY={0.22}
          posZ={-0.21}
        />
      );
    default:
      return null;
  }
};