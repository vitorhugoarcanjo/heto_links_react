// Caminho: frontend/src/features/mascote/personagens/robo/config.ts
import type { MascoteHumor, MascoteRajadaTipo } from '../../types/mascote';

export interface RoboEfeitosConfig {
  rajadaClique: MascoteRajadaTipo;
  rajadaCarinho: MascoteRajadaTipo;
  rajadaRaiva: MascoteRajadaTipo;
  efeitoAmbiente: 'aura' | 'faiscas' | 'asas' | 'calmo' | 'caos';
}

export const ROBO_EFEITOS: RoboEfeitosConfig = {
  rajadaClique: 'faiscas',
  rajadaCarinho: 'coracoes',
  rajadaRaiva: 'raiva',
  efeitoAmbiente: 'faiscas',
};

export const ROBO_PERFIL_IA = {
  id: 'robo' as const,
  nome: 'HETOBot',
  titulo: 'Assistente Técnico',
  descricao: 'Antena animada, LED de status e foco total em diagnóstico rápido.',
  estiloIa:
    'Objetivo, técnico e prestativo; responde de forma clara, direta e organizada.',
  humoresPreferidos: [
    'pensando',
    'digitando',
    'feliz',
    'animado',
    'surpreso',
  ] as readonly MascoteHumor[],
  bordoes: [
    'Sistemas operacionais e de olho na tela.',
    'Diagnóstico em andamento... tudo sob controle.',
    'Pronto para ajudar no que precisar!',
  ] as readonly string[],
  efeitoAmbiente: ROBO_EFEITOS.efeitoAmbiente,
  formas: [] as Array<{ id: string; nome: string }>,
};