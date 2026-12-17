// Caminho: frontend/src/features/mascote/personagens/boo/roupas/BooTrajeComum.tsx
import type { FC, RefObject } from 'react';
import type * as THREE from 'three';

export const BooCintoMajin: FC<{
  cintoMat: THREE.Material;
  fivelaMat: THREE.Material;
  detalheMat: THREE.Material;
  escalaX?: number;
  zFivela?: number;
}> = ({ cintoMat, fivelaMat, detalheMat, escalaX = 1.06, zFivela = 0.25 }) => (
  <group position={[0, -0.33, 0]}>
    <mesh material={cintoMat} scale={[escalaX, 1, 0.82]}>
      <cylinderGeometry args={[0.242, 0.248, 0.082, 28]} />
    </mesh>
    <mesh position={[0, 0, zFivela]} material={fivelaMat}>
      <boxGeometry args={[0.135, 0.095, 0.038]} />
    </mesh>
    <mesh position={[-0.028, 0, zFivela + 0.02]} material={detalheMat}>
      <boxGeometry args={[0.014, 0.058, 0.006]} />
    </mesh>
    <mesh position={[0.028, 0, zFivela + 0.02]} material={detalheMat}>
      <boxGeometry args={[0.014, 0.058, 0.006]} />
    </mesh>
    <mesh
      position={[-0.012, 0.008, zFivela + 0.02]}
      rotation={[0, 0, -0.55]}
      material={detalheMat}
    >
      <boxGeometry args={[0.012, 0.038, 0.006]} />
    </mesh>
    <mesh
      position={[0.012, 0.008, zFivela + 0.02]}
      rotation={[0, 0, 0.55]}
      material={detalheMat}
    >
      <boxGeometry args={[0.012, 0.038, 0.006]} />
    </mesh>
  </group>
);

export const BooCalcaBufante: FC<{
  puffyPantsGeo: THREE.BufferGeometry;
  calcaMat: THREE.Material;
  punhoMat: THREE.Material;
}> = ({ puffyPantsGeo, calcaMat, punhoMat }) => (
  <group>
    <mesh geometry={puffyPantsGeo} material={calcaMat} />
    <mesh position={[0, -0.2, 0]} material={punhoMat}>
      <cylinderGeometry args={[0.104, 0.098, 0.024, 16]} />
    </mesh>
  </group>
);

export const BooBotas: FC<{
  bootGeo: THREE.BufferGeometry;
  botaMat: THREE.Material;
  bordaMat: THREE.Material;
  solaMat: THREE.Material;
}> = ({ bootGeo, botaMat, bordaMat, solaMat }) => (
  <>
    <mesh geometry={bootGeo} material={botaMat} />
    <mesh position={[0, 0.062, 0.02]} material={bordaMat}>
      <cylinderGeometry args={[0.11, 0.104, 0.028, 18]} />
    </mesh>
    <mesh position={[0, -0.1, 0.055]} material={solaMat}>
      <boxGeometry args={[0.178, 0.026, 0.254]} />
    </mesh>
  </>
);

export const BooBracelete: FC<{
  braceleteMat: THREE.Material;
  bordaMat?: THREE.Material;
}> = ({ braceleteMat, bordaMat }) => (
  <group position={[0, -0.355, 0]}>
    <mesh material={braceleteMat}>
      <cylinderGeometry args={[0.082, 0.074, 0.09, 16]} />
    </mesh>
    {bordaMat && (
      <mesh position={[0, 0.038, 0]} material={bordaMat}>
        <cylinderGeometry args={[0.085, 0.083, 0.018, 16]} />
      </mesh>
    )}
  </group>
);

export const BooCapaAnimada: FC<{
  capaRef: RefObject<THREE.Group | null>;
  capeGeo: THREE.BufferGeometry;
  capaMat: THREE.Material;
  fechoMat: THREE.Material;
  posY?: number;
  posZ?: number;
}> = ({ capaRef, capeGeo, capaMat, fechoMat, posY = 0.22, posZ = -0.22 }) => (
  <group ref={capaRef} position={[0, posY, posZ]} rotation={[0.14, 0, 0]}>
    <mesh geometry={capeGeo} material={capaMat} />
    <mesh position={[0, 0.01, 0.02]} material={fechoMat}>
      <boxGeometry args={[0.46, 0.038, 0.048]} />
    </mesh>
  </group>
);

export const BooTracosMalignosOlhos: FC<{
  peleMat: THREE.Material;
  poroMat: THREE.Material;
}> = ({ peleMat, poroMat }) => (
  <group position={[0, 0.145, 0.355]}>
    {([-1, 1] as const).map((lado) => (
      <group key={`boo-evil-eye-${lado}`}>
        <mesh
          position={[lado * 0.145, -0.04, 0]}
          rotation={[0, 0, -lado * 0.24]}
          material={peleMat}
        >
          <boxGeometry args={[0.142, 0.024, 0.036]} />
        </mesh>
        <mesh
          position={[lado * 0.145, -0.145, -0.01]}
          scale={[1.05, 0.22, 0.35]}
          material={poroMat}
        >
          <sphereGeometry args={[0.052, 10, 8]} />
        </mesh>
      </group>
    ))}
  </group>
);

export const BooPeitoralDefinido: FC<{
  peleMat: THREE.Material;
  detalhePeleMat: THREE.Material;
  poroMat: THREE.Material;
}> = ({ peleMat, detalhePeleMat, poroMat }) => (
  <group>
    {([-1, 1] as const).map((lado) => (
      <group key={`boo-pec-${lado}`}>
        <mesh
          position={[lado * 0.118, 0.055, 0.195]}
          scale={[1, 0.72, 0.45]}
          material={peleMat}
        >
          <sphereGeometry args={[0.125, 16, 12]} />
        </mesh>
        <mesh
          position={[lado * 0.18, 0.175, 0.09]}
          scale={[0.8, 0.5, 0.8]}
          material={poroMat}
        >
          <sphereGeometry args={[0.024, 10, 8]} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, -0.14, 0.195]} material={detalhePeleMat}>
      <boxGeometry args={[0.008, 0.16, 0.006]} />
    </mesh>
  </group>
);