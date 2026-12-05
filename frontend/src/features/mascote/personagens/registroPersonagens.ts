// Caminho: frontend/src/features/mascote/personagens/registroPersonagens.ts
import type { ComponentType } from 'react';
import type { RefMovimento } from './glb/tiposRig';
import sanguiniusGlbUrl from './sanguinius/Sanguinius.glb?url';
import type {
  MascoteHumor,
  MascotePersonagemId,
  MascoteRajadaTipo,
} from '../types/mascote';
import { BOO_EFEITOS, BOO_PERFIL_IA } from './boo/config';
import { Boo3D } from './boo/Boo3D';
import { DEV_EFEITOS, DEV_PERFIL_IA } from './dev/config';
import { Dev3D } from './dev/Dev3D';
import { FAUSTAO_EFEITOS, FAUSTAO_PERFIL_IA } from './faustao/config';
import { Faustao3D } from './faustao/Faustao3D';
import {
  FREEZA_EFEITOS,
  FREEZA_FORMAS,
  FREEZA_FORMAS_CONFIG,
  FREEZA_PERFIL_IA,
  type FreezaFormaId,
} from './freeza/config';
import { Freeza3D } from './freeza/Freeza3D';
import { FUDENCIO_EFEITOS, FUDENCIO_PERFIL_IA } from './fudencio/config';
import { Fudencio3D } from './fudencio/Fudencio3D';
import { GATO_EFEITOS, GATO_PERFIL_IA } from './gato/config';
import { Gato3D } from './gato/Gato3D';
import {
  GOKU_FORMAS,
  GOKU_FORMAS_CONFIG,
  type GokuFormaId,
} from './goku/config';
import { Goku3D } from './goku/Goku3D';
import { MANTEIGA_EFEITOS, MANTEIGA_PERFIL_IA } from './manteiga/config';
import { Manteiga3D } from './manteiga/Manteiga3D';
import { ROBO_EFEITOS, ROBO_PERFIL_IA } from './robo/config';
import { Robo3D } from './robo/Robo3D';
import {
  SANGUINIUS_EFEITOS,
  SANGUINIUS_FORMAS,
  SANGUINIUS_FORMAS_CONFIG,
  SANGUINIUS_PERFIL_IA,
  type SanguiniusFormaId,
} from './sanguinius/config';
import { Sanguinius3D } from './sanguinius/Sanguinius3D';

export interface MascotePersonagem3DProps {
  humor: MascoteHumor;
  forma?: string;
  falando?: boolean;
  olhar: { x: number; y: number };
  glbUrl?: string;
  /** Movimento do arraste (ref, sem re-render). Opcional: bonecos antigos ignoram. */
  movimento?: RefMovimento;
}

export interface FormaPersonagemConfig {
  id: string;
  nome: string;
  falaSubir: string;
  falaDescer: string;
  corAura: string;
  rajadaSubir: MascoteRajadaTipo;
  rajadaDescer: MascoteRajadaTipo;
}

export interface DefinicaoPersonagemSaaS {
  id: MascotePersonagemId;
  nome: string;
  titulo: string;
  descricao: string;
  glbUrl?: string;
  /** Tamanho do boneco no widget. Sem valor, usa o padrão (1.38). */
  escalaWidget?: number;
  /** Força do movimento ao arrastar (bonecos feitos com RigBase). Padrão 1. */
  intensidadeArraste?: number;
  /** 'bater' = bate os braços como asas (padrão); 'voar' = postura de voo, braços para trás e corpo inclinado */
  estiloArraste?: 'bater' | 'voar';
  componente3D?: ComponentType<MascotePersonagem3DProps>;
  estiloIa: string;
  humoresPreferidos: readonly MascoteHumor[];
  bordoes: readonly string[];
  efeitos: {
    rajadaClique: MascoteRajadaTipo;
    rajadaCarinho: MascoteRajadaTipo;
    rajadaRaiva: MascoteRajadaTipo;
    efeitoAmbiente: 'aura' | 'faiscas' | 'asas' | 'calmo' | 'caos';
  };
  formas?: readonly FormaPersonagemConfig[];
}

type PerfilIaParcial = Partial<
  Pick<
    DefinicaoPersonagemSaaS,
    'id' | 'nome' | 'titulo' | 'descricao' | 'estiloIa' | 'humoresPreferidos' | 'bordoes'
  >
>;

function montarEntradaSimples(
  idPadrao: MascotePersonagemId,
  nomePadrao: string,
  perfil: PerfilIaParcial,
  efeitos: DefinicaoPersonagemSaaS['efeitos'],
  componente3D: ComponentType<MascotePersonagem3DProps>,
  glbUrl?: string
): DefinicaoPersonagemSaaS {
  return {
    id: perfil.id ?? idPadrao,
    nome: perfil.nome ?? nomePadrao,
    titulo: perfil.titulo ?? nomePadrao,
    descricao: perfil.descricao ?? '',
    glbUrl,
    estiloIa: perfil.estiloIa ?? '',
    humoresPreferidos: perfil.humoresPreferidos ?? ['feliz', 'digitando'],
    bordoes: perfil.bordoes ?? [`${nomePadrao} na área!`],
    efeitos,
    componente3D,
  };
}

export const REGISTRO_PERSONAGENS: Record<string, DefinicaoPersonagemSaaS> = {
  robo: montarEntradaSimples(
    'robo',
    'HetoBot',
    ROBO_PERFIL_IA as PerfilIaParcial,
    ROBO_EFEITOS,
    Robo3D as ComponentType<MascotePersonagem3DProps>
  ),
  gato: montarEntradaSimples(
    'gato',
    'Cafézinho',
    GATO_PERFIL_IA as PerfilIaParcial,
    GATO_EFEITOS,
    Gato3D as ComponentType<MascotePersonagem3DProps>
  ),
  dev: montarEntradaSimples(
    'dev',
    'Zé do Firebird',
    DEV_PERFIL_IA as PerfilIaParcial,
    DEV_EFEITOS,
    Dev3D as ComponentType<MascotePersonagem3DProps>
  ),
  goku: {
    id: 'goku',
    nome: 'Goku',
    titulo: 'Guerreiro Saiyajin',
    estiloArraste: 'voar',
    descricao:
      'Use Ctrl + Seta pra Cima/Baixo para transformar entre Base, SSJ1..4, Blue e UI.',
    componente3D: Goku3D as ComponentType<MascotePersonagem3DProps>,
    estiloIa:
      'Guerreiro Saiyajin animado e otimista; encara bloqueios fiscais como treino para superar limites.',
    humoresPreferidos: ['animado', 'doidao', 'feliz', 'pensando', 'surpreso'],
    bordoes: ['Tô concentrado no treino aqui!', 'Uhuuu! O ki tá subindo!'],
    efeitos: {
      rajadaClique: 'poof',
      rajadaCarinho: 'coracoes',
      rajadaRaiva: 'raiva',
      efeitoAmbiente: 'aura',
    },
    formas: GOKU_FORMAS.map((id: GokuFormaId) => {
      const info = GOKU_FORMAS_CONFIG[id];
      return {
        id: info.id,
        nome: info.nome,
        falaSubir: info.falaSubir,
        falaDescer: info.falaDescer,
        corAura: info.auraExterna,
        rajadaSubir: id === 'ui' ? 'confete' : 'faiscas',
        rajadaDescer: 'poof',
      };
    }),
  },
  boo: montarEntradaSimples(
    'boo',
    'Majin Boo',
    BOO_PERFIL_IA as PerfilIaParcial,
    BOO_EFEITOS,
    Boo3D as ComponentType<MascotePersonagem3DProps>
  ),
  freeza: {
    ...montarEntradaSimples(
      'freeza',
      'Freeza',
      FREEZA_PERFIL_IA as PerfilIaParcial,
      FREEZA_EFEITOS,
      Freeza3D as ComponentType<MascotePersonagem3DProps>
    ),
    formas: FREEZA_FORMAS.map((id: FreezaFormaId) => {
      const info = FREEZA_FORMAS_CONFIG[id];
      return {
        id: info.id,
        nome: info.nome,
        falaSubir: info.falaSubir,
        falaDescer: info.falaDescer,
        corAura: info.corAura,
        rajadaSubir: info.rajadaSubir,
        rajadaDescer: info.rajadaDescer,
      };
    }),
  },
  faustao: montarEntradaSimples(
    'faustao',
    'Faustão',
    FAUSTAO_PERFIL_IA as PerfilIaParcial,
    FAUSTAO_EFEITOS,
    Faustao3D as ComponentType<MascotePersonagem3DProps>
  ),
  fudencio: montarEntradaSimples(
    'fudencio',
    'Fudêncio',
    FUDENCIO_PERFIL_IA as PerfilIaParcial,
    FUDENCIO_EFEITOS,
    Fudencio3D as ComponentType<MascotePersonagem3DProps>
  ),
  manteiga: montarEntradaSimples(
    'manteiga',
    'Manteiguinha',
    MANTEIGA_PERFIL_IA as PerfilIaParcial,
    MANTEIGA_EFEITOS,
    Manteiga3D as ComponentType<MascotePersonagem3DProps>
  ),
  sanguinius: {
    ...montarEntradaSimples(
      'sanguinius',
      'Sanguinius',
      SANGUINIUS_PERFIL_IA as PerfilIaParcial,
      SANGUINIUS_EFEITOS,
      Sanguinius3D as ComponentType<MascotePersonagem3DProps>,
      sanguiniusGlbUrl
    ),
    escalaWidget: 1.6,
    formas: SANGUINIUS_FORMAS.map((id: SanguiniusFormaId) => {
      const info = SANGUINIUS_FORMAS_CONFIG[id];
      return {
        id: info.id,
        nome: info.nome,
        falaSubir: info.falaSubir,
        falaDescer: info.falaDescer,
        corAura: info.corAura,
        rajadaSubir: info.rajadaSubir,
        rajadaDescer: info.rajadaDescer,
      };
    }),
  },
};

export function registrarPersonagemNoFront(definicao: DefinicaoPersonagemSaaS): void {
  const chave = definicao.id.trim().toLowerCase() as MascotePersonagemId;
  if (chave) {
    REGISTRO_PERSONAGENS[chave] = { ...definicao, id: chave };
  }
}

export function obterDefinicaoPersonagem(
  personagemId: string
): DefinicaoPersonagemSaaS {
  const chave = ((personagemId || 'robo').trim().toLowerCase() ||
    'robo') as MascotePersonagemId;
  if (REGISTRO_PERSONAGENS[chave]) {
    return REGISTRO_PERSONAGENS[chave];
  }
  const nomeLegivel =
    chave.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) ||
    'Mascote';
  return {
    id: chave,
    nome: nomeLegivel,
    titulo: 'Personagem Personalizado',
    descricao: `Personagem ${nomeLegivel} adicionado ao elenco do mascote.`,
    estiloIa: `Personagem ${nomeLegivel} com identidade própria, falas curtas e tom natural.`,
    humoresPreferidos: ['digitando', 'feliz', 'pensando', 'surpreso', 'animado'],
    bordoes: [`${nomeLegivel} na área!`],
    efeitos: {
      rajadaClique: 'poof',
      rajadaCarinho: 'coracoes',
      rajadaRaiva: 'raiva',
      efeitoAmbiente: 'faiscas',
    },
  };
}

export function listarDefinicoesPersonagens(): DefinicaoPersonagemSaaS[] {
  return Object.values(REGISTRO_PERSONAGENS);
}

export function montarResumoCatalogoParaIa() {
  return Object.values(REGISTRO_PERSONAGENS).map((p) => ({
    id: p.id,
    nome: p.nome,
    titulo: p.titulo,
    estiloIa: p.estiloIa,
    humoresPreferidos: p.humoresPreferidos,
    bordoes: p.bordoes,
    efeitoAmbiente: p.efeitos.efeitoAmbiente,
    formas: p.formas?.map((f) => ({ id: f.id, nome: f.nome })) ?? [],
  }));
}