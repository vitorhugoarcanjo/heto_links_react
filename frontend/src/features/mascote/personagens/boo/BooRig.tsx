// Caminho: frontend/src/features/mascote/personagens/boo/BooRig.tsx
import { useEffect, useMemo, useRef, type FC } from 'react';
import * as THREE from 'three';
import type { MascoteHumor } from '../../types/mascote';
import { RigHumanoide } from '../../components/rig/RigHumanoide';
import {
  createAnimeToonMaterial,
  updateAnimeToonMaterial,
} from '../../components/rig/materials';
import {
  BOO_FORMAS_CONFIG,
  BOO_PERFIL_IA,
  type BooFormaId,
} from './config';
import {
  createBooAntennaGeometry,
  createBooAntennaTipGeometry,
} from './geometries';
import { BooEfeitos } from './efeitos';
import { useBooController } from './BooController';
import { useBooTraje } from './roupas';

function normalizarForma(forma?: string): BooFormaId {
  if (forma && forma in BOO_FORMAS_CONFIG) {
    return forma as BooFormaId;
  }
  return 'majin';
}

export interface BooRigProps {
  humor: MascoteHumor;
  forma?: string;
  falando?: boolean;
  olhar: { x: number; y: number };
}

export const BooRig: FC<BooRigProps> = ({
  humor,
  forma,
  falando = false,
  olhar,
}) => {
  const antenaRef = useRef<THREE.Group>(null);
  const capaRef = useRef<THREE.Group>(null);

  const formaAtual = normalizarForma(forma);
  const config = BOO_FORMAS_CONFIG[formaAtual];
  const isMajin = formaAtual === 'majin';

  const antenaAltura =
    formaAtual === 'kid'
      ? 0.23
      : formaAtual === 'evil'
        ? 0.31
        : formaAtual === 'buuhan'
          ? 0.34
          : 0.29;

  const antenaCurvatura =
    formaAtual === 'kid'
      ? 0.055
      : formaAtual === 'evil'
        ? 0.12
        : 0.085;

  const antenaGeo = useMemo(
    () =>
      createBooAntennaGeometry(
        antenaAltura,
        antenaCurvatura,
        formaAtual === 'kid' ? 0.029 : 0.035
      ),
    [antenaAltura, antenaCurvatura, formaAtual]
  );

  const pontaAntenaGeo = useMemo(
    () => createBooAntennaTipGeometry(formaAtual === 'kid' ? 0.048 : 0.058),
    [formaAtual]
  );

  const antenaMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: config.cabelo,
        emissive: config.corAura,
        emissiveIntensity: config.intensidadeAura * 0.06,
        rimColor: config.rimCor,
        rimIntensity: 0.34,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const absorcaoDetalheMat = useMemo(
    () =>
      createAnimeToonMaterial({
        color: '#f9a8d4',
        rimColor: config.rimCor,
        rimIntensity: 0.28,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const poroCabecaMat = useMemo(
    () =>
      new THREE.MeshToonMaterial({
        color: formaAtual === 'evil' ? '#27272a' : '#9d174d',
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    updateAnimeToonMaterial(antenaMat, {
      color: config.cabelo,
      emissive: config.corAura,
      emissiveIntensity: config.intensidadeAura * 0.06,
      rimColor: config.rimCor,
      rimIntensity: 0.34,
    });
    updateAnimeToonMaterial(absorcaoDetalheMat, {
      color: '#f9a8d4',
      rimColor: config.rimCor,
      rimIntensity: 0.28,
    });
    poroCabecaMat.color.set(formaAtual === 'evil' ? '#27272a' : '#9d174d');
  }, [antenaMat, absorcaoDetalheMat, poroCabecaMat, config, formaAtual]);

  useEffect(() => {
    return () => {
      antenaGeo.dispose();
      pontaAntenaGeo.dispose();
    };
  }, [antenaGeo, pontaAntenaGeo]);

  useEffect(() => {
    return () => {
      antenaMat.dispose();
      absorcaoDetalheMat.dispose();
      poroCabecaMat.dispose();
    };
  }, [antenaMat, absorcaoDetalheMat, poroCabecaMat]);

  const booController = useBooController({
    formaId: formaAtual,
    antenaRef,
    capaRef,
  });

  const traje = useBooTraje(formaAtual, config, capaRef);

  const iaContexto = useMemo(
    () => ({
      personagemId: 'boo',
      estiloIa: BOO_PERFIL_IA.estiloIa,
      humoresPreferidos: BOO_PERFIL_IA.humoresPreferidos,
      formaAtiva: formaAtual,
    }),
    [formaAtual]
  );

  const proporcoesRosto = useMemo(
    () => ({
      palpebraRepousoY: isMajin ? 0.062 : 0.088,
    }),
    [isMajin]
  );

  const acessorioCabeca = (
    <>
      <group
        ref={antenaRef}
        position={[0.04, 0.39, -0.03]}
        rotation={[0, 0, -0.45]}
      >
        <mesh geometry={antenaGeo} material={antenaMat} />

        <mesh
          geometry={pontaAntenaGeo}
          position={[antenaCurvatura, antenaAltura, 0]}
          material={antenaMat}
        />

        {(formaAtual === 'buutenks' || formaAtual === 'buuhan') && (
          <mesh
            position={[0.025, 0.035, 0.025]}
            scale={[0.75, 0.5, 0.65]}
            material={absorcaoDetalheMat}
          >
            <sphereGeometry args={[0.045, 12, 10]} />
          </mesh>
        )}
      </group>

      {/* Poros característicos de vapor do Majin Boo nas laterais da cabeça */}
      {([-1, 1] as const).map((lado) => (
        <group key={`boo-head-pores-${lado}`}>
          <mesh
            position={[lado * 0.25, 0.27, 0.14]}
            scale={[0.8, 0.65, 0.7]}
            material={poroCabecaMat}
          >
            <sphereGeometry args={[0.024, 10, 8]} />
          </mesh>
          <mesh
            position={[lado * 0.3, 0.21, -0.04]}
            scale={[0.75, 0.65, 0.75]}
            material={poroCabecaMat}
          >
            <sphereGeometry args={[0.022, 10, 8]} />
          </mesh>
        </group>
      ))}
    </>
  );

  return (
    <RigHumanoide
      personagemId="boo"
      humor={humor}
      falando={falando}
      olhar={olhar}
      forma={formaAtual}
      energia={1 + config.intensidadeAura * 0.08}
      iaContexto={iaContexto}
      controllerExtra={booController}
      pele={config.pele}
      corTronco={traje.corTronco}
      corBraco={traje.corBraco}
      corMao={traje.corMao}
      corPerna={traje.corPerna}
      corPe={traje.corPe}
      corEsclera={traje.corEsclera}
      cabelo={config.cabelo}
      olho={traje.corOlho}
      brilhoEmissivo={config.corAura}
      intensidadeEmissiva={config.intensidadeAura}
      rimCor={config.rimCor}
      rimIntensidade={0.34}
      escalaGeral={config.escalaGeral}
      escalaTronco={config.escalaTronco}
      escalaCabeca={config.escalaCabeca}
      escalaPerna={config.escalaPerna}
      musculoso={config.musculoso}
      escalaNariz={0.42}
      bochechasVisiveis={isMajin}
      proporcoesRosto={proporcoesRosto}
      ocultarPartes={traje.ocultarPartes}
      acimaDosOlhos={traje.acimaDosOlhos}
      noTronco={traje.noTronco}
      naCintura={traje.naCintura}
      noBracoEsq={traje.noBracoEsq}
      noBracoDir={traje.noBracoDir}
      naMaoEsq={traje.naMaoEsq}
      naMaoDir={traje.naMaoDir}
      naPernaEsq={traje.naPernaEsq}
      naPernaDir={traje.naPernaDir}
      noPeEsq={traje.noPeEsq}
      noPeDir={traje.noPeDir}
      naCabeca={acessorioCabeca}
      atrasTronco={
        <>
          {traje.atrasTronco}
          <BooEfeitos
            humor={humor}
            forma={formaAtual}
            corAura={config.corAura}
            intensidade={config.intensidadeAura}
          />
        </>
      }
    />
  );
};