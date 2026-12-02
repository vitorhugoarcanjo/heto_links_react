export type EstadoServicoFiscal = 'online' | 'lento' | 'instavel' | 'fora';

export interface ServicoFiscalStatus {
  id: string;
  codigo: string;
  nome: string;
  categoria: 'sefaz' | 'nfse' | string;
  url: string;
  estado: EstadoServicoFiscal;
  estado_anterior?: EstadoServicoFiscal | null;
  mudou_estado?: boolean;
  status_http?: number | null;
  latencia_ms?: number | null;
  detalhe?: string;
  contingencia?: string;
  verificado_em?: string;
}

export interface HistoricoMudancaFiscal {
  id: string;
  codigo: string;
  nome: string;
  categoria: string;
  de: EstadoServicoFiscal | null;
  para: EstadoServicoFiscal;
  detalhe: string;
  contingencia: string;
  ocorrido_em: string;
}

export interface ResumoEstadosFiscal {
  online: number;
  lento: number;
  instavel: number;
  fora: number;
}

export interface RespostaMonitoramentoFiscal {
  habilitado: boolean;
  intervalo_segundos: number;
  cooldown_alerta_segundos: number;
  ultima_verificacao: string | null;
  resumo: ResumoEstadosFiscal;
  servicos: ServicoFiscalStatus[];
  historico_mudancas: HistoricoMudancaFiscal[];
}