// Caminho: frontend/src/features/mascote/types/mascote.ts
import {
  MASCOTE_HUMORES,
  type MascoteHumor,
  type MascoteRajadaTipo,
} from '../components/core/tipos/MascoteEstado';

export {
  MASCOTE_HUMORES,
  type MascoteHumor,
  type MascoteRajadaTipo,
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

export interface MascoteRajada {
  id: number;
  tipo: MascoteRajadaTipo;
}

export type MascotePrioridade =
  | 'baixa'
  | 'normal'
  | 'alta'
  | 'critica';

export type MascoteModoBalao = 'inteligente' | 'fixo';

export type MascoteCategoriaEvento =
  | 'suporte'
  | 'alerta_fiscal'
  | 'clima'
  | 'sistema'
  | 'social'
  | (string & {});

export type MascoteOrigemMensagem =
  | 'ia'
  | 'sistema'
  | 'usuario'
  | 'cache'
  | 'fallback';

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

export type MascotePersonagemId = string;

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
  icone?: string;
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
  modoBalao: MascoteModoBalao;
  personagem: MascotePersonagemId;
  formasPorPersonagem?: Record<string, string>;
  posicao: MascotePosicao | null;
}