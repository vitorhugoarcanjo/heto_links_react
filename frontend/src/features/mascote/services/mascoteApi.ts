// Caminho: frontend/src/features/mascote/services/mascoteApi.ts
import type {
  MascoteCategoriaEvento,
  MascoteHumor,
  MascotePersonagemId,
  MascotePrioridade,
} from '../types/mascote';
import { montarResumoCatalogoParaIa } from '../personagens/registroPersonagens';

export type { MascoteCategoriaEvento };

export type OrigemRespostaMascoteIa =
  | 'ia'
  | 'cache'
  | 'stale'
  | 'fallback'
  | 'fallback_local';

export interface RequisicaoMascoteIa {
  personagem: MascotePersonagemId;
  pergunta?: string;
  forma?: string | null;
  humor?: MascoteHumor;
  categoria?: MascoteCategoriaEvento;
  evento?: string;
  contexto?: Record<string, unknown>;
  prioridade?: MascotePrioridade;
}

export type RequisicaoConsultaIa = RequisicaoMascoteIa;

export interface RespostaMascoteIa {
  texto: string;
  humor?: MascoteHumor;
  tag?: string;
  origem?: OrigemRespostaMascoteIa;
  modo?: string;
  model?: string;
  usouReserva?: boolean;
  httpStatus?: number;
  explicacao?: string;
  passos?: string[];
  contingencia?: string;
  raw?: unknown;
}

export type RespostaConsultaIa = RespostaMascoteIa;

export class MascoteApiError extends Error {
  readonly httpStatus: number;
  readonly detalhe: unknown;
  readonly bodyRaw: string;

  constructor(message: string, httpStatus: number, detalhe: unknown, bodyRaw = '') {
    super(message);
    this.name = 'MascoteApiError';
    this.httpStatus = httpStatus;
    this.detalhe = detalhe;
    this.bodyRaw = bodyRaw;
  }
}

export interface RequisicaoFrasesMascoteIa {
  personagem: MascotePersonagemId;
  forma?: string;
  humor?: MascoteHumor;
  categoria?: MascoteCategoriaEvento;
  quantidade?: number;
  refresh?: boolean;
  incluirContexto?: boolean;
  contexto?: Record<string, unknown>;
}

export interface RespostaFrasesIa {
  frases: string[];
  origem?: OrigemRespostaMascoteIa;
}

function normalizarOrigem(origem: unknown): OrigemRespostaMascoteIa | undefined {
  if (
    origem === 'ia' ||
    origem === 'cache' ||
    origem === 'stale' ||
    origem === 'fallback' ||
    origem === 'fallback_local'
  ) {
    return origem;
  }
  return undefined;
}

function extrairMensagemErro(json: unknown, textoBruto: string, status: number): string {
  if (json && typeof json === 'object') {
    const obj = json as Record<string, unknown>;
    const candidato = obj.erro ?? obj.error ?? obj.mensagem ?? obj.message ?? obj.detail;
    if (typeof candidato === 'string' && candidato.trim()) {
      return candidato.trim();
    }
    if (obj.data && typeof obj.data === 'object') {
      const inner = obj.data as Record<string, unknown>;
      const innerMsg = inner.erro ?? inner.error ?? inner.mensagem ?? inner.message;
      if (typeof innerMsg === 'string' && innerMsg.trim()) {
        return innerMsg.trim();
      }
    }
  }
  if (textoBruto.trim()) {
    return textoBruto.trim().slice(0, 240);
  }
  return `Falha HTTP ${status}`;
}

export async function consultarMascoteIa(
  req: RequisicaoMascoteIa,
  baseUrl = 'http://127.0.0.1:5000'
): Promise<RespostaMascoteIa> {
  const baseLimpa = baseUrl.replace(/\/+$/, '');
  const url = `${baseLimpa}/api/mascote/ia`;

  const bodyEnvio = {
    personagem: req.personagem,
    ...(req.pergunta ? { pergunta: req.pergunta } : {}),
    forma: req.forma ?? null,
    ...(req.humor ? { humor: req.humor } : {}),
    ...(req.categoria ? { categoria: req.categoria } : {}),
    ...(req.evento ? { evento: req.evento } : {}),
    ...(req.prioridade ? { prioridade: req.prioridade } : {}),
    ...(req.contexto ? { contexto: req.contexto } : {}),
    catalogoPersonagens: montarResumoCatalogoParaIa(),
  };

  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bodyEnvio),
  });

  const textoBruto = await resp.text();
  let json: unknown = null;
  if (textoBruto.trim()) {
    try {
      json = JSON.parse(textoBruto);
    } catch {
      json = textoBruto;
    }
  }

  if (!resp.ok) {
    const msgErro = extrairMensagemErro(json, textoBruto, resp.status);
    throw new MascoteApiError(
      `HTTP ${resp.status}: ${msgErro}`,
      resp.status,
      json ?? textoBruto,
      textoBruto
    );
  }

  const root = json && typeof json === 'object' ? (json as Record<string, unknown>) : {};
  const payload =
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root;

  const textoCandidato =
    typeof payload.texto === 'string' && payload.texto.trim()
      ? payload.texto.trim()
      : typeof payload.resumo_balao === 'string' && payload.resumo_balao.trim()
      ? payload.resumo_balao.trim()
      : typeof payload.explicacao === 'string' && payload.explicacao.trim()
      ? payload.explicacao.trim()
      : '';

  const modoStr = typeof payload.modo === 'string' ? payload.modo : undefined;
  const origemInferida: OrigemRespostaMascoteIa | undefined =
    normalizarOrigem(payload.origem) ??
    (modoStr === 'fallback_local' ? 'fallback_local' : modoStr === 'ia' ? 'ia' : undefined);

  return {
    texto: textoCandidato,
    humor: (payload.humor as MascoteHumor | undefined) ?? req.humor,
    tag: typeof payload.tag === 'string' ? payload.tag : undefined,
    origem: origemInferida,
    modo: modoStr,
    model: typeof payload.model === 'string' ? payload.model : undefined,
    usouReserva:
      typeof payload.usou_reserva === 'boolean' ? payload.usou_reserva : undefined,
    httpStatus: resp.status,
    explicacao:
      typeof payload.explicacao === 'string' ? payload.explicacao : undefined,
    passos: Array.isArray(payload.passos)
      ? payload.passos.map((p) => String(p))
      : undefined,
    contingencia:
      typeof payload.contingencia === 'string' ? payload.contingencia : undefined,
    raw: json,
  };
}

export async function buscarFrasesMascoteIa(
  req: RequisicaoFrasesMascoteIa,
  baseUrl = 'http://127.0.0.1:5000'
): Promise<string[]> {
  const baseLimpa = baseUrl.replace(/\/+$/, '');
  const params = new URLSearchParams({
    personagem: String(req.personagem),
    ...(req.forma ? { forma: req.forma } : {}),
    ...(req.humor ? { humor: String(req.humor) } : {}),
    ...(req.categoria ? { categoria: req.categoria } : {}),
    ...(req.quantidade ? { quantidade: String(req.quantidade) } : {}),
    ...(req.refresh ? { refresh: 'true' } : {}),
    ...(req.incluirContexto ? { incluir_contexto: 'true' } : {}),
  });
  const resp = await fetch(`${baseLimpa}/api/mascote/frases-ia?${params.toString()}`, {
    cache: 'no-store',
  });
  if (!resp.ok) {
    const txt = await resp.text().catch(() => '');
    throw new MascoteApiError(
      `HTTP ${resp.status}: ${txt || 'Erro ao buscar frases'}`,
      resp.status,
      txt,
      txt
    );
  }
  const json = await resp.json();
  const lista = Array.isArray(json?.data?.frases)
    ? json.data.frases
    : Array.isArray(json?.frases)
    ? json.frases
    : Array.isArray(json?.data)
    ? json.data
    : [];

  const frasesExtraidas: string[] = [];
  for (const item of lista) {
    if (typeof item === 'string' && item.trim()) {
      frasesExtraidas.push(item.trim());
    } else if (
      item &&
      typeof item === 'object' &&
      typeof (item as { texto?: unknown }).texto === 'string' &&
      ((item as { texto: string }).texto).trim()
    ) {
      frasesExtraidas.push((item as { texto: string }).texto.trim());
    }
  }
  return frasesExtraidas;
}

export const buscarFrasesIaPersonagem = buscarFrasesMascoteIa;