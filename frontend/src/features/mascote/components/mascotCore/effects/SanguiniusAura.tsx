import { useEffect, useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface SanguiniusAuraProps {
  visible: boolean;
  intensidade: number;
  corPrincipal: string;
  corSecundaria: string;
  comRaios?: boolean;
  corRaio?: string;
}

const QTD_PARTICULAS = 24;

export const SanguiniusAura: FC<SanguiniusAuraProps> = ({
  visible,
  intensidade,
  corPrincipal,
  corSecundaria,
  comRaios = false,
  corRaio = '#fca5a5',
}) => {
  const particulasRef = useRef<THREE.InstancedMesh>(null);
  const anelRef = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const sementes = useMemo(
    () =>
      Array.from({ length: QTD_PARTICULAS }, (_, i) => ({
        angulo: (i / QTD_PARTICULAS) * Math.PI * 2,
        raio: 0.42 + (i % 5) * 0.09,
        velocidade: 1.2 + (i % 4) * 0.45,
        fase: i * 0.7,
        alturaBase: -0.45 + (i % 6) * 0.24,
        escala: 0.018 + (i % 3) * 0.008,
      })),
    []
  );

  const geoParticula = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  const matParticula = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: corPrincipal,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const geoAnel = useMemo(() => new THREE.RingGeometry(0.46, 0.54, 32), []);
  const matAnel = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: corSecundaria,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const matRaio = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: corRaio,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    matParticula.color.set(corPrincipal);
    matParticula.opacity = Math.min(0.95, 0.35 + intensidade * 0.55);
    matAnel.color.set(corSecundaria);
    matAnel.opacity = Math.min(0.55, 0.14 + intensidade * 0.35);
    matRaio.color.set(corRaio);
  }, [matParticula, matAnel, matRaio, corPrincipal, corSecundaria, corRaio, intensidade]);

  useEffect(() => {
    return () => {
      geoParticula.dispose();
      matParticula.dispose();
      geoAnel.dispose();
      matAnel.dispose();
      matRaio.dispose();
    };
  }, [geoParticula, matParticula, geoAnel, matAnel, matRaio]);

  useFrame((state) => {
    if (!visible) return;
    const t = state.clock.elapsedTime;

    if (anelRef.current) {
      anelRef.current.rotation.z = t * (0.6 + intensidade * 0.9);
      const pulso = 1 + Math.sin(t * 3.5) * 0.04 * intensidade;
      anelRef.current.scale.set(pulso, pulso, 1);
    }

    const mesh = particulasRef.current;
    if (!mesh) return;

    for (let i = 0; i < QTD_PARTICULAS; i++) {
      const s = sementes[i];
      const ciclo = ((t * s.velocidade * (0.6 + intensidade * 0.7) + s.fase) % 2.4) / 2.4;
      const ang = s.angulo + t * 0.7;
      const r = s.raio + Math.sin(ciclo * Math.PI) * 0.12;

      dummy.position.set(
        Math.cos(ang) * r,
        s.alturaBase + ciclo * 1.15,
        Math.sin(ang) * r * 0.65 - 0.08
      );
      dummy.rotation.set(t * 2 + i, t * 1.5, 0);
      const sAtual = s.escala * (1 - ciclo * 0.55) * (0.7 + intensidade * 0.5);
      dummy.scale.setScalar(Math.max(0.004, sAtual));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (!visible) return null;

  return (
    <group position={[0, 0.12, 0]}>
      <mesh ref={anelRef} position={[0, 0.25, -0.18]} geometry={geoAnel} material={matAnel} />

      <instancedMesh
        ref={particulasRef}
        args={[geoParticula, matParticula, QTD_PARTICULAS]}
      />

      {comRaios && (
        <group position={[0, 0.2, 0.05]}>
          <mesh position={[-0.42, 0.18, 0.12]} rotation={[0.2, 0, 0.65]} material={matRaio}>
            <boxGeometry args={[0.018, 0.28, 0.018]} />
          </mesh>
          <mesh position={[0.42, 0.12, 0.12]} rotation={[-0.15, 0, -0.72]} material={matRaio}>
            <boxGeometry args={[0.018, 0.26, 0.018]} />
          </mesh>
          <mesh position={[0.36, -0.24, 0.15]} rotation={[0.25, 0, 0.52]} material={matRaio}>
            <boxGeometry args={[0.016, 0.22, 0.016]} />
          </mesh>
        </group>
      )}
    </group>
  );
};