import React, { useEffect, useState } from 'react';
import { useToast } from '../../../../hooks/useToast';
import type { ColunaFiscal, FiltroRelevancia } from '../../types/spedFiscal/types';
import { AjudaBloco } from './AjudaBloco';
import styles from '../../pages/SpedFiscalPage.module.css';

interface SpedColunasTableProps {
  colunas: ColunaFiscal[];
  categorias: string[];
  totalFiltradas: number;
  totalAtivas: number;
  totalGeral: number;
  filtroTabela: string;
  onChangeFiltroTabela: (v: string) => void;
  filtroRelevancia: FiltroRelevancia;
  onChangeFiltroRelevancia: (v: FiltroRelevancia) => void;
  filtroCategoria: string;
  onChangeFiltroCategoria: (v: string) => void;
  busca: string;
  onChangeBusca: (v: string) => void;
  loading: boolean;
  onAtualizar: (
    item: ColunaFiscal,
    patch: { relevante_sped?: boolean; categoria?: string; descricao?: string }
  ) => Promise<void>;
  onRemover: (item: ColunaFiscal) => Promise<void>;
}

function joinClasses(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export const SpedColunasTable: React.FC<SpedColunasTableProps> = ({
  colunas,
  categorias,
  totalFiltradas,
  totalAtivas,
  totalGeral,
  filtroTabela,
  onChangeFiltroTabela,
  filtroRelevancia,
  onChangeFiltroRelevancia,
  filtroCategoria,
  onChangeFiltroCategoria,
  busca,
  onChangeBusca,
  loading,
  onAtualizar,
  onRemover,
}) => {
  const { toastSuccess, toastError } = useToast();
  const [exibirCampos, setExibirCampos] = useState(false);

  const pctAtivas = totalGeral > 0 ? Math.round((totalAtivas / totalGeral) * 100) : 0;
  const temFiltro =
    filtroTabela !== 'TODAS' ||
    filtroRelevancia !== 'TODAS' ||
    filtroCategoria !== '' ||
    busca.trim() !== '';

  function limparFiltros() {
    onChangeFiltroTabela('TODAS');
    onChangeFiltroRelevancia('TODAS');
    onChangeFiltroCategoria('');
    onChangeBusca('');
  }

  async function handleAtualizar(
    item: ColunaFiscal,
    patch: { relevante_sped?: boolean; categoria?: string; descricao?: string },
    feedbackTexto?: string
  ) {
    try {
      await onAtualizar(item, patch);
      if (feedbackTexto) {
        toastSuccess(feedbackTexto);
      }
    } catch (err) {
      toastError(
        err instanceof Error && err.message.trim()
          ? err.message
          : `Não foi possível atualizar o campo ${item.coluna}.`
      );
    }
  }

  async function handleRemover(item: ColunaFiscal) {
    if (!window.confirm(`Excluir o campo ${item.coluna} do dicionário?`)) {
      return;
    }
    try {
      await onRemover(item);
      toastSuccess(`Campo ${item.coluna} removido do dicionário.`);
    } catch (err) {
      toastError(
        err instanceof Error && err.message.trim()
          ? err.message
          : `Não foi possível excluir o campo ${item.coluna}.`
      );
    }
  }

  return (
    <div className={styles['sped-card']}>
      <div className={styles['sped-section-title']}>
        <div className={styles['sped-titulo-com-ajuda']}>
          <h3>Dicionário de Campos</h3>
          <AjudaBloco texto="Define quais colunas de MOVIMENTOS e MOVIMENTOS_ITENS entram no contexto da IA e o que cada campo representa. Fica salvo no SQLite." />
        </div>

        <div className={styles['sped-section-acoes']}>
          <span className={joinClasses(styles['sped-badge'], styles['sped-badge--ia'])}>
            {totalAtivas}/{totalGeral} ativos na IA
          </span>
          <label className={styles['sped-switch']} htmlFor="toggle-dicionario-campos">
            <span className={styles['sped-switch-label']}>
              {exibirCampos ? 'Ocultar campos' : 'Mostrar campos'}
            </span>
            <input
              id="toggle-dicionario-campos"
              type="checkbox"
              checked={exibirCampos}
              onChange={(e) => setExibirCampos(e.target.checked)}
            />
            <span className={styles['sped-switch-track']} aria-hidden="true" />
          </label>
        </div>
      </div>

      <div
        className={styles['sped-meter']}
        role="progressbar"
        aria-valuenow={pctAtivas}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Percentual de campos ativos na IA"
      >
        <span style={{ width: `${pctAtivas}%` }} />
      </div>

      {!exibirCampos && (
        <p className={styles['sped-hint']}>
          Ative “Mostrar campos” para filtrar, descrever e escolher o que a IA enxerga em cada
          coluna.
        </p>
      )}

      {exibirCampos && (
        <>
          <div className={styles['sped-filtros']}>
            <div className={styles['sped-filtro-campo']}>
              <label htmlFor="filtro-origem">Parte da nota</label>
              <select
                id="filtro-origem"
                className={styles['sped-select']}
                value={filtroTabela}
                onChange={(e) => onChangeFiltroTabela(e.target.value)}
              >
                <option value="TODAS">Cabeçalho e Itens</option>
                <option value="MOVIMENTOS">Só Cabeçalho (MOVIMENTOS)</option>
                <option value="MOVIMENTOS_ITENS">Só Itens (MOVIMENTOS_ITENS)</option>
              </select>
            </div>

            <div className={styles['sped-filtro-campo']}>
              <label htmlFor="filtro-uso-ia">Uso na IA</label>
              <select
                id="filtro-uso-ia"
                className={styles['sped-select']}
                value={filtroRelevancia}
                onChange={(e) => onChangeFiltroRelevancia(e.target.value as FiltroRelevancia)}
              >
                <option value="TODAS">Todos os campos</option>
                <option value="RELEVANTES">Apenas marcados p/ IA</option>
                <option value="NAO_RELEVANTES">Apenas desmarcados</option>
              </select>
            </div>

            <div className={styles['sped-filtro-campo']}>
              <label htmlFor="filtro-grupo">Grupo</label>
              <select
                id="filtro-grupo"
                className={styles['sped-select']}
                value={filtroCategoria}
                onChange={(e) => onChangeFiltroCategoria(e.target.value)}
              >
                <option value="">Todos os grupos</option>
                {categorias.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles['sped-filtro-campo']}>
              <label htmlFor="filtro-busca-campo">Buscar campo</label>
              <input
                id="filtro-busca-campo"
                type="text"
                className={styles['sped-input']}
                placeholder="Ex.: CHAVE, CFOP, ID_MOV..."
                value={busca}
                onChange={(e) => onChangeBusca(e.target.value)}
              />
            </div>
          </div>

          <div className={styles['sped-filtro-rodape']}>
            <span className={styles['sped-hint']}>Exibindo {totalFiltradas} campo(s).</span>
            {temFiltro && (
              <button
                type="button"
                className={joinClasses(styles['sped-btn'], styles['sped-btn-sm'])}
                onClick={limparFiltros}
              >
                Limpar filtros
              </button>
            )}
          </div>

          {loading && colunas.length === 0 ? (
            <p className={styles['sped-hint']}>Carregando campos...</p>
          ) : (
            <div className={styles['sped-table-wrap']}>
              <table className={styles['sped-table']}>
                <thead>
                  <tr>
                    <th className={styles['sped-col-ia']}>Na IA</th>
                    <th className={styles['sped-col-campo']}>Campo</th>
                    <th className={styles['sped-col-grupo']}>Grupo</th>
                    <th>O que significa</th>
                    <th className={styles['sped-col-acoes']}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {colunas.length === 0 ? (
                    <tr>
                      <td colSpan={5} className={styles['sped-tabela-vazia']}>
                        Nenhum campo encontrado com esses filtros.
                      </td>
                    </tr>
                  ) : (
                    colunas.map((item) => (
                      <LinhaColunaFiscal
                        key={`${item.tabela}-${item.coluna}`}
                        item={item}
                        onToggle={() =>
                          handleAtualizar(item, { relevante_sped: !item.relevante_sped })
                        }
                        onSalvar={(cat, desc) =>
                          handleAtualizar(
                            item,
                            { categoria: cat, descricao: desc },
                            `Campo ${item.coluna} salvo.`
                          )
                        }
                        onExcluir={() => handleRemover(item)}
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const LinhaColunaFiscal: React.FC<{
  item: ColunaFiscal;
  onToggle: () => Promise<void>;
  onSalvar: (categoria: string, descricao: string) => Promise<void>;
  onExcluir: () => Promise<void>;
}> = ({ item, onToggle, onSalvar, onExcluir }) => {
  const [cat, setCat] = useState(item.categoria);
  const [desc, setDesc] = useState(item.descricao);
  const [ocupado, setOcupado] = useState(false);
  const alterado = cat !== item.categoria || desc !== item.descricao;

  useEffect(() => {
    setCat(item.categoria);
    setDesc(item.descricao);
  }, [item.categoria, item.descricao]);

  async function salvar() {
    if (!alterado || ocupado) return;
    setOcupado(true);
    try {
      await onSalvar(cat, desc);
    } finally {
      setOcupado(false);
    }
  }

  async function excluir() {
    if (ocupado) return;
    setOcupado(true);
    try {
      await onExcluir();
    } finally {
      setOcupado(false);
    }
  }

  const ehCabecalho = item.tabela === 'MOVIMENTOS';

  return (
    <tr
      className={joinClasses(
        alterado && styles['sped-row--alterada'],
        !item.relevante_sped && styles['sped-row--desativada'],
      )}
    >
      <td>
        <label className={styles['sped-switch']} title="Enviar este campo para a IA">
          <input
            type="checkbox"
            checked={item.relevante_sped}
            disabled={ocupado}
            onChange={onToggle}
          />
          <span className={styles['sped-switch-track']} aria-hidden="true" />
        </label>
      </td>
      <td>
        <span className={styles['sped-campo-nome']}>{item.coluna}</span>
        <span
          className={joinClasses(
            styles['sped-campo-parte'],
            ehCabecalho ? styles['sped-campo-parte--mov'] : styles['sped-campo-parte--itens'],
          )}
        >
          {ehCabecalho ? 'Cabeçalho' : 'Itens'}
        </span>
      </td>
      <td>
        <input
          type="text"
          className={joinClasses(styles['sped-input'], styles['sped-input--inline'])}
          value={cat}
          disabled={ocupado}
          placeholder="Ex.: Nota, Imposto"
          aria-label={`Grupo do campo ${item.coluna}`}
          onChange={(e) => setCat(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') salvar();
          }}
        />
      </td>
      <td>
        <textarea
          rows={2}
          className={joinClasses(styles['sped-input'], styles['sped-input--inline'])}
          value={desc}
          disabled={ocupado}
          placeholder="Ex.: Chave de acesso da NF-e"
          aria-label={`Descrição do campo ${item.coluna}`}
          onChange={(e) => setDesc(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) salvar();
          }}
        />
      </td>
      <td>
        <div className={styles['sped-row-acoes']}>
          <button
            type="button"
            className={joinClasses(
              styles['sped-btn'],
              styles['sped-btn-sm'],
              alterado && styles['sped-btn-primary'],
            )}
            disabled={!alterado || ocupado}
            onClick={salvar}
          >
            {ocupado ? 'Salvando...' : 'Salvar'}
          </button>
          <button
            type="button"
            className={joinClasses(
              styles['sped-btn'],
              styles['sped-btn-sm'],
              styles['sped-btn-danger'],
            )}
            disabled={ocupado}
            onClick={excluir}
          >
            Excluir
          </button>
        </div>
      </td>
    </tr>
  );
};