import { useMemo, type FC } from 'react';
import type { MascoteHumor } from '../../types/mascote';
import { RigBase } from '../RigBase';
import { getHairCapGeometry } from '../mascotCore/geometries';

interface Faustao3DProps {
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
}

export const Faustao3D: FC<Faustao3DProps> = ({ humor, falando = false, olhar }) => {
  const hairCapGeo = useMemo(() => getHairCapGeometry(), []);

  return (
    <RigBase
      humor={humor}
      falando={falando}
      olhar={olhar}
      pele="#e5aa80"
      roupa="#111827"
      detalhe="#facc15"
      cabelo="#2c1b12"
      olho="#1e1b4b"
      corMao="#e5aa80"
      corPe="#090d16"
      rimCor="#fde047"
      rimIntensidade={0.3}
      escalaTronco={[1.4, 1.04, 1.48]}
      escalaCabeca={[1.18, 1.02, 1.08]}
      escalaPerna={[1.18, 1, 1.18]}
      bochechasVisiveis
      temBotas
      temMangaGi
      temMunhequeira
      detalheMusculo={
        <>
          {/* Barrigão liso integrado ao blazer */}
          <mesh position={[0, -0.15, 0.075]} scale={[0.315, 0.275, 0.29]}>
            <sphereGeometry args={[1, 24, 20]} />
            <meshToonMaterial color="#111827" />
          </mesh>

          {/* Camisa estampada encaixada rente dentro do blazer */}
          <mesh position={[0, -0.05, 0.26]} scale={[0.13, 0.24, 0.11]}>
            <sphereGeometry args={[1, 18, 14]} />
            <meshToonMaterial color="#be123c" />
          </mesh>

          {/* Estampas discretas sobre a camisa */}
          <mesh position={[-0.03, 0.05, 0.36]} rotation={[0, 0, 0.4]}>
            <boxGeometry args={[0.045, 0.045, 0.015]} />
            <meshToonMaterial color="#facc15" />
          </mesh>
          <mesh position={[0.035, -0.04, 0.368]} rotation={[0, 0, -0.3]}>
            <boxGeometry args={[0.05, 0.05, 0.015]} />
            <meshToonMaterial color="#38bdf8" />
          </mesh>
          <mesh position={[-0.025, -0.13, 0.356]}>
            <sphereGeometry args={[0.026, 10, 10]} />
            <meshToonMaterial color="#4ade80" />
          </mesh>

          {/* Lapelas do paletó cobrindo as bordas da camisa em V */}
          <mesh position={[-0.115, -0.02, 0.25]} rotation={[0.18, 0.25, 0.26]}>
            <boxGeometry args={[0.075, 0.36, 0.09]} />
            <meshToonMaterial color="#1f2937" />
          </mesh>
          <mesh position={[0.115, -0.02, 0.25]} rotation={[0.18, -0.25, -0.26]}>
            <boxGeometry args={[0.075, 0.36, 0.09]} />
            <meshToonMaterial color="#1f2937" />
          </mesh>

          {/* Cinto + fivela dourada */}
          <mesh position={[0, -0.34, 0.06]} scale={[0.3, 1, 0.295]}>
            <cylinderGeometry args={[1, 1, 0.068, 24]} />
            <meshToonMaterial color="#090d16" />
          </mesh>
          <mesh position={[0, -0.34, 0.352]}>
            <boxGeometry args={[0.095, 0.07, 0.035]} />
            <meshStandardMaterial color="#facc15" roughness={0.22} metalness={0.88} />
          </mesh>
        </>
      }
      naMaoDir={
        /* Microfone apontado pra FORA e pra FRENTE (nunca entra no corpo!) */
        <group position={[0.035, 0.03, 0.085]} rotation={[0.68, 0, -0.34]}>
          {/* Cabo preto */}
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.036, 0.028, 0.4, 16]} />
            <meshStandardMaterial color="#18181b" roughness={0.35} metalness={0.5} />
          </mesh>

          {/* Plaqueta vermelha de TV bem visível */}
          <mesh position={[0, 0.17, 0]}>
            <boxGeometry args={[0.115, 0.088, 0.115]} />
            <meshToonMaterial color="#e11d48" />
          </mesh>
          <mesh position={[0, 0.17, 0.06]}>
            <boxGeometry args={[0.072, 0.032, 0.008]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>

          {/* Anel dourado */}
          <mesh position={[0, 0.26, 0]}>
            <cylinderGeometry args={[0.046, 0.038, 0.034, 16]} />
            <meshStandardMaterial color="#facc15" roughness={0.2} metalness={0.9} />
          </mesh>

          {/* Globo prateado grande */}
          <mesh position={[0, 0.34, 0]}>
            <sphereGeometry args={[0.102, 20, 18]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.24} metalness={0.85} />
          </mesh>
        </group>
      }
      naCabeca={
        <>
          {/* Cabelo liso penteado pro lado */}
          <mesh geometry={hairCapGeo} scale={[1.02, 1.02, 1.02]}>
            <meshToonMaterial color="#2c1b12" />
          </mesh>
          <mesh position={[0.02, 0.28, 0.08]} rotation={[0.1, 0, -0.08]} scale={[0.92, 0.42, 0.85]}>
            <sphereGeometry args={[0.38, 22, 16]} />
            <meshToonMaterial color="#2c1b12" />
          </mesh>

          {/* Óculos posicionados na frente do rosto */}
          <group position={[0, 0.052, 0.435]}>
            <mesh position={[-0.145, 0, 0]}>
              <torusGeometry args={[0.102, 0.013, 8, 24]} />
              <meshStandardMaterial color="#b45309" roughness={0.25} metalness={0.85} />
            </mesh>
            <mesh position={[-0.145, 0, -0.004]}>
              <circleGeometry args={[0.092, 20]} />
              <meshBasicMaterial color="#0ea5e9" transparent opacity={0.14} />
            </mesh>

            <mesh position={[0.145, 0, 0]}>
              <torusGeometry args={[0.102, 0.013, 8, 24]} />
              <meshStandardMaterial color="#b45309" roughness={0.25} metalness={0.85} />
            </mesh>
            <mesh position={[0.145, 0, -0.004]}>
              <circleGeometry args={[0.092, 20]} />
              <meshBasicMaterial color="#0ea5e9" transparent opacity={0.14} />
            </mesh>

            <mesh position={[0, 0.018, 0]}>
              <boxGeometry args={[0.1, 0.015, 0.015]} />
              <meshStandardMaterial color="#b45309" roughness={0.25} metalness={0.85} />
            </mesh>
            <mesh position={[-0.25, 0.015, -0.11]}>
              <boxGeometry args={[0.015, 0.015, 0.22]} />
              <meshStandardMaterial color="#b45309" roughness={0.25} metalness={0.85} />
            </mesh>
            <mesh position={[0.25, 0.015, -0.11]}>
              <boxGeometry args={[0.015, 0.015, 0.22]} />
              <meshStandardMaterial color="#b45309" roughness={0.25} metalness={0.85} />
            </mesh>
          </group>
        </>
      }
    />
  );
};