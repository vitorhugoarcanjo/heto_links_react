// Caminho: frontend/src/features/mascote/personagens/goku/roupas/GokuTrajeSsg.tsx
import type { FC } from 'react';
import type { GokuTrajeComponenteProps } from './tipos';
import {
  GokuBotas,
  GokuCalcaBufante,
  GokuFaixaObi,
  GokuSimboloGo,
  GokuSimboloKame,
} from './GokuTrajeComum';

export const GokuTrajeSsg: FC<GokuTrajeComponenteProps> = ({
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
            <cylinderGeometry args={[0.148, 0.076, 0.185, 16]} />
          </mesh>
          <mesh
            geometry={geos.collarGeo}
            material={mat.giMat}
            position={[0, 0.045, 0.17]}
            rotation={[-0.2, 0, 0]}
            scale={[0.92, 0.95, 0.9]}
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
          semPontas
        />
      );
    case 'bracoEsq':
    case 'bracoDir':
      return (
        <>
          <mesh
            position={[0, 0.01, 0]}
            scale={[0.92, 0.84, 0.92]}
            material={mat.giMat}
          >
            <sphereGeometry args={[0.105, 16, 12]} />
          </mesh>
          <mesh position={[0, -0.355, 0]} material={mat.internoMat}>
            <cylinderGeometry args={[0.075, 0.069, 0.074, 16]} />
          </mesh>
        </>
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