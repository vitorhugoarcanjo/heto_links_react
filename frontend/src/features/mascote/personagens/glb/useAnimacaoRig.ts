// Caminho: frontend/src/features/mascote/personagens/glb/useAnimacaoRig.ts
import { useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, type Group, type Object3D } from 'three';
import type { MascoteHumor } from '../../types/mascote';
import type { ConfigRig, RefMovimento } from './tiposRig';

export interface UseAnimacaoRigParams {
  modelo: Object3D;
  raizRef: RefObject<Group | null>;
  config: ConfigRig;
  humor: MascoteHumor;
  falando: boolean;
  olhar: { x: number; y: number };
  forma: string;
  velocidade: number;
  /** Movimento do arraste. Sem ele (ou sem pose "arrastar" no rig), nada muda */
  movimento?: RefMovimento;
}

const DURACAO_TRANSFORMACAO = 1;
const DURACAO_POUSO = 0.55;
const GIRO_MAX_PADRAO = 1.35;
const INCLINACAO_MAX_PADRAO = 0.55;
/** Batidas por segundo: parado segurando -> arraste rápido */
const BATIDA_MIN_HZ = 2.5;
const BATIDA_EXTRA_HZ = 4.5;
/** Suavização dos ossos (1/s). No arraste é bem maior: senão o filtro engole a batida das asas */
const SUAVIZACAO_OSSOS = 16;
const SUAVIZACAO_OSSOS_ARRASTE = 60;

const limitar = (v: number) => Math.max(-1, Math.min(1, v));
/** Curva que reage já com pouco movimento e satura suave (0.6 < 1 = giro mais rápido no começo) */
const curva = (v: number) => Math.sign(v) * Math.pow(Math.abs(limitar(v)), 0.6);

/** Único dono da animação do modelo: poses por humor, olhar, fala, transformação e arraste */
export function useAnimacaoRig(params: UseAnimacaoRigParams): void {
  const vivo = useRef(params);
  vivo.current = params;

  const ossos = useMemo(() => {
    const mapa = new Map<string, { osso: Object3D; x: number; y: number; z: number }>();
    params.modelo.traverse((osso) => {
      if (!(osso as { isBone?: boolean }).isBone) return;
      const { x, y, z } = osso.rotation;
      mapa.set(osso.name, { osso, x, y, z });
    });
    return mapa;
  }, [params.modelo]);

  const estado = useRef({
    nome: 'idle',
    inicio: 0,
    relogio: 0,
    transformando: 0,
    forma: params.forma,
    arrastando: false,
    pouso: 0,
    vx: 0,
    vy: 0,
    fase: 0,
  });

  useFrame((_, rawDelta) => {
    const {
      raizRef,
      config,
      humor,
      falando,
      olhar,
      forma,
      velocidade: ritmo,
      movimento,
    } = vivo.current;
    const raiz = raizRef.current;
    if (!raiz) return;

    const dt = Math.min(rawDelta, 0.05);
    const e = estado.current;
    e.relogio += dt * ritmo;
    const t = e.relogio;

    // arraste ativo tem prioridade sobre o humor, mas só se o rig tem a pose "arrastar"
    const mov = movimento?.current;
    const arrastando = Boolean(mov?.ativo) && Boolean(config.poses.arrastar);
    if (arrastando !== e.arrastando) {
      e.arrastando = arrastando;
      if (!arrastando) e.pouso = DURACAO_POUSO;
    }

    // suaviza de novo aqui: ao soltar, o giro e a inclinação voltam devagar ao centro
    const suaveMov = 1 - Math.exp(-10 * dt);
    e.vx = MathUtils.lerp(e.vx, arrastando && mov ? mov.vx : 0, suaveMov);
    e.vy = MathUtils.lerp(e.vy, arrastando && mov ? mov.vy : 0, suaveMov);
    const rapidez = Math.min(1, Math.hypot(e.vx, e.vy));
    if (arrastando) {
      // fase acumulada: mudar a velocidade muda só o ritmo, nunca dá salto na pose
      e.fase += dt * ritmo * Math.PI * 2 * (BATIDA_MIN_HZ + BATIDA_EXTRA_HZ * rapidez);
    }

    const pedido = arrastando ? 'arrastar' : (config.humores[humor] ?? 'idle');
    const nome = config.poses[pedido] ? pedido : 'idle';
    if (nome !== e.nome) {
      e.nome = nome;
      e.inicio = t;
    }
    if (forma !== e.forma) {
      e.forma = forma;
      e.transformando = DURACAO_TRANSFORMACAO;
    }

    const pose = (config.poses[nome] ?? config.poses.idle)({
      t,
      desde: t - e.inicio,
      vx: e.vx,
      vy: e.vy,
      velocidade: rapidez,
      fase: e.fase,
    });
    const suave = 1 - Math.exp(-16 * dt);
    const suaveOssos =
      1 - Math.exp(-(arrastando ? SUAVIZACAO_OSSOS_ARRASTE : SUAVIZACAO_OSSOS) * dt);

    e.transformando = Math.max(0, e.transformando - dt);
    const ativo = e.transformando > 0;
    const p = 1 - e.transformando / DURACAO_TRANSFORMACAO;
    const forca = ativo ? Math.sin(p * Math.PI) : 0;
    const giro = ativo ? (1 - Math.pow(1 - p, 3)) * Math.PI * 2 : 0;

    // pouso: achata e estica de volta, só depois de soltar
    e.pouso = Math.max(0, e.pouso - dt);
    const progPouso = 1 - e.pouso / DURACAO_POUSO;
    const pouso = e.pouso > 0 ? -0.14 * Math.sin(progPouso * Math.PI * 2) * (1 - progPouso) : 0;

    const olharX = MathUtils.clamp(olhar.x, -1, 1);
    const olharY = MathUtils.clamp(olhar.y, -1, 1);

    ossos.forEach(({ osso, x, y, z }, chave) => {
      const [gx, gy, gz] = pose.ossos[chave] ?? [0, 0, 0];
      let ax = MathUtils.degToRad(gx);
      let ay = MathUtils.degToRad(gy);
      const az = MathUtils.degToRad(gz);

      // olhar.y negativo = mouse acima; rotação X negativa = rosto para cima
      if (chave === config.ossoCabeca) {
        ax += olharY * 0.35 + (falando ? Math.sin(t * 13) * 0.07 : 0);
        ay += olharX * 0.5;
      } else if (chave === config.ossoTronco) {
        // o tronco acompanha só um pouco, para o pescoço não torcer sozinho
        ax += olharY * 0.05;
        ay += olharX * 0.08;
      }

      osso.rotation.x = MathUtils.lerp(osso.rotation.x, x + ax, suaveOssos);
      osso.rotation.y = MathUtils.lerp(osso.rotation.y, y + ay, suaveOssos);
      osso.rotation.z = MathUtils.lerp(osso.rotation.z, z + az, suaveOssos);
    });

    // o corpo não gira com o mouse: só na transformação e na direção do arraste.
    // Y positivo vira o rosto para a direita; Z negativo inclina o topo para a direita.
    const giroMax = config.arraste?.giroMax ?? GIRO_MAX_PADRAO;
    const inclinacaoMax = config.arraste?.inclinacaoMax ?? INCLINACAO_MAX_PADRAO;
    raiz.rotation.y = giro + curva(e.vx) * giroMax;
    raiz.rotation.z = MathUtils.lerp(
      raiz.rotation.z,
      (pose.inclinacao ?? 0) - curva(e.vx) * inclinacaoMax,
      suave
    );
    raiz.position.y = MathUtils.lerp(raiz.position.y, pose.altura ?? 0, suave) + forca * 0.03;
    raiz.position.x = pose.tremor ?? 0;

    const esticar = 1 + (pose.esticar ?? 0) + forca * 0.06 + pouso;
    raiz.scale.set(2 - esticar, esticar, 2 - esticar);
  });
}
