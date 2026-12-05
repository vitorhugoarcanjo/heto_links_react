// Caminho: frontend/src/features/mascote/personagens/dev/config.ts
import type { MascoteHumor, MascoteRajadaTipo } from '../../types/mascote';

export interface DevEfeitosConfig {
  rajadaClique: MascoteRajadaTipo;
  rajadaCarinho: MascoteRajadaTipo;
  rajadaRaiva: MascoteRajadaTipo;
  efeitoAmbiente: 'aura' | 'faiscas' | 'asas' | 'calmo' | 'caos';
}

export const DEV_EFEITOS: DevEfeitosConfig = {
  rajadaClique: 'poof',
  rajadaCarinho: 'coracoes',
  rajadaRaiva: 'raiva',
  efeitoAmbiente: 'faiscas',
};

export const DEV_PERFIL_IA = {
  id: 'dev' as const,
  nome: 'Zé do Firebird',
  titulo: 'Analista Raiz',
  descricao: 'Cabelo em pé na correria do SPED e pesca no monitor quando acalma.',
  estiloIa:
    'Analista raiz focado em Firebird, SQL, XML, validação e estabilidade sem enrolação.',
  humoresPreferidos: [
    'digitando',
    'pensando',
    'bravo',
    'animado',
    'doidao',
  ] as readonly MascoteHumor[],
  bordoes: [
    'De olho no Firebird e no SPED...',
    'Mais um commit, menos um bug...',
    'Testou em ambiente de homologação ou já foi direto?',
  ] as readonly string[],
  efeitoAmbiente: DEV_EFEITOS.efeitoAmbiente,
  formas: [] as Array<{ id: string; nome: string }>,
};