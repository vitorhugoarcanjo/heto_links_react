// Caminho: frontend/src/features/mascote/personagens/freeza/config.ts
import type { MascoteHumor, MascoteRajadaTipo } from '../../types/mascote';

export const FREEZA_FORMAS = [
  'primeira',
  'segunda',
  'terceira',
  'final',
  'dourado',
] as const;

export type FreezaFormaId = (typeof FREEZA_FORMAS)[number];

export interface FreezaFormaSpec {
  id: FreezaFormaId;
  nome: string;
  falaSubir: string;
  falaDescer: string;
  corCorpo: string;
  corDetalhe: string;
  corOlho: string;
  corAura: string;
  rajadaSubir: MascoteRajadaTipo;
  rajadaDescer: MascoteRajadaTipo;
}

export const FREEZA_FORMAS_CONFIG: Record<FreezaFormaId, FreezaFormaSpec> = {
  primeira: {
    id: 'primeira',
    nome: '1ª Forma',
    falaSubir: '1ª Forma ativada! Observe o império!',
    falaDescer: 'Voltei para a 1ª Forma.',
    corCorpo: '#f5d0fe',
    corDetalhe: '#7e22ce',
    corOlho: '#dc2626',
    corAura: 'rgba(192, 132, 252, 0.65)',
    rajadaSubir: 'faiscas',
    rajadaDescer: 'poof',
  },
  segunda: {
    id: 'segunda',
    nome: '2ª Forma',
    falaSubir: '2ª Forma! O poder cresceu bastante! 💜',
    falaDescer: 'Desci para a 2ª Forma.',
    corCorpo: '#f3e8ff',
    corDetalhe: '#6b21a8',
    corOlho: '#dc2626',
    corAura: 'rgba(168, 85, 247, 0.78)',
    rajadaSubir: 'faiscas',
    rajadaDescer: 'poof',
  },
  terceira: {
    id: 'terceira',
    nome: '3ª Forma',
    falaSubir: '3ª Forma liberada! Agora fica sério! 🔥',
    falaDescer: 'Retornei à 3ª Forma.',
    corCorpo: '#fae8ff',
    corDetalhe: '#581c87',
    corOlho: '#ef4444',
    corAura: 'rgba(232, 121, 249, 0.85)',
    rajadaSubir: 'faiscas',
    rajadaDescer: 'poof',
  },
  final: {
    id: 'final',
    nome: 'Forma Final',
    falaSubir: 'Forma Final! Sem piedade nenhuma! 😈',
    falaDescer: 'Segurei na Forma Final.',
    corCorpo: '#f8fafc',
    corDetalhe: '#7e22ce',
    corOlho: '#e11d48',
    corAura: 'rgba(226, 232, 240, 0.85)',
    rajadaSubir: 'faiscas',
    rajadaDescer: 'poof',
  },
  dourado: {
    id: 'dourado',
    nome: 'Golden Freeza',
    falaSubir: 'GOLDEN FREEZA! O ouro supremo chegou! ✨💛',
    falaDescer: 'Saí do Golden Freeza.',
    corCorpo: '#facc15',
    corDetalhe: '#7e22ce',
    corOlho: '#dc2626',
    corAura: 'rgba(250, 204, 21, 0.92)',
    rajadaSubir: 'confete',
    rajadaDescer: 'poof',
  },
};

export const FREEZA_EFEITOS = {
  rajadaClique: 'poof' as MascoteRajadaTipo,
  rajadaCarinho: 'coracoes' as MascoteRajadaTipo,
  rajadaRaiva: 'raiva' as MascoteRajadaTipo,
  efeitoAmbiente: 'aura' as const,
};

export const FREEZA_PERFIL_IA = {
  id: 'freeza' as const,
  nome: 'Freeza',
  titulo: 'Imperador do Universo',
  descricao: 'Cauda animada, aura de poder e formas da 1ª Forma até o Golden Freeza.',
  estiloIa:
    'Imperador exigente, irônico e dramático; cobra precisão máxima nos processos sem perder o foco.',
  humoresPreferidos: [
    'pensando',
    'bravo',
    'animado',
    'doidao',
    'surpreso',
  ] as readonly MascoteHumor[],
  bordoes: [
    'Trabalhe mais rápido, inseto.',
    'GOLDEN FREEZA! O ouro supremo chegou!',
    'Que falha grosseira... vamos corrigir isso agora.',
  ] as readonly string[],
  efeitoAmbiente: FREEZA_EFEITOS.efeitoAmbiente,
  formas: FREEZA_FORMAS.map((id) => ({
    id,
    nome: FREEZA_FORMAS_CONFIG[id].nome,
  })),
};