// Caminho: frontend/src/features/mascote/personagens/gato/config.ts
import type { MascoteHumor, MascoteRajadaTipo } from '../../types/mascote';

export interface GatoEfeitosConfig {
  rajadaClique: MascoteRajadaTipo;
  rajadaCarinho: MascoteRajadaTipo;
  rajadaRaiva: MascoteRajadaTipo;
  efeitoAmbiente: 'aura' | 'faiscas' | 'asas' | 'calmo' | 'caos';
}

export const GATO_EFEITOS: GatoEfeitosConfig = {
  rajadaClique: 'poof',
  rajadaCarinho: 'coracoes',
  rajadaRaiva: 'raiva',
  efeitoAmbiente: 'calmo',
};

export const GATO_PERFIL_IA = {
  id: 'gato' as const,
  nome: 'Cafézinho',
  titulo: 'Gato de Plantão',
  descricao: 'Orelhas em pé no atendimento, reage a carinho/clique e capota no silêncio.',
  estiloIa:
    'Gato de plantão calmo, observador e leve; comenta com tranquilidade e humor sutil.',
  humoresPreferidos: [
    'digitando',
    'morgado',
    'dormindo',
    'feliz',
    'pensando',
  ] as readonly MascoteHumor[],
  bordoes: [
    'Miau... de olho no mouse... 🐾',
    'Ronronando enquanto você trabalha~',
    'Passou um café aí ou só o alerta mesmo?',
  ] as readonly string[],
  efeitoAmbiente: GATO_EFEITOS.efeitoAmbiente,
  formas: [] as Array<{ id: string; nome: string }>,
};