// Caminho: frontend/src/features/mascote/personagens/boo/roupas/BooTrajeBuutenks.tsx
import type { FC } from 'react';
import type { BooTrajeComponenteProps } from './tipos';
import {
  BooBotas,
  BooBracelete,
  BooCalcaBufante,
  BooCintoMajin,
  BooTracosMalignosOlhos,
} from './BooTrajeComum';

export const BooTrajeBuutenks: FC<BooTrajeComponenteProps> = ({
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
          {([-1, 1] as const).map((lado) => (
            <group key={`metamoru-${lado}`}>
              <mesh
                position={[lado * 0.175, 0.03, 0.06]}
                rotation={[0, lado * 0.18, -lado * 0.06]}
                material={mat.trajePrincipalMat}
              >
                <boxGeometry args={[0.17, 0.36, 0.25]} />
              </mesh>
              <mesh
                position={[lado * 0.248, 0.188, 0.02]}
                rotation={[0, 0, -lado * 0.35]}
                scale={[1.18, 0.72, 1.12]}
                material={mat.trajeSecundarioMat}
              >
                <sphereGeometry args={[0.118, 16, 12]} />
              </mesh>
              <mesh
                position={[lado * 0.095, 0.025, 0.188]}
                material={mat.trajeSecundarioMat}
              >
                <boxGeometry args={[0.026, 0.34, 0.026]} />
              </mesh>
            </group>
          ))}
          <mesh
            position={[0, 0.02, -0.13]}
            material={mat.trajePrincipalMat}
          >
            <boxGeometry args={[0.42, 0.36, 0.12]} />
          </mesh>
        </group>
      );
    case 'cintura':
      return (
        <BooCintoMajin
          cintoMat={mat.botaMat}
          fivelaMat={mat.fivelaMat}
          detalheMat={mat.trajePrincipalMat}
          escalaX={1.02}
          zFivela={0.23}
        />
      );
    case 'bracoEsq':
    case 'bracoDir':
      return (
        <BooBracelete
          braceleteMat={mat.braceleteMat}
          bordaMat={mat.trajeSecundarioMat}
        />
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
          punhoMat={mat.botaMat}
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