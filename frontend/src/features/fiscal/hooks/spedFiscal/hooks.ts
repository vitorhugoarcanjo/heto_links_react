// frontend\src\features\fiscal\hooks\spedFiscal\hooks.ts
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useToast } from '../../../../hooks/useToast';
import { spedFiscalApi } from '../../services/spedFiscal/api';
import type {
  ColunaFiscal,
  DiagnosticoFiscalResultado,
  FiltroRelevancia,
} from '../../types/spedFiscal/types';

export function useSpedFiscal() {
  const { toastSuccess, toastWarning, toastError } = useToast();
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const [todasColunas, setTodasColunas] = useState<ColunaFiscal[]>([]);
  const [categorias, setCategorias] = useState<string[]>([]);
  const [totaisBase, setTotaisBase] = useState({
    MOVIMENTOS: 0,
    MOVIMENTOS_ITENS: 0,
    relevantes_movimentos: 0,
    relevantes_itens: 0,
  });

  const [filtroTabela, setFiltroTabela] = useState('TODAS');
  const [filtroRelevancia, setFiltroRelevancia] = useState<FiltroRelevancia>('TODAS');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [busca, setBusca] = useState('');

  const [loadingInicial, setLoadingInicial] = useState(true);
  const [diagnosticando, setDiagnosticando] = useState(false);
  const [diagnostico, setDiagnostico] = useState<DiagnosticoFiscalResultado | null>(null);

  const sincronizarBase = useCallback(
    async (mostrarLoading = false) => {
      if (mostrarLoading && mountedRef.current) setLoadingInicial(true);
      try {
        const resp = await spedFiscalApi.listarColunas({});
        if (!mountedRef.current) return;
        setTodasColunas(resp.colunas);
        setCategorias(resp.categorias);
        setTotaisBase({
          MOVIMENTOS: resp.totais.MOVIMENTOS,
          MOVIMENTOS_ITENS: resp.totais.MOVIMENTOS_ITENS,
          relevantes_movimentos: resp.totais.relevantes_movimentos,
          relevantes_itens: resp.totais.relevantes_itens,
        });
      } catch (err) {
        if (!mountedRef.current) return;
        toastError(
          err instanceof Error && err.message.trim()
            ? err.message
            : 'Falha ao carregar colunas do SPED Fiscal.'
        );
      } finally {
        if (mostrarLoading && mountedRef.current) setLoadingInicial(false);
      }
    },
    [toastError]
  );

  useEffect(() => {
    sincronizarBase(true);
  }, [sincronizarBase]);

  const colunasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const catFiltro = filtroCategoria.trim().toLowerCase();

    return todasColunas.filter((c) => {
      if (filtroTabela !== 'TODAS' && c.tabela !== filtroTabela) return false;
      if (filtroRelevancia === 'RELEVANTES' && !c.relevante_sped) return false;
      if (filtroRelevancia === 'NAO_RELEVANTES' && c.relevante_sped) return false;
      if (catFiltro && !c.categoria.toLowerCase().includes(catFiltro)) return false;
      if (
        termo &&
        !(
          c.coluna.toLowerCase().includes(termo) ||
          c.categoria.toLowerCase().includes(termo) ||
          c.descricao.toLowerCase().includes(termo) ||
          c.tabela.toLowerCase().includes(termo)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [todasColunas, filtroTabela, filtroRelevancia, filtroCategoria, busca]);

  const totais = useMemo(() => {
    let relevantesMov = 0;
    let relevantesItens = 0;
    let totalMov = 0;
    let totalItens = 0;

    for (const c of todasColunas) {
      if (c.tabela === 'MOVIMENTOS') {
        totalMov += 1;
        if (c.relevante_sped) relevantesMov += 1;
      } else if (c.tabela === 'MOVIMENTOS_ITENS') {
        totalItens += 1;
        if (c.relevante_sped) relevantesItens += 1;
      }
    }

    return {
      MOVIMENTOS: totalMov || totaisBase.MOVIMENTOS,
      MOVIMENTOS_ITENS: totalItens || totaisBase.MOVIMENTOS_ITENS,
      relevantes_movimentos: relevantesMov,
      relevantes_itens: relevantesItens,
      filtradas: colunasFiltradas.length,
    };
  }, [todasColunas, totaisBase, colunasFiltradas.length]);

  const executarDiagnostico = async (params: {
    mensagemErro?: string;
    errosPva?: string[];
    registroSped?: string;
    conteudoTxt?: string;
  }) => {
    const temEntrada =
      Boolean(params.mensagemErro?.trim()) ||
      Boolean(params.errosPva && params.errosPva.length > 0) ||
      Boolean(params.conteudoTxt?.trim());

    if (!temEntrada) {
      toastWarning('Informe o arquivo/linhas do SPED ou cole ao menos um erro do PVA.');
      return;
    }

    if (mountedRef.current) setDiagnosticando(true);
    try {
      const res = await spedFiscalApi.diagnosticar({
        mensagem_erro: params.mensagemErro,
        erros_pva: params.errosPva,
        registro_sped: params.registroSped,
        conteudo_txt: params.conteudoTxt,
      });
      if (!mountedRef.current) return;
      setDiagnostico(res);
      toastSuccess('Diagnóstico do SPED Fiscal concluído.');
    } catch (err) {
      if (!mountedRef.current) return;
      toastError(
        err instanceof Error && err.message.trim()
          ? err.message
          : 'Erro ao diagnosticar SPED Fiscal.'
      );
    } finally {
      if (mountedRef.current) setDiagnosticando(false);
    }
  };

  const atualizarColuna = async (
    item: ColunaFiscal,
    patch: { relevante_sped?: boolean; categoria?: string; descricao?: string }
  ) => {
    const anterior = todasColunas;
    const proximoItem: ColunaFiscal = {
      ...item,
      relevante_sped:
        patch.relevante_sped !== undefined ? patch.relevante_sped : item.relevante_sped,
      categoria: patch.categoria !== undefined ? patch.categoria.trim() : item.categoria,
      descricao: patch.descricao !== undefined ? patch.descricao.trim() : item.descricao,
    };

    setTodasColunas((prev) =>
      prev.map((c) =>
        c.tabela === item.tabela && c.coluna === item.coluna ? proximoItem : c
      )
    );
    if (proximoItem.categoria) {
      setCategorias((prev) =>
        prev.includes(proximoItem.categoria) ? prev : [...prev, proximoItem.categoria].sort()
      );
    }

    try {
      const salva = await spedFiscalApi.editarColuna({
        tabela: item.tabela,
        coluna: item.coluna,
        ...patch,
      });
      if (!mountedRef.current) return;
      setTodasColunas((prev) =>
        prev.map((c) =>
          c.tabela === item.tabela && c.coluna === item.coluna ? salva : c
        )
      );
    } catch (err) {
      if (mountedRef.current) setTodasColunas(anterior);
      const msg =
        err instanceof Error && err.message.trim()
          ? err.message
          : 'Falha ao atualizar coluna.';
      toastError(msg);
      throw new Error(msg);
    }
  };

  const removerColuna = async (item: ColunaFiscal) => {
    const anterior = todasColunas;
    setTodasColunas((prev) =>
      prev.filter((c) => !(c.tabela === item.tabela && c.coluna === item.coluna))
    );

    try {
      await spedFiscalApi.excluirColuna(item.tabela, item.coluna);
    } catch (err) {
      if (mountedRef.current) setTodasColunas(anterior);
      const msg =
        err instanceof Error && err.message.trim()
          ? err.message
          : 'Falha ao excluir coluna.';
      toastError(msg);
      throw new Error(msg);
    }
  };

  const importarJson = async (rawJson: string) => {
    try {
      const parsed = JSON.parse(rawJson);
      await spedFiscalApi.importarJson(parsed);
      await sincronizarBase(false);
      return true;
    } catch (err) {
      if (mountedRef.current) {
        toastError(
          err instanceof Error && err.message.trim() ? err.message : 'JSON inválido.'
        );
      }
      return false;
    }
  };

  return {
    colunas: colunasFiltradas,
    categorias,
    totais,
    filtroTabela,
    setFiltroTabela,
    filtroRelevancia,
    setFiltroRelevancia,
    filtroCategoria,
    setFiltroCategoria,
    busca,
    setBusca,
    loadingColunas: loadingInicial,
    diagnosticando,
    diagnostico,
    executarDiagnostico,
    atualizarColuna,
    removerColuna,
    importarJson,
  };
}