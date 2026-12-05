// frontend\src\features\mascote\types\mascote.ts
import { GOKU_FORMAS, type GokuFormaId } from '../personagens/goku/config';
import { FREEZA_FORMAS, type FreezaFormaId } from '../personagens/freeza/config';
import { SANGUINIUS_FORMAS, type SanguiniusFormaId } from '../personagens/sanguinius/config';

export {
  GOKU_FORMAS,
  type GokuFormaId,
  FREEZA_FORMAS,
  type FreezaFormaId,
  SANGUINIUS_FORMAS,
  type SanguiniusFormaId,
};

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

export type MascotePrioridade = 'baixa' | 'normal' | 'alta' | 'critica';

export type MascoteCategoriaEvento =
  | 'suporte'
  | 'alerta_fiscal'
  | 'clima'
  | 'sistema'
  | 'social'
  | (string & {});

export type MascoteOrigemMensagem = 'ia' | 'sistema' | 'usuario' | 'cache' | 'fallback';

export interface MascoteMensagemEntrada {
  texto: string;
  humor?: MascoteHumor | undefined;
  duracaoMs?: number | undefined;
  prioridade?: MascotePrioridade | undefined;
  chaveDeduplicacao?: string | undefined;
  cooldownMs?: number | undefined;
  url?: string | undefined;
  rotuloLink?: string | undefined;
  tag?: string | undefined;
  origem?: MascoteOrigemMensagem | undefined;
  ia?: boolean | undefined;
}

export interface MascoteMensagem {
  id: number;
  texto: string;
  humor: MascoteHumor;
  duracaoMs: number;
  prioridade: MascotePrioridade;
  chaveDeduplicacao?: string | undefined;
  url?: string | undefined;
  rotuloLink?: string | undefined;
  tag?: string | undefined;
  origem?: MascoteOrigemMensagem | undefined;
  ia?: boolean | undefined;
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
  | 'sanguinius'
  | (string & {});

export interface MascoteFormaMeta {
  id: string;
  nome: string;
  falaSubir?: string;
  falaDescer?: string;
  corAura?: string;
}

export interface MascotePersonagem {
  id: MascotePersonagemId;
  nome: string;
  titulo: string;
  descricao: string;
  glbUrl?: string;
  formas?: readonly MascoteFormaMeta[];
}

export interface MascoteCatalogoIaItem {
  id: MascotePersonagemId;
  nome: string;
  titulo: string;
  estiloIa: string;
  humoresPreferidos: readonly MascoteHumor[];
  bordoes: readonly string[];
  efeitoAmbiente: string;
  formas: Array<{ id: string; nome: string }>;
}

export interface MascotePosicao {
  x: number;
  y: number;
}

export interface MascotePrefs {
  ativo: boolean;
  minimizado: boolean;
  personagem: MascotePersonagemId;
  formasPorPersonagem?: Record<string, string>;
  formaGoku?: GokuFormaId | string;
  formaFreeza?: FreezaFormaId | string;
  formaSanguinius?: SanguiniusFormaId | string;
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