// Caminho: frontend/src/features/mascote/utils/mascoteHumorTexto.ts
import type { MascoteBalaoFormato, MascoteHumor } from '../types/mascote';

export const FORMATO_BALAO_POR_HUMOR: Record<MascoteHumor, MascoteBalaoFormato> = {
  doidao: 'grito',
  digitando: 'fala',
  morgado: 'nuvem',
  dormindo: 'sono',
  susto: 'grito',
  clicado: 'alegre',
  tonto: 'grito',
  zonzo: 'zonzo',
  feliz: 'alegre',
  animado: 'alegre',
  bravo: 'raiva',
  triste: 'triste',
  surpreso: 'grito',
  pensando: 'nuvem',
};

const LIMITE_TEXTO_GRITO = 70;

export function formatoDoBalao(humor: MascoteHumor, texto: string): MascoteBalaoFormato {
  const formato = FORMATO_BALAO_POR_HUMOR[humor] ?? 'fala';
  if (formato === 'grito' && texto.trim().length > LIMITE_TEXTO_GRITO) return 'fala';
  return formato;
}

function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const REGRAS: Array<{ humor: MascoteHumor; padrao: RegExp }> = [
  {
    humor: 'bravo',
    padrao: /\b(raiva|odeio|idiota|burro|inutil|chega|para de)\b/,
  },
  {
    humor: 'triste',
    padrao:
      /\b(infelizmente|nao foi possivel|nao autorizado|cancelad\w*|negad\w*|denegad\w*|rejeitad\w*|recusad\w*|desculp\w*|sinto muito|perdeu)\b/,
  },
  {
    humor: 'doidao',
    padrao:
      /\b(urgente|critico|emergencia|parou tudo|fora do ar|indisponivel|socorro)\b/,
  },
  {
    humor: 'surpreso',
    padrao:
      /\b(erro|falha|bug|quebrou|caiu|travou|contingencia|inesperad\w*|alerta|atencao|cuidado)\b/,
  },
  {
    humor: 'animado',
    padrao: /\b(bora|vamos|uhul|nova venda|meta batida|bateu a meta)\b/,
  },
  {
    humor: 'feliz',
    padrao:
      /\b(obrigad\w*|valeu|parabens|otimo|excelente|sucesso|autorizad\w*|transmitid\w*|conclu\w*|pronto|finalizad\w*|resolvid\w*|tudo certo|bom dia|boa tarde|boa noite)\b/,
  },
  {
    humor: 'pensando',
    padrao:
      /\b(duvida|como|por que|porque|aguard\w*|processando|carregando|analisando|verificando|calculando|consultando)\b/,
  },
];

export function analisarMensagem(texto: string): MascoteHumor {
  const textoLimpo = typeof texto === 'string' ? texto.trim() : '';
  if (!textoLimpo) return 'digitando';

  const limpo = normalizar(textoLimpo);
  for (const regra of REGRAS) {
    if (regra.padrao.test(limpo)) return regra.humor;
  }

  if (/\?!\s*$/.test(textoLimpo)) return 'surpreso';
  if (/\?\s*$/.test(textoLimpo)) return 'pensando';
  if (/!\s*$/.test(textoLimpo)) return 'animado';

  return 'digitando';
}