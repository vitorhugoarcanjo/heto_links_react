// Caminho: frontend/src/features/mascote/components/rig/RigBase.tsx
import { useEffect, useMemo, useRef, type FC, type ReactNode } from 'react';
import type { Group } from 'three';
import type { MascoteHumor } from '../../types/mascote';
import {
  getAnimeHeadGeometry,
  getArmGeometry,
  getBootGeometry,
  getGiCollarGeometry,
  getGiSleeveGeometry,
  getLegPantsGeometry,
  getObiTailGeometry,
  getTorsoGeometry,
} from './geometries';
import { createAnimeToonMaterial, updateAnimeToonMaterial } from './materials';
import type { EstiloSobrancelha, RigAnimationTargets } from './types';
import { MascoteRosto } from './MascoteRosto';

export type EscalaTripla = [number, number, number];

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
  escalaTronco?: number | EscalaTripla;
  escalaCabeca?: number | EscalaTripla;
  escalaPerna?: number | EscalaTripla;
  temBotas?: boolean;
  /** Cor da faixa no topo da bota. Sem valor, usa a cor da roupa (como antes) */
  corBordaBota?: string;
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

function normalizarEscala(valor: number | EscalaTripla | undefined): EscalaTripla {
  if (Array.isArray(valor)) return valor;
  if (typeof valor === 'number') return [valor, valor, valor];
  return [1, 1, 1];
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
  escalaTronco,
  escalaCabeca,
  escalaPerna,
  temBotas = true,
  corBordaBota,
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

  const escalaTroncoVec = normalizarEscala(escalaTronco);
  const escalaCabecaVec = normalizarEscala(escalaCabeca);
  const escalaPernaVec = normalizarEscala(escalaPerna);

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
    ...targetsRef.current,
    root: figura.current,
    head: cabeca.current,
    leftArm: bracoEsq.current,
    rightArm: bracoDir.current,
    leftLeg: pernaEsq.current,
    rightLeg: pernaDir.current,
  };

  // A animação fica toda em useMascotController (chamado pelo MascoteRosto)

  const maoMaterialCor = corMao ?? pele;
  const peMaterialCor = corPe ?? (temBotas ? detalhe : pele);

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

  const bordaBotaMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: corBordaBota ?? roupa,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.8,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    updateAnimeToonMaterial(bordaBotaMat, {
      color: corBordaBota ?? roupa,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.8,
    });
    return () => bordaBotaMat.dispose();
  }, [bordaBotaMat, corBordaBota, roupa, rimCor, rimIntensidade]);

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
  }, [
    peleMat,
    roupaMat,
    detalheMat,
    maoMat,
    peMat,
    pele,
    roupa,
    detalhe,
    maoMaterialCor,
    peMaterialCor,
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
    };
  }, [peleMat, roupaMat, detalheMat, maoMat, peMat]);

  const larguraFator = Math.max(1, escalaTroncoVec[0] * 0.88);
  const bracoPosX = (musculoso ? 0.355 : 0.338) * larguraFator;
  const pernaPosX = 0.165 * larguraFator;
  const espessuraBraco = musculoso ? 1.08 : 0.98;
  const torsoScale: EscalaTripla = musculoso
    ? [escalaTroncoVec[0] * 1.03, escalaTroncoVec[1], escalaTroncoVec[2] * 0.98]
    : escalaTroncoVec;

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
          <>
            {/* ombro arredondado: cobre a junta e o topo da manga quando o braço levanta ou vai para trás */}
            <mesh position={[0, 0.015, 0]} scale={[1, 0.95, 1]} material={roupaMat}>
              <sphereGeometry args={[0.116, 18, 14]} />
            </mesh>
            <mesh geometry={sleeveGeo} material={roupaMat} />
          </>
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
      <group ref={ref} position={[sign * pernaPosX, -0.455, 0]} scale={escalaPernaVec}>
        <mesh geometry={legGeo} material={roupaMat} />
        <group position={[0, -0.245, 0.015]}>
          {temBotas ? (
            <>
              <mesh geometry={bootGeo} material={peMat} />
              <mesh position={[0, 0.062, 0.02]} material={corBordaBota ? bordaBotaMat : roupaMat}>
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

      <group ref={cabeca} position={[0, 0.59, 0]} scale={escalaCabecaVec}>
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

        <MascoteRosto
          humor={humor}
          falando={falando}
          olhar={olhar}
          pele={pele}
          cabelo={cabelo}
          olho={olho}
          brilhoEmissivo={brilhoEmissivo}
          intensidadeEmissiva={intensidadeEmissiva}
          bochechasVisiveis={bochechasVisiveis}
          estiloSobrancelha={estiloSobrancelha}
          rimCor={rimCor}
          rimIntensidade={rimIntensidade}
          targetsRef={targetsRef}
        />

        {naCabeca}
      </group>

      {children}
    </group>
  );
};