// Caminho: frontend/src/features/mascote/components/core/tipos/MascoteEstado.ts

export const MASCOTE_HUMORES = [
  'doidao',
  'digitando',
  'morgado',
  'dormindo',
  'susto',
  'clicado',
  'tonto',
  'zonzo',
  'feliz',
  'animado',
  'bravo',
  'triste',
  'surpreso',
  'pensando',
] as const;

export type MascoteHumor = (typeof MASCOTE_HUMORES)[number];

export type MascoteRajadaTipo =
  | 'poof'
  | 'coracoes'
  | 'faiscas'
  | 'confete'
  | 'raiva';

export interface MascoteOlhar {
  x: number;
  y: number;
}

/**
 * Estado abstrato de animação compartilhado pelo Core.
 * Cada personagem interpreta esse estado de acordo com sua própria estrutura visual.
 */
export type MascoteAnimacaoAbstrata =
  | 'ocioso'
  | 'digitando'
  | 'falando'
  | 'alegre'
  | 'animado'
  | 'atento'
  | 'surpresa'
  | 'irritado'
  | 'cansado'
  | 'dormindo'
  | 'tonto'
  | 'pensando'
  | 'transformando';

export type MascoteArrasteEstilo = 'bater' | 'voar';

export interface MascoteArrasteFrame {
  ativo: boolean;
  vx: number;
  vy: number;
  rapidez: number;
  peso: number;
  fase: number;
  pouso: number;
  achatarPouso: number;
  subindo: number;
  descendo: number;
  intensidade: number;
  estilo: MascoteArrasteEstilo;
}

/**
 * Contexto opcional da IA/persona sem acoplamento com anatomia ou rede.
 */
export interface MascoteIaContexto {
  personagemId?: string;
  estiloIa?: string;
  humoresPreferidos?: readonly MascoteHumor[];
  formaAtiva?: string;
}

/**
 * Capacidades opcionais declaradas por um personagem ou adaptador.
 * A ausência de qualquer capacidade não deve gerar erro no Core.
 */
export interface MascoteCapacidades {
  expressao?: boolean;
  olhar?: boolean;
  fala?: boolean;
  movimento?: boolean;
  piscar?: boolean;
  transformacoes?: boolean;
  arraste?: boolean;
  efeitos?: boolean;
}

/**
 * Estado comportamental compartilhado do mascote.
 */
export interface MascoteEstado {
  personagemId?: string;
  humor: MascoteHumor;
  falando: boolean;
  olhar: MascoteOlhar;
  forma?: string;
  animacao: MascoteAnimacaoAbstrata;
  atento: boolean;
  energia: number;
  iaContexto?: MascoteIaContexto;
}