// Caminho: frontend/src/features/mascote/personagens/goku/roupas/GokuTrajeComum.tsx
import type { FC, RefObject } from 'react';
import type * as THREE from 'three';

export const GokuSimboloGo: FC<{
  brancoMat: THREE.Material;
  escuroMat: THREE.Material;
}> = ({ brancoMat, escuroMat }) => (
  <group position={[0.14, -0.01, 0.21]} rotation={[0, 0.47, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={brancoMat}>
      <cylinderGeometry args={[0.052, 0.052, 0.008, 24]} />
    </mesh>
    <mesh position={[0, 0.014, 0.006]} material={escuroMat}>
      <boxGeometry args={[0.07, 0.011, 0.004]} />
    </mesh>
    <mesh position={[0, 0, 0.006]} material={escuroMat}>
      <boxGeometry args={[0.011, 0.07, 0.004]} />
    </mesh>
    <mesh position={[0.02, -0.022, 0.006]} material={escuroMat}>
      <boxGeometry args={[0.03, 0.011, 0.004]} />
    </mesh>
  </group>
);

export const GokuSimboloWhis: FC<{ escuroMat: THREE.Material }> = ({
  escuroMat,
}) => (
  <group position={[0.14, 0.01, 0.208]} rotation={[0, 0.45, 0]}>
    <mesh material={escuroMat}>
      <torusGeometry args={[0.038, 0.006, 8, 24]} />
    </mesh>
    <mesh
      position={[0, 0, 0.003]}
      rotation={[0, 0, 0.78]}
      material={escuroMat}
    >
      <boxGeometry args={[0.055, 0.007, 0.004]} />
    </mesh>
    <mesh
      position={[0, 0, 0.003]}
      rotation={[0, 0, -0.78]}
      material={escuroMat}
    >
      <boxGeometry args={[0.055, 0.007, 0.004]} />
    </mesh>
  </group>
);

export const GokuSimboloKame: FC<{
  z: number;
  brancoMat: THREE.Material;
  escuroMat: THREE.Material;
}> = ({ z, brancoMat, escuroMat }) => (
  <group position={[0, 0.05, z]} rotation={[0, Math.PI, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={brancoMat}>
      <cylinderGeometry args={[0.088, 0.088, 0.008, 28]} />
    </mesh>
    <mesh position={[0, 0, 0.006]} material={escuroMat}>
      <torusGeometry args={[0.056, 0.007, 6, 24]} />
    </mesh>
    <mesh position={[0, 0, 0.006]} material={escuroMat}>
      <boxGeometry args={[0.1, 0.011, 0.004]} />
    </mesh>
    <mesh position={[0, 0, 0.006]} material={escuroMat}>
      <boxGeometry args={[0.011, 0.1, 0.004]} />
    </mesh>
  </group>
);

export const GokuCalcaBufante: FC<{
  puffyPantsGeo: THREE.BufferGeometry;
  giMat: THREE.Material;
  internoMat: THREE.Material;
  rasgoJoelhos?: boolean;
}> = ({ puffyPantsGeo, giMat, internoMat, rasgoJoelhos = false }) => (
  <group>
    <mesh geometry={puffyPantsGeo} material={giMat} />
    <mesh position={[0, -0.2, 0]} material={internoMat}>
      <cylinderGeometry args={[0.102, 0.096, 0.022, 16]} />
    </mesh>
    {rasgoJoelhos && (
      <mesh
        position={[0, -0.1, 0.138]}
        rotation={[0, 0, 0.28]}
        material={internoMat}
      >
        <boxGeometry args={[0.09, 0.025, 0.02]} />
      </mesh>
    )}
  </group>
);

export const GokuBotas: FC<{
  bootGeo: THREE.BufferGeometry;
  botaMat: THREE.Material;
  bordaMat: THREE.Material;
  detalheMat: THREE.Material;
  solaMat: THREE.Material;
  estiloWhis?: boolean;
}> = ({
  bootGeo,
  botaMat,
  bordaMat,
  detalheMat,
  solaMat,
  estiloWhis = false,
}) => (
  <>
    <mesh geometry={bootGeo} material={botaMat} />
    <mesh position={[0, 0.062, 0.02]} material={bordaMat}>
      <cylinderGeometry args={[0.106, 0.102, 0.022, 18]} />
    </mesh>
    {!estiloWhis ? (
      <>
        <mesh position={[0, -0.015, 0.116]} material={detalheMat}>
          <boxGeometry args={[0.026, 0.12, 0.018]} />
        </mesh>
        <mesh position={[0, 0.032, 0.112]} material={bordaMat}>
          <boxGeometry args={[0.044, 0.016, 0.022]} />
        </mesh>
      </>
    ) : (
      <mesh position={[0, 0.01, 0.022]} material={detalheMat}>
        <cylinderGeometry args={[0.101, 0.1, 0.015, 18]} />
      </mesh>
    )}
    <mesh position={[0, -0.1, 0.055]} material={solaMat}>
      <boxGeometry args={[0.178, 0.026, 0.254]} />
    </mesh>
  </>
);

export const GokuFaixaObi: FC<{
  internoMat: THREE.Material;
  obiTailGeo: THREE.BufferGeometry;
  faixaPontaRef: RefObject<THREE.Group | null>;
  semPontas?: boolean;
  deslocarLateral?: number;
}> = ({
  internoMat,
  obiTailGeo,
  faixaPontaRef,
  semPontas = false,
  deslocarLateral = -0.08,
}) => (
  <group position={[0, -0.335, 0]}>
    <mesh material={internoMat} scale={[1.07, 1, 0.8]}>
      <cylinderGeometry args={[0.242, 0.236, 0.092, 24]} />
    </mesh>
    <mesh
      position={[0, 0.02, 0]}
      material={internoMat}
      scale={[1.09, 1, 0.82]}
    >
      <cylinderGeometry args={[0.241, 0.241, 0.02, 24]} />
    </mesh>
    {!semPontas && (
      <group ref={faixaPontaRef} position={[deslocarLateral, 0, 0.184]}>
        <mesh material={internoMat}>
          <dodecahedronGeometry args={[0.05, 1]} />
        </mesh>
        <mesh
          geometry={obiTailGeo}
          material={internoMat}
          position={[-0.022, -0.015, -0.004]}
          rotation={[-0.18, 0.12, -0.22]}
        />
        <mesh
          geometry={obiTailGeo}
          material={internoMat}
          position={[0.026, -0.02, 0]}
          rotation={[-0.22, -0.08, 0.16]}
          scale={[0.88, 0.9, 1]}
        />
      </group>
    )}
  </group>
);

export const GokuPeitoralMusculoso: FC<{
  pele: THREE.Material;
  sombra: THREE.Material;
}> = ({ pele, sombra }) => (
  <group>
    <mesh
      position={[0, 0.075, 0.205]}
      scale={[0.205, 0.145, 0.055]}
      material={pele}
    >
      <sphereGeometry args={[1, 24, 18]} />
    </mesh>
    <mesh
      position={[0, -0.165, 0.165]}
      scale={[0.145, 0.135, 0.048]}
      material={pele}
    >
      <sphereGeometry args={[1, 22, 16]} />
    </mesh>
    <mesh position={[0, -0.155, 0.212]} material={sombra}>
      <boxGeometry args={[0.006, 0.17, 0.003]} />
    </mesh>
    <mesh
      position={[-0.065, -0.11, 0.212]}
      rotation={[0, 0, -0.12]}
      material={sombra}
    >
      <boxGeometry args={[0.006, 0.085, 0.003]} />
    </mesh>
    <mesh
      position={[0.065, -0.11, 0.212]}
      rotation={[0, 0, 0.12]}
      material={sombra}
    >
      <boxGeometry args={[0.006, 0.085, 0.003]} />
    </mesh>
    <mesh position={[0, -0.22, 0.207]} material={sombra}>
      <boxGeometry args={[0.12, 0.005, 0.003]} />
    </mesh>
  </group>
);

export const GokuMangaGiCompleta: FC<{
  sleeveGeo: THREE.BufferGeometry;
  giMat: THREE.Material;
  munhequeiraMat: THREE.Material;
  alturaMunhequeira?: number;
}> = ({ sleeveGeo, giMat, munhequeiraMat, alturaMunhequeira = 0.088 }) => (
  <>
    <mesh position={[0, 0.015, 0]} scale={[1, 0.95, 1]} material={giMat}>
      <sphereGeometry args={[0.118, 18, 14]} />
    </mesh>
    <mesh geometry={sleeveGeo} material={giMat} />
    <mesh position={[0, -0.355, 0]} material={munhequeiraMat}>
      <cylinderGeometry args={[0.078, 0.071, alturaMunhequeira, 16]} />
    </mesh>
  </>
);