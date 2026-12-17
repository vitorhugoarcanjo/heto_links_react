// Caminho: frontend/src/features/mascote/components/rig/RigHumanoide.tsx
import {
  useEffect,
  useMemo,
  useRef,
  type FC,
  type ReactNode,
} from 'react';
import type { Group } from 'three';
import { MascoteCore } from '../core/MascoteCore';
import { criarMascoteControllerComposto } from '../core/MascoteController';
import type { MascoteController } from '../core/tipos/MascoteControllerTypes';
import type {
  MascoteCapacidades,
  MascoteHumor,
  MascoteIaContexto,
  MascoteOlhar,
} from '../core/tipos/MascoteEstado';
import {
  getAnimeHeadGeometry,
  getArmGeometry,
  getLegPantsGeometry,
  getTorsoGeometry,
} from './geometries';
import { createAnimeToonMaterial, updateAnimeToonMaterial } from './materials';
import { MascoteRosto } from './MascoteRosto';
import type {
  EstiloSobrancelha,
  MascoteRostoProporcoes,
  RigAnimationTargets,
  RigHumanoideOcultarPartes,
} from './types';
import { useRigHumanoideController } from './useRigHumanoideController';

export type EscalaTripla = [number, number, number];

export interface RigHumanoideProps {
  personagemId?: string;
  humor: MascoteHumor;
  falando?: boolean;
  olhar: MascoteOlhar;
  forma?: string;
  energia?: number;
  iaContexto?: MascoteIaContexto;
  capacidades?: MascoteCapacidades;
  controllerExtra?: MascoteController | null;

  pele: string;
  corTronco?: string;
  corBraco?: string;
  corMao?: string;
  corPerna?: string;
  corPe?: string;
  cabelo?: string;
  olho?: string;
  corEsclera?: string;

  brilhoEmissivo?: string;
  intensidadeEmissiva?: number;
  rimCor?: string;
  rimIntensidade?: number;

  escalaGeral?: number;
  escalaTronco?: number | EscalaTripla;
  escalaCabeca?: number | EscalaTripla;
  escalaPerna?: number | EscalaTripla;
  musculoso?: boolean;

  mostrarSobrancelhas?: boolean;
  mostrarNariz?: boolean;
  escalaNariz?: number;
  bochechasVisiveis?: boolean;
  estiloSobrancelha?: EstiloSobrancelha;
  proporcoesRosto?: MascoteRostoProporcoes;

  ocultarPartes?: RigHumanoideOcultarPartes;
  rostoCustom?: ReactNode;
  acimaDosOlhos?: ReactNode;

  atrasTronco?: ReactNode;
  noTronco?: ReactNode;
  naCintura?: ReactNode;
  naCabeca?: ReactNode;
  noBracoEsq?: ReactNode;
  noBracoDir?: ReactNode;
  naMaoEsq?: ReactNode;
  naMaoDir?: ReactNode;
  naPernaEsq?: ReactNode;
  naPernaDir?: ReactNode;
  noPeEsq?: ReactNode;
  noPeDir?: ReactNode;
  children?: ReactNode;
}

function normalizarEscala(
  valor: number | EscalaTripla | undefined
): EscalaTripla {
  if (Array.isArray(valor)) return valor;
  if (typeof valor === 'number') return [valor, valor, valor];
  return [1, 1, 1];
}

export const RigHumanoide: FC<RigHumanoideProps> = ({
  personagemId,
  humor,
  falando = false,
  olhar,
  forma,
  energia,
  iaContexto,
  capacidades,
  controllerExtra,

  pele,
  corTronco,
  corBraco,
  corMao,
  corPerna,
  corPe,
  cabelo = '#0f172a',
  olho = '#0f172a',
  corEsclera = '#f8fafc',

  brilhoEmissivo = '#38bdf8',
  intensidadeEmissiva = 0,
  rimCor = '#ffffff',
  rimIntensidade = 0.22,

  escalaGeral = 1,
  escalaTronco,
  escalaCabeca,
  escalaPerna,
  musculoso = false,

  mostrarSobrancelhas,
  mostrarNariz = true,
  escalaNariz = 1,
  bochechasVisiveis = false,
  estiloSobrancelha = 'normal',
  proporcoesRosto,

  ocultarPartes,
  rostoCustom,
  acimaDosOlhos,

  atrasTronco,
  noTronco,
  naCintura,
  naCabeca,
  noBracoEsq,
  noBracoDir,
  naMaoEsq,
  naMaoDir,
  naPernaEsq,
  naPernaDir,
  noPeEsq,
  noPeDir,
  children,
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

  useEffect(() => {
    targetsRef.current = {
      ...targetsRef.current,
      root: figura.current,
      head: cabeca.current,
      leftArm: bracoEsq.current,
      rightArm: bracoDir.current,
      leftLeg: pernaEsq.current,
      rightLeg: pernaDir.current,
    };
  }, []);

  const mostrarSobrEfetivo =
    mostrarSobrancelhas !== undefined
      ? mostrarSobrancelhas
      : estiloSobrancelha === 'normal';

  const rigController = useRigHumanoideController(targetsRef, {
    estiloSobrancelha,
    mostrarSobrancelhas: mostrarSobrEfetivo,
    temRostoExpressoes: bochechasVisiveis,
    proporcoesRosto,
  });

  const controllerComposto = useMemo(
    () =>
      criarMascoteControllerComposto(personagemId ?? 'rig-humanoide', [
        rigController,
        controllerExtra,
      ]),
    [controllerExtra, personagemId, rigController]
  );

  const troncoCorEfetiva = corTronco ?? pele;
  const bracoCorEfetiva = corBraco ?? pele;
  const maoCorEfetiva = corMao ?? pele;
  const pernaCorEfetiva = corPerna ?? troncoCorEfetiva;
  const peCorEfetiva = corPe ?? pele;

  const torsoGeo = useMemo(() => getTorsoGeometry(), []);
  const armGeo = useMemo(() => getArmGeometry(), []);
  const legGeo = useMemo(() => getLegPantsGeometry(), []);
  const headGeo = useMemo(() => getAnimeHeadGeometry(), []);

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
  const troncoMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: troncoCorEfetiva,
        rimColor: rimCor,
        rimIntensity: rimIntensidade,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const bracoMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: bracoCorEfetiva,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.8,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const maoMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: maoCorEfetiva,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.7,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const pernaMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: pernaCorEfetiva,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.9,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const peMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: peCorEfetiva,
        rimColor: rimCor,
        rimIntensity: rimIntensidade * 0.6,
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
    updateAnimeToonMaterial(troncoMat, {
      color: troncoCorEfetiva,
      emissive: brilhoEmissivo,
      emissiveIntensity: intensidadeEmissiva * 0.14,
      rimColor: rimCor,
      rimIntensity: rimIntensidade,
    });
    updateAnimeToonMaterial(bracoMat, {
      color: bracoCorEfetiva,
      emissive: brilhoEmissivo,
      emissiveIntensity: intensidadeEmissiva * 0.08,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.8,
    });
    updateAnimeToonMaterial(maoMat, {
      color: maoCorEfetiva,
      emissive: brilhoEmissivo,
      emissiveIntensity: intensidadeEmissiva * 0.08,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.7,
    });
    updateAnimeToonMaterial(pernaMat, {
      color: pernaCorEfetiva,
      emissive: brilhoEmissivo,
      emissiveIntensity: intensidadeEmissiva * 0.12,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.9,
    });
    updateAnimeToonMaterial(peMat, {
      color: peCorEfetiva,
      rimColor: rimCor,
      rimIntensity: rimIntensidade * 0.6,
    });
  }, [
    peleMat,
    troncoMat,
    bracoMat,
    maoMat,
    pernaMat,
    peMat,
    pele,
    troncoCorEfetiva,
    bracoCorEfetiva,
    maoCorEfetiva,
    pernaCorEfetiva,
    peCorEfetiva,
    brilhoEmissivo,
    intensidadeEmissiva,
    rimCor,
    rimIntensidade,
  ]);

  useEffect(() => {
    return () => {
      peleMat.dispose();
      troncoMat.dispose();
      bracoMat.dispose();
      maoMat.dispose();
      pernaMat.dispose();
      peMat.dispose();
    };
  }, [peleMat, troncoMat, bracoMat, maoMat, pernaMat, peMat]);

  const larguraFator = Math.max(1, escalaTroncoVec[0] * 0.88);
  const bracoPosX = (musculoso ? 0.355 : 0.338) * larguraFator;
  const pernaPosX = 0.165 * larguraFator;
  const espessuraBraco = musculoso ? 1.08 : 0.98;
  const torsoScale: EscalaTripla = musculoso
    ? [
        escalaTroncoVec[0] * 1.03,
        escalaTroncoVec[1],
        escalaTroncoVec[2] * 0.98,
      ]
    : escalaTroncoVec;

  const renderArm = (isLeft: boolean) => {
    const sign = isLeft ? -1 : 1;
    const ref = isLeft ? bracoEsq : bracoDir;
    const ocultarBraco = isLeft
      ? ocultarPartes?.bracoEsq
      : ocultarPartes?.bracoDir;
    const ocultarMao = isLeft ? ocultarPartes?.maoEsq : ocultarPartes?.maoDir;

    return (
      <group
        ref={ref}
        position={[sign * bracoPosX, 0.105, 0]}
        scale={[espessuraBraco, 1, espessuraBraco]}
      >
        {!ocultarBraco && <mesh geometry={armGeo} material={bracoMat} />}
        {isLeft ? noBracoEsq : noBracoDir}

        <group position={[0, -0.435, 0.015]} rotation={[0.12, 0, 0]}>
          {!ocultarMao && (
            <>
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
            </>
          )}
          {isLeft ? naMaoEsq : naMaoDir}
        </group>
      </group>
    );
  };

  const renderLeg = (isLeft: boolean) => {
    const sign = isLeft ? -1 : 1;
    const ref = isLeft ? pernaEsq : pernaDir;
    const ocultarPerna = isLeft
      ? ocultarPartes?.pernaEsq
      : ocultarPartes?.pernaDir;
    const ocultarPe = isLeft ? ocultarPartes?.peEsq : ocultarPartes?.peDir;
    const slotPe = isLeft ? noPeEsq : noPeDir;

    return (
      <group
        ref={ref}
        position={[sign * pernaPosX, -0.455, 0]}
        scale={escalaPernaVec}
      >
        {!ocultarPerna && <mesh geometry={legGeo} material={pernaMat} />}
        {isLeft ? naPernaEsq : naPernaDir}

        <group position={[0, -0.245, 0.015]}>
          {!ocultarPe && !slotPe && (
            <mesh position={[0, -0.03, 0.03]} material={peMat}>
              <boxGeometry args={[0.16, 0.09, 0.23]} />
            </mesh>
          )}
          {slotPe}
        </group>
      </group>
    );
  };

  return (
    <MascoteCore
      personagemId={personagemId}
      humor={humor}
      falando={falando}
      olhar={olhar}
      forma={forma}
      energia={energia}
      iaContexto={iaContexto}
      capacidades={capacidades}
      controller={controllerComposto}
      raizRef={figura}
      escalaBase={1.04 * escalaGeral}
      posicaoBaseY={0.05}
      aplicarCinematicaNaRaiz
    >
      <group
        ref={figura}
        scale={1.04 * escalaGeral}
        position={[0, 0.05, 0]}
      >
        {atrasTronco}

        {renderLeg(true)}
        {renderLeg(false)}

        <group scale={torsoScale}>
          {!ocultarPartes?.tronco && (
            <mesh geometry={torsoGeo} material={troncoMat} />
          )}

          {!ocultarPartes?.pescoco && (
            <mesh position={[0, 0.25, 0]} material={peleMat}>
              <cylinderGeometry args={[0.092, 0.114, 0.17, 18]} />
            </mesh>
          )}

          {noTronco}
          {naCintura}
        </group>

        {renderArm(true)}
        {renderArm(false)}

        <group ref={cabeca} position={[0, 0.59, 0]} scale={escalaCabecaVec}>
          {!ocultarPartes?.cabeca && (
            <mesh geometry={headGeo} material={peleMat} />
          )}

          {!ocultarPartes?.orelhas &&
            ([-1, 1] as const).map((lado) => (
              <mesh
                key={`ear-${lado}`}
                position={[lado * 0.395, 0.01, -0.02]}
                rotation={[0.1, lado * 0.22, -lado * 0.12]}
                scale={[0.45, 1, 0.65]}
                material={peleMat}
              >
                <sphereGeometry args={[0.082, 14, 14]} />
              </mesh>
            ))}

          {!ocultarPartes?.rosto &&
            (rostoCustom ?? (
              <MascoteRosto
                humor={humor}
                pele={pele}
                cabelo={cabelo}
                olho={olho}
                corEsclera={corEsclera}
                brilhoEmissivo={brilhoEmissivo}
                intensidadeEmissiva={intensidadeEmissiva}
                rimCor={rimCor}
                rimIntensidade={rimIntensidade}
                mostrarNariz={mostrarNariz}
                escalaNariz={escalaNariz}
                mostrarSobrancelhas={mostrarSobrEfetivo}
                mostrarBochechas={bochechasVisiveis}
                proporcoes={proporcoesRosto}
                acimaDosOlhos={acimaDosOlhos}
                targetsRef={targetsRef}
              />
            ))}

          {naCabeca}
        </group>

        {children}
      </group>
    </MascoteCore>
  );
};