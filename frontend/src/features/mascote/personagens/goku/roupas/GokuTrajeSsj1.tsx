// Caminho: frontend/src/features/mascote/personagens/goku/roupas/GokuTrajeSsj1.tsx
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

export const GokuTrajeSsj1: FC<GokuTrajeComponenteProps> = ({
  slot,
  mat,
  geos,
  faixaPontaRef,
  zCostas,
}) => {
  switch (slot) {
    case 'acimaDosOlhos':
      return (
        <group position={[0, 0.145, 0.358]}>
          {([-1, 1] as const).map((lado) => (
            <mesh
              key={`ssj1-eye-angle-${lado}`}
              position={[lado * 0.145, -0.04, 0]}
              rotation={[0, 0, -lado * 0.16]}
              material={mat.peleMat}
            >
              <boxGeometry args={[0.135, 0.022, 0.032]} />
            </mesh>
          ))}
        </group>
      );
    case 'tronco':
      return (
        <>
          <mesh
            position={[0, 0.125, 0.148]}
            rotation={[-0.22, 0, 0]}
            material={mat.internoMat}
          >
            <cylinderGeometry args={[0.15, 0.078, 0.18, 16]} />
          </mesh>
          {/* Fenda aberta da batalha no centro do peito */}
          <mesh
            position={[0, 0.095, 0.195]}
            scale={[0.85, 0.72, 0.45]}
            material={mat.peleMat}
          >
            <sphereGeometry args={[0.09, 14, 12]} />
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
          alturaMunhequeira={0.094}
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