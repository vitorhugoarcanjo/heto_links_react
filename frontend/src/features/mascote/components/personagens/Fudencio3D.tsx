import type { FC } from 'react';
import type { MascoteHumor } from '../../types/mascote';
import { RigBase } from '../RigBase';

interface Fudencio3DProps {
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
}

const TACHINHAS_POS: Array<{ pos: [number, number, number]; rotX: number }> = [
  { pos: [0, 0.33, 0.22], rotX: 0.56 },
  { pos: [0, 0.39, 0.11], rotX: 0.26 },
  { pos: [0, 0.415, -0.01], rotX: 0.0 },
  { pos: [0, 0.4, -0.13], rotX: -0.28 },
  { pos: [0, 0.34, -0.25], rotX: -0.58 },
  { pos: [0, 0.25, -0.34], rotX: -0.88 },
];

export const Fudencio3D: FC<Fudencio3DProps> = ({ humor, falando = false, olhar }) => {
  return (
    <RigBase
      humor={humor}
      falando={falando}
      olhar={olhar}
      pele="#dfd99b"
      roupa="#18181b"
      detalhe="#dc2626"
      cabelo="#09090b"
      olho="#09090b"
      corMao="#dfd99b"
      corPe="#09090b"
      rimCor="#f87171"
      rimIntensidade={0.32}
      /* Proporção infantil: cabeção maior + tronco e pernas curtinhas */
      escalaTronco={[0.84, 0.82, 0.84]}
      escalaCabeca={[1.2, 1.14, 1.16]}
      escalaPerna={[0.84, 0.82, 0.84]}
      bochechasVisiveis
      temBotas
      temMangaGi
      detalheMusculo={
        <>
          {/* Camiseta vermelha por baixo da jaquetinha punk preta */}
          <mesh position={[0, 0.01, 0.165]}>
            <boxGeometry args={[0.17, 0.33, 0.095]} />
            <meshToonMaterial color="#dc2626" />
          </mesh>
          <mesh position={[0, -0.34, 0]} scale={[1.04, 1, 0.78]}>
            <cylinderGeometry args={[0.232, 0.23, 0.07, 22]} />
            <meshToonMaterial color="#09090b" />
          </mesh>
          {[-0.12, -0.04, 0.04, 0.12].map((x, idx) => (
            <mesh key={idx} position={[x, -0.34, 0.185]}>
              <sphereGeometry args={[0.018, 8, 8]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.85} />
            </mesh>
          ))}
        </>
      }
      naCabeca={
        <>
          {/* Bochechas redondas infantis */}
          <mesh position={[-0.21, -0.1, 0.28]}>
            <sphereGeometry args={[0.105, 12, 12]} />
            <meshToonMaterial color="#dfd99b" />
          </mesh>
          <mesh position={[0.21, -0.1, 0.28]}>
            <sphereGeometry args={[0.105, 12, 12]} />
            <meshToonMaterial color="#dfd99b" />
          </mesh>

          {/* 6 tachinhas metálicas pontudas de punk na careca */}
          {TACHINHAS_POS.map((t, idx) => (
            <group key={idx} position={t.pos} rotation={[t.rotX, 0, 0]}>
              <mesh position={[0, 0.058, 0]}>
                <coneGeometry args={[0.04, 0.145, 8]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.16} metalness={0.9} />
              </mesh>
            </group>
          ))}

          {/* Olheiras infantis marcadas embaixo dos olhos */}
          <mesh position={[-0.145, -0.012, 0.354]} scale={[1.2, 0.45, 0.32]}>
            <sphereGeometry args={[0.078, 12, 10]} />
            <meshBasicMaterial color="#64748b" transparent opacity={0.48} />
          </mesh>
          <mesh position={[0.145, -0.012, 0.354]} scale={[1.2, 0.45, 0.32]}>
            <sphereGeometry args={[0.078, 12, 10]} />
            <meshBasicMaterial color="#64748b" transparent opacity={0.48} />
          </mesh>
        </>
      }
    />
  );
};