// Caminho: frontend/src/features/mascote/components/rig/useMascotController.ts
import { useContext, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MascotControlInput, RigAnimationTargets } from './types';
import { ContextoArraste } from './contextoArraste';

function damp(current: number, target: number, speed: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-speed * dt));
}

const DURACAO_POUSO = 0.55;
const limitar = (v: number) => Math.max(-1, Math.min(1, v));
/** Reage já com pouco movimento e satura suave */
const curva = (v: number) => Math.sign(v) * Math.pow(Math.abs(limitar(v)), 0.6);

export function useMascotController(
  targetsRef: MutableRefObject<RigAnimationTargets>,
  input: MascotControlInput
): void {
  const live = useRef(input);
  live.current = input;

  // arraste vindo do MascoteCena3D (null = sem arraste, nada muda)
  const arraste = useContext(ContextoArraste);
  const arrasteRef = useRef(arraste);
  arrasteRef.current = arraste;
  const voo = useRef({
    ativo: false,
    vx: 0,
    vy: 0,
    fase: 0,
    peso: 0,
    pouso: 0,
    escala: null as number | null,
  });

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const {
      humor: h,
      falando: fala,
      olhar: o,
      estiloSobrancelha = 'normal',
      temRostoExpressoes = false,
      iaContexto,
    } = live.current;

    const r = targetsRef.current;
    if (!r.root) return;

    // ---- arraste: velocidade suavizada, fase da batida e peso da mistura ----
    const cfgArraste = arrasteRef.current;
    const mov = cfgArraste?.movimento.current;
    const intens = cfgArraste?.intensidade ?? 1;
    const estilo = cfgArraste?.estilo ?? 'bater';
    const v = voo.current;
    const arrastando = Boolean(mov?.ativo);
    if (arrastando !== v.ativo) {
      v.ativo = arrastando;
      if (!arrastando) v.pouso = DURACAO_POUSO;
    }
    const kMov = 1 - Math.exp(-10 * dt);
    v.vx += ((arrastando && mov ? mov.vx : 0) - v.vx) * kMov;
    v.vy += ((arrastando && mov ? mov.vy : 0) - v.vy) * kMov;
    v.peso += ((arrastando ? 1 : 0) - v.peso) * (1 - Math.exp(-12 * dt));
    const rapidez = Math.min(1, Math.hypot(v.vx, v.vy));
    if (arrastando) {
      const hz = estilo === 'voar' ? 1.5 + 2 * rapidez : 2 + 4 * rapidez;
      v.fase += dt * Math.PI * 2 * hz;
    }
    v.pouso = Math.max(0, v.pouso - dt);
    const peso = v.peso;
    const subindo = Math.max(0, -v.vy);
    const descendo = Math.max(0, v.vy);
    const progPouso = 1 - v.pouso / DURACAO_POUSO;
    const achatar =
      v.pouso > 0 ? -0.12 * Math.sin(progPouso * Math.PI * 2) * (1 - progPouso) * intens : 0;

    // Intensidade sutil baseada no contexto da persona/IA (sem alterar comportamento base)
    const energiaExtra = iaContexto?.formaAtiva && iaContexto.formaAtiva !== 'base' ? 1.08 : 1;

    let alturaExtra = 0;
    let inclinacaoZ = 0;
    let tremorX = 0;
    let escala = 1;

    switch (h) {
      case 'feliz':
        alturaExtra = Math.abs(Math.sin(t * 5.5)) * 0.065 * energiaExtra;
        inclinacaoZ = Math.sin(t * 5.5) * 0.055;
        break;
      case 'animado':
        alturaExtra = Math.abs(Math.sin(t * 8.5)) * 0.085 * energiaExtra;
        inclinacaoZ = Math.cos(t * 8.5) * 0.09;
        break;
      case 'clicado':
        alturaExtra = Math.abs(Math.sin(t * 11)) * 0.075;
        break;
      case 'doidao':
        tremorX = Math.sin(t * 48) * 0.02;
        inclinacaoZ = Math.cos(t * 24) * 0.1;
        escala = 1.02;
        break;
      case 'bravo':
        tremorX = Math.sin(t * 36) * 0.015;
        inclinacaoZ = -0.035;
        escala = 1.02;
        break;
      case 'tonto':
      case 'zonzo':
        inclinacaoZ = Math.sin(t * 3.8) * 0.14;
        alturaExtra = -0.02;
        break;
      case 'morgado':
      case 'triste':
        alturaExtra = -0.025;
        inclinacaoZ = -0.045;
        break;
      case 'dormindo':
        alturaExtra = -0.04;
        inclinacaoZ = -0.13;
        break;
      case 'susto':
      case 'surpreso':
        alturaExtra = 0.04;
        escala = 1.03;
        break;
      case 'pensando':
        inclinacaoZ = -0.055;
        break;
      default:
        break;
    }

    // voo: ZYX = pitch, depois vira para a direção, depois deita no plano da tela
    const ordem = estilo === 'voar' ? 'ZYX' : 'XYZ';
    if (r.root.rotation.order !== ordem) r.root.rotation.order = ordem;

    const respiracao = Math.sin(t * 2.2) * 0.008;
    const bobVoo =
      estilo === 'voar'
        ? 0.03 * Math.sin(v.fase) * (1 - 0.5 * rapidez)
        : -0.04 * Math.sin(v.fase) * (1 - descendo);
    r.root.position.y = damp(
      r.root.position.y,
      0.05 + alturaExtra + respiracao + peso * (0.12 + bobVoo) * intens,
      11,
      dt
    );
    r.root.position.x = damp(r.root.position.x, tremorX, 24, dt);
    // arraste: o corpo inclina (Z negativo = topo para a direita) e vira (Y positivo = rosto para a direita)
    const inclinaMax = estilo === 'voar' ? 1.25 : 0.5;
    r.root.rotation.z = damp(
      r.root.rotation.z,
      inclinacaoZ * (1 - peso) - curva(v.vx) * inclinaMax * intens,
      9,
      dt
    );
    const giroY = h === 'tonto' || h === 'zonzo' ? Math.sin(t * 8) * 0.25 : o.x * 0.08;
    const giroMax = estilo === 'voar' ? 1.0 : 0.9;
    r.root.rotation.y = damp(
      r.root.rotation.y,
      giroY * (1 - peso) + curva(v.vx) * giroMax * intens,
      12,
      dt
    );
    // voo: inclina para a frente ao acelerar/mergulhar e para trás ao subir
    const pitch =
      estilo === 'voar'
        ? 0.15 * rapidez + 0.5 * descendo - 0.25 * subindo
        : 0.1 * descendo - 0.05 * subindo;
    r.root.rotation.x = damp(r.root.rotation.x, peso * pitch * intens, 9, dt);

    // escala guardada à parte: o achatar do pouso não pode voltar para dentro do damp
    if (v.escala === null) v.escala = r.root.scale.x;
    v.escala = damp(v.escala, escala * 1.04, 10, dt);
    r.root.scale.set(
      v.escala * (1 - achatar),
      v.escala * (1 + achatar),
      v.escala * (1 - achatar)
    );

    if (r.head) {
      const aceno = fala ? Math.sin(t * 14) * 0.06 : 0;
      const cabecaX =
        (h === 'dormindo' ? 0.22 : aceno + o.y * 0.2) -
        (estilo === 'voar' ? 0.6 * peso * Math.abs(curva(v.vx)) * intens : 0);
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

    if (r.leftArm && r.rightArm) {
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
        // Z negativo no braço esquerdo = para fora/cima; X positivo = para trás
        let voEsqZ: number;
        let voDirZ: number;
        let voX: number;
        if (estilo === 'voar') {
          const ondula = Math.sin(v.fase) * 0.06;
          const abertura = 0.22 + 0.2 * (1 - rapidez);
          voEsqZ = -abertura - ondula;
          voDirZ = abertura + ondula;
          voX = (0.12 + 0.95 * rapidez) * intens;
        } else {
          const centro = 1.3 + 0.3 * descendo;
          const amplitude = (0.7 + 0.3 * rapidez) * (1 - 0.8 * descendo) * intens;
          const bater = centro + amplitude * Math.sin(v.fase);
          voEsqZ = -bater;
          voDirZ = bater;
          voX = -0.12;
        }
        alvoEsqZ += (voEsqZ - alvoEsqZ) * peso;
        alvoDirZ += (voDirZ - alvoDirZ) * peso;
        alvoEsqX += (voX - alvoEsqX) * peso;
        alvoDirX += (voX - alvoDirX) * peso;
      }

      // ao arrastar os braços reagem mais rápido: senão o filtro engole a batida
      const velBraco = 11 + 25 * peso;
      r.leftArm.rotation.z = damp(r.leftArm.rotation.z, alvoEsqZ, velBraco, dt);
      r.rightArm.rotation.z = damp(r.rightArm.rotation.z, alvoDirZ, velBraco, dt);
      r.leftArm.rotation.x = damp(r.leftArm.rotation.x, alvoEsqX, velBraco, dt);
      r.rightArm.rotation.x = damp(r.rightArm.rotation.x, alvoDirX, velBraco, dt);
    }

    if (r.leftLeg && r.rightLeg) {
      const balancoPerna =
        h === 'animado' || h === 'feliz' || h === 'clicado'
          ? Math.sin(t * 8.5) * 0.15
          : Math.sin(t * 2.2) * 0.02;
      // arraste: pernas para trás (X positivo), soltas e balançando com atraso em relação aos braços
      const solta = Math.sin(v.fase - 1.1);
      const voPernaEsq =
        (estilo === 'voar'
          ? 0.12 + 0.4 * rapidez + 0.1 * (1 - rapidez) * solta
          : 0.25 + 0.18 * subindo * solta) * intens;
      const voPernaDir =
        (estilo === 'voar'
          ? 0.1 + 0.36 * rapidez - 0.1 * (1 - rapidez) * solta
          : 0.18 - 0.18 * subindo * solta) * intens;
      const alvoPernaEsq = balancoPerna + (voPernaEsq - balancoPerna) * peso;
      const alvoPernaDir = -balancoPerna + (voPernaDir + balancoPerna) * peso;
      const velPerna = 11 + 20 * peso;
      r.leftLeg.rotation.x = damp(r.leftLeg.rotation.x, alvoPernaEsq, velPerna, dt);
      r.rightLeg.rotation.x = damp(r.rightLeg.rotation.x, alvoPernaDir, velPerna, dt);
    }

    if (r.mouth) {
      const alturaBoca = fala
        ? 0.55 + Math.abs(Math.sin(t * 19)) * 1.0
        : h === 'surpreso' || h === 'susto'
          ? 1.5
          : h === 'animado' || h === 'feliz'
            ? 0.9
            : h === 'triste' || h === 'bravo'
              ? 0.5
              : 0.36;
      const larguraBoca =
        h === 'animado' || h === 'feliz' ? 1.22 : h === 'surpreso' || h === 'susto' ? 0.85 : 1;

      r.mouth.scale.y = damp(r.mouth.scale.y, alturaBoca, 20, dt);
      r.mouth.scale.x = damp(r.mouth.scale.x, larguraBoca, 18, dt);
      r.mouth.position.y = damp(r.mouth.position.y, h === 'triste' ? -0.205 : -0.18, 15, dt);
    }

    const piscando = t % 4.3 > 4.18;

    if (r.leftEye && r.rightEye && r.leftPupil && r.rightPupil) {
      const abertura =
        h === 'dormindo'
          ? 0.14
          : h === 'morgado'
            ? 0.52
            : h === 'feliz'
              ? 0.62
              : h === 'surpreso' || h === 'susto'
                ? 1.15
                : piscando
                  ? 0.12
                  : 1;

      r.leftEye.scale.y = damp(r.leftEye.scale.y, abertura, 24, dt);
      r.rightEye.scale.y = damp(r.rightEye.scale.y, abertura, 24, dt);
      const olhoLargura = h === 'surpreso' || h === 'susto' ? 1.14 : 1;
      r.leftEye.scale.x = damp(r.leftEye.scale.x, olhoLargura, 18, dt);
      r.rightEye.scale.x = damp(r.rightEye.scale.x, olhoLargura, 18, dt);

      const extraPupEsqX = h === 'doidao' ? 0.022 : 0;
      const extraPupDirX = h === 'doidao' ? -0.022 : 0;
      const extraPupY = h === 'doidao' ? Math.sin(t * 25) * 0.018 : 0;

      r.leftPupil.position.x = o.x * 0.036 + extraPupEsqX;
      r.leftPupil.position.y = -o.y * 0.034 + extraPupY;
      r.rightPupil.position.x = o.x * 0.036 + extraPupDirX;
      r.rightPupil.position.y = -o.y * 0.034 - extraPupY;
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
              : 0.085;
      const lidTilt = h === 'bravo' ? -0.26 : h === 'triste' ? 0.2 : 0;
      r.leftEyelid.position.y = damp(r.leftEyelid.position.y, lidDrop, 22, dt);
      r.rightEyelid.position.y = damp(r.rightEyelid.position.y, lidDrop, 22, dt);
      r.leftEyelid.rotation.z = damp(r.leftEyelid.rotation.z, lidTilt, 16, dt);
      r.rightEyelid.rotation.z = damp(r.rightEyelid.rotation.z, -lidTilt, 16, dt);
    }

    if (r.leftBrow && r.rightBrow) {
      const visivel = estiloSobrancelha === 'normal';
      r.leftBrow.visible = visivel;
      r.rightBrow.visible = visivel;

      if (visivel) {
        let browRot = 0;
        let browY = 0.176;
        let rightBrowY = 0.176;
        let rightBrowRot = 0;

        if (h === 'bravo' || h === 'doidao') {
          browRot = -0.34;
          rightBrowRot = 0.34;
          browY = 0.156;
          rightBrowY = 0.156;
        } else if (h === 'triste' || h === 'morgado') {
          browRot = 0.25;
          rightBrowRot = -0.25;
          browY = 0.178;
          rightBrowY = 0.178;
        } else if (h === 'surpreso' || h === 'susto') {
          browRot = 0.08;
          rightBrowRot = -0.08;
          browY = 0.22;
          rightBrowY = 0.22;
        } else if (h === 'pensando') {
          browRot = -0.12;
          rightBrowRot = 0.15;
          browY = 0.195;
          rightBrowY = 0.165;
        }

        r.leftBrow.rotation.z = damp(r.leftBrow.rotation.z, browRot, 16, dt);
        r.rightBrow.rotation.z = damp(r.rightBrow.rotation.z, rightBrowRot, 16, dt);
        r.leftBrow.position.y = damp(r.leftBrow.position.y, browY, 16, dt);
        r.rightBrow.position.y = damp(r.rightBrow.position.y, rightBrowY, 16, dt);
      }
    }

    if (r.leftCheek && r.rightCheek) {
      const mostrarCorar =
        temRostoExpressoes || h === 'feliz' || h === 'animado' || h === 'bravo';
      r.leftCheek.visible = mostrarCorar;
      r.rightCheek.visible = mostrarCorar;
    }
  });
}