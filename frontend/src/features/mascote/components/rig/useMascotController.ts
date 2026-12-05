// Caminho: frontend/src/features/mascote/components/rig/useMascotController.ts
import { useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MascotControlInput, RigAnimationTargets } from './types';

function damp(current: number, target: number, speed: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-speed * dt));
}

export function useMascotController(
  targetsRef: MutableRefObject<RigAnimationTargets>,
  input: MascotControlInput
): void {
  const live = useRef(input);
  live.current = input;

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

    const respiracao = Math.sin(t * 2.2) * 0.008;
    r.root.position.y = damp(r.root.position.y, 0.05 + alturaExtra + respiracao, 11, dt);
    r.root.position.x = damp(r.root.position.x, tremorX, 24, dt);
    r.root.rotation.z = damp(r.root.rotation.z, inclinacaoZ, 9, dt);
    const giroY = h === 'tonto' || h === 'zonzo' ? Math.sin(t * 8) * 0.25 : o.x * 0.08;
    r.root.rotation.y = damp(r.root.rotation.y, giroY, 9, dt);

    const nextScale = damp(r.root.scale.x, escala * 1.04, 10, dt);
    r.root.scale.setScalar(nextScale);

    if (r.head) {
      const aceno = fala ? Math.sin(t * 14) * 0.06 : 0;
      const cabecaX = h === 'dormindo' ? 0.22 : aceno + o.y * 0.2;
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

      r.leftArm.rotation.z = damp(r.leftArm.rotation.z, alvoEsqZ, 11, dt);
      r.rightArm.rotation.z = damp(r.rightArm.rotation.z, alvoDirZ, 11, dt);
      r.leftArm.rotation.x = damp(r.leftArm.rotation.x, alvoEsqX, 11, dt);
      r.rightArm.rotation.x = damp(r.rightArm.rotation.x, alvoDirX, 11, dt);
    }

    if (r.leftLeg && r.rightLeg) {
      const balancoPerna =
        h === 'animado' || h === 'feliz' || h === 'clicado'
          ? Math.sin(t * 8.5) * 0.15
          : Math.sin(t * 2.2) * 0.02;
      r.leftLeg.rotation.x = damp(r.leftLeg.rotation.x, balancoPerna, 11, dt);
      r.rightLeg.rotation.x = damp(r.rightLeg.rotation.x, -balancoPerna, 11, dt);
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