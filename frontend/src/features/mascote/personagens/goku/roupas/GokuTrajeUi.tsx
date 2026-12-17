// Caminho: frontend/src/features/mascote/personagens/goku/roupas/GokuTrajeUi.tsx
import type { FC } from 'react';
import type { GokuTrajeComponenteProps } from './tipos';
import {
  GokuBotas,
  GokuCalcaBufante,
  GokuFaixaObi,
  GokuPeitoralMusculoso,
} from './GokuTrajeComum';

export const GokuTrajeUi: FC<GokuTrajeComponenteProps> = ({
  slot,
  mat,
  geos,
  faixaPontaRef,
}) => {
  switch (slot) {
    case 'acimaDosOlhos':
      return (
        <group position={[0, 0.145, 0.358]}>
          {([-1, 1] as const).map((lado) => (
            <mesh
              key={`ui-eye-angle-${lado}`}
              position={[lado * 0.145, -0.04, 0]}
              rotation={[0, 0, -lado * 0.14]}
              material={mat.peleMat}
            >
              <boxGeometry args={[0.135, 0.022, 0.032]} />
            </mesh>
          ))}
        </group>
      );
    case 'tronco':
      return (
        <group>
          <GokuPeitoralMusculoso
            pele={mat.peleMat}
            sombra={mat.sombraMusculoMat}
          />
          <mesh
            position={[-0.14, -0.28, 0.18]}
            rotation={[0.08, 0, 0.22]}
            material={mat.internoMat}
          >
            <boxGeometry args={[0.115, 0.078, 0.042]} />
          </mesh>
          <mesh
            position={[0.14, -0.285, 0.175]}
            rotation={[0.08, 0, -0.28]}
            material={mat.internoMat}
          >
            <boxGeometry args={[0.105, 0.068, 0.042]} />
          </mesh>
        </group>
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
        <mesh position={[0, -0.355, 0]} material={mat.internoMat}>
          <cylinderGeometry args={[0.078, 0.071, 0.095, 16]} />
        </mesh>
      );
    case 'pernaEsq':
    case 'pernaDir':
      return (
        <GokuCalcaBufante
          puffyPantsGeo={geos.puffyPantsGeo}
          giMat={mat.giMat}
          internoMat={mat.internoMat}
          rasgoJoelhos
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