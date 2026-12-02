import type { RespostaMonitoramentoFiscal } from '../../types/monitoramentoFiscal/types';

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') ||
  'http://127.0.0.1:5000';

function extrairData<T>(json: unknown): T {
  if (json && typeof json === 'object' && 'data' in json) {
    return (json as { data: T }).data;
  }
  return json as T;
}

export async function buscarStatusMonitoramentoFiscal(): Promise<RespostaMonitoramentoFiscal> {
  const resp = await fetch(`${API_BASE}/api/monitoramento-fiscal/status`, {
    cache: 'no-store',
  });
  if (!resp.ok) {
    throw new Error(`Falha ao consultar status fiscal (HTTP ${resp.status}).`);
  }
  const json = await resp.json();
  return extrairData<RespostaMonitoramentoFiscal>(json);
}

export async function dispararVerificacaoFiscalAgora(): Promise<RespostaMonitoramentoFiscal> {
  const resp = await fetch(`${API_BASE}/api/monitoramento-fiscal/verificar-agora`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!resp.ok) {
    throw new Error(`Falha ao verificar serviços fiscais (HTTP ${resp.status}).`);
  }
  const json = await resp.json();
  return extrairData<RespostaMonitoramentoFiscal>(json);
}