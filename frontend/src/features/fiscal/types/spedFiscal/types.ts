// frontend\src\features\fiscal\types\spedFiscal\types.ts
export type TabelaFiscal = 'MOVIMENTOS' | 'MOVIMENTOS_ITENS';

export type FiltroRelevancia = 'TODAS' | 'RELEVANTES' | 'NAO_RELEVANTES';

export interface ColunaFiscal {
  tabela: TabelaFiscal;
  coluna: string;
  relevante_sped: boolean;
  categoria: string;
  descricao: string;
}

export interface TotaisSpedColunas {
  MOVIMENTOS: number;
  MOVIMENTOS_ITENS: number;
  relevantes_movimentos: number;
  relevantes_itens: number;
  filtradas: number;
}

export interface RespostaColunasFiscal {
  totais: TotaisSpedColunas;
  categorias: string[];
  colunas: ColunaFiscal[];
}

export interface ItemDiagnosticoVisual {
  erro: string;
  registro_alvo: string;
  significado: string;
  colunas_movimentos: string[];
  colunas_itens: string[];
  onde_procurar: string;
  sugestao_ajuste_txt: string;
  linha_txt_sugerida: string;
  linha_txt_original?: string;
  numero_linha?: number | null;
  aplicavel?: boolean;
  motivo_nao_aplicavel?: string;
}

/* ------------------------------------------------------------------ */
/* Varredura local (validador em Python, roda antes da IA)             */
/* ------------------------------------------------------------------ */
export type SeveridadeVarredura = 'ERRO' | 'ADVERTENCIA';

/** TXT = ajuste na geração do arquivo; SISTEMA = corrigir no Firebird/sistema; MANUAL = análise humana. */
export type OrigemVarredura = 'TXT' | 'SISTEMA' | 'MANUAL';

export interface InconsistenciaVarredura {
  numero_linha: number;
  registro: string;
  severidade: SeveridadeVarredura;
  codigo_regra: string;
  mensagem: string;
  campo: string;
  origem: OrigemVarredura;
  sugestao: string;
  linha_original: string;
  correcao_automatica: boolean;
}

export interface ResumoBlocoVarredura {
  linhas: number;
  registros: Record<string, number>;
  erros: number;
  advertencias: number;
}

export interface CabecalhoVarredura {
  dt_ini: string;
  dt_fin: string;
  cnpj: string;
  perfil: string;
  uf: string;
}

export interface VarreduraSped {
  total_linhas: number;
  cabecalho: CabecalhoVarredura;
  totais: { ERRO: number; ADVERTENCIA: number };
  resumo_blocos: Record<string, ResumoBlocoVarredura>;
  inconsistencias: InconsistenciaVarredura[];
  inconsistencias_total: number;
  inconsistencias_truncadas: boolean;
}

/** Correção 100% determinística (Bloco 9, x990, espaços). Mesmo formato aceito pelo POST /gerar_txt. */
export interface CorrecaoAutomatica {
  indice: string;
  origem: 'varredura';
  registro: string;
  numero_linha: number;
  linha_original: string;
  linha_nova: string;
  descricao: string;
}

export interface LogCorrecaoAutomatica {
  linha: number;
  campo?: number;
  status: 'APLICADA' | 'MANUAL' | 'IGNORADA';
  registro?: string;
  de?: string;
  para?: string;
  motivo?: string;
}

export interface DiagnosticoFiscalResultado {
  modo: 'ia' | 'estruturado_local';
  modelo?: string;
  motivo_fallback?: string;
  colunas_movimentos: number;
  colunas_itens: number;
  total_linhas_txt?: number;
  linhas_txt_analisadas?: number;
  resumo_geral?: string;
  txt_corrigido_sugerido?: string | null;
  itens?: ItemDiagnosticoVisual[];
  diagnostico: string;
  varredura?: VarreduraSped | null;
  correcoes_deterministicas?: CorrecaoAutomatica[];
  txt_corrigido_deterministico?: string;
  log_correcoes_deterministicas?: LogCorrecaoAutomatica[];
}