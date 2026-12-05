// Caminho: frontend/src/features/mascote/personagens/sanguinius/config.ts
import type { MascoteHumor, MascoteRajadaTipo } from '../../types/mascote';

export const SANGUINIUS_FORMAS = ['base', 'ascensao', 'furia'] as const;
export type SanguiniusFormaId = (typeof SANGUINIUS_FORMAS)[number];

export interface SanguiniusFormaSpec {
  id: SanguiniusFormaId;
  nome: string;
  falaSubir: string;
  falaDescer: string;
  cabelo: string;
  olho: string;
  auraExterna: string;
  auraInterna: string;
  auraOpacidade: number;
  auraVelocidade: number;
  auraTurbulencia: number;
  particulasCor: string;
  particulasQtd: number;
  temRaios?: boolean;
  corRaios?: string;
  intensidadeRaios?: number;
  brilhoEmissivo: string;
  intensidadeEmissiva: number;
  rimCor: string;
  rimIntensidade: number;
  escalaTronco: [number, number, number];
  corAura: string;
  rajadaSubir: MascoteRajadaTipo;
  rajadaDescer: MascoteRajadaTipo;
}

export const SANGUINIUS_FORMAS_CONFIG: Record<SanguiniusFormaId, SanguiniusFormaSpec> = {
  base: {
    id: 'base',
    nome: 'Anjo de Baal',
    falaSubir: 'Pelo Imperador e por Baal! Estou pronto.',
    falaDescer: 'Retornei à postura de Baal.',
    cabelo: '#fbbf24',
    olho: '#ef4444',
    auraExterna: '#f59e0b',
    auraInterna: '#fef08a',
    auraOpacidade: 0.42,
    auraVelocidade: 1.8,
    auraTurbulencia: 0.9,
    particulasCor: '#fde68a',
    particulasQtd: 12,
    brilhoEmissivo: '#fbbf24',
    intensidadeEmissiva: 0.25,
    rimCor: '#fde68a',
    rimIntensidade: 0.5,
    escalaTronco: [1.08, 1.03, 1.02],
    corAura: 'rgba(251, 191, 36, 0.72)',
    rajadaSubir: 'faiscas',
    rajadaDescer: 'poof',
  },
  ascensao: {
    id: 'ascensao',
    nome: 'Ascensão Dourada',
    falaSubir: 'As asas da luz se abrem! Glória a Baal! ✨🪽',
    falaDescer: 'Recolhi a Ascensão Dourada.',
    cabelo: '#fef08a',
    olho: '#f97316',
    auraExterna: '#fbbf24',
    auraInterna: '#ffffff',
    auraOpacidade: 0.85,
    auraVelocidade: 2.6,
    auraTurbulencia: 1.25,
    particulasCor: '#fef9c3',
    particulasQtd: 26,
    brilhoEmissivo: '#fde047',
    intensidadeEmissiva: 0.6,
    rimCor: '#fef08a',
    rimIntensidade: 0.85,
    escalaTronco: [1.12, 1.05, 1.05],
    corAura: 'rgba(250, 204, 21, 0.88)',
    rajadaSubir: 'confete',
    rajadaDescer: 'poof',
  },
  furia: {
    id: 'furia',
    nome: 'Fúria Carmesim',
    falaSubir: 'A FÚRIA CARMESIM DESPERTOU! NADA RESISTIRÁ! 🔥🩸',
    falaDescer: 'Contive a Fúria Carmesim.',
    cabelo: '#f59e0b',
    olho: '#dc2626',
    auraExterna: '#dc2626',
    auraInterna: '#fca5a5',
    auraOpacidade: 0.95,
    auraVelocidade: 3.4,
    auraTurbulencia: 1.55,
    particulasCor: '#f87171',
    particulasQtd: 36,
    temRaios: true,
    corRaios: '#fca5a5',
    intensidadeRaios: 1.25,
    brilhoEmissivo: '#ef4444',
    intensidadeEmissiva: 0.75,
    rimCor: '#fca5a5',
    rimIntensidade: 0.9,
    escalaTronco: [1.16, 1.07, 1.07],
    corAura: 'rgba(239, 68, 68, 0.92)',
    rajadaSubir: 'raiva',
    rajadaDescer: 'poof',
  },
};

export const SANGUINIUS_EFEITOS = {
  rajadaClique: 'faiscas' as MascoteRajadaTipo,
  rajadaCarinho: 'coracoes' as MascoteRajadaTipo,
  rajadaRaiva: 'raiva' as MascoteRajadaTipo,
  efeitoAmbiente: 'asas' as const,
};

export const SANGUINIUS_PERFIL_IA = {
  id: 'sanguinius' as const,
  nome: 'Sanguinius',
  titulo: 'Primarca de Baal',
  descricao: 'Asas angelicais animadas, aura nobre e formas da Ascensão à Fúria Carmesim.',
  estiloIa:
    'Nobre, solene e protetor; fala com gravidade heroica e foco em honra, ordem e superação.',
  humoresPreferidos: [
    'pensando',
    'animado',
    'bravo',
    'doidao',
    'feliz',
  ] as readonly MascoteHumor[],
  bordoes: [
    'Pelo Imperador e por Baal! Estou pronto.',
    'As asas da luz se abrem! Glória a Baal!',
    'Mantenha a firmeza; toda tempestade passa.',
  ] as readonly string[],
  efeitoAmbiente: SANGUINIUS_EFEITOS.efeitoAmbiente,
  formas: SANGUINIUS_FORMAS.map((id) => ({
    id,
    nome: SANGUINIUS_FORMAS_CONFIG[id].nome,
  })),
};