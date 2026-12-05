// Caminho: frontend/src/features/mascote/personagens/goku/config.ts
import type { MascoteHumor, MascoteRajadaTipo } from '../../types/mascote';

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

export interface GokuFormaSpec {
  id: GokuFormaId;
  nome: string;
  falaSubir: string;
  falaDescer: string;
  cabelo: string;
  olho: string;
  escalaTronco: number;
  escalaPonta: number;
  inclinacaoCabelo: number;
  aberturaCabelo: number;
  cabeloLongoSsj3?: boolean;
  semSobrancelhas?: boolean;
  brilhoEmissivo: string;
  intensidadeEmissiva: number;
  rimCor: string;
  rimIntensidade: number;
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
}

export const GOKU_FORMAS_CONFIG: Record<GokuFormaId, GokuFormaSpec> = {
  base: {
    id: 'base',
    nome: 'Base',
    falaSubir: 'Modo Base pronto!',
    falaDescer: 'Voltei pro Base, tranquilão!',
    cabelo: '#0f172a',
    olho: '#0f172a',
    escalaTronco: 1,
    escalaPonta: 1,
    inclinacaoCabelo: 0,
    aberturaCabelo: 0,
    brilhoEmissivo: '#000000',
    intensidadeEmissiva: 0,
    rimCor: '#f97316',
    rimIntensidade: 0.35,
    auraExterna: '#f97316',
    auraInterna: '#fdba74',
    auraOpacidade: 0,
    auraVelocidade: 1,
    auraTurbulencia: 0.6,
    particulasCor: '#fb923c',
    particulasQtd: 0,
  },
  ssj1: {
    id: 'ssj1',
    nome: 'Super Saiyajin',
    falaSubir: 'HAAAA! Super Saiyajin ativado! ⚡',
    falaDescer: 'Baixei pra Super Saiyajin!',
    cabelo: '#facc15',
    olho: '#16a34a',
    escalaTronco: 1.03,
    escalaPonta: 1.18,
    inclinacaoCabelo: -0.14,
    aberturaCabelo: 0.22,
    brilhoEmissivo: '#eab308',
    intensidadeEmissiva: 0.25,
    rimCor: '#fef08a',
    rimIntensidade: 0.85,
    auraExterna: '#eab308',
    auraInterna: '#fef08a',
    auraOpacidade: 0.65,
    auraVelocidade: 1.4,
    auraTurbulencia: 1.0,
    particulasCor: '#fde047',
    particulasQtd: 18,
  },
  ssj2: {
    id: 'ssj2',
    nome: 'Super Saiyajin 2',
    falaSubir: 'Super Saiyajin 2! Sentiu os raios?! ⚡🔥',
    falaDescer: 'Segurei no SSJ2!',
    cabelo: '#fde047',
    olho: '#22c55e',
    escalaTronco: 1.05,
    escalaPonta: 1.28,
    inclinacaoCabelo: -0.22,
    aberturaCabelo: 0.34,
    brilhoEmissivo: '#facc15',
    intensidadeEmissiva: 0.35,
    rimCor: '#ffffff',
    rimIntensidade: 1.0,
    auraExterna: '#facc15',
    auraInterna: '#fef9c3',
    auraOpacidade: 0.82,
    auraVelocidade: 1.8,
    auraTurbulencia: 1.35,
    particulasCor: '#fef08a',
    particulasQtd: 26,
    temRaios: true,
    corRaios: '#fef08a',
    intensidadeRaios: 0.9,
  },
  ssj3: {
    id: 'ssj3',
    nome: 'Super Saiyajin 3',
    falaSubir: 'ESSE É O SUPER SAIYAJIN 3! 💥',
    falaDescer: 'Desci pro SSJ3!',
    cabelo: '#fbbf24',
    olho: '#15803d',
    escalaTronco: 1.08,
    escalaPonta: 1.32,
    inclinacaoCabelo: -0.26,
    aberturaCabelo: 0.38,
    cabeloLongoSsj3: true,
    semSobrancelhas: true,
    brilhoEmissivo: '#f59e0b',
    intensidadeEmissiva: 0.42,
    rimCor: '#fde68a',
    rimIntensidade: 1.1,
    auraExterna: '#f59e0b',
    auraInterna: '#fef3c7',
    auraOpacidade: 0.9,
    auraVelocidade: 2.1,
    auraTurbulencia: 1.6,
    particulasCor: '#fde68a',
    particulasQtd: 34,
    temRaios: true,
    corRaios: '#fde047',
    intensidadeRaios: 1.1,
  },
  ssj4: {
    id: 'ssj4',
    nome: 'Super Saiyajin 4',
    falaSubir: 'Super Saiyajin 4! Poder primal liberado! 🔥',
    falaDescer: 'Voltei pro SSJ4!',
    cabelo: '#1e1b4b',
    olho: '#facc15',
    escalaTronco: 1.1,
    escalaPonta: 1.12,
    inclinacaoCabelo: -0.08,
    aberturaCabelo: 0.16,
    brilhoEmissivo: '#dc2626',
    intensidadeEmissiva: 0.25,
    rimCor: '#f87171',
    rimIntensidade: 0.95,
    auraExterna: '#ef4444',
    auraInterna: '#fca5a5',
    auraOpacidade: 0.8,
    auraVelocidade: 1.7,
    auraTurbulencia: 1.25,
    particulasCor: '#f87171',
    particulasQtd: 24,
  },
  ssg: {
    id: 'ssg',
    nome: 'Super Saiyajin Deus',
    falaSubir: 'Super Saiyajin Deus! Ki divino aceso! ✨🔥',
    falaDescer: 'Retornei ao Super Saiyajin Deus!',
    cabelo: '#fb7185',
    olho: '#e11d48',
    escalaTronco: 0.96,
    escalaPonta: 1.05,
    inclinacaoCabelo: -0.06,
    aberturaCabelo: 0.1,
    brilhoEmissivo: '#f43f5e',
    intensidadeEmissiva: 0.45,
    rimCor: '#fda4af',
    rimIntensidade: 1.15,
    auraExterna: '#f43f5e',
    auraInterna: '#ffe4e6',
    auraOpacidade: 0.85,
    auraVelocidade: 1.9,
    auraTurbulencia: 1.1,
    particulasCor: '#fda4af',
    particulasQtd: 30,
  },
  blue: {
    id: 'blue',
    nome: 'Super Saiyajin Blue',
    falaSubir: 'Super Saiyajin Blue! Calma e poder máximo! 💙⚡',
    falaDescer: 'Desci pro SSJ Blue!',
    cabelo: '#38bdf8',
    olho: '#0ea5e9',
    escalaTronco: 1.04,
    escalaPonta: 1.22,
    inclinacaoCabelo: -0.18,
    aberturaCabelo: 0.25,
    brilhoEmissivo: '#0284c7',
    intensidadeEmissiva: 0.45,
    rimCor: '#bae6fd',
    rimIntensidade: 1.15,
    auraExterna: '#0ea5e9',
    auraInterna: '#e0f2fe',
    auraOpacidade: 0.9,
    auraVelocidade: 2.0,
    auraTurbulencia: 1.2,
    particulasCor: '#7dd3fc',
    particulasQtd: 32,
  },
  ui: {
    id: 'ui',
    nome: 'Instinto Superior',
    falaSubir: 'INSTINTO SUPERIOR! O corpo age sozinho! 🤍✨',
    falaDescer: 'Saí do Instinto Superior!',
    cabelo: '#e2e8f0',
    olho: '#cbd5e1',
    escalaTronco: 1.02,
    escalaPonta: 1.16,
    inclinacaoCabelo: -0.12,
    aberturaCabelo: 0.18,
    brilhoEmissivo: '#cbd5e1',
    intensidadeEmissiva: 0.5,
    rimCor: '#ffffff',
    rimIntensidade: 1.3,
    auraExterna: '#94a3b8',
    auraInterna: '#f8fafc',
    auraOpacidade: 0.95,
    auraVelocidade: 2.3,
    auraTurbulencia: 0.85,
    particulasCor: '#f1f5f9',
    particulasQtd: 38,
  },
};

export const GOKU_EFEITOS = {
  rajadaClique: 'poof' as MascoteRajadaTipo,
  rajadaCarinho: 'coracoes' as MascoteRajadaTipo,
  rajadaRaiva: 'raiva' as MascoteRajadaTipo,
  efeitoAmbiente: 'aura' as const,
};

export const GOKU_PERFIL_IA = {
  id: 'goku' as const,
  nome: 'Goku',
  titulo: 'Guerreiro Saiyajin',
  descricao:
    'Use Ctrl + Seta pra Cima/Baixo para transformar entre Base, SSJ1..4, Blue e UI.',
  estiloIa:
    'Entusiasta, direto, animado e leal; trata tarefas, notas fiscais e alertas SEFAZ como um treino ou desafio que dá pra superar junto.',
  humoresPreferidos: ['animado', 'feliz', 'surpreso', 'doidao'] as readonly MascoteHumor[],
  bordoes: [
    'Bora superar esse desafio!',
    'Opa, senti um ki diferente aí!',
    'Treino feito, bora resolver!',
  ] as readonly string[],
  efeitoAmbiente: 'Aura de Ki e raios em transformações avançadas',
  formas: GOKU_FORMAS.map((id) => ({
    id,
    nome: GOKU_FORMAS_CONFIG[id].nome,
  })),
};