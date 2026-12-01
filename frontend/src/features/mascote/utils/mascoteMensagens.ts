import {
  MASCOTE_HUMORES,
  type MascoteHumor,
  type MascoteMensagemEntrada,
} from '../types/mascote';

export const MASCOTE_MENSAGEM_EVENT = 'hetosoft:mascote-mensagem';

const CANAL_NOME = 'hetosoft_mascote_mensagens';
const TEXTO_MAXIMO = 240;
const DURACAO_MINIMA_MS = 1500;
const DURACAO_MAXIMA_MS = 20000;

const ORIGEM_ID = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

interface PacoteMensagem {
  origem: string;
  entrada: MascoteMensagemEntrada;
}

let canalCompartilhado: BroadcastChannel | null = null;

function obterCanal(): BroadcastChannel | null {
  if (canalCompartilhado) return canalCompartilhado;
  try {
    canalCompartilhado = new BroadcastChannel(CANAL_NOME);
    return canalCompartilhado;
  } catch {
    return null;
  }
}

function sanitizarEntrada(bruta: unknown): MascoteMensagemEntrada | null {
  if (!bruta || typeof bruta !== 'object') return null;
  const { texto, humor, duracaoMs } = bruta as Partial<MascoteMensagemEntrada>;
  if (typeof texto !== 'string') return null;

  const limpo = texto.replace(/\s+/g, ' ').trim().slice(0, TEXTO_MAXIMO);
  if (!limpo) return null;

  const humorValido =
    typeof humor === 'string' && (MASCOTE_HUMORES as readonly string[]).includes(humor)
      ? (humor as MascoteHumor)
      : undefined;

  const duracaoValida =
    typeof duracaoMs === 'number' && Number.isFinite(duracaoMs)
      ? Math.min(Math.max(duracaoMs, DURACAO_MINIMA_MS), DURACAO_MAXIMA_MS)
      : undefined;

  return { texto: limpo, humor: humorValido, duracaoMs: duracaoValida };
}

export function enviarMensagemMascote(
  texto: string,
  humor?: MascoteHumor,
  duracaoMs?: number
): void {
  const entrada = sanitizarEntrada({ texto, humor, duracaoMs });
  if (!entrada) return;

  window.dispatchEvent(
    new CustomEvent<MascoteMensagemEntrada>(MASCOTE_MENSAGEM_EVENT, { detail: entrada })
  );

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
  window.addEventListener(MASCOTE_MENSAGEM_EVENT, aoEventoLocal);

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
    window.removeEventListener(MASCOTE_MENSAGEM_EVENT, aoEventoLocal);
    if (canal) {
      canal.removeEventListener('message', aoMensagemCanal);
    }
  };
}