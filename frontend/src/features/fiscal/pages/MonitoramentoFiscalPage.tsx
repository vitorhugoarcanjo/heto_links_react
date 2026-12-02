import React, { useMemo, useState } from 'react';
import { LoadingModal } from '../../../components/ui/LoadingModal/LoadingModal';
import { useToast } from '../../../hooks/useToast';
import { useMonitoramentoFiscal } from '../hooks/monitoramentoFiscal/hooks';
import type { EstadoServicoFiscal } from '../types/monitoramentoFiscal/types';
import styles from './MonitoramentoFiscalPage.module.css';

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') ||
  'http://127.0.0.1:5000';

const ETAPAS_VERIFICACAO = [
  'Consultando endpoints SEFAZ (UFs, SVRS e AN)...',
  'Verificando portais e webservices NFS-e...',
  'Calculando latência e contingências...',
];

function rotuloEstado(estado: EstadoServicoFiscal): string {
  switch (estado) {
    case 'online':
      return 'Online';
    case 'lento':
      return 'Lento';
    case 'instavel':
      return 'Instável';
    case 'fora':
      return 'Fora';
  }
}

function classeBadgeEstado(estado: EstadoServicoFiscal): string {
  switch (estado) {
    case 'online':
      return styles['badge-online'];
    case 'lento':
      return styles['badge-lento'];
    case 'instavel':
      return styles['badge-instavel'];
    case 'fora':
      return styles['badge-fora'];
  }
}

function classeLinhaEstado(estado: EstadoServicoFiscal): string {
  switch (estado) {
    case 'online':
      return styles['row-online'];
    case 'lento':
      return styles['row-lento'];
    case 'instavel':
      return styles['row-instavel'];
    case 'fora':
      return styles['row-fora'];
  }
}

export const MonitoramentoFiscalPage: React.FC = () => {
  const { toastSuccess, toastError, toastWarning } = useToast();
  const { dados, verificandoAgora, erro, verificarAgora } = useMonitoramentoFiscal({
    pollingAtivo: true,
    alertarMascote: true,
  });

  const [filtroCategoria, setFiltroCategoria] = useState<'TODOS' | 'sefaz' | 'nfse'>('TODOS');
  const [filtroEstado, setFiltroEstado] = useState<'TODOS' | EstadoServicoFiscal>('TODOS');
  const [buscaServico, setBuscaServico] = useState('');

  const [tipoConsulta, setTipoConsulta] = useState<'cnpj' | 'ncm' | 'cep'>('cnpj');
  const [valorConsulta, setValorConsulta] = useState('');
  const [consultandoAux, setConsultandoAux] = useState(false);
  const [resultadoAux, setResultadoAux] = useState<string>('');

  const servicosFiltrados = useMemo(() => {
    const termo = buscaServico.trim().toLowerCase();
    return (dados.servicos ?? []).filter((srv) => {
      if (filtroCategoria !== 'TODOS' && srv.categoria !== filtroCategoria) {
        return false;
      }
      if (filtroEstado !== 'TODOS' && srv.estado !== filtroEstado) {
        return false;
      }
      if (termo) {
        const alvo = `${srv.nome} ${srv.codigo} ${srv.detalhe ?? ''} ${srv.contingencia ?? ''}`.toLowerCase();
        if (!alvo.includes(termo)) return false;
      }
      return true;
    });
  }, [dados.servicos, filtroCategoria, filtroEstado, buscaServico]);

  async function handleVerificarAgora() {
    const res = await verificarAgora();
    if (res) {
      toastSuccess('Verificação SEFAZ / NFS-e concluída.');
    } else {
      toastError('Não foi possível concluir a verificação manual.');
    }
  }

  async function handleConsultarAuxiliar(e: React.FormEvent) {
    e.preventDefault();
    const limpo = valorConsulta.trim();
    if (!limpo) {
      toastWarning(`Informe um ${tipoConsulta.toUpperCase()} para consultar.`);
      return;
    }

    setConsultandoAux(true);
    setResultadoAux('');
    try {
      let url = '';
      if (tipoConsulta === 'cnpj') {
        const digitos = limpo.replace(/\D/g, '');
        url = `${API_BASE}/api/monitoramento-fiscal/consulta/cnpj/${encodeURIComponent(digitos)}`;
      } else if (tipoConsulta === 'cep') {
        const digitos = limpo.replace(/\D/g, '');
        url = `${API_BASE}/api/monitoramento-fiscal/consulta/cep/${encodeURIComponent(digitos)}`;
      } else {
        url = `${API_BASE}/api/monitoramento-fiscal/consulta/ncm?q=${encodeURIComponent(limpo)}`;
      }

      const resp = await fetch(url);
      const json = await resp.json();
      if (!resp.ok) {
        throw new Error(json?.error || json?.message || `HTTP ${resp.status}`);
      }
      const data = json?.data ?? json;
      setResultadoAux(JSON.stringify(data, null, 2));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Falha na consulta.';
      toastError(msg);
      setResultadoAux(msg);
    } finally {
      setConsultandoAux(false);
    }
  }

  return (
    <section className={styles['mon-page']}>
      <LoadingModal
        aberto={verificandoAgora}
        titulo="Verificando serviços fiscais"
        etapas={ETAPAS_VERIFICACAO}
        detalhes={[`${(dados.servicos ?? []).length} endpoint(s)`]}
        dica="Testando disponibilidade, TLS e latência de SEFAZ e NFS-e."
      />

      <div className={styles['mon-sticky-bar']}>
        <header className={styles['mon-header']}>
          <div className={styles['mon-title-group']}>
            <h2>Monitoramento Fiscal</h2>
            <span className={styles['mon-meta']}>
              SEFAZ &amp; NFS-e ·{' '}
              <strong>
                {dados.ultima_verificacao
                  ? new Date(dados.ultima_verificacao).toLocaleTimeString('pt-BR')
                  : 'Aguardando...'}
              </strong>{' '}
              ({dados.intervalo_segundos}s)
            </span>
          </div>

          <div className={styles['mon-actions']}>
            <div className={styles['mon-stats']}>
              <button
                type="button"
                className={joinStatClasses(
                  styles['mon-stat-pill'],
                  styles['stat-online'],
                  filtroEstado === 'online' && styles['stat-selected'],
                )}
                onClick={() =>
                  setFiltroEstado((prev) => (prev === 'online' ? 'TODOS' : 'online'))
                }
                title="Filtrar serviços Online"
              >
                <span>ONLINE</span>
                <strong>{dados.resumo.online}</strong>
              </button>

              <button
                type="button"
                className={joinStatClasses(
                  styles['mon-stat-pill'],
                  styles['stat-lento'],
                  filtroEstado === 'lento' && styles['stat-selected'],
                )}
                onClick={() =>
                  setFiltroEstado((prev) => (prev === 'lento' ? 'TODOS' : 'lento'))
                }
                title="Filtrar serviços Lentos"
              >
                <span>LENTO</span>
                <strong>{dados.resumo.lento}</strong>
              </button>

              <button
                type="button"
                className={joinStatClasses(
                  styles['mon-stat-pill'],
                  styles['stat-instavel'],
                  filtroEstado === 'instavel' && styles['stat-selected'],
                )}
                onClick={() =>
                  setFiltroEstado((prev) => (prev === 'instavel' ? 'TODOS' : 'instavel'))
                }
                title="Filtrar serviços Instáveis"
              >
                <span>INSTÁVEL</span>
                <strong>{dados.resumo.instavel}</strong>
              </button>

              <button
                type="button"
                className={joinStatClasses(
                  styles['mon-stat-pill'],
                  styles['stat-fora'],
                  filtroEstado === 'fora' && styles['stat-selected'],
                )}
                onClick={() =>
                  setFiltroEstado((prev) => (prev === 'fora' ? 'TODOS' : 'fora'))
                }
                title="Filtrar serviços Fora"
              >
                <span>FORA</span>
                <strong>{dados.resumo.fora}</strong>
              </button>
            </div>

            <button
              type="button"
              className={styles['mon-btn-primary']}
              onClick={handleVerificarAgora}
              disabled={verificandoAgora}
            >
              {verificandoAgora ? 'Verificando...' : 'Verificar agora'}
            </button>
          </div>
        </header>

        <div className={styles['mon-filtros']}>
          <input
            type="text"
            value={buscaServico}
            onChange={(e) => setBuscaServico(e.target.value)}
            placeholder="Buscar UF, NFS-e ou contingência..."
            className={styles['mon-input']}
            aria-label="Buscar serviço fiscal"
          />

          <select
            aria-label="Filtrar por categoria"
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value as 'TODOS' | 'sefaz' | 'nfse')}
            className={styles['mon-select']}
          >
            <option value="TODOS">SEFAZ + NFS-e</option>
            <option value="sefaz">SEFAZ (NF-e / NFC-e)</option>
            <option value="nfse">Portais NFS-e</option>
          </select>

          <select
            aria-label="Filtrar por estado"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value as 'TODOS' | EstadoServicoFiscal)}
            className={styles['mon-select']}
          >
            <option value="TODOS">Todos os estados</option>
            <option value="online">Online</option>
            <option value="lento">Lento</option>
            <option value="instavel">Instável</option>
            <option value="fora">Fora</option>
          </select>
        </div>
      </div>

      {erro && <div className={styles['mon-erro']}>{erro}</div>}

      <div className={styles['mon-card']}>
        <div className={styles['mon-card-head']}>
          <h3>Autorizadores e Portais</h3>
          <span className={styles['mon-count-tag']}>
            {servicosFiltrados.length} de {(dados.servicos ?? []).length}
          </span>
        </div>

        <div className={styles['mon-table-wrap']}>
          <table className={styles['mon-table']}>
            <thead>
              <tr>
                <th>Serviço</th>
                <th>Tipo</th>
                <th>Estado</th>
                <th>Latência</th>
                <th>Detalhe</th>
                <th>Contingência Sugerida</th>
              </tr>
            </thead>
            <tbody>
              {servicosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className={styles['mon-vazio']}>
                    Nenhum serviço encontrado para o filtro selecionado.
                  </td>
                </tr>
              ) : (
                servicosFiltrados.map((srv) => (
                  <tr key={srv.id} className={classeLinhaEstado(srv.estado)}>
                    <td className={styles['mon-servico-cell']}>{srv.nome}</td>
                    <td className={styles['mon-tipo-cell']}>{srv.categoria.toUpperCase()}</td>
                    <td>
                      <span className={`${styles['mon-badge']} ${classeBadgeEstado(srv.estado)}`}>
                        {rotuloEstado(srv.estado)}
                      </span>
                    </td>
                    <td className={styles['mon-latencia-cell']}>
                      {srv.latencia_ms != null ? `${srv.latencia_ms} ms` : '—'}
                    </td>
                    <td className={styles['mon-detalhe-cell']} title={srv.detalhe || ''}>
                      {srv.detalhe || '—'}
                    </td>
                    <td className={styles['mon-contingencia-cell']} title={srv.contingencia || ''}>
                      {srv.contingencia || 'Operação normal'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles['mon-bottom-grid']}>
        <div className={styles['mon-card']}>
          <div className={styles['mon-card-head']}>
            <h3>Consulta Rápida (BrasilAPI)</h3>
          </div>

          <form className={styles['mon-consulta-form']} onSubmit={handleConsultarAuxiliar}>
            <select
              aria-label="Tipo de consulta"
              value={tipoConsulta}
              onChange={(e) => setTipoConsulta(e.target.value as 'cnpj' | 'ncm' | 'cep')}
              className={styles['mon-select']}
            >
              <option value="cnpj">CNPJ</option>
              <option value="ncm">NCM</option>
              <option value="cep">CEP</option>
            </select>

            <input
              type="text"
              value={valorConsulta}
              onChange={(e) => setValorConsulta(e.target.value)}
              placeholder={
                tipoConsulta === 'cnpj'
                  ? 'Ex.: 00000000000191'
                  : tipoConsulta === 'cep'
                    ? 'Ex.: 78110000'
                    : 'Ex.: 84713012 ou notebook'
              }
              className={styles['mon-input']}
            />

            <button
              type="submit"
              className={styles['mon-btn-secondary']}
              disabled={consultandoAux}
            >
              {consultandoAux ? 'Consultando...' : 'Consultar'}
            </button>
          </form>

          {resultadoAux && <pre className={styles['mon-json-box']}>{resultadoAux}</pre>}
        </div>

        <div className={styles['mon-card']}>
          <div className={styles['mon-card-head']}>
            <h3>Histórico Recente</h3>
          </div>

          {(dados.historico_mudancas ?? []).length === 0 ? (
            <p className={styles['mon-vazio']}>Nenhuma oscilação ou queda registrada nesta sessão.</p>
          ) : (
            <ul className={styles['mon-historico']}>
              {dados.historico_mudancas.slice(0, 10).map((item, idx) => (
                <li key={`${item.id}-${item.ocorrido_em}-${idx}`} className={styles['mon-hist-item']}>
                  <strong>{item.nome}</strong>:{' '}
                  <span>{item.de ? rotuloEstado(item.de) : 'Inicial'}</span> →{' '}
                  <strong>{rotuloEstado(item.para)}</strong> — <span>{item.detalhe}</span>
                  {item.contingencia ? ` · ${item.contingencia}` : ''}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

function joinStatClasses(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}