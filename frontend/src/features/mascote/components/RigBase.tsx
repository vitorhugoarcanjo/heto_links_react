import { useEffect, useMemo, useRef, type FC, type ReactNode } from 'react';
import type { Group, Mesh } from 'three';
import type { MascoteHumor } from '../types/mascote';
import {
  getAnimeHeadGeometry,
  getArmGeometry,
  getBootGeometry,
  getGiCollarGeometry,
  getGiSleeveGeometry,
  getLegPantsGeometry,
  getObiTailGeometry,
  getTorsoGeometry,
} from './mascotCore/geometries';
import { createAnimeToonMaterial, updateAnimeToonMaterial } from './mascotCore/materials';
import type { EstiloSobrancelha, RigAnimationTargets } from './mascotCore/types';
import { useMascotController } from './mascotCore/useMascotController';

export interface RigBaseProps {
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
  pele: string;
  roupa: string;
  detalhe: string;
  cabelo: string;
  olho: string;
  corMao?: string;
  corPe?: string;
  brilhoEmissivo?: string;
  intensidadeEmissiva?: number;
  rugosidade?: number;
  metalness?: number;
  escalaTronco?: [number, number, number];
  escalaCabeca?: [number, number, number];
  escalaPerna?: [number, number, number];
  temBotas?: boolean;
  temFaixaGoku?: boolean;
  temMangaGi?: boolean;
  temMunhequeira?: boolean;
  peitoFreeza?: boolean;
  bochechasVisiveis?: boolean;
  musculoso?: boolean;
  estiloSobrancelha?: EstiloSobrancelha;
  rimCor?: string;
  rimIntensidade?: number;
  detalheMusculo?: ReactNode;
  children?: ReactNode;
  atrasTronco?: ReactNode;
  naCabeca?: ReactNode;
  naMaoEsq?: ReactNode;
  naMaoDir?: ReactNode;
}

export const RigBase: FC<RigBaseProps> = ({
  humor,
  falando = false,
  olhar,
  pele,
  roupa,
  detalhe,
  cabelo,
  olho,
  corMao,
  corPe,
  brilhoEmissivo = '#38bdf8',
  intensidadeEmissiva = 0,
  escalaTronco = [1, 1, 1],
  escalaCabeca = [1, 1, 1],
  escalaPerna = [1, 1, 1],
  temBotas = true,
  temFaixaGoku = false,
  temMangaGi = false,
  temMunhequeira = false,
  peitoFreeza = false,
  bochechasVisiveis = false,
  musculoso = false,
  estiloSobrancelha = 'normal',
  rimCor = '#ffffff',
  rimIntensidade = 0.22,
  detalheMusculo,
  children,
  atrasTronco,
  naCabeca,
  naMaoEsq,
  naMaoDir,
}) => {
  const figura = useRef<Group>(null);
  const cabeca = useRef<Group>(null);
  const bracoEsq = useRef<Group>(null);
  const bracoDir = useRef<Group>(null);
  const pernaEsq = useRef<Group>(null);
  const pernaDir = useRef<Group>(null);
  const boca = useRef<Mesh>(null);
  const olhoEsq = useRef<Group>(null);
  const olhoDir = useRef<Group>(null);
  const pupEsq = useRef<Mesh>(null);
  const pupDir = useRef<Mesh>(null);
  const palpebraEsq = useRef<Mesh>(null);
  const palpebraDir = useRef<Mesh>(null);
  const sobrEsq = useRef<Mesh>(null);
  const sobrDir = useRef<Mesh>(null);
  const bochechaEsq = useRef<Mesh>(null);
  const bochechaDir = useRef<Mesh>(null);

  const targetsRef = useRef<RigAnimationTargets>({
    root: null,
    head: null,
    leftArm: null,
    rightArm: null,
    leftLeg: null,
    rightLeg: null,
    mouth: null,
    leftEye: null,
    rightEye: null,
    leftPupil: null,
    rightPupil: null,
    leftEyelid: null,
    rightEyelid: null,
    leftBrow: null,
    rightBrow: null,
    leftCheek: null,
    rightCheek: null,
  });

  targetsRef.current = {
    root: figura.current,
    head: cabeca.current,
    leftArm: bracoEsq.current,
    rightArm: bracoDir.current,
    leftLeg: pernaEsq.current,
    rightLeg: pernaDir.current,
    mouth: boca.current,
    leftEye: olhoEsq.current,
    rightEye: olhoDir.current,
    leftPupil: pupEsq.current,
    rightPupil: pupDir.current,
    leftEyelid: palpebraEsq.current,
    rightEyelid: palpebraDir.current,
    leftBrow: sobrEsq.current,
    rightBrow: sobrDir.current,
    leftCheek: bochechaEsq.current,
    rightCheek: bochechaDir.current,
  };

  useMascotController(targetsRef, {
    humor,
    falando,
    olhar,
    estiloSobrancelha,
    temRostoExpressoes: bochechasVisiveis,
  });

  const maoMaterialCor = corMao ?? pele;
  const peMaterialCor = corPe ?? (temBotas ? detalhe : pele);
  const corBoca =
    humor === 'bravo' || humor === 'doidao' || humor === 'susto'
      ? '#9f1239'
      : humor === 'feliz' || humor === 'animado'
        ? '#be123c'
        : '#31102f';
  const corBochecha = humor === 'bravo' ? '#ef4444' : '#fb7185';

  const torsoGeo = useMemo(() => getTorsoGeometry(), []);
  const armGeo = useMemo(() => getArmGeometry(), []);
  const sleeveGeo = useMemo(() => getGiSleeveGeometry(), []);
  const legGeo = useMemo(() => getLegPantsGeometry(), []);
  const bootGeo = useMemo(() => getBootGeometry(), []);
  const headGeo = useMemo(() => getAnimeHeadGeometry(), []);
  const collarGeo = useMemo(() => getGiCollarGeometry(), []);
  const obiTailGeo = useMemo(() => getObiTailGeometry(), []);

  const peleMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: pele,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.8,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const roupaMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: roupa,
        rimColor: rimCor,
        rimIntensity: rimIntensidade,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const detalheMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: detalhe,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.9,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const maoMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: maoMaterialCor,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.7,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const peMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: peMaterialCor,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.6,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const sobrMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: cabelo,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.5,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    updateAnimeToonMaterial(peleMat, {
      color: pele,
      emissive: brilhoEmissivo,
      emissiveIntensity: intensidadeEmissiva * 0.08,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.8,
    });
    updateAnimeToonMaterial(roupaMat, {
      color: roupa,
      emissive: brilhoEmissivo,
      emissiveIntensity: intensidadeEmissiva * 0.14,
      rimColor: rimCor,
      rimIntensity: rimIntensidade,
    });
    updateAnimeToonMaterial(detalheMat, {
      color: detalhe,
      emissive: brilhoEmissivo,
      emissiveIntensity: intensidadeEmissiva * 0.12,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.9,
    });
    updateAnimeToonMaterial(maoMat, {
      color: maoMaterialCor,
      emissive: brilhoEmissivo,
      emissiveIntensity: intensidadeEmissiva * 0.08,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.7,
    });
    updateAnimeToonMaterial(peMat, {
      color: peMaterialCor,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.6,
    });
    updateAnimeToonMaterial(sobrMat, {
      color: cabelo,
      emissive: brilhoEmissivo,
      emissiveIntensity: intensidadeEmissiva * 0.25,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.6,
    });
  }, [
    peleMat,
    roupaMat,
    detalheMat,
    maoMat,
    peMat,
    sobrMat,
    pele,
    roupa,
    detalhe,
    maoMaterialCor,
    peMaterialCor,
    cabelo,
    brilhoEmissivo,
    intensidadeEmissiva,
    rimCor,
    rimIntensidade,
  ]);

  useEffect(() => {
    return () => {
      peleMat.dispose();
      roupaMat.dispose();
      detalheMat.dispose();
      maoMat.dispose();
      peMat.dispose();
      sobrMat.dispose();
    };
  }, [peleMat, roupaMat, detalheMat, maoMat, peMat, sobrMat]);

  const larguraFator = Math.max(1, escalaTronco[0] * 0.88);
  const bracoPosX = (musculoso ? 0.355 : 0.338) * larguraFator;
  const pernaPosX = 0.165 * larguraFator;
  const espessuraBraco = musculoso ? 1.08 : 0.98;
  const torsoScale: [number, number, number] = musculoso
    ? [escalaTronco[0] * 1.03, escalaTronco[1], escalaTronco[2] * 0.98]
    : escalaTronco;

  const renderArm = (isLeft: boolean) => {
    const sign = isLeft ? -1 : 1;
    const ref = isLeft ? bracoEsq : bracoDir;
    return (
      <group
        ref={ref}
        position={[sign * bracoPosX, 0.105, 0]}
        scale={[espessuraBraco, 1, espessuraBraco]}
      >
        {temMangaGi && (
          <mesh geometry={sleeveGeo} material={roupaMat} rotation={[0, 0, sign * -0.06]} />
        )}
        <mesh geometry={armGeo} material={peleMat} />

        {temMunhequeira && (
          <mesh position={[0, -0.355, 0]} material={detalheMat}>
            <cylinderGeometry args={[0.077, 0.071, 0.085, 16]} />
          </mesh>
        )}

        <group position={[0, -0.435, 0.015]} rotation={[0.12, 0, 0]}>
          <mesh material={maoMat} scale={[0.92, 1.02, 1.08]}>
            <dodecahedronGeometry args={[0.088, 1]} />
          </mesh>
          <mesh
            position={[-sign * 0.06, 0.015, 0.042]}
            rotation={[0.3, 0, sign * 0.35]}
            material={maoMat}
          >
            <capsuleGeometry args={[0.025, 0.042, 6, 10]} />
          </mesh>

          {isLeft ? naMaoEsq : naMaoDir}
        </group>
      </group>
    );
  };

  const renderLeg = (isLeft: boolean) => {
    const sign = isLeft ? -1 : 1;
    const ref = isLeft ? pernaEsq : pernaDir;
    return (
      <group ref={ref} position={[sign * pernaPosX, -0.455, 0]} scale={escalaPerna}>
        <mesh geometry={legGeo} material={roupaMat} />
        <group position={[0, -0.245, 0.015]}>
          {temBotas ? (
            <>
              <mesh geometry={bootGeo} material={peMat} />
              <mesh position={[0, 0.062, 0.02]} material={roupaMat}>
                <cylinderGeometry args={[0.104, 0.102, 0.018, 18]} />
              </mesh>
              <mesh position={[0, -0.1, 0.055]}>
                <boxGeometry args={[0.175, 0.024, 0.25]} />
                <meshToonMaterial color="#0f172a" />
              </mesh>
            </>
          ) : (
            <mesh position={[0, -0.03, 0.03]} material={peMat}>
              <boxGeometry args={[0.16, 0.09, 0.23]} />
            </mesh>
          )}
        </group>
      </group>
    );
  };

  return (
    <group ref={figura} scale={1.04} position={[0, 0.05, 0]}>
      {atrasTronco}

      {renderLeg(true)}
      {renderLeg(false)}

      <group scale={torsoScale}>
        <mesh geometry={torsoGeo} material={roupaMat} />

        <mesh position={[0, 0.25, 0]} material={peleMat}>
          <cylinderGeometry args={[0.092, 0.114, 0.17, 18]} />
        </mesh>

        {temFaixaGoku && (
          <>
            <mesh position={[0, 0.12, 0.145]} rotation={[-0.22, 0, 0]} material={detalheMat}>
              <cylinderGeometry args={[0.155, 0.08, 0.19, 16]} />
            </mesh>
            <mesh
              geometry={collarGeo}
              material={roupaMat}
              position={[0, 0.045, 0.172]}
              rotation={[-0.2, 0, 0]}
            />
          </>
        )}

        {detalheMusculo}

        {peitoFreeza && (
          <mesh position={[0, -0.06, 0.19]} material={detalheMat}>
            <boxGeometry args={[0.31, 0.22, 0.1]} />
          </mesh>
        )}

        {temFaixaGoku && (
          <group position={[0, -0.335, 0]}>
            <mesh material={detalheMat} scale={[1.05, 1, 0.78]}>
              <cylinderGeometry args={[0.236, 0.232, 0.082, 24]} />
            </mesh>
            <mesh position={[-0.08, 0.0, 0.185]} material={detalheMat}>
              <dodecahedronGeometry args={[0.048, 1]} />
            </mesh>
            <mesh
              geometry={obiTailGeo}
              material={detalheMat}
              position={[-0.1, -0.015, 0.178]}
              rotation={[-0.18, 0.12, -0.22]}
            />
            <mesh
              geometry={obiTailGeo}
              material={detalheMat}
              position={[-0.055, -0.02, 0.182]}
              rotation={[-0.22, -0.08, 0.16]}
              scale={[0.88, 0.9, 1]}
            />
          </group>
        )}
      </group>

      {renderArm(true)}
      {renderArm(false)}

      <group ref={cabeca} position={[0, 0.59, 0]} scale={escalaCabeca}>
        <mesh geometry={headGeo} material={peleMat} />

        <mesh
          position={[-0.395, 0.01, -0.02]}
          rotation={[0.1, -0.22, 0.12]}
          scale={[0.45, 1, 0.65]}
          material={peleMat}
        >
          <sphereGeometry args={[0.082, 14, 14]} />
        </mesh>
        <mesh
          position={[0.395, 0.01, -0.02]}
          rotation={[0.1, 0.22, -0.12]}
          scale={[0.45, 1, 0.65]}
          material={peleMat}
        >
          <sphereGeometry args={[0.082, 14, 14]} />
        </mesh>

        {estiloSobrancelha === 'ssj3' && (
          <group position={[0, 0.155, 0.345]}>
            <mesh position={[-0.12, 0, 0]} rotation={[0.1, 0.18, -0.28]} material={peleMat}>
              <boxGeometry args={[0.145, 0.042, 0.065]} />
            </mesh>
            <mesh position={[0.12, 0, 0]} rotation={[0.1, -0.18, 0.28]} material={peleMat}>
              <boxGeometry args={[0.145, 0.042, 0.065]} />
            </mesh>
          </group>
        )}

        <group ref={olhoEsq} position={[-0.145, 0.048, 0.352]} rotation={[0, -0.14, 0]}>
          <mesh scale={[1.05, 0.92, 0.36]}>
            <sphereGeometry args={[0.09, 20, 20]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
          <mesh ref={pupEsq} position={[0, 0, 0.025]} scale={[0.92, 1.08, 0.38]}>
            <sphereGeometry args={[0.048, 16, 16]} />
            <meshStandardMaterial
              color={olho}
              emissive={olho}
              emissiveIntensity={intensidadeEmissiva > 0 ? 0.55 : 0.12}
              roughness={0.2}
            />
            <mesh position={[0, 0, 0.022]} scale={[0.45, 0.45, 0.6]}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshBasicMaterial color="#090d16" />
            </mesh>
            <mesh position={[0.022, 0.022, 0.032]}>
              <sphereGeometry args={[0.011, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </mesh>
          <mesh
            ref={palpebraEsq}
            position={[0, 0.085, 0.01]}
            scale={[1.1, 0.42, 0.42]}
            material={peleMat}
          >
            <sphereGeometry args={[0.09, 14, 10]} />
          </mesh>
        </group>

        <group ref={olhoDir} position={[0.145, 0.048, 0.352]} rotation={[0, 0.14, 0]}>
          <mesh scale={[1.05, 0.92, 0.36]}>
            <sphereGeometry args={[0.09, 20, 20]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
          <mesh ref={pupDir} position={[0, 0, 0.025]} scale={[0.92, 1.08, 0.38]}>
            <sphereGeometry args={[0.048, 16, 16]} />
            <meshStandardMaterial
              color={olho}
              emissive={olho}
              emissiveIntensity={intensidadeEmissiva > 0 ? 0.55 : 0.12}
              roughness={0.2}
            />
            <mesh position={[0, 0, 0.022]} scale={[0.45, 0.45, 0.6]}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshBasicMaterial color="#090d16" />
            </mesh>
            <mesh position={[0.022, 0.022, 0.032]}>
              <sphereGeometry args={[0.011, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </mesh>
          <mesh
            ref={palpebraDir}
            position={[0, 0.085, 0.01]}
            scale={[1.1, 0.42, 0.42]}
            material={peleMat}
          >
            <sphereGeometry args={[0.09, 14, 10]} />
          </mesh>
        </group>

        <mesh
          position={[0, -0.038, 0.415]}
          rotation={[0.4, 0, 0]}
          scale={[0.6, 1, 0.7]}
          material={peleMat}
        >
          <coneGeometry args={[0.032, 0.065, 4]} />
        </mesh>

        <mesh
          ref={bochechaEsq}
          position={[-0.21, -0.055, 0.335]}
          scale={[1.2, 0.7, 0.35]}
          visible={false}
        >
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshBasicMaterial color={corBochecha} transparent opacity={0.55} />
        </mesh>
        <mesh
          ref={bochechaDir}
          position={[0.21, -0.055, 0.335]}
          scale={[1.2, 0.7, 0.35]}
          visible={false}
        >
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshBasicMaterial color={corBochecha} transparent opacity={0.55} />
        </mesh>

        <mesh ref={sobrEsq} position={[-0.145, 0.176, 0.372]} material={sobrMat}>
          <boxGeometry args={[0.13, 0.028, 0.032]} />
        </mesh>
        <mesh ref={sobrDir} position={[0.145, 0.176, 0.372]} material={sobrMat}>
          <boxGeometry args={[0.13, 0.028, 0.032]} />
        </mesh>

        <mesh ref={boca} position={[0, -0.18, 0.372]} scale={[1, 0.36, 0.25]}>
          <sphereGeometry args={[0.075, 16, 12]} />
          <meshBasicMaterial color={corBoca} />
        </mesh>

        {naCabeca}
      </group>

      {children}
    </group>
  );
};