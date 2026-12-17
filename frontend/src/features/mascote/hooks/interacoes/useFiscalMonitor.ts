
// frontend/src/features/mascote/hooks/interacoes/useFiscalMonitor.ts

import { useCallback, useEffect, useRef } from 'react';
import type { DispararFalaIaParams } from '../ia/useMascoteIa';
import type {
  MascoteHumor,
  MascotePrioridade,
} from '../../types/mascote';
import { enviarMensagemMascote } from '../../utils/mascoteMensagens';

export type EstadoServicoFiscal =
  | 'online'
  | 'lento'
  | 'instavel'
  | 'fora';

export interface ServicoFiscalStatus {
  id: string;
  codigo: string;
  nome: string;
  categoria: 'sefaz' | 'nfse' | string;
  estado: EstadoServicoFiscal;
  latencia_ms?: number | null;
  detalhe?: string;
  contingencia?: string;
  url?: string;
}

export interface RespostaFiscalStatus {
  habilitado?: boolean;
  intervalo_segundos?: number;
  cooldown_alerta_segundos?: number;
  servicos?: ServicoFiscalStatus[];
}

export type MascotePerguntarIaFn = (
  params: DispararFalaIaParams
) => Promise<string | undefined>;

export interface UseFiscalMonitorOptions {
  enabled?: boolean;
  baseUrl?: string;
  intervaloFallbackMs?: number;
  perguntarIa?: MascotePerguntarIaFn;
}

const INTERVALO_MINIMO_MS = 15_000;
const INTERVALO_MAXIMO_MS = 60_000;
const COOLDOWN_MINIMO_MS = 10_000;
const COOLDOWN_PADRAO_SEGUNDOS = 600;

const DURACAO_ALERTA_CRITICO_MS = 9_500;
const DURACAO_RETORNO_ONLINE_MS = 6_500;
const TIMEOUT_FETCH_MS = 8_000;

function obterPerguntarIa(
  injetada?: MascotePerguntarIaFn
): MascotePerguntarIaFn | undefined {
  if (typeof injetada === 'function') {
    return injetada;
  }

  if (typeof window === 'undefined') {
    return undefined;
  }

  const win = window as unknown as {
    mascotePerguntarIa?: MascotePerguntarIaFn;
  };

  return typeof win.mascotePerguntarIa === 'function'
    ? win.mascotePerguntarIa
    : undefined;
}

function resolverHumorCritico(
  estado: EstadoServicoFiscal
): MascoteHumor {
  return estado === 'fora' ? 'doidao' : 'surpreso';
}

function resolverPrioridadeCritica(
  estado: EstadoServicoFiscal
): MascotePrioridade {
  return estado === 'fora' ? 'critica' : 'alta';
}

function montarTextoFallbackCritico(
  srv: ServicoFiscalStatus
): string {
  const contingencia = srv.contingencia
    ? ` — ${srv.contingencia}`
    : '';

  return `${srv.nome} está ${srv.estado.toUpperCase()}!${contingencia}`;
}

export function useFiscalMonitor(
  options: UseFiscalMonitorOptions = {}
) {
  const {
    enabled = true,
    baseUrl = 'http://127.0.0.1:5000',
    intervaloFallbackMs = 30_000,
    perguntarIa: perguntarIaInjetada,
  } = options;

  // Estados anteriores dos serviços fiscais.
  const estadosAnterioresRef = useRef<
    Map<string, EstadoServicoFiscal>
  >(new Map());

  // Último alerta disparado para cada serviço.
  const ultimoAlertaPorChaveRef = useRef<
    Map<string, number>
  >(new Map());

  // Evita consultas simultâneas para a mesma chave.
  const consultasEmVooRef = useRef<Set<string>>(
    new Set()
  );

  // Controla a primeira inicialização do monitor.
  const inicializadoRef = useRef<boolean>(false);

  // Referência atual da função de IA.
  const perguntarIaRef = useRef<
    MascotePerguntarIaFn | undefined
  >(perguntarIaInjetada);

  useEffect(() => {
    perguntarIaRef.current = perguntarIaInjetada;
  }, [perguntarIaInjetada]);

  const dispararAlertaCritico = useCallback(
    async (
      srv: ServicoFiscalStatus,
      estadoAnterior: EstadoServicoFiscal,
      chave: string,
      cooldownMs: number,
      estaAtivo: () => boolean
    ): Promise<void> => {
      if (consultasEmVooRef.current.has(chave)) {
        return;
      }

      const humor = resolverHumorCritico(srv.estado);
      const prioridade = resolverPrioridadeCritica(srv.estado);

      const textoFallback = montarTextoFallbackCritico(srv);
      const rotuloLink = srv.url ? 'Abrir portal' : undefined;

      const enviarFallback = () => {
        if (!estaAtivo()) return;

        enviarMensagemMascote({
          texto: textoFallback,
          humor,
          tag: 'alerta_fiscal',
          duracaoMs: DURACAO_ALERTA_CRITICO_MS,
          prioridade,
          chaveDeduplicacao: chave,
          cooldownMs,
          url: srv.url,
          rotuloLink,
        });
      };

      const fnIa = obterPerguntarIa(
        perguntarIaRef.current
      );

      if (!fnIa) {
        enviarFallback();
        return;
      }

      consultasEmVooRef.current.add(chave);

      try {
        const respostaIa = await fnIa({
          evento: `alerta_${srv.estado}_${srv.id}`,
          categoria: 'alerta_fiscal',
          humor,
          prioridade,
          duracaoMs: DURACAO_ALERTA_CRITICO_MS,
          chaveDeduplicacao: chave,
          cooldownMs,
          contexto: {
            servico: {
              id: srv.id,
              codigo: srv.codigo,
              nome: srv.nome,
              categoria: srv.categoria,
              estadoAnterior,
              estadoAtual: srv.estado,
              latenciaMs: srv.latencia_ms ?? null,
              detalhe: srv.detalhe ?? '',
              contingencia: srv.contingencia ?? '',
              url: srv.url ?? '',
            },
          },
        });

        if (!estaAtivo()) return;

        if (!respostaIa || !respostaIa.trim()) {
          enviarFallback();
        }
      } catch {
        if (estaAtivo()) {
          enviarFallback();
        }
      } finally {
        consultasEmVooRef.current.delete(chave);
      }
    },
    []
  );

  useEffect(() => {
    if (!enabled) {
      inicializadoRef.current = false;
      estadosAnterioresRef.current.clear();
      ultimoAlertaPorChaveRef.current.clear();
      consultasEmVooRef.current.clear();

      return;
    }

    let cancelado = false;
    let timerId: number | undefined;

    let intervaloAtualMs = intervaloFallbackMs;

    const baseLimpa = baseUrl.replace(/\/+$/, '');

    const estaAtivo = () => !cancelado;

    const verificar = async () => {
      try {
        const signal =
          typeof AbortSignal !== 'undefined' &&
          typeof AbortSignal.timeout === 'function'
            ? AbortSignal.timeout(TIMEOUT_FETCH_MS)
            : undefined;

        const resp = await fetch(
          `${baseLimpa}/api/monitoramento-fiscal/status`,
          {
            cache: 'no-store',
            signal,
          }
        );

        if (!resp.ok || cancelado) return;

        const json = (await resp.json()) as {
          data?: RespostaFiscalStatus;
        } & RespostaFiscalStatus;

        if (cancelado) return;

        const payload: RespostaFiscalStatus =
          json?.data ?? json;

        if (!payload || payload.habilitado === false) {
          return;
        }

        const cooldownSegundos =
          typeof payload.cooldown_alerta_segundos === 'number' &&
          Number.isFinite(payload.cooldown_alerta_segundos)
            ? payload.cooldown_alerta_segundos
            : COOLDOWN_PADRAO_SEGUNDOS;

        const cooldownMs = Math.max(
          COOLDOWN_MINIMO_MS,
          cooldownSegundos * 1000
        );

        if (
          typeof payload.intervalo_segundos === 'number' &&
          Number.isFinite(payload.intervalo_segundos) &&
          payload.intervalo_segundos * 1000 >=
            INTERVALO_MINIMO_MS
        ) {
          intervaloAtualMs = Math.min(
            Math.max(
              payload.intervalo_segundos * 1000,
              INTERVALO_MINIMO_MS
            ),
            INTERVALO_MAXIMO_MS
          );
        }

        const servicos = Array.isArray(payload.servicos)
          ? payload.servicos
          : [];

        const agora = Date.now();

        for (const srv of servicos) {
          if (!srv?.id || !srv?.estado) continue;

          const anterior =
            estadosAnterioresRef.current.get(srv.id);

          estadosAnterioresRef.current.set(
            srv.id,
            srv.estado
          );

          if (
            !inicializadoRef.current ||
            anterior === undefined ||
            anterior === srv.estado
          ) {
            continue;
          }

          const caiuOuOscilou =
            srv.estado === 'fora' ||
            srv.estado === 'instavel';

          const voltouNormal =
            (
              anterior === 'fora' ||
              anterior === 'instavel' ||
              anterior === 'lento'
            ) && srv.estado === 'online';

          // Serviço caiu ou apresentou instabilidade.
          if (caiuOuOscilou) {
            const chave = `fiscal:${srv.id}:${srv.estado}`;

            const ultimo =
              ultimoAlertaPorChaveRef.current.get(chave) ?? 0;

            if (agora - ultimo < cooldownMs) {
              continue;
            }

            ultimoAlertaPorChaveRef.current.set(
              chave,
              agora
            );

            void dispararAlertaCritico(
              srv,
              anterior,
              chave,
              cooldownMs,
              estaAtivo
            );
          }

          // Serviço voltou ao funcionamento normal.
          else if (voltouNormal) {
            const chave = `fiscal:${srv.id}:online`;

            const ultimo =
              ultimoAlertaPorChaveRef.current.get(chave) ?? 0;

            if (agora - ultimo < cooldownMs) {
              continue;
            }

            ultimoAlertaPorChaveRef.current.set(
              chave,
              agora
            );

            enviarMensagemMascote({
              texto: `${srv.nome} voltou ao normal (ONLINE)!`,
              humor: 'feliz',
              tag: 'alerta_fiscal',
              duracaoMs: DURACAO_RETORNO_ONLINE_MS,
              prioridade: 'normal',
              chaveDeduplicacao: chave,
              cooldownMs,
              url: srv.url,
              rotuloLink: srv.url ? 'Conferir' : undefined,
            });
          }
        }

        inicializadoRef.current = true;
      } catch {
        // Falha transitória de rede ou backend.
        // O próximo ciclo tentará novamente.
      } finally {
        if (!cancelado && typeof window !== 'undefined') {
          timerId = window.setTimeout(
            verificar,
            intervaloAtualMs
          );
        }
      }
    };

    void verificar();

    return () => {
      cancelado = true;

      if (
        timerId !== undefined &&
        typeof window !== 'undefined'
      ) {
        window.clearTimeout(timerId);
      }
    };
  }, [
    enabled,
    baseUrl,
    intervaloFallbackMs,
    dispararAlertaCritico,
  ]);
}
