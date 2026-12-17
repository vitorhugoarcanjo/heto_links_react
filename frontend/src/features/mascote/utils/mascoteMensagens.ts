// frontend/src/features/mascote/utils/mascoteMensagens.ts
import {
  MASCOTE_HUMORES,
  type MascoteHumor,
  type MascoteMensagemEntrada,
  type MascoteOrigemMensagem,
  type MascotePrioridade,
} from '../types/mascote';

export const MASCOTE_MENSAGEM_EVENT = 'hetosoft:mascote-mensagem';

const CANAL_NOME = 'hetosoft_mascote_mensagens';
const TEXTO_MAXIMO = 240;
const DURACAO_MINIMA_MS = 1500;
const DURACAO_MAXIMA_MS = 20000;
const PRIORIDADES_VALIDAS: ReadonlySet<string> = new Set([
  'baixa',
  'normal',
  'alta',
  'critica',
]);

const ORIGENS_VALIDAS: ReadonlySet<MascoteOrigemMensagem> = new Set([
  'sistema',
  'ia',
  'usuario',
  'cache',
  'fallback',
]);

const ORIGEM_ID = `${Date.now().toString(36)}-${Math.random()
  .toString(36)
  .slice(2, 8)}`;

interface PacoteMensagem {
  origem: string;
  entrada: MascoteMensagemEntrada;
}

let canalCompartilhado: BroadcastChannel | null = null;

function obterCanal(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  if (canalCompartilhado) return canalCompartilhado;
  try {
    canalCompartilhado = new BroadcastChannel(CANAL_NOME);
    return canalCompartilhado;
  } catch {
    return null;
  }
}

function sanitizarUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const limpo = raw.trim();
  if (!limpo) return undefined;
  try {
    const parsed = new URL(limpo);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function sanitizarEntrada(bruta: unknown): MascoteMensagemEntrada | null {
  if (!bruta || typeof bruta !== 'object') return null;
  const dados = bruta as Partial<MascoteMensagemEntrada> & {
    tag?: unknown;
    origem?: unknown;
    ia?: unknown;
  };
  if (typeof dados.texto !== 'string') return null;

  const limpo = dados.texto.replace(/\s+/g, ' ').trim().slice(0, TEXTO_MAXIMO);
  if (!limpo) return null;

  const humorValido =
    typeof dados.humor === 'string' &&
    (MASCOTE_HUMORES as readonly string[]).includes(dados.humor)
      ? (dados.humor as MascoteHumor)
      : undefined;

  const duracaoValida =
    typeof dados.duracaoMs === 'number' && Number.isFinite(dados.duracaoMs)
      ? Math.min(Math.max(dados.duracaoMs, DURACAO_MINIMA_MS), DURACAO_MAXIMA_MS)
      : undefined;

  const prioridadeValida =
    typeof dados.prioridade === 'string' && PRIORIDADES_VALIDAS.has(dados.prioridade)
      ? (dados.prioridade as MascotePrioridade)
      : undefined;

  const chaveDeduplicacao =
    typeof dados.chaveDeduplicacao === 'string' && dados.chaveDeduplicacao.trim()
      ? dados.chaveDeduplicacao.trim().slice(0, 120)
      : undefined;

  const cooldownMs =
    typeof dados.cooldownMs === 'number' &&
    Number.isFinite(dados.cooldownMs) &&
    dados.cooldownMs >= 0
      ? Math.min(dados.cooldownMs, 3_600_000)
      : undefined;

  const tag =
    typeof dados.tag === 'string' && dados.tag.trim()
      ? dados.tag.trim().slice(0, 40)
      : undefined;

  const origem =
    typeof dados.origem === 'string' &&
    ORIGENS_VALIDAS.has(dados.origem as MascoteOrigemMensagem)
      ? (dados.origem as MascoteOrigemMensagem)
      : undefined;

  const ia = typeof dados.ia === 'boolean' ? dados.ia : undefined;

  const url = sanitizarUrl(dados.url);
  const rotuloLink =
    url && typeof dados.rotuloLink === 'string' && dados.rotuloLink.trim()
      ? dados.rotuloLink.trim().slice(0, 32)
      : url
        ? 'Abrir portal'
        : undefined;

  return {
    texto: limpo,
    humor: humorValido,
    duracaoMs: duracaoValida,
    prioridade: prioridadeValida,
    chaveDeduplicacao,
    cooldownMs,
    tag,
    origem,
    ia,
    url,
    rotuloLink,
  };
}

export function enviarMensagemMascote(
  entradaOuTexto: MascoteMensagemEntrada | string,
  humor?: MascoteHumor,
  duracaoMs?: number
): void {
  const bruto: MascoteMensagemEntrada =
    typeof entradaOuTexto === 'string'
      ? { texto: entradaOuTexto, humor, duracaoMs }
      : entradaOuTexto;

  const entrada = sanitizarEntrada(bruto);
  if (!entrada) return;

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<MascoteMensagemEntrada>(MASCOTE_MENSAGEM_EVENT, {
        detail: entrada,
      })
    );
  }

  const canal = obterCanal();
  if (canal) {
    try {
      const pacote: PacoteMensagem = { origem: ORIGEM_ID, entrada };
      canal.postMessage(pacote);
    } catch {
      // ignora erro de postMessage
    }
  }
}

export function ouvirMensagensMascote(
  callback: (entrada: MascoteMensagemEntrada) => void
): () => void {
  const aoEventoLocal = (e: Event) => {
    const entrada = sanitizarEntrada((e as CustomEvent).detail);
    if (entrada) callback(entrada);
  };

  if (typeof window !== 'undefined') {
    window.addEventListener(MASCOTE_MENSAGEM_EVENT, aoEventoLocal);
  }

  const canal = obterCanal();
  const aoMensagemCanal = (ev: MessageEvent<PacoteMensagem>) => {
    if (!ev.data || ev.data.origem === ORIGEM_ID) return;
    const entrada = sanitizarEntrada(ev.data.entrada);
    if (entrada) callback(entrada);
  };

  if (canal) {
    canal.addEventListener('message', aoMensagemCanal);
  }

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener(MASCOTE_MENSAGEM_EVENT, aoEventoLocal);
    }
    if (canal) {
      canal.removeEventListener('message', aoMensagemCanal);
    }
  };
}