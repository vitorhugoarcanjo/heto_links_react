// Caminho: frontend/src/features/mascote/components/core/hooks/useMascoteAnimacao.ts
import { useContext, useEffect, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ContextoArraste } from '../../rig/contextoArraste';
import { normalizarCapacidades } from '../MascoteController';
import type { MascoteController } from '../tipos/MascoteControllerTypes';
import type {
  MascoteArrasteFrame,
  MascoteCapacidades,
  MascoteEstado,
} from '../tipos/MascoteEstado';
import type { MascoteEvento } from '../tipos/MascoteEventos';

function damp(
  current: number,
  target: number,
  speed: number,
  dt: number
): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-speed * dt));
}

const DURACAO_POUSO = 0.55;
const limitar = (v: number) => Math.max(-1, Math.min(1, v));
const curva = (v: number) =>
  Math.sign(v) * Math.pow(Math.abs(limitar(v)), 0.6);

export interface UseMascoteAnimacaoParams {
  estado: MascoteEstado;
  capacidades?: MascoteCapacidades;
  raizRef?: RefObject<THREE.Group | null>;
  controller?: MascoteController | null;
  extraControllersRef?: RefObject<Set<MascoteController>>;
  escalaBase?: number;
  posicaoBaseY?: number;
  aplicarCinematicaNaRaiz?: boolean;
  onEvento?: (evento: MascoteEvento) => void;
}

/**
 * Motor genérico de cinemática e ciclo de animação do Mascote Core.
 * Não referencia ossos, membros, rosto ou geometrias de personagem.
 */
export function useMascoteAnimacao({
  estado,
  capacidades,
  raizRef,
  controller,
  extraControllersRef,
  escalaBase = 1,
  posicaoBaseY = 0,
  aplicarCinematicaNaRaiz = true,
  onEvento,
}: UseMascoteAnimacaoParams): void {
  const arrasteCtx = useContext(ContextoArraste);

  const estadoRef = useRef(estado);
  const capacidadesRef = useRef(normalizarCapacidades(capacidades));
  const arrasteCtxRef = useRef(arrasteCtx);
  const controllerRef = useRef(controller ?? null);
  const onEventoRef = useRef(onEvento);
  const escalaBaseRef = useRef(escalaBase);
  const posicaoBaseYRef = useRef(posicaoBaseY);
  const aplicarNaRaizRef = useRef(aplicarCinematicaNaRaiz);

  const anteriorRef = useRef({
    humor: estado.humor,
    forma: estado.forma,
    falando: estado.falando,
    atento: estado.atento,
  });

  useEffect(() => {
    estadoRef.current = estado;
    controllerRef.current?.atualizarEstado(estado);
    if (extraControllersRef) {
      for (const ctrl of extraControllersRef.current) {
        ctrl.atualizarEstado(estado);
      }
    }

    const ant = anteriorRef.current;
    const emitir = (ev: MascoteEvento) => {
      controllerRef.current?.executarEvento?.(ev);
      if (extraControllersRef) {
        for (const ctrl of extraControllersRef.current) {
          ctrl.executarEvento?.(ev);
        }
      }
      onEventoRef.current?.(ev);
    };

    if (ant.humor !== estado.humor) {
      emitir({
        tipo: 'humor:alterado',
        anterior: ant.humor,
        atual: estado.humor,
      });
    }
    if (ant.forma !== estado.forma) {
      emitir({
        tipo: 'forma:alterada',
        anterior: ant.forma,
        atual: estado.forma,
      });
    }
    if (ant.falando !== estado.falando) {
      emitir(
        estado.falando
          ? { tipo: 'fala:inicio', humor: estado.humor }
          : { tipo: 'fala:fim' }
      );
    }
    if (ant.atento !== estado.atento) {
      emitir({
        tipo: 'atencao:alterada',
        atento: estado.atento,
      });
    }

    anteriorRef.current = {
      humor: estado.humor,
      forma: estado.forma,
      falando: estado.falando,
      atento: estado.atento,
    };
  }, [estado, extraControllersRef]);

  useEffect(() => {
    capacidadesRef.current = normalizarCapacidades(capacidades);
  }, [capacidades]);

  useEffect(() => {
    arrasteCtxRef.current = arrasteCtx;
  }, [arrasteCtx]);

  useEffect(() => {
    controllerRef.current = controller ?? null;
    if (controller) {
      controller.atualizarEstado(estadoRef.current);
    }
  }, [controller]);

  useEffect(() => {
    onEventoRef.current = onEvento;
  }, [onEvento]);

  useEffect(() => {
    escalaBaseRef.current = escalaBase;
  }, [escalaBase]);

  useEffect(() => {
    posicaoBaseYRef.current = posicaoBaseY;
  }, [posicaoBaseY]);

  useEffect(() => {
    aplicarNaRaizRef.current = aplicarCinematicaNaRaiz;
  }, [aplicarCinematicaNaRaiz]);

  const estadoMovimentoRef = useRef({
    ativo: false,
    vx: 0,
    vy: 0,
    fase: 0,
    peso: 0,
    pouso: 0,
    posX: 0,
    posY: posicaoBaseY,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
    escala: escalaBase,
  });

  useFrame((state, rawDelta) => {
    const dt = Math.min(Math.max(rawDelta, 0), 0.05);
    const t = state.clock.elapsedTime;
    const est = estadoRef.current;
    const caps = capacidadesRef.current;
    const m = estadoMovimentoRef.current;

    const cfgArraste = caps.arraste ? arrasteCtxRef.current : null;
    const mov = cfgArraste?.movimento.current;
    const intens = cfgArraste?.intensidade ?? 1;
    const estilo = cfgArraste?.estilo ?? 'bater';
    const arrastando = Boolean(mov?.ativo);

    if (arrastando !== m.ativo) {
      m.ativo = arrastando;
      if (!arrastando) m.pouso = DURACAO_POUSO;
    }

    const kMov = 1 - Math.exp(-10 * dt);
    m.vx += ((arrastando && mov ? mov.vx : 0) - m.vx) * kMov;
    m.vy += ((arrastando && mov ? mov.vy : 0) - m.vy) * kMov;
    m.peso += ((arrastando ? 1 : 0) - m.peso) * (1 - Math.exp(-12 * dt));

    const rapidez = Math.min(1, Math.hypot(m.vx, m.vy));
    if (arrastando) {
      const hz = estilo === 'voar' ? 1.5 + 2 * rapidez : 2 + 4 * rapidez;
      m.fase += dt * Math.PI * 2 * hz;
    }

    m.pouso = Math.max(0, m.pouso - dt);
    const peso = m.peso;
    const subindo = Math.max(0, -m.vy);
    const descendo = Math.max(0, m.vy);
    const progPouso = 1 - m.pouso / DURACAO_POUSO;
    const achatarPouso =
      m.pouso > 0
        ? -0.12 * Math.sin(progPouso * Math.PI * 2) * (1 - progPouso) * intens
        : 0;

    let alturaExtra = 0;
    let inclinacaoZ = 0;
    let tremorX = 0;
    let escalaAlvo = 1;

    if (caps.movimento) {
      switch (est.humor) {
        case 'feliz':
          alturaExtra = Math.abs(Math.sin(t * 5.5)) * 0.065 * est.energia;
          inclinacaoZ = Math.sin(t * 5.5) * 0.055;
          break;
        case 'animado':
          alturaExtra = Math.abs(Math.sin(t * 8.5)) * 0.085 * est.energia;
          inclinacaoZ = Math.cos(t * 8.5) * 0.09;
          break;
        case 'clicado':
          alturaExtra = Math.abs(Math.sin(t * 11)) * 0.075;
          break;
        case 'doidao':
          tremorX = Math.sin(t * 48) * 0.02;
          inclinacaoZ = Math.cos(t * 24) * 0.1;
          escalaAlvo = 1.02;
          break;
        case 'bravo':
          tremorX = Math.sin(t * 36) * 0.015;
          inclinacaoZ = -0.035;
          escalaAlvo = 1.02;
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
          escalaAlvo = 1.03;
          break;
        case 'pensando':
          inclinacaoZ = -0.055;
          break;
        default:
          break;
      }
    }

    const ordemRotacao: 'XYZ' | 'ZYX' = estilo === 'voar' ? 'ZYX' : 'XYZ';
    const respiracao = caps.movimento ? Math.sin(t * 2.2) * 0.008 : 0;
    const bobVoo =
      estilo === 'voar'
        ? 0.03 * Math.sin(m.fase) * (1 - 0.5 * rapidez)
        : -0.04 * Math.sin(m.fase) * (1 - descendo);

    m.posY = damp(
      m.posY,
      posicaoBaseYRef.current +
        alturaExtra +
        respiracao +
        peso * (0.12 + bobVoo) * intens,
      11,
      dt
    );
    m.posX = damp(m.posX, tremorX, 24, dt);

    const inclinaMax = estilo === 'voar' ? 1.25 : 0.5;
    m.rotZ = damp(
      m.rotZ,
      inclinacaoZ * (1 - peso) - curva(m.vx) * inclinaMax * intens,
      9,
      dt
    );

    const olharX = caps.olhar ? est.olhar.x : 0;
    const giroY =
      est.humor === 'tonto' || est.humor === 'zonzo'
        ? Math.sin(t * 8) * 0.25
        : olharX * 0.08;
    const giroMax = estilo === 'voar' ? 1.0 : 0.9;
    m.rotY = damp(
      m.rotY,
      giroY * (1 - peso) + curva(m.vx) * giroMax * intens,
      12,
      dt
    );

    const pitch =
      estilo === 'voar'
        ? 0.15 * rapidez + 0.5 * descendo - 0.25 * subindo
        : 0.1 * descendo - 0.05 * subindo;
    m.rotX = damp(m.rotX, peso * pitch * intens, 9, dt);

    const baseEscala = escalaBaseRef.current;
    m.escala = damp(m.escala, escalaAlvo * baseEscala, 10, dt);

    const escalaX = m.escala * (1 - achatarPouso);
    const escalaY = m.escala * (1 + achatarPouso);
    const escalaZ = m.escala * (1 - achatarPouso);

    const piscando = caps.piscar ? t % 4.3 > 4.18 : false;
    const intensidadeFala =
      caps.fala && est.falando ? Math.abs(Math.sin(t * 19)) : 0;

    if (aplicarNaRaizRef.current && raizRef?.current) {
      const raiz = raizRef.current;
      if (raiz.rotation.order !== ordemRotacao) {
        raiz.rotation.order = ordemRotacao;
      }
      raiz.position.set(m.posX, m.posY, raiz.position.z);
      raiz.rotation.set(m.rotX, m.rotY, m.rotZ);
      raiz.scale.set(escalaX, escalaY, escalaZ);
    }

    const arrasteFrame: MascoteArrasteFrame = {
      ativo: m.ativo,
      vx: m.vx,
      vy: m.vy,
      rapidez,
      peso,
      fase: m.fase,
      pouso: m.pouso,
      achatarPouso,
      subindo,
      descendo,
      intensidade: intens,
      estilo,
    };

    const frameContext = {
      tempo: t,
      dt,
      estado: est,
      capacidades: caps,
      arraste: arrasteFrame,
      cinematica: {
        posicaoX: m.posX,
        posicaoY: m.posY,
        rotacaoX: m.rotX,
        rotacaoY: m.rotY,
        rotacaoZ: m.rotZ,
        escalaX,
        escalaY,
        escalaZ,
        ordemRotacao,
        piscando,
        intensidadeFala,
      },
    };

    controllerRef.current?.atualizarFrame?.(frameContext);
    if (extraControllersRef) {
      for (const ctrl of extraControllersRef.current) {
        ctrl.atualizarFrame?.(frameContext);
      }
    }
  });
}