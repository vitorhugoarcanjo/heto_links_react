// Caminho: frontend/src/features/mascote/personagens/registroPersonagens.ts
import { createElement, type ComponentType } from 'react';
import type { RefMovimento } from './glb/tiposRig';
import sanguiniusGlbUrl from './sanguinius/Sanguinius.glb?url';

import type {
  MascoteHumor,
  MascotePersonagemId,
  MascotePrefs,
  MascoteRajadaTipo,
} from '../types/mascote';

// Majin Boo
import {
  BOO_EFEITOS,
  BOO_FORMAS,
  BOO_FORMAS_CONFIG,
  BOO_PERFIL_IA,
  type BooFormaId,
} from './boo/config';
import { Boo3D } from './boo/Boo3D';

// Dev
import { DEV_EFEITOS, DEV_PERFIL_IA } from './dev/config';
import { Dev3D } from './dev/Dev3D';

// Faustão
import { FAUSTAO_EFEITOS, FAUSTAO_PERFIL_IA } from './faustao/config';
import { Faustao3D } from './faustao/Faustao3D';

// Freeza
import {
  FREEZA_EFEITOS,
  FREEZA_FORMAS,
  FREEZA_FORMAS_CONFIG,
  FREEZA_PERFIL_IA,
  type FreezaFormaId,
} from './freeza/config';
import { Freeza3D } from './freeza/Freeza3D';

// Fudêncio
import { FUDENCIO_EFEITOS, FUDENCIO_PERFIL_IA } from './fudencio/config';
import { Fudencio3D } from './fudencio/Fudencio3D';

// Gato
import { GATO_EFEITOS, GATO_PERFIL_IA } from './gato/config';
import { Gato3D } from './gato/Gato3D';

// Goku
import {
  GOKU_EFEITOS,
  GOKU_FORMAS,
  GOKU_FORMAS_CONFIG,
  GOKU_PERFIL_IA,
  type GokuFormaId,
} from './goku/config';
import { Goku3D } from './goku/Goku3D';
import { GokuEfeitos } from './goku/efeitos';

// Manteiga
import { MANTEIGA_EFEITOS, MANTEIGA_PERFIL_IA } from './manteiga/config';
import { Manteiga3D } from './manteiga/Manteiga3D';

// Robô
import { ROBO_EFEITOS, ROBO_PERFIL_IA } from './robo/config';
import { Robo3D } from './robo/Robo3D';

// Sanguinius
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
  movimento?: RefMovimento;
}

export interface MascoteGlbEfeitosProps {
  humor: MascoteHumor;
  forma?: string;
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
  icone?: string;
  glbUrl?: string;
  renderizarGlbProprio?: boolean;
  efeitosGlb?: ComponentType<MascoteGlbEfeitosProps>;
  escalaWidget?: number;
  intensidadeArraste?: number;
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
  formaPadrao?: string;
  formas?: readonly FormaPersonagemConfig[];
}

type PerfilIaParcial = Partial<
  Pick<
    DefinicaoPersonagemSaaS,
    | 'id'
    | 'nome'
    | 'titulo'
    | 'descricao'
    | 'estiloIa'
    | 'humoresPreferidos'
    | 'bordoes'
  >
>;

function montarEntradaSimples(
  idPadrao: MascotePersonagemId,
  nomePadrao: string,
  perfil: PerfilIaParcial,
  efeitos: DefinicaoPersonagemSaaS['efeitos'],
  componente3D: ComponentType<MascotePersonagem3DProps>,
  glbUrl?: string,
  icone?: string
): DefinicaoPersonagemSaaS {
  return {
    id: perfil.id ?? idPadrao,
    nome: perfil.nome ?? nomePadrao,
    titulo: perfil.titulo ?? nomePadrao,
    descricao: perfil.descricao ?? '',
    icone,
    glbUrl,
    estiloIa: perfil.estiloIa ?? '',
    humoresPreferidos: perfil.humoresPreferidos ?? ['feliz', 'digitando'],
    bordoes: perfil.bordoes ?? [`${nomePadrao} na área!`],
    efeitos,
    componente3D,
  };
}

const GokuGlbEfeitos: ComponentType<MascoteGlbEfeitosProps> = ({ forma }) => {
  const formaId = (
    forma && forma in GOKU_FORMAS_CONFIG ? forma : 'base'
  ) as GokuFormaId;
  const cfg = GOKU_FORMAS_CONFIG[formaId];
  if (cfg.auraOpacidade <= 0) return null;
  return createElement(GokuEfeitos, { cfg });
};

export const REGISTRO_PERSONAGENS: Record<string, DefinicaoPersonagemSaaS> = {
  robo: montarEntradaSimples(
    'robo',
    'HetoBot',
    ROBO_PERFIL_IA as PerfilIaParcial,
    ROBO_EFEITOS,
    Robo3D as ComponentType<MascotePersonagem3DProps>,
    undefined,
    '🤖'
  ),

  gato: montarEntradaSimples(
    'gato',
    'Cafézinho',
    GATO_PERFIL_IA as PerfilIaParcial,
    GATO_EFEITOS,
    Gato3D as ComponentType<MascotePersonagem3DProps>,
    undefined,
    '🐾'
  ),

  dev: montarEntradaSimples(
    'dev',
    'Zé do Firebird',
    DEV_PERFIL_IA as PerfilIaParcial,
    DEV_EFEITOS,
    Dev3D as ComponentType<MascotePersonagem3DProps>,
    undefined,
    '💻'
  ),

  goku: {
    ...montarEntradaSimples(
      'goku',
      'Goku',
      GOKU_PERFIL_IA as PerfilIaParcial,
      GOKU_EFEITOS,
      Goku3D as ComponentType<MascotePersonagem3DProps>,
      undefined,
      '🔥'
    ),
    estiloArraste: 'voar',
    formaPadrao: 'base',
    efeitosGlb: GokuGlbEfeitos,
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

  boo: {
    ...montarEntradaSimples(
      'boo',
      'Majin Boo',
      BOO_PERFIL_IA as PerfilIaParcial,
      BOO_EFEITOS,
      Boo3D as ComponentType<MascotePersonagem3DProps>,
      undefined,
      '🍬'
    ),
    formaPadrao: 'majin',
    formas: BOO_FORMAS.map((id: BooFormaId) => {
      const info = BOO_FORMAS_CONFIG[id];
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

  freeza: {
    ...montarEntradaSimples(
      'freeza',
      'Freeza',
      FREEZA_PERFIL_IA as PerfilIaParcial,
      FREEZA_EFEITOS,
      Freeza3D as ComponentType<MascotePersonagem3DProps>,
      undefined,
      '👾'
    ),
    formaPadrao: 'final',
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
    Faustao3D as ComponentType<MascotePersonagem3DProps>,
    undefined,
    '🎤'
  ),

  fudencio: montarEntradaSimples(
    'fudencio',
    'Fudêncio',
    FUDENCIO_PERFIL_IA as PerfilIaParcial,
    FUDENCIO_EFEITOS,
    Fudencio3D as ComponentType<MascotePersonagem3DProps>,
    undefined,
    '😤'
  ),

  manteiga: montarEntradaSimples(
    'manteiga',
    'Manteiguinha',
    MANTEIGA_PERFIL_IA as PerfilIaParcial,
    MANTEIGA_EFEITOS,
    Manteiga3D as ComponentType<MascotePersonagem3DProps>,
    undefined,
    '🧈'
  ),

  sanguinius: {
    ...montarEntradaSimples(
      'sanguinius',
      'Sanguinius',
      SANGUINIUS_PERFIL_IA as PerfilIaParcial,
      SANGUINIUS_EFEITOS,
      Sanguinius3D as ComponentType<MascotePersonagem3DProps>,
      sanguiniusGlbUrl,
      '🪽'
    ),
    renderizarGlbProprio: true,
    escalaWidget: 1.6,
    formaPadrao: 'base',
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

export function obterIdPersonagemPadrao(): MascotePersonagemId {
  const primeiro = Object.keys(REGISTRO_PERSONAGENS)[0];
  return primeiro ?? 'padrao';
}

export function registrarPersonagemNoFront(
  definicao: DefinicaoPersonagemSaaS
): void {
  const chave = definicao.id.trim().toLowerCase();
  if (chave) {
    REGISTRO_PERSONAGENS[chave] = {
      ...definicao,
      id: chave,
    };
  }
}

export function obterDefinicaoPersonagem(
  personagemId: string
): DefinicaoPersonagemSaaS {
  const chaveNormalizada = (personagemId || '').trim().toLowerCase();
  const chave = chaveNormalizada || obterIdPersonagemPadrao();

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
    icone: '🎭',
    estiloIa: `Personagem ${nomeLegivel} com identidade própria, falas curtas e tom natural.`,
    humoresPreferidos: [
      'digitando',
      'feliz',
      'pensando',
      'surpreso',
      'animado',
    ],
    bordoes: [`${nomeLegivel} na área!`],
    efeitos: {
      rajadaClique: 'poof',
      rajadaCarinho: 'coracoes',
      rajadaRaiva: 'raiva',
      efeitoAmbiente: 'faiscas',
    },
  };
}

export function resolverFormaPersonagem(
  personagemId: MascotePersonagemId,
  formaSolicitada?: string,
  prefs?: Partial<MascotePrefs>
): string | undefined {
  const definicao = obterDefinicaoPersonagem(personagemId);
  const formas = definicao.formas;
  if (!formas || formas.length === 0) return undefined;

  const chave = definicao.id.trim().toLowerCase();
  const candidata =
    formaSolicitada ??
    prefs?.formasPorPersonagem?.[chave] ??
    prefs?.formasPorPersonagem?.[personagemId] ??
    definicao.formaPadrao;

  if (candidata && formas.some((f) => f.id === candidata)) {
    return candidata;
  }

  if (
    definicao.formaPadrao &&
    formas.some((f) => f.id === definicao.formaPadrao)
  ) {
    return definicao.formaPadrao;
  }

  return formas[0]?.id;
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
    formas:
      p.formas?.map((f) => ({
        id: f.id,
        nome: f.nome,
      })) ?? [],
  }));
}