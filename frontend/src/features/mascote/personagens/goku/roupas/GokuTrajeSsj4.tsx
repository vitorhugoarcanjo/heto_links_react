// Caminho: frontend/src/features/mascote/personagens/goku/roupas/GokuTrajeSsj4.tsx
import type { FC } from 'react';
import type { GokuTrajeComponenteProps } from './tipos';
import {
  GokuBotas,
  GokuCalcaBufante,
  GokuFaixaObi,
  GokuPeitoralMusculoso,
} from './GokuTrajeComum';

export const GokuTrajeSsj4: FC<GokuTrajeComponenteProps> = ({
  slot,
  mat,
  geos,
  faixaPontaRef,
}) => {
  switch (slot) {
    case 'acimaDosOlhos':
      return (
        <group position={[0, 0.02, 0.348]}>
          {([-1, 1] as const).map((lado) => (
            <group key={`ssj4-eye-liner-${lado}`}>
              <mesh
                position={[lado * 0.145, -0.022, 0]}
                scale={[1.22, 0.36, 0.25]}
                material={mat.pelagemMat}
              >
                <sphereGeometry args={[0.09, 14, 10]} />
              </mesh>
              <mesh
                position={[lado * 0.145, 0.088, 0.005]}
                rotation={[0, 0, -lado * 0.18]}
                material={mat.pelagemMat}
              >
                <boxGeometry args={[0.13, 0.018, 0.028]} />
              </mesh>
            </group>
          ))}
        </group>
      );
    case 'tronco':
      return (
        <group>
          <mesh
            position={[-0.205, 0.065, 0.155]}
            scale={[0.155, 0.195, 0.08]}
            material={mat.pelagemMat}
          >
            <sphereGeometry args={[1, 20, 16]} />
          </mesh>
          <mesh
            position={[0.205, 0.065, 0.155]}
            scale={[0.155, 0.195, 0.08]}
            material={mat.pelagemMat}
          >
            <sphereGeometry args={[1, 20, 16]} />
          </mesh>
          <mesh
            position={[-0.245, 0.18, 0.075]}
            rotation={[0, 0, -0.35]}
            scale={[0.145, 0.135, 0.125]}
            material={mat.pelagemMat}
          >
            <sphereGeometry args={[1, 18, 14]} />
          </mesh>
          <mesh
            position={[0.245, 0.18, 0.075]}
            rotation={[0, 0, 0.35]}
            scale={[0.145, 0.135, 0.125]}
            material={mat.pelagemMat}
          >
            <sphereGeometry args={[1, 18, 14]} />
          </mesh>
          <mesh
            position={[0, 0.03, -0.15]}
            scale={[0.295, 0.255, 0.095]}
            material={mat.pelagemMat}
          >
            <sphereGeometry args={[1, 20, 14]} />
          </mesh>
          <GokuPeitoralMusculoso
            pele={mat.peleMat}
            sombra={mat.sombraMusculoMat}
          />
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
    case 'bracoDir': {
      const lado = slot === 'bracoEsq' ? -1 : 1;
      return (
        <group>
          <mesh
            position={[0, -0.175, 0.004]}
            rotation={[0, 0, lado * -0.02]}
            material={mat.pelagemMat}
          >
            <capsuleGeometry args={[0.093, 0.27, 8, 14]} />
          </mesh>
          <mesh
            position={[0, 0.015, 0.01]}
            scale={[1.12, 0.86, 1.08]}
            material={mat.pelagemMat}
          >
            <sphereGeometry args={[0.106, 16, 12]} />
          </mesh>
          <mesh
            position={[lado * 0.065, -0.025, 0.035]}
            rotation={[0, 0, lado * -0.55]}
            material={mat.pelagemMat}
          >
            <coneGeometry args={[0.045, 0.13, 7]} />
          </mesh>
          <mesh
            position={[-lado * 0.055, -0.11, 0.045]}
            rotation={[0, 0, lado * 0.55]}
            material={mat.pelagemMat}
          >
            <coneGeometry args={[0.035, 0.11, 7]} />
          </mesh>
          <mesh position={[0, -0.355, 0]} material={mat.internoMat}>
            <cylinderGeometry args={[0.082, 0.074, 0.09, 16]} />
          </mesh>
        </group>
      );
    }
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
          estiloWhis
        />
      );
    default:
      return null;
  }
};