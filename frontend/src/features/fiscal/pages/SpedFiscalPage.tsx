import React, { useCallback, useMemo, useState } from 'react';
import { LoadingModal } from '../../../components/ui/LoadingModal/LoadingModal';
import { SpedColunasTable } from '../components/sped_fisc/SpedColunasTable';
import { SpedDiagnosticoForm } from '../components/sped_fisc/SpedDiagnosticoForm';
import { SpedDiagnosticoResult } from '../components/sped_fisc/SpedDiagnosticoResult';
import { SpedHeaderStats } from '../components/sped_fisc/SpedHeaderStats';
import { SpedImportarJsonModal } from '../components/sped_fisc/SpedImportarJsonModal';
import { useSpedFiscal } from '../hooks/spedFiscal/hooks';
import styles from './SpedFiscalPage.module.css';

const ETAPAS_IMPORTACAO_TXT = [
  'Lendo estrutura do arquivo SPED (.txt)...',
  'Mapeando registros e linhas...',
  'Preparando dados para diagnóstico...',
];

const ETAPAS_DIAGNOSTICO_SPED = [
  'Validando registros e erros PVA...',
  'Cruzando regras do SPED Fiscal...',
  'Consolidando diagnóstico e sugestões...',
];

export const SpedFiscalPage: React.FC = () => {
  const {
    colunas,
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
    loadingColunas,
    diagnosticando,
    diagnostico,
    executarDiagnostico,
    atualizarColuna,
    removerColuna,
    importarJson,
  } = useSpedFiscal();

  const [abrirJson, setAbrirJson] = useState(false);
  const [ultimaQtdErros, setUltimaQtdErros] = useState(0);
  const [ultimoTemTxt, setUltimoTemTxt] = useState(false);
  const [txtOriginal, setTxtOriginal] = useState('');
  const [importandoTxt, setImportandoTxt] = useState(false);
  const [nomeArquivoTxt, setNomeArquivoTxt] = useState('');

  const totalAtivas = totais.relevantes_movimentos + totais.relevantes_itens;
  const totalGeral = totais.MOVIMENTOS + totais.MOVIMENTOS_ITENS;
  const modalAberto = diagnosticando || importandoTxt;
  const temTxtAtivo = ultimoTemTxt || Boolean(txtOriginal.trim());

  const detalhesModal = useMemo(() => {
    if (importandoTxt) {
      return nomeArquivoTxt ? [nomeArquivoTxt] : ['Arquivo .txt'];
    }
    return [
      `${ultimaQtdErros} erro(s) PVA`,
      temTxtAtivo ? 'TXT carregado' : 'Sem TXT',
    ];
  }, [importandoTxt, nomeArquivoTxt, ultimaQtdErros, temTxtAtivo]);

  const handleImportacaoInicio = useCallback((nome: string) => {
    setNomeArquivoTxt(nome);
    setImportandoTxt(true);
  }, []);

  const handleImportacaoFim = useCallback(() => {
    setImportandoTxt(false);
  }, []);

  async function handleAnalisar(params: {
    mensagemErro: string;
    errosPva: string[];
    registroSped: string;
    conteudoTxt: string;
  }) {
    setUltimaQtdErros(params.errosPva.length);
    setUltimoTemTxt(Boolean(params.conteudoTxt.trim()));
    setTxtOriginal(params.conteudoTxt);
    await executarDiagnostico(params);
  }

  return (
    <section className={styles['sped-page']}>
      <LoadingModal
        aberto={modalAberto}
        titulo={importandoTxt ? 'Importando arquivo SPED' : 'Analisando SPED Fiscal'}
        etapas={importandoTxt ? ETAPAS_IMPORTACAO_TXT : ETAPAS_DIAGNOSTICO_SPED}
        detalhes={detalhesModal}
        dica="Aguarde a conclusão do processamento para evitar cliques duplicados."
      />

      <div className={styles['sped-sticky-top']}>
        <SpedHeaderStats totais={totais} />
      </div>

      <SpedDiagnosticoForm
        diagnosticando={diagnosticando}
        importandoTxt={importandoTxt}
        onImportacaoInicio={handleImportacaoInicio}
        onImportacaoFim={handleImportacaoFim}
        abrirJson={abrirJson}
        onToggleJson={() => setAbrirJson((v) => !v)}
        onAnalisar={handleAnalisar}
      />

      {abrirJson && (
        <SpedImportarJsonModal
          onImportar={importarJson}
          onFechar={() => setAbrirJson(false)}
        />
      )}

      {diagnostico && (
        <SpedDiagnosticoResult
          diagnostico={diagnostico}
          conteudoTxtOriginal={txtOriginal}
        />
      )}

      <SpedColunasTable
        colunas={colunas}
        categorias={categorias}
        totalFiltradas={totais.filtradas}
        totalAtivas={totalAtivas}
        totalGeral={totalGeral}
        filtroTabela={filtroTabela}
        onChangeFiltroTabela={setFiltroTabela}
        filtroRelevancia={filtroRelevancia}
        onChangeFiltroRelevancia={setFiltroRelevancia}
        filtroCategoria={filtroCategoria}
        onChangeFiltroCategoria={setFiltroCategoria}
        busca={busca}
        onChangeBusca={setBusca}
        loading={loadingColunas}
        onAtualizar={atualizarColuna}
        onRemover={removerColuna}
      />
    </section>
  );
};