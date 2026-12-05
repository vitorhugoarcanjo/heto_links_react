// Caminho: frontend/src/features/mascote/personagens/sanguinius/animacoes.ts

/** Nomes das animações gravadas dentro do Sanguinius.glb */
export type SanguiniusAnimacao = 'idle' | 'clique' | 'feliz' | 'bravo' | 'triste' | 'ataque';

const ANIMACAO_POR_HUMOR: Record<string, SanguiniusAnimacao> = {
  clicado: 'clique',
  feliz: 'feliz',
  animado: 'feliz',
  bravo: 'bravo',
  doidao: 'ataque',
  triste: 'triste',
  tonto: 'triste',
  surpreso: 'ataque',
  dormindo: 'triste',
  digitando: 'idle',
  pensando: 'idle',
};

export function animacaoDoHumor(humor: string): SanguiniusAnimacao {
  return ANIMACAO_POR_HUMOR[humor] ?? 'idle';
}

export const VELOCIDADE_POR_FORMA: Record<string, number> = {
  base: 1,
  ascensao: 1.2,
  furia: 1.4,
};