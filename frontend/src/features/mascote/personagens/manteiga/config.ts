// Caminho: frontend/src/features/mascote/personagens/manteiga/config.ts
import type { MascoteHumor, MascoteRajadaTipo } from '../../types/mascote';

export interface ManteigaEfeitosConfig {
  rajadaClique: MascoteRajadaTipo;
  rajadaCarinho: MascoteRajadaTipo;
  rajadaRaiva: MascoteRajadaTipo;
  efeitoAmbiente: 'aura' | 'faiscas' | 'asas' | 'calmo' | 'caos';
}

export const MANTEIGA_EFEITOS: ManteigaEfeitosConfig = {
  rajadaClique: 'poof',
  rajadaCarinho: 'coracoes',
  rajadaRaiva: 'raiva',
  efeitoAmbiente: 'calmo',
};

export const MANTEIGA_PERFIL_IA = {
  id: 'manteiga' as const,
  nome: 'Manteiga',
  titulo: 'Tablete Derretendo',
  descricao: 'Bloco de manteiga com papel, poça no chão e cara de quem tá derretendo.',
  estiloIa:
    'Descontraído e levemente dramático com calor/pressão ("derretendo"), mas direto e prestativo.',
  humoresPreferidos: [
    'doidao',
    'surpreso',
    'feliz',
    'pensando',
    'morgado',
  ] as readonly MascoteHumor[],
  bordoes: [
    'Tô derretendo aqui, mas tô de olho!',
    'Esquentou o clima ou é só o servidor pedindo café?',
    'Escorregadio, mas sempre entregando!',
  ] as readonly string[],
  efeitoAmbiente: MANTEIGA_EFEITOS.efeitoAmbiente,
  formas: [] as Array<{ id: string; nome: string }>,
};