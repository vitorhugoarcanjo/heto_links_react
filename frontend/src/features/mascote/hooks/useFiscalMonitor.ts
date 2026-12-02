import { useEffect, useRef } from "react";
import { enviarMensagemMascote } from "../utils/mascoteMensagens";
import type { MascoteHumor } from "../types/mascote";

export type EstadoServicoFiscal = "online" | "lento" | "instavel" | "fora";

export interface ServicoFiscalStatus {
  id: string;
  codigo: string;
  nome: string;
  categoria: "sefaz" | "nfse" | string;
  estado: EstadoServicoFiscal;
  latencia_ms?: number | null;
  detalhe?: string;
  contingencia?: string;
}

export interface RespostaFiscalStatus {
  habilitado?: boolean;
  intervalo_segundos?: number;
  cooldown_alerta_segundos?: number;
  servicos?: ServicoFiscalStatus[];
}

interface UseFiscalMonitorOptions {
  enabled?: boolean;
  baseUrl?: string;
  intervaloFallbackMs?: number;
}

export function useFiscalMonitor(options: UseFiscalMonitorOptions = {}) {
  const {
    enabled = true,
    baseUrl = "http://127.0.0.1:5000",
    intervaloFallbackMs = 30000,
  } = options;

  const estadosAnterioresRef = useRef>(new Map());
  const ultimoAlertaPorServicoRef = useRef>(new Map());
  const inicializadoRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    let cancelado = false;
    let timerId: number | undefined;
    let intervaloAtualMs = intervaloFallbackMs;

    const verificar = async () => {
      try {
        const resp = await fetch(`${baseUrl}/api/fiscal/status`, {
          cache: "no-store",
        });
        if (!resp.ok) return;

        const json = await resp.json();
        const payload: RespostaFiscalStatus = json?.data ?? json;
        if (!payload || payload.habilitado === false) return;

        const cooldownMs = Math.max(
          10_000,
          Number(payload.cooldown_alerta_segundos ?? 600) * 1000
        );
        if (typeof payload.intervalo_segundos === "number" && payload.intervalo_segundos >= 15) {
          intervaloAtualMs = Math.min(payload.intervalo_segundos * 1000, 60_000);
        }

        const servicos = Array.isArray(payload.servicos) ? payload.servicos : [];
        const agora = Date.now();

        for (const srv of servicos) {
          const anterior = estadosAnterioresRef.current.get(srv.id);
          estadosAnterioresRef.current.set(srv.id, srv.estado);

          if (!inicializadoRef.current || anterior === undefined || anterior === srv.estado) {
            continue;
          }

          const ultimoAlerta = ultimoAlertaPorServicoRef.current.get(srv.id) ?? 0;
          if (agora - ultimoAlerta < cooldownMs) {
            continue;
          }

          const caiuOuOscilou = srv.estado === "fora" || srv.estado === "instavel";
          const voltouNormal =
            (anterior === "fora" || anterior === "instavel" || anterior === "lento") &&
            srv.estado === "online";

          if (caiuOuOscilou) {
            const humor: MascoteHumor = srv.estado === "fora" ? "doidao" : "surpreso";
            const cont = srv.contingencia ? ` (${srv.contingencia})` : "";
            enviarMensagemMascote(
              `${srv.nome} está ${srv.estado.toUpperCase()}!${cont}`,
              humor,
              8000
            );
            ultimoAlertaPorServicoRef.current.set(srv.id, agora);
          } else if (voltouNormal) {
            enviarMensagemMascote(
              `${srv.nome} voltou ao normal (ONLINE)!`,
              "feliz",
              6500
            );
            ultimoAlertaPorServicoRef.current.set(srv.id, agora);
          }
        }

        inicializadoRef.current = true;
      } catch {
        // Silencioso para não poluir nem bloquear o Electron/UI
      } finally {
        if (!cancelado) {
          timerId = window.setTimeout(verificar, intervaloAtualMs);
        }
      }
    };

    verificar();

    return () => {
      cancelado = true;
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [enabled, baseUrl, intervaloFallbackMs]);
}