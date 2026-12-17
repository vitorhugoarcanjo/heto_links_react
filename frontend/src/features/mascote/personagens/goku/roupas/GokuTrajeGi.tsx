// Caminho: frontend/src/features/mascote/personagens/goku/roupas/GokuTrajeGi.tsx
import type { FC, RefObject } from 'react';
import type * as THREE from 'three';

export const SimboloGo: FC<{
  brancoMat: THREE.Material;
  escuroMat: THREE.Material;
}> = ({ brancoMat, escuroMat }) => (
  <group position={[0.14, -0.01, 0.208]} rotation={[0, 0.47, 0]}>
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

export const SimboloWhis: FC<{ escuroMat: THREE.Material }> = ({
  escuroMat,
}) => (
  <group position={[0.14, 0.01, 0.206]} rotation={[0, 0.45, 0]}>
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

export const SimboloKame: FC<{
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

export const GokuBotasClassicas: FC<{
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
      <cylinderGeometry args={[0.104, 0.102, 0.018, 18]} />
    </mesh>
    {!estiloWhis ? (
      <mesh position={[0, -0.02, 0.115]} material={detalheMat}>
        <boxGeometry args={[0.028, 0.12, 0.018]} />
      </mesh>
    ) : (
      <mesh position={[0, 0.01, 0.022]} material={detalheMat}>
        <cylinderGeometry args={[0.101, 0.1, 0.014, 18]} />
      </mesh>
    )}
    <mesh position={[0, -0.1, 0.055]} material={solaMat}>
      <boxGeometry args={[0.175, 0.024, 0.25]} />
    </mesh>
  </>
);

export const GokuFaixaObi: FC<{
  internoMat: THREE.Material;
  obiTailGeo: THREE.BufferGeometry;
  faixaPontaRef: RefObject<THREE.Group | null>;
  semPontas?: boolean;
}> = ({ internoMat, obiTailGeo, faixaPontaRef, semPontas = false }) => (
  <group position={[0, -0.335, 0]}>
    <mesh material={internoMat} scale={[1.05, 1, 0.78]}>
      <cylinderGeometry args={[0.236, 0.232, 0.082, 24]} />
    </mesh>
    {!semPontas && (
      <group ref={faixaPontaRef} position={[-0.08, 0, 0.182]}>
        <mesh material={internoMat}>
          <dodecahedronGeometry args={[0.048, 1]} />
        </mesh>
        <mesh
          geometry={obiTailGeo}
          material={internoMat}
          position={[-0.02, -0.015, -0.004]}
          rotation={[-0.18, 0.12, -0.22]}
        />
        <mesh
          geometry={obiTailGeo}
          material={internoMat}
          position={[0.025, -0.02, 0]}
          rotation={[-0.22, -0.08, 0.16]}
          scale={[0.88, 0.9, 1]}
        />
      </group>
    )}
  </group>
);