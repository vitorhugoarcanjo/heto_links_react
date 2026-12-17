// Caminho: frontend/src/features/mascote/personagens/goku/roupas/GokuTrajeSsj2.tsx
import type { FC } from 'react';
import type { GokuTrajeComponenteProps } from './tipos';
import {
  GokuBotas,
  GokuCalcaBufante,
  GokuFaixaObi,
  GokuMangaGiCompleta,
  GokuSimboloKame,
} from './GokuTrajeComum';

export const GokuTrajeSsj2: FC<GokuTrajeComponenteProps> = ({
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
              key={`ssj2-eye-angle-${lado}`}
              position={[lado * 0.145, -0.042, 0]}
              rotation={[0, 0, -lado * 0.22]}
              material={mat.peleMat}
            >
              <boxGeometry args={[0.14, 0.025, 0.036]} />
            </mesh>
          ))}
        </group>
      );
    case 'tronco':
      return (
        <>
          {/* Camiseta azul rasgada expondo o peitoral esquerdo */}
          <mesh
            position={[0.04, 0.115, 0.15]}
            rotation={[-0.22, 0, -0.18]}
            material={mat.internoMat}
          >
            <cylinderGeometry args={[0.13, 0.075, 0.18, 14]} />
          </mesh>
          <mesh
            position={[-0.105, 0.075, 0.196]}
            scale={[1.15, 0.85, 0.45]}
            material={mat.peleMat}
          >
            <sphereGeometry args={[0.105, 16, 12]} />
          </mesh>
          <mesh
            position={[-0.08, -0.02, 0.2]}
            rotation={[0, 0, 0.32]}
            material={mat.sombraMusculoMat}
          >
            <boxGeometry args={[0.08, 0.008, 0.005]} />
          </mesh>
          <mesh
            geometry={geos.collarGeo}
            material={mat.giMat}
            position={[0, 0.045, 0.172]}
            rotation={[-0.2, 0, 0]}
          />
          {/* Farrapo da camisa rasgada no peito */}
          <mesh
            position={[0.08, -0.12, 0.2]}
            rotation={[0, 0, -0.35]}
            material={mat.internoMat}
          >
            <boxGeometry args={[0.13, 0.05, 0.035]} />
          </mesh>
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
      return (
        <>
          <mesh geometry={geos.tornSleeveGeo} material={mat.giMat} />
          <mesh position={[0, -0.355, 0]} material={mat.internoMat}>
            <cylinderGeometry args={[0.078, 0.071, 0.095, 16]} />
          </mesh>
        </>
      );
    case 'bracoDir':
      return (
        <GokuMangaGiCompleta
          sleeveGeo={geos.sleeveGeo}
          giMat={mat.giMat}
          munhequeiraMat={mat.internoMat}
          alturaMunhequeira={0.095}
        />
      );
    case 'pernaEsq':
      return (
        <GokuCalcaBufante
          puffyPantsGeo={geos.puffyPantsGeo}
          giMat={mat.giMat}
          internoMat={mat.internoMat}
          rasgoJoelhos
        />
      );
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