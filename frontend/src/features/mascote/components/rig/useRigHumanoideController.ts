// Caminho: frontend/src/features/mascote/components/rig/useRigHumanoideController.ts
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import type {
  MascoteController,
  MascoteFrameContext,
} from '../core/tipos/MascoteControllerTypes';
import type { MascoteEstado } from '../core/tipos/MascoteEstado';
import type {
  EstiloSobrancelha,
  MascoteRostoProporcoes,
  RigAnimationTargets,
} from './types';

function damp(
  current: number,
  target: number,
  speed: number,
  dt: number
): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-speed * dt));
}

const limitar = (v: number) => Math.max(-1, Math.min(1, v));
const curva = (v: number) =>
  Math.sign(v) * Math.pow(Math.abs(limitar(v)), 0.6);

export interface UseRigHumanoideControllerOptions {
  estiloSobrancelha?: EstiloSobrancelha;
  mostrarSobrancelhas?: boolean;
  temRostoExpressoes?: boolean;
  proporcoesRosto?: MascoteRostoProporcoes;
}

const PROPORCOES_PADRAO: Required<MascoteRostoProporcoes> = {
  bocaY: -0.18,
  bocaTristeY: -0.205,
  sobrancelhaY: 0.176,
  palpebraRepousoY: 0.085,
  amplitudePupilaX: 0.036,
  amplitudePupilaY: 0.034,
};

/**
 * Adaptador de animação especializado para o RigHumanoide.
 * Traduz o estado e a cinemática do MascoteCore para juntas e expressão facial,
 * ignorando com segurança qualquer alvo ausente.
 */
export function useRigHumanoideController(
  targetsRef: RefObject<RigAnimationTargets>,
  options?: UseRigHumanoideControllerOptions
): MascoteController {
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const estadoAtualRef = useRef<MascoteEstado | null>(null);

  return useMemo<MascoteController>(
    () => ({
      id: 'rig-humanoide-controller',
      capacidades: {
        expressao: true,
        olhar: true,
        fala: true,
        movimento: true,
        piscar: true,
        arraste: true,
      },
      atualizarEstado(estado) {
        estadoAtualRef.current = estado;
      },
      atualizarFrame(frame: MascoteFrameContext) {
        const r = targetsRef.current;
        if (!r) return;

        const { tempo: t, dt, estado, capacidades, arraste, cinematica } = frame;
        const opts = optionsRef.current;
        const prop: Required<MascoteRostoProporcoes> = {
          bocaY: opts?.proporcoesRosto?.bocaY ?? PROPORCOES_PADRAO.bocaY,
          bocaTristeY:
            opts?.proporcoesRosto?.bocaTristeY ?? PROPORCOES_PADRAO.bocaTristeY,
          sobrancelhaY:
            opts?.proporcoesRosto?.sobrancelhaY ?? PROPORCOES_PADRAO.sobrancelhaY,
          palpebraRepousoY:
            opts?.proporcoesRosto?.palpebraRepousoY ??
            PROPORCOES_PADRAO.palpebraRepousoY,
          amplitudePupilaX:
            opts?.proporcoesRosto?.amplitudePupilaX ??
            PROPORCOES_PADRAO.amplitudePupilaX,
          amplitudePupilaY:
            opts?.proporcoesRosto?.amplitudePupilaY ??
            PROPORCOES_PADRAO.amplitudePupilaY,
        };

        const h = estado.humor;
        const fala = capacidades.fala && estado.falando;
        const o = capacidades.olhar ? estado.olhar : { x: 0, y: 0 };

        const peso = arraste.peso;
        const rapidez = arraste.rapidez;
        const intens = arraste.intensidade;
        const estilo = arraste.estilo;
        const subindo = arraste.subindo;
        const descendo = arraste.descendo;

        if (r.head) {
          const aceno = fala ? Math.sin(t * 14) * 0.06 : 0;
          const cabecaX =
            (h === 'dormindo' ? 0.22 : aceno + o.y * 0.2) -
            (estilo === 'voar'
              ? 0.6 * peso * Math.abs(curva(arraste.vx)) * intens
              : 0);
          const cabecaZ =
            h === 'tonto' || h === 'zonzo'
              ? Math.sin(t * 7) * 0.16
              : h === 'dormindo'
                ? -0.14
                : 0;
          r.head.rotation.x = damp(r.head.rotation.x, cabecaX, 10, dt);
          r.head.rotation.z = damp(r.head.rotation.z, cabecaZ, 10, dt);
          r.head.rotation.y = damp(r.head.rotation.y, o.x * 0.42, 10, dt);
        }

        if (r.leftArm && r.rightArm && capacidades.movimento) {
          let alvoEsqZ = -0.24 + Math.sin(t * 2.2) * 0.05;
          let alvoDirZ = 0.24 - Math.sin(t * 2.2) * 0.05;
          let alvoEsqX = -0.08;
          let alvoDirX = -0.08;

          if (h === 'feliz' || h === 'animado') {
            alvoEsqZ = -2.0 + Math.sin(t * 9) * 0.16;
            alvoDirZ = 2.0 - Math.sin(t * 9) * 0.16;
          } else if (h === 'bravo' || h === 'doidao') {
            alvoEsqZ = -1.12 + Math.sin(t * 18) * 0.16;
            alvoDirZ = 1.12 - Math.sin(t * 18) * 0.16;
            alvoEsqX = -0.42;
            alvoDirX = -0.42;
          } else if (h === 'susto' || h === 'surpreso') {
            alvoEsqZ = -1.75;
            alvoDirZ = 1.75;
          } else if (h === 'pensando') {
            alvoDirZ = 1.45;
            alvoDirX = -0.68;
          } else if (h === 'dormindo' || h === 'triste' || h === 'morgado') {
            alvoEsqZ = 0.06;
            alvoDirZ = -0.06;
            alvoEsqX = 0.06;
            alvoDirX = 0.06;
          }

          if (fala) {
            alvoEsqX += Math.sin(t * 10) * 0.12;
            alvoDirX -= Math.sin(t * 10) * 0.12;
          }

          if (peso > 0.001) {
            let voEsqZ: number;
            let voDirZ: number;
            let voX: number;
            if (estilo === 'voar') {
              const ondula = Math.sin(arraste.fase) * 0.06;
              const abertura = 0.22 + 0.2 * (1 - rapidez);
              voEsqZ = -abertura - ondula;
              voDirZ = abertura + ondula;
              voX = (0.12 + 0.95 * rapidez) * intens;
            } else {
              const centro = 1.3 + 0.3 * descendo;
              const amplitude =
                (0.7 + 0.3 * rapidez) * (1 - 0.8 * descendo) * intens;
              const bater = centro + amplitude * Math.sin(arraste.fase);
              voEsqZ = -bater;
              voDirZ = bater;
              voX = -0.12;
            }
            alvoEsqZ += (voEsqZ - alvoEsqZ) * peso;
            alvoDirZ += (voDirZ - alvoDirZ) * peso;
            alvoEsqX += (voX - alvoEsqX) * peso;
            alvoDirX += (voX - alvoDirX) * peso;
          }

          const velBraco = 11 + 25 * peso;
          r.leftArm.rotation.z = damp(r.leftArm.rotation.z, alvoEsqZ, velBraco, dt);
          r.rightArm.rotation.z = damp(
            r.rightArm.rotation.z,
            alvoDirZ,
            velBraco,
            dt
          );
          r.leftArm.rotation.x = damp(r.leftArm.rotation.x, alvoEsqX, velBraco, dt);
          r.rightArm.rotation.x = damp(
            r.rightArm.rotation.x,
            alvoDirX,
            velBraco,
            dt
          );
        }

        if (r.leftLeg && r.rightLeg && capacidades.movimento) {
          const balancoPerna =
            h === 'animado' || h === 'feliz' || h === 'clicado'
              ? Math.sin(t * 8.5) * 0.15
              : Math.sin(t * 2.2) * 0.02;
          const solta = Math.sin(arraste.fase - 1.1);
          const voPernaEsq =
            (estilo === 'voar'
              ? 0.12 + 0.4 * rapidez + 0.1 * (1 - rapidez) * solta
              : 0.25 + 0.18 * subindo * solta) * intens;
          const voPernaDir =
            (estilo === 'voar'
              ? 0.1 + 0.36 * rapidez - 0.1 * (1 - rapidez) * solta
              : 0.18 - 0.18 * subindo * solta) * intens;
          const alvoPernaEsq =
            balancoPerna + (voPernaEsq - balancoPerna) * peso;
          const alvoPernaDir =
            -balancoPerna + (voPernaDir + balancoPerna) * peso;
          const velPerna = 11 + 20 * peso;
          r.leftLeg.rotation.x = damp(
            r.leftLeg.rotation.x,
            alvoPernaEsq,
            velPerna,
            dt
          );
          r.rightLeg.rotation.x = damp(
            r.rightLeg.rotation.x,
            alvoPernaDir,
            velPerna,
            dt
          );
        }

        if (!capacidades.expressao) return;

        if (r.mouth) {
          const alturaBoca = fala
            ? 0.55 + cinematica.intensidadeFala * 1.0
            : h === 'surpreso' || h === 'susto'
              ? 1.5
              : h === 'animado' || h === 'feliz'
                ? 0.9
                : h === 'triste' || h === 'bravo'
                  ? 0.5
                  : 0.36;
          const larguraBoca =
            h === 'animado' || h === 'feliz'
              ? 1.22
              : h === 'surpreso' || h === 'susto'
                ? 0.85
                : 1;

          r.mouth.scale.y = damp(r.mouth.scale.y, alturaBoca, 20, dt);
          r.mouth.scale.x = damp(r.mouth.scale.x, larguraBoca, 18, dt);
          r.mouth.position.y = damp(
            r.mouth.position.y,
            h === 'triste' ? prop.bocaTristeY : prop.bocaY,
            15,
            dt
          );
        }

        const piscando = cinematica.piscando;

        if (r.leftEye && r.rightEye && r.leftPupil && r.rightPupil) {
          const aberturaBase =
            h === 'dormindo'
              ? 0.14
              : h === 'morgado'
                ? 0.52
                : h === 'feliz'
                  ? 0.62
                  : h === 'surpreso' || h === 'susto'
                    ? 1.15
                    : 1;
          const abertura = piscando ? Math.min(aberturaBase, 0.12) : aberturaBase;

          r.leftEye.scale.y = damp(r.leftEye.scale.y, abertura, 24, dt);
          r.rightEye.scale.y = damp(r.rightEye.scale.y, abertura, 24, dt);
          const olhoLargura = h === 'surpreso' || h === 'susto' ? 1.14 : 1;
          r.leftEye.scale.x = damp(r.leftEye.scale.x, olhoLargura, 18, dt);
          r.rightEye.scale.x = damp(r.rightEye.scale.x, olhoLargura, 18, dt);

          const extraPupEsqX = h === 'doidao' ? 0.022 : 0;
          const extraPupDirX = h === 'doidao' ? -0.022 : 0;
          const extraPupY = h === 'doidao' ? Math.sin(t * 25) * 0.018 : 0;

          r.leftPupil.position.x = o.x * prop.amplitudePupilaX + extraPupEsqX;
          r.leftPupil.position.y = -o.y * prop.amplitudePupilaY + extraPupY;
          r.rightPupil.position.x = o.x * prop.amplitudePupilaX + extraPupDirX;
          r.rightPupil.position.y = -o.y * prop.amplitudePupilaY - extraPupY;
          r.leftPupil.visible = h !== 'dormindo' && !piscando;
          r.rightPupil.visible = h !== 'dormindo' && !piscando;
        }

        if (r.leftEyelid && r.rightEyelid) {
          const lidDrop =
            h === 'dormindo' || piscando
              ? 0.02
              : h === 'bravo'
                ? 0.048
                : h === 'morgado'
                  ? 0.042
                  : prop.palpebraRepousoY;
          const lidTilt = h === 'bravo' ? -0.26 : h === 'triste' ? 0.2 : 0;
          r.leftEyelid.position.y = damp(r.leftEyelid.position.y, lidDrop, 22, dt);
          r.rightEyelid.position.y = damp(
            r.rightEyelid.position.y,
            lidDrop,
            22,
            dt
          );
          r.leftEyelid.rotation.z = damp(r.leftEyelid.rotation.z, lidTilt, 16, dt);
          r.rightEyelid.rotation.z = damp(
            r.rightEyelid.rotation.z,
            -lidTilt,
            16,
            dt
          );
        }

        if (r.leftBrow && r.rightBrow) {
          const estiloSobr = opts?.estiloSobrancelha ?? 'normal';
          const visivel =
            opts?.mostrarSobrancelhas !== undefined
              ? opts.mostrarSobrancelhas
              : estiloSobr === 'normal';

          r.leftBrow.visible = visivel;
          r.rightBrow.visible = visivel;

          if (visivel) {
            let browRot = 0;
            let browY = prop.sobrancelhaY;
            let rightBrowY = prop.sobrancelhaY;
            let rightBrowRot = 0;

            if (h === 'bravo' || h === 'doidao') {
              browRot = -0.34;
              rightBrowRot = 0.34;
              browY = prop.sobrancelhaY - 0.02;
              rightBrowY = prop.sobrancelhaY - 0.02;
            } else if (h === 'triste' || h === 'morgado') {
              browRot = 0.25;
              rightBrowRot = -0.25;
              browY = prop.sobrancelhaY + 0.002;
              rightBrowY = prop.sobrancelhaY + 0.002;
            } else if (h === 'surpreso' || h === 'susto') {
              browRot = 0.08;
              rightBrowRot = -0.08;
              browY = prop.sobrancelhaY + 0.044;
              rightBrowY = prop.sobrancelhaY + 0.044;
            } else if (h === 'pensando') {
              browRot = -0.12;
              rightBrowRot = 0.15;
              browY = prop.sobrancelhaY + 0.019;
              rightBrowY = prop.sobrancelhaY - 0.011;
            }

            r.leftBrow.rotation.z = damp(r.leftBrow.rotation.z, browRot, 16, dt);
            r.rightBrow.rotation.z = damp(
              r.rightBrow.rotation.z,
              rightBrowRot,
              16,
              dt
            );
            r.leftBrow.position.y = damp(r.leftBrow.position.y, browY, 16, dt);
            r.rightBrow.position.y = damp(
              r.rightBrow.position.y,
              rightBrowY,
              16,
              dt
            );
          }
        }

        if (r.leftCheek && r.rightCheek) {
          const mostrarCorar =
            Boolean(opts?.temRostoExpressoes) ||
            h === 'feliz' ||
            h === 'animado' ||
            h === 'bravo';
          r.leftCheek.visible = mostrarCorar;
          r.rightCheek.visible = mostrarCorar;
        }
      },
    }),
    [targetsRef]
  );
}