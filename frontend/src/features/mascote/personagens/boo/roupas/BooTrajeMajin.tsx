// Caminho: frontend/src/features/mascote/personagens/boo/roupas/BooTrajeMajin.tsx
import type { FC } from 'react';
import type { BooTrajeComponenteProps } from './tipos';
import {
  BooBotas,
  BooBracelete,
  BooCalcaBufante,
  BooCapaAnimada,
  BooCintoMajin,
} from './BooTrajeComum';

export const BooTrajeMajin: FC<BooTrajeComponenteProps> = ({
  slot,
  mat,
  geos,
  capaRef,
}) => {
  switch (slot) {
    case 'tronco':
      return (
        <group>
          {([-1, 1] as const).map((lado) => (
            <group key={`majin-vest-${lado}`}>
              <mesh
                position={[lado * 0.195, 0.035, 0.085]}
                rotation={[0, lado * 0.22, -lado * 0.08]}
                scale={[0.85, 1.12, 0.92]}
                material={mat.trajePrincipalMat}
              >
                <boxGeometry args={[0.16, 0.34, 0.22]} />
              </mesh>
              <mesh
                position={[lado * 0.23, 0.165, 0.04]}
                rotation={[0, 0, -lado * 0.25]}
                material={mat.fivelaMat}
              >
                <torusGeometry args={[0.068, 0.015, 8, 18]} />
              </mesh>
              <mesh
                position={[lado * 0.175, 0.15, 0.14]}
                scale={[0.7, 0.55, 0.7]}
                material={mat.poroMat}
              >
                <sphereGeometry args={[0.022, 10, 8]} />
              </mesh>
            </group>
          ))}
          <mesh
            position={[0, 0.02, -0.14]}
            scale={[1.05, 1, 0.65]}
            material={mat.trajePrincipalMat}
          >
            <boxGeometry args={[0.42, 0.38, 0.12]} />
          </mesh>
        </group>
      );
    case 'cintura':
      return (
        <BooCintoMajin
          cintoMat={mat.trajePrincipalMat}
          fivelaMat={mat.fivelaMat}
          detalheMat={mat.trajePrincipalMat}
          escalaX={1.08}
          zFivela={0.275}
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
    case 'maoEsq':
    case 'maoDir':
      return (
        <mesh position={[0, -0.015, 0.045]} material={mat.detalhePeleMat}>
          <sphereGeometry args={[0.04, 12, 10]} />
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
    case 'atrasTronco':
      return (
        <BooCapaAnimada
          capaRef={capaRef}
          capeGeo={geos.capeGeo}
          capaMat={mat.capaMat}
          fechoMat={mat.fivelaMat}
          posY={0.22}
          posZ={-0.25}
        />
      );
    default:
      return null;
  }
};