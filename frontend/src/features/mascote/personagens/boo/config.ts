
import type { MascoteHumor, MascoteRajadaTipo } from '../../types/mascote';

export const BOO_FORMAS = [
  'majin',
  'evil',
  'super',
  'buutenks',
  'buuhan',
  'kid',
] as const;

export type BooFormaId = (typeof BOO_FORMAS)[number];

export interface BooFormaSpec {
  id: BooFormaId;
  nome: string;
  falaSubir: string;
  falaDescer: string;
  corAura: string;
  rajadaSubir: MascoteRajadaTipo;
  rajadaDescer: MascoteRajadaTipo;
  pele: string;
  roupa: string;
  detalhe: string;
  cabelo: string;
  olho: string;
  corMao: string;
  corPe: string;
  rimCor: string;
  escalaTronco: [number, number, number];
  escalaCabeca: [number, number, number];
  escalaPerna: [number, number, number];
  escalaGeral: number;
  intensidadeAura: number;
  musculoso: boolean;
  temBotas: boolean;
}

export const BOO_FORMAS_CONFIG: Record<BooFormaId, BooFormaSpec> = {
  majin: {
    id: 'majin',
    nome: 'Majin Boo',
    falaSubir: 'Boo ficou mais poderoso! Cadê os doces?!',
    falaDescer: 'Boo voltou ao normal. Hehehe!',
    corAura: '#f472b6',
    rajadaSubir: 'coracoes',
    rajadaDescer: 'poof',
    pele: '#f472b6',
    roupa: '#f472b6',
    detalhe: '#211a3b',
    cabelo: '#f472b6',
    olho: '#171126',
    corMao: '#f472b6',
    corPe: '#312e81',
    rimCor: '#fbcfe8',
    escalaTronco: [1.22, 1.04, 1.18],
    escalaCabeca: [1.04, 1.02, 1.04],
    escalaPerna: [1.04, 0.94, 1.04],
    escalaGeral: 1,
    intensidadeAura: 0.85,
    musculoso: false,
    temBotas: true,
  },

  evil: {
    id: 'evil',
    nome: 'Evil Boo',
    falaSubir: 'A parte maligna despertou... agora acabou a brincadeira!',
    falaDescer: 'A escuridão foi embora... por enquanto.',
    corAura: '#94a3b8',
    rajadaSubir: 'raiva',
    rajadaDescer: 'poof',
    pele: '#777b82',
    roupa: '#d9dce2',
    detalhe: '#392a55',
    cabelo: '#777b82',
    olho: '#170f20',
    corMao: '#777b82',
    corPe: '#34264d',
    rimCor: '#cbd5e1',
    escalaTronco: [0.86, 1.12, 0.88],
    escalaCabeca: [0.94, 1.02, 0.94],
    escalaPerna: [0.88, 1.12, 0.88],
    escalaGeral: 0.98,
    intensidadeAura: 1.15,
    musculoso: true,
    temBotas: false,
  },

  super: {
    id: 'super',
    nome: 'Super Boo',
    falaSubir: 'Super Boo chegou! Agora o jogo ficou sério!',
    falaDescer: 'O poder diminuiu... mas Boo ainda é perigoso!',
    corAura: '#fb7185',
    rajadaSubir: 'faiscas',
    rajadaDescer: 'poof',
    pele: '#ed78b4',
    roupa: '#eee8f2',
    detalhe: '#33204f',
    cabelo: '#ed78b4',
    olho: '#170b1c',
    corMao: '#ed78b4',
    corPe: '#eee8f2',
    rimCor: '#fda4d5',
    escalaTronco: [0.96, 1.16, 0.94],
    escalaCabeca: [0.94, 1.03, 0.94],
    escalaPerna: [0.92, 1.13, 0.92],
    escalaGeral: 1.04,
    intensidadeAura: 1.1,
    musculoso: true,
    temBotas: false,
  },

  buutenks: {
    id: 'buutenks',
    nome: 'Buutenks',
    falaSubir: 'Hehehe! Boo absorveu novos poderes!',
    falaDescer: 'Boo perdeu a absorção... que pena!',
    corAura: '#a78bfa',
    rajadaSubir: 'confete',
    rajadaDescer: 'poof',
    pele: '#ed78b4',
    roupa: '#eee8f2',
    detalhe: '#3346a1',
    cabelo: '#ed78b4',
    olho: '#170b1c',
    corMao: '#ed78b4',
    corPe: '#eee8f2',
    rimCor: '#c4b5fd',
    escalaTronco: [1.02, 1.12, 0.98],
    escalaCabeca: [0.96, 1.04, 0.96],
    escalaPerna: [0.96, 1.12, 0.96],
    escalaGeral: 1.04,
    intensidadeAura: 1.2,
    musculoso: true,
    temBotas: false,
  },

  buuhan: {
    id: 'buuhan',
    nome: 'Buuhan',
    falaSubir: 'O poder de Gohan agora pertence a Boo!',
    falaDescer: 'Boo voltou a liberar seu poder absorvido!',
    corAura: '#8b5cf6',
    rajadaSubir: 'faiscas',
    rajadaDescer: 'poof',
    pele: '#e879b4',
    roupa: '#f1edf4',
    detalhe: '#39204f',
    cabelo: '#e879b4',
    olho: '#160a20',
    corMao: '#e879b4',
    corPe: '#f1edf4',
    rimCor: '#c4b5fd',
    escalaTronco: [1.04, 1.17, 1],
    escalaCabeca: [0.94, 1.04, 0.94],
    escalaPerna: [0.96, 1.14, 0.96],
    escalaGeral: 1.06,
    intensidadeAura: 1.35,
    musculoso: true,
    temBotas: false,
  },

  kid: {
    id: 'kid',
    nome: 'Kid Boo',
    falaSubir: 'KAKAKAKA! O verdadeiro caos chegou!',
    falaDescer: 'Kid Boo está ficando irritado...',
    corAura: '#ef4444',
    rajadaSubir: 'raiva',
    rajadaDescer: 'faiscas',
    pele: '#ed78b4',
    roupa: '#f4edf3',
    detalhe: '#20172e',
    cabelo: '#ed78b4',
    olho: '#170b1c',
    corMao: '#ed78b4',
    corPe: '#20172e',
    rimCor: '#fda4d5',
    escalaTronco: [0.86, 0.98, 0.86],
    escalaCabeca: [0.94, 0.98, 0.94],
    escalaPerna: [0.92, 0.96, 0.92],
    escalaGeral: 0.84,
    intensidadeAura: 1.5,
    musculoso: false,
    temBotas: true,
  },
};

export const BOO_EFEITOS = {
  rajadaClique: 'poof' as MascoteRajadaTipo,
  rajadaCarinho: 'coracoes' as MascoteRajadaTipo,
  rajadaRaiva: 'raiva' as MascoteRajadaTipo,
  efeitoAmbiente: 'caos' as const,
};

export const BOO_PERFIL_IA = {
  id: 'boo' as const,
  nome: 'Majin Boo',
  titulo: 'Criatura Mágica',
  descricao:
    'Majin Boo possui seis formas, antena animada, poderes mágicos e personalidade imprevisível.',
  estiloIa:
    'Brincalhão, impulsivo e imprevisível. Alterna entre doçura, humor caótico e comportamento ameaçador. Gosta de doces e reage de forma exagerada.',
  humoresPreferidos: [
    'animado',
    'doidao',
    'feliz',
    'surpreso',
    'bravo',
  ] as readonly MascoteHumor[],
  bordoes: [
    'Boo quer doce e sistema rodando!',
    'Hehehe! Que bagunça legal!',
    'Boo vai transformar você em chocolate!',
    'Boo ficou bravo!',
  ] as readonly string[],
  efeitoAmbiente: BOO_EFEITOS.efeitoAmbiente,
};
