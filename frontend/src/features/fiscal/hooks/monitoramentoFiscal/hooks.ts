import { useCallback, useEffect, useRef, useState } from 'react';
import { enviarMensagemMascote } from '../../../mascote/utils/mascoteMensagens';
import type { MascoteHumor } from '../../../mascote/types/mascote';
import {
  buscarStatusMonitoramentoFiscal,
  dispararVerificacaoFiscalAgora,
} from '../../services/monitoramentoFiscal/api';
import type {
  EstadoServicoFiscal,
  RespostaMonitoramentoFiscal,
} from '../../types/monitoramentoFiscal/types';

export interface UseMonitoramentoFiscalOptions {
  pollingAtivo?: boolean;
  alertarMascote?: boolean;
  intervaloFallbackMs?: number;
}

const ESTADO_VAZIO: RespostaMonitoramentoFiscal = {
  habilitado: true,
  intervalo_segundos: 120,
  cooldown_alerta_segundos: 600,
  ultima_verificacao: null,
  resumo: { online: 0, lento: 0, instavel: 0, fora: 0 },
  servicos: [],
  historico_mudancas: [],
};

export function useMonitoramentoFiscal(options: UseMonitoramentoFiscalOptions = {}) {
  const pollingAtivo = options.pollingAtivo ?? true;
  const alertarMascote = options.alertarMascote ?? true;
  const intervaloFallbackMs = options.intervaloFallbackMs ?? 30000;

  const [dados, setDados] = useState<RespostaMonitoramentoFiscal>(ESTADO_VAZIO);
  const [carregando, setCarregando] = useState(false);
  const [verificandoAgora, setVerificandoAgora] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const estadosAnterioresRef = useRef<Record<string, EstadoServicoFiscal>>({});
  const ultimoAlertaRef = useRef<Record<string, number>>({});
  const inicializadoRef = useRef(false);

  const processarMudancasMascote = useCallback(
    (payload: RespostaMonitoramentoFiscal) => {
      if (!alertarMascote || payload.habilitado === false) return;

      const cooldownMs = Math.max(
        10000,
        Number(payload.cooldown_alerta_segundos ?? 600) * 1000
      );
      const agora = Date.now();
      const lista = payload.servicos ?? [];

      for (let i = 0; i < lista.length; i += 1) {
        const srv = lista[i];
        const anterior = estadosAnterioresRef.current[srv.id];
        estadosAnterioresRef.current[srv.id] = srv.estado;

        if (!inicializadoRef.current || anterior === undefined || anterior === srv.estado) {
          continue;
        }

        const ultimoAlerta = ultimoAlertaRef.current[srv.id] ?? 0;
        if (agora - ultimoAlerta < cooldownMs) {
          continue;
        }

        const caiuOuOscilou = srv.estado === 'fora' || srv.estado === 'instavel';
        const voltouNormal =
          (anterior === 'fora' || anterior === 'instavel' || anterior === 'lento') &&
          srv.estado === 'online';

        if (caiuOuOscilou) {
          const humor: MascoteHumor = srv.estado === 'fora' ? 'doidao' : 'surpreso';
          const cont = srv.contingencia ? ` (${srv.contingencia})` : '';
          enviarMensagemMascote(
            `${srv.nome} está ${srv.estado.toUpperCase()}!${cont}`,
            humor,
            8000
          );
          ultimoAlertaRef.current[srv.id] = agora;
        } else if (voltouNormal) {
          enviarMensagemMascote(`${srv.nome} voltou ao normal (ONLINE)!`, 'feliz', 6500);
          ultimoAlertaRef.current[srv.id] = agora;
        }
      }

      inicializadoRef.current = true;
    },
    [alertarMascote]
  );

  const atualizarStatus = useCallback(
    async (mostrarLoading = false) => {
      if (mostrarLoading) setCarregando(true);
      try {
        const payload = await buscarStatusMonitoramentoFiscal();
        setDados(payload);
        setErro(null);
        processarMudancasMascote(payload);
        return payload;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Erro ao carregar status fiscal.';
        setErro(msg);
        return null;
      } finally {
        if (mostrarLoading) setCarregando(false);
      }
    },
    [processarMudancasMascote]
  );

  const verificarAgora = useCallback(async () => {
    if (verificandoAgora) return null;
    setVerificandoAgora(true);
    try {
      const payload = await dispararVerificacaoFiscalAgora();
      setDados(payload);
      setErro(null);
      processarMudancasMascote(payload);
      return payload;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao executar verificação agora.';
      setErro(msg);
      return null;
    } finally {
      setVerificandoAgora(false);
    }
  }, [verificandoAgora, processarMudancasMascote]);

  useEffect(() => {
    if (!pollingAtivo) return;

    let cancelado = false;
    let timerId: number | undefined;

    const ciclo = async () => {
      const atual = await atualizarStatus(false);
      if (cancelado) return;

      const intervaloBackendMs =
        atual && typeof atual.intervalo_segundos === 'number' && atual.intervalo_segundos >= 15
          ? Math.min(atual.intervalo_segundos * 1000, 60000)
          : intervaloFallbackMs;

      timerId = window.setTimeout(ciclo, intervaloBackendMs);
    };

    ciclo();

    return () => {
      cancelado = true;
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [pollingAtivo, intervaloFallbackMs, atualizarStatus]);

  return {
    dados,
    carregando,
    verificandoAgora,
    erro,
    atualizarStatus,
    verificarAgora,
  };
}