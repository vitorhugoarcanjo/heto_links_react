// Caminho: frontend/src/features/mascote/components/shared/iconePersonagem.ts
type AmbienteEfeito = 'aura' | 'faiscas' | 'asas' | 'calmo' | 'caos';

const ICONE_POR_AMBIENTE: Record<AmbienteEfeito, string> = {
  aura: '🔥',
  asas: '🪽',
  faiscas: '🤖',
  calmo: '🐾',
  caos: '⚡',
};

export function resolverIconePersonagem(definicao: {
  icone?: string;
  efeitos?: { efeitoAmbiente?: AmbienteEfeito };
}): string {
  if (definicao.icone) return definicao.icone;
  const ambiente = definicao.efeitos?.efeitoAmbiente;
  return (ambiente && ICONE_POR_AMBIENTE[ambiente]) || '🎭';
}