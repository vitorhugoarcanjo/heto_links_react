// Caminho: frontend/src/features/mascote/components/balao/balaoEstilo.ts
import type { MascoteHumor, MascoteMensagem } from '../../types/mascote';

export interface EstiloReacaoBalao {
  classe: string;
  tag: string;
  origem?: 'ia' | 'sistema' | 'interacao';
}

export interface OpcoesEstiloBalao {
  humor: MascoteHumor;
  texto: string;
  mensagem?: MascoteMensagem | null;
}

const PALAVRAS_ALERTA = [
  'erro',
  'falha',
  'alerta',
  'cuidado',
  'rejeit',
  'instabil',
];

export function resolverEstiloBalao(
  humor: MascoteHumor,
  texto: string,
  mensagem?: MascoteMensagem | null
): EstiloReacaoBalao {
  const txt = texto.toLowerCase();
  const origem: EstiloReacaoBalao['origem'] =
    mensagem?.origem === 'ia' || mensagem?.ia
      ? 'ia'
      : humor === 'clicado'
        ? 'interacao'
        : 'sistema';

  // Mensagem urgente continua como alerta, mesmo se o boneco for clicado
  if (mensagem?.prioridade === 'alta' || mensagem?.prioridade === 'critica') {
    return { classe: 'alerta', tag: '⚠️ alerta', origem };
  }

  if (humor === 'bravo' || humor === 'doidao') {
    return {
      classe: 'grito',
      tag: humor === 'doidao' ? '⚡ modo insano' : '🔥 furioso',
      origem,
    };
  }

  if (
    humor === 'susto' ||
    humor === 'surpreso' ||
    PALAVRAS_ALERTA.some((termo) => txt.includes(termo))
  ) {
    return {
      classe: 'alerta',
      tag: '⚠️ alerta',
      origem,
    };
  }

  if (humor === 'feliz' || humor === 'animado' || humor === 'clicado') {
    if (
      humor === 'clicado' &&
      (txt.includes('carinho') || txt.includes('❤') || txt.includes('💖'))
    ) {
      return { classe: 'carinho', tag: '💖 carinho', origem };
    }
    return {
      classe: 'sucesso',
      tag: humor === 'clicado' ? '✨ reação' : '🎉 mandou bem',
      origem,
    };
  }

  if (humor === 'pensando') {
    return { classe: 'pensamento', tag: '💡 pensando', origem };
  }

  if (humor === 'tonto' || humor === 'zonzo') {
    return { classe: 'zonzo', tag: '💫 zonzo', origem };
  }

  if (humor === 'dormindo' || humor === 'triste' || humor === 'morgado') {
    const tag =
      humor === 'dormindo'
        ? '💤 cochilando'
        : humor === 'triste'
          ? '🌧️ baixo astral'
          : '🥱 cansado';
    return { classe: 'sussurro', tag, origem };
  }

  return {
    classe: 'padrao',
    tag: origem === 'ia' ? '🤖 ia' : '💬 suporte',
    origem,
  };
}