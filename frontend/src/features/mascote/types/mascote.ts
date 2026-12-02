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

export const GOKU_FORMAS = [
  'base',
  'ssj1',
  'ssj2',
  'ssj3',
  'ssj4',
  'ssg',
  'blue',
  'ui',
] as const;

export type GokuFormaId = (typeof GOKU_FORMAS)[number];

export interface GokuFormaInfo {
  id: GokuFormaId;
  nome: string;
  falaSubir: string;
  falaDescer: string;
  corAura: string;
  corCabelo: string;
  corOlho: string;
}

export const GOKU_FORMAS_INFO: Record<GokuFormaId, GokuFormaInfo> = {
  base: {
    id: 'base',
    nome: 'Base',
    falaSubir: 'Modo Base pronto!',
    falaDescer: 'Voltei pro Base, tranquilão!',
    corAura: 'rgba(249, 115, 22, 0.35)',
    corCabelo: '#0f172a',
    corOlho: '#0f172a',
  },
  ssj1: {
    id: 'ssj1',
    nome: 'Super Saiyajin',
    falaSubir: 'HAAAA! Super Saiyajin ativado! ⚡',
    falaDescer: 'Baixei pra Super Saiyajin!',
    corAura: 'rgba(250, 204, 21, 0.65)',
    corCabelo: '#facc15',
    corOlho: '#16a34a',
  },
  ssj2: {
    id: 'ssj2',
    nome: 'Super Saiyajin 2',
    falaSubir: 'Super Saiyajin 2! Sentiu os raios?! ⚡🔥',
    falaDescer: 'Segurei no SSJ2!',
    corAura: 'rgba(253, 224, 71, 0.85)',
    corCabelo: '#fde047',
    corOlho: '#22c55e',
  },
  ssj3: {
    id: 'ssj3',
    nome: 'Super Saiyajin 3',
    falaSubir: 'ESSE É O SUPER SAIYAJIN 3! 💥',
    falaDescer: 'Desci pro SSJ3!',
    corAura: 'rgba(245, 158, 11, 0.9)',
    corCabelo: '#fbbf24',
    corOlho: '#15803d',
  },
  ssj4: {
    id: 'ssj4',
    nome: 'Super Saiyajin 4',
    falaSubir: 'Super Saiyajin 4! Poder primal liberado! 🔥',
    falaDescer: 'Voltei pro SSJ4!',
    corAura: 'rgba(239, 68, 68, 0.8)',
    corCabelo: '#1e1b4b',
    corOlho: '#facc15',
  },
  ssg: {
    id: 'ssg',
    nome: 'Super Saiyajin Deus',
    falaSubir: 'Super Saiyajin Deus! Ki divino aceso! ✨🔥',
    falaDescer: 'Retornei ao Super Saiyajin Deus!',
    corAura: 'rgba(244, 63, 94, 0.85)',
    corCabelo: '#fb7185',
    corOlho: '#e11d48',
  },
  blue: {
    id: 'blue',
    nome: 'Super Saiyajin Blue',
    falaSubir: 'Super Saiyajin Blue! Calma e poder máximo! 💙⚡',
    falaDescer: 'Desci pro SSJ Blue!',
    corAura: 'rgba(56, 189, 248, 0.9)',
    corCabelo: '#38bdf8',
    corOlho: '#0ea5e9',
  },
  ui: {
    id: 'ui',
    nome: 'Instinto Superior',
    falaSubir: 'INSTINTO SUPERIOR! O corpo age sozinho! 🤍✨',
    falaDescer: 'Saí do Instinto Superior!',
    corAura: 'rgba(226, 232, 240, 0.95)',
    corCabelo: '#e2e8f0',
    corOlho: '#cbd5e1',
  },
};

export const FREEZA_FORMAS = [
  'primeira',
  'segunda',
  'terceira',
  'final',
  'dourado',
] as const;

export type FreezaFormaId = (typeof FREEZA_FORMAS)[number];

export interface FreezaFormaInfo {
  id: FreezaFormaId;
  nome: string;
  falaSubir: string;
  falaDescer: string;
  corAura: string;
  corCorpo: string;
  corDetalhe: string;
  corOlho: string;
}

export const FREEZA_FORMAS_INFO: Record<FreezaFormaId, FreezaFormaInfo> = {
  primeira: {
    id: 'primeira',
    nome: '1ª Forma',
    falaSubir: '1ª Forma ativada! Observe o império!',
    falaDescer: 'Voltei para a 1ª Forma.',
    corAura: 'rgba(192, 132, 252, 0.65)',
    corCorpo: '#f8fafc',
    corDetalhe: '#9333ea',
    corOlho: '#ef4444',
  },
  segunda: {
    id: 'segunda',
    nome: '2ª Forma',
    falaSubir: '2ª Forma! O poder cresceu bastante! 💜',
    falaDescer: 'Desci para a 2ª Forma.',
    corAura: 'rgba(168, 85, 247, 0.78)',
    corCorpo: '#f8fafc',
    corDetalhe: '#a855f7',
    corOlho: '#ef4444',
  },
  terceira: {
    id: 'terceira',
    nome: '3ª Forma',
    falaSubir: '3ª Forma liberada! Agora fica sério! 🔥',
    falaDescer: 'Retornei à 3ª Forma.',
    corAura: 'rgba(232, 121, 249, 0.85)',
    corCorpo: '#e2e8f0',
    corDetalhe: '#9333ea',
    corOlho: '#f97316',
  },
  final: {
    id: 'final',
    nome: 'Forma Final',
    falaSubir: 'Forma Final! Sem piedade nenhuma! 😈',
    falaDescer: 'Segurei na Forma Final.',
    corAura: 'rgba(226, 232, 240, 0.85)',
    corCorpo: '#f8fafc',
    corDetalhe: '#7e22ce',
    corOlho: '#ef4444',
  },
  dourado: {
    id: 'dourado',
    nome: 'Golden Freeza',
    falaSubir: 'GOLDEN FREEZA! O ouro supremo chegou! ✨💛',
    falaDescer: 'Saí do Golden Freeza.',
    corAura: 'rgba(250, 204, 21, 0.92)',
    corCorpo: '#facc15',
    corDetalhe: '#7e22ce',
    corOlho: '#ef4444',
  },
};

export const SANGUINIUS_FORMAS = ['base', 'furia', 'ascensao'] as const;

export type SanguiniusFormaId = (typeof SANGUINIUS_FORMAS)[number];

export interface SanguiniusFormaInfo {
  id: SanguiniusFormaId;
  nome: string;
  falaSubir: string;
  falaDescer: string;
  corAura: string;
  corCabelo: string;
  corOlho: string;
}

export const SANGUINIUS_FORMAS_INFO: Record<SanguiniusFormaId, SanguiniusFormaInfo> = {
  base: {
    id: 'base',
    nome: 'Grande Anjo',
    falaSubir: 'Pela honra de Baal e do Imperador!',
    falaDescer: 'Retornei à postura serena do Grande Anjo.',
    corAura: 'rgba(250, 204, 21, 0.45)',
    corCabelo: '#facc15',
    corOlho: '#dc2626',
  },
  furia: {
    id: 'furia',
    nome: 'Sede de Sangue',
    falaSubir: 'A SEDE DE SANGUE DESPERTOU! CUIDADO!',
    falaDescer: 'Contive a fúria do sangue...',
    corAura: 'rgba(220, 38, 38, 0.88)',
    corCabelo: '#eab308',
    corOlho: '#ef4444',
  },
  ascensao: {
    id: 'ascensao',
    nome: 'Ascensão Dourada',
    falaSubir: 'ASAS ABERTAS! A LUZ DO PRIMARCA BRILHA!',
    falaDescer: 'Desci da Ascensão Dourada.',
    corAura: 'rgba(254, 240, 138, 0.92)',
    corCabelo: '#fef08a',
    corOlho: '#f59e0b',
  },
};

export type MascoteBalaoFormato =
  | 'fala'
  | 'alegre'
  | 'grito'
  | 'nuvem'
  | 'sono'
  | 'raiva'
  | 'triste'
  | 'zonzo';

export type MascoteRajadaTipo = 'poof' | 'coracoes' | 'faiscas' | 'confete' | 'raiva';

export interface MascoteRajada {
  id: number;
  tipo: MascoteRajadaTipo;
}

export interface MascoteMensagemEntrada {
  texto: string;
  humor?: MascoteHumor | undefined;
  duracaoMs?: number | undefined;
}

export interface MascoteMensagem {
  id: number;
  texto: string;
  humor: MascoteHumor;
  duracaoMs: number;
}

export type MascotePersonagemId =
  | 'robo'
  | 'gato'
  | 'dev'
  | 'goku'
  | 'boo'
  | 'freeza'
  | 'faustao'
  | 'fudencio'
  | 'manteiga'
  | 'sanguinius';

export interface MascotePersonagem {
  id: MascotePersonagemId;
  nome: string;
  titulo: string;
  descricao: string;
}

export interface MascotePosicao {
  x: number;
  y: number;
}

export interface MascotePrefs {
  ativo: boolean;
  minimizado: boolean;
  personagem: MascotePersonagemId;
  formaGoku: GokuFormaId;
  formaFreeza: FreezaFormaId;
  formaSanguinius: SanguiniusFormaId;
  posicao: MascotePosicao | null;
}

export const MASCOTE_PERSONAGENS: MascotePersonagem[] = [
  {
    id: 'robo',
    nome: 'HetoBot',
    titulo: 'Robô do Suporte',
    descricao: 'Solta faísca quando você digita ou clica rápido e entra em standby no silêncio.',
  },
  {
    id: 'gato',
    nome: 'Cafézinho',
    titulo: 'Gato de Plantão',
    descricao: 'Orelhas em pé no atendimento, reage a carinho/clique e capota no silêncio.',
  },
  {
    id: 'dev',
    nome: 'Zé do Firebird',
    titulo: 'Analista Raiz',
    descricao: 'Cabelo em pé na correria do SPED e pesca no monitor quando acalma.',
  },
  {
    id: 'goku',
    nome: 'Goku',
    titulo: 'Guerreiro Saiyajin',
    descricao: 'Use Ctrl + Seta pra Cima/Baixo para transformar entre Base, SSJ1..4, Blue e UI.',
  },
  {
    id: 'boo',
    nome: 'Majin Boo',
    titulo: 'Gordo & Elástico',
    descricao: 'Barrigudo, com antena, braços e pernas animadas na tela.',
  },
  {
    id: 'freeza',
    nome: 'Freeza',
    titulo: 'Imperador do Universo',
    descricao: 'Cauda animada, aura de poder e formas da 1ª Forma até o Golden Freeza.',
  },
  {
    id: 'faustao',
    nome: 'Faustão',
    titulo: 'Domingão ao Vivo',
    descricao: 'Olokinho meu! Barrigão do Domingão, camisa estampada e pressão no ao vivo.',
  },
  {
    id: 'fudencio',
    nome: 'Fudêncio',
    titulo: 'Mimimi Punk',
    descricao: 'Cara de criança sem paciência, tachinhas na careca e olheira de plantão.',
  },
  {
    id: 'manteiga',
    nome: 'Manteiguinha',
    titulo: 'Manteiga Derrete',
    descricao: 'Chega na manteiga derrete! Atendimento lisinho, mas não esquenta muito!',
  },
  {
    id: 'sanguinius',
    nome: 'Sanguinius',
    titulo: 'Primarca dos Blood Angels',
    descricao: 'Asas brancas animadas, armadura dourada e formas com Ctrl + Seta pra Cima/Baixo.',
  },
];