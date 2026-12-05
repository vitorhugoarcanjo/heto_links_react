// Caminho: frontend/src/features/mascote/personagens/sanguinius/rig.ts
import type { ConfigRig, Graus, PoseRig } from '../glb/tiposRig';

const { sin, abs, min, max, exp, PI } = Math;

/** Espelha o lado esquerdo no direito */
const espelhar = ([x, y, z]: Graus): Graus => [x, -y, -z];

interface Corpo {
  asa: Graus;
  braco: Graus;
  antebraco: Graus;
  tronco?: Graus;
  cabeca?: Graus;
  pernaE?: Graus;
  pernaD?: Graus;
}

const corpo = (c: Corpo, extra: Omit<PoseRig, 'ossos'> = {}): PoseRig => ({
  ...extra,
  ossos: {
    asa_E: c.asa,
    asa_D: espelhar(c.asa),
    braco_E: c.braco,
    braco_D: espelhar(c.braco),
    antebraco_E: c.antebraco,
    antebraco_D: espelhar(c.antebraco),
    tronco: c.tronco ?? [0, 0, 0],
    cabeca: c.cabeca ?? [0, 0, 0],
    perna_E: c.pernaE ?? [0, 0, 0],
    perna_D: c.pernaD ?? [0, 0, 0],
  },
});

/** Sobe rápido e volta devagar: dá peso aos golpes */
const impacto = (s: number) => min(1, s * 7) * exp(-max(0, s - 0.15) * 3);

// Braços têm giro limitado de propósito: a malha é única e estica com ângulos grandes
export const SANGUINIUS_RIG: ConfigRig = {
  altura: 2.35,
  baseY: -1.02,
  ossoCabeca: 'cabeca',
  // giro e inclinação do corpo ao arrastar (radianos); diminua se o canvas cortar as asas
  arraste: { giroMax: 1.35, inclinacaoMax: 0.55 },
  humores: {
    clicado: 'clique',
    feliz: 'feliz',
    animado: 'voo',
    bravo: 'bravo',
    doidao: 'ataque',
    surpreso: 'susto',
    susto: 'susto',
    triste: 'triste',
    morgado: 'triste',
    dormindo: 'dormindo',
    tonto: 'tonto',
    zonzo: 'tonto',
    pensando: 'pensando',
    digitando: 'foco',
  },
  poses: {
    idle: ({ t }) => {
      const r = sin(t * 2);
      // de tempos em tempos sacode as asas
      const ciclo = t % 7;
      const sacode = ciclo < 1 ? sin(ciclo * PI) * sin(ciclo * 20) : 0;
      return corpo(
        {
          asa: [0, 7 * r + 14 * sacode, 3 * r],
          braco: [1.5 * r, 0, 2 * r],
          antebraco: [-2 * r, 0, 0],
          tronco: [1.5 * r, 3 * sin(t * 0.6), 0],
          cabeca: [r, 7 * sin(t * 0.5), 0],
        },
        { altura: 0.015 * r }
      );
    },
    foco: ({ t }) =>
      corpo(
        {
          asa: [0, -5 + 3 * sin(t * 3), -2],
          braco: [-6 + 3 * sin(t * 10), 0, 3],
          antebraco: [-8 - 4 * sin(t * 10), 0, 0],
          tronco: [5, 0, 0],
          cabeca: [8 + 2 * sin(t * 5), 0, 0],
        },
        { altura: 0.008 * sin(t * 5) }
      ),
    pensando: ({ t }) =>
      corpo({
        asa: [0, -8 + 3 * sin(t), -3],
        braco: [-4, 0, 2],
        antebraco: [-6, 0, 0],
        tronco: [0, 7 * sin(t * 0.8), 0],
        cabeca: [-6, 10 * sin(t * 0.8), 12],
      }),
    clique: ({ desde }) => {
      const f = impacto(desde);
      const bate = sin(desde * 22) * exp(-desde * 2);
      return corpo(
        {
          asa: [0, 38 * bate, 14 * f],
          braco: [-12 * f, 0, 8 * f],
          antebraco: [-14 * f, 0, 0],
          cabeca: [-14 * f, 0, 0],
          tronco: [-6 * f, 0, 0],
        },
        { altura: 0.16 * f, esticar: 0.07 * f }
      );
    },
    feliz: ({ t }) => {
      const passo = sin(t * 7);
      return corpo(
        {
          asa: [0, 24 * sin(t * 14), 10],
          braco: [-7 + 5 * passo, 0, 10],
          antebraco: [-12, 0, 0],
          tronco: [0, 10 * passo, 4 * passo],
          cabeca: [-5, 0, 10 * passo],
          pernaE: [14 * max(passo, 0), 0, 0],
          pernaD: [14 * max(-passo, 0), 0, 0],
        },
        { altura: 0.09 * abs(passo), inclinacao: 0.05 * passo, esticar: 0.03 * abs(passo) }
      );
    },
    voo: ({ t }) => {
      const bate = sin(t * 9);
      return corpo(
        {
          asa: [0, 34 * bate, 12 + 12 * bate],
          braco: [6, 0, 9],
          antebraco: [-8, 0, 0],
          tronco: [7, 0, 0],
          cabeca: [-9, 0, 0],
          pernaE: [16, 0, 0],
          pernaD: [9, 0, 0],
        },
        { altura: 0.15 - 0.04 * bate }
      );
    },
    ataque: ({ desde }) => {
      const s = desde % 1.1;
      const preparo = s < 0.3 ? sin((s / 0.3) * PI * 0.5) : 0;
      const golpe = s >= 0.3 ? impacto(s - 0.3) : 0;
      return corpo(
        {
          asa: [0, -12 * preparo + 40 * golpe, 16 * golpe],
          braco: [14 * preparo - 28 * golpe, 0, 9 * golpe],
          antebraco: [6 * preparo - 16 * golpe, 0, 0],
          tronco: [-8 * preparo + 16 * golpe, 0, 0],
          cabeca: [8 * golpe, 0, 0],
          pernaE: [-12 * golpe, 0, 0],
        },
        { altura: -0.04 * preparo + 0.07 * golpe, esticar: -0.04 * preparo + 0.05 * golpe }
      );
    },
    bravo: ({ t }) =>
      corpo(
        {
          asa: [0, -16 + 7 * sin(t * 28), 15],
          braco: [-11 + 2 * sin(t * 34), 0, 7],
          antebraco: [-14, 0, 0],
          tronco: [11, 3 * sin(t * 30), 0],
          cabeca: [11, 4 * sin(t * 24), 0],
        },
        { tremor: 0.014 * sin(t * 45) }
      ),
    susto: ({ desde }) => {
      const f = impacto(desde);
      return corpo(
        {
          asa: [0, 20 + 16 * f, 16],
          braco: [6, 0, 10],
          antebraco: [-5, 0, 0],
          tronco: [-10, 0, 0],
          cabeca: [-14, 0, 0],
        },
        { altura: 0.12 * f, esticar: 0.06 * f }
      );
    },
    triste: ({ t }) =>
      corpo(
        {
          asa: [0, -13 + 2 * sin(t), -10],
          braco: [5, 0, -2],
          antebraco: [0, 0, 0],
          tronco: [11 + 1.5 * sin(t * 1.4), 0, 0],
          cabeca: [22, 7 * sin(t * 0.9), 0],
        },
        { altura: -0.03 }
      ),
    dormindo: ({ t }) =>
      corpo(
        {
          asa: [0, -16, -12 + 2 * sin(t)],
          braco: [3, 0, -2],
          antebraco: [0, 0, 0],
          tronco: [8 + 3 * sin(t), 0, 0],
          cabeca: [24 + 3 * sin(t), 0, 9],
        },
        { altura: -0.035 + 0.012 * sin(t) }
      ),
    tonto: ({ t }) =>
      corpo(
        {
          asa: [0, 12 * sin(t * 5), 8 * sin(t * 3)],
          braco: [6 * sin(t * 4), 0, 7],
          antebraco: [-6, 0, 0],
          tronco: [7 * sin(t * 4), 0, 9 * sin(t * 3)],
          cabeca: [12 * sin(t * 6), 18 * sin(t * 4), 16 * sin(t * 5)],
        },
        { inclinacao: 0.14 * sin(t * 4) }
      ),
    /**
     * Arraste (usada pelo motor enquanto o boneco é segurado e movido).
     * vy < 0 = subindo (bate forte, pernas soltas); vy > 0 = descendo (asas abertas, planando).
     * A virada e a inclinação do corpo para os lados são feitas pelo motor, com vx.
     * `fase` é acumulada pelo motor: a velocidade muda o ritmo sem dar salto.
     */
    arrastar: ({ fase, vx, vy, velocidade }) => {
      const subindo = max(0, -vy);
      const descendo = max(0, vy);
      const bate = sin(fase);
      // batida limitada (~40°) por causa da malha única; ao planar quase não bate
      const amplitude = (26 + 14 * velocidade) * (1 - 0.8 * descendo);
      // asas abrem mais quando planam
      const abertura = 12 + 18 * descendo + 8 * subindo * bate;
      // pernas soltas, balançando com atraso em relação às asas
      const solta = sin(fase - 1.1);
      return corpo(
        {
          asa: [0, amplitude * bate, abertura],
          braco: [4 + 4 * subindo, 0, 9 + 6 * descendo],
          antebraco: [-8, 0, 0],
          tronco: [6 + 10 * velocidade, 0, 0],
          cabeca: [-8, 0, -6 * vx],
          pernaE: [12 + 10 * subindo * solta + 6 * velocidade, 0, 0],
          pernaD: [8 + 10 * subindo * -solta + 6 * velocidade, 0, 0],
        },
        {
          altura: 0.13 - 0.04 * bate * (1 - descendo),
          esticar: 0.03 * subindo - 0.02 * descendo,
        }
      );
    },
  },
};
