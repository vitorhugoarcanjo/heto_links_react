import React, { useEffect, useState } from 'react';
import { useToast } from '../../../../hooks/useToast';
import { AjudaBloco } from './AjudaBloco';
import styles from '../../pages/SpedFiscalPage.module.css';

interface SpedImportarJsonModalProps {
  onImportar: (rawJson: string) => Promise<boolean>;
  onFechar: () => void;
}

function joinClasses(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export const SpedImportarJsonModal: React.FC<SpedImportarJsonModalProps> = ({
  onImportar,
  onFechar,
}) => {
  const { toastSuccess, toastWarning, toastError } = useToast();
  const [jsonTexto, setJsonTexto] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !salvando) {
        onFechar();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [salvando, onFechar]);

  async function handleSalvar() {
    if (salvando) return;

    if (!jsonTexto.trim()) {
      toastWarning('Cole o JSON das tabelas antes de salvar no SQLite.');
      return;
    }

    setSalvando(true);
    try {
      const ok = await onImportar(jsonTexto);
      if (ok) {
        toastSuccess('Colunas importadas e salvas no SQLite.');
        setJsonTexto('');
        onFechar();
      } else {
        toastError('Não foi possível importar o JSON. Verifique o formato e tente novamente.');
      }
    } catch (err) {
      toastError(
        err instanceof Error && err.message.trim()
          ? err.message
          : 'Erro ao importar o JSON para o banco SQLite.',
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className={styles['sped-card']}>
      <div className={styles['sped-section-title']}>
        <div className={styles['sped-titulo-com-ajuda']}>
          <h3>Importar Colunas do ERP (JSON)</h3>
          <AjudaBloco texto="Carrega ou atualiza em lote os campos de MOVIMENTOS e MOVIMENTOS_ITENS no banco SQLite." />
        </div>
      </div>
      <div className={styles['sped-form-group']}>
        <label htmlFor="sped-json-import">
          Cole o JSON contendo as tabelas MOVIMENTOS e MOVIMENTOS_ITENS
        </label>
        <textarea
          id="sped-json-import"
          className={joinClasses(styles['sped-textarea'], styles['sped-textarea--json'])}
          placeholder='{"tabelas": {"MOVIMENTOS": [...], "MOVIMENTOS_ITENS": [...]}}'
          value={jsonTexto}
          disabled={salvando}
          onChange={(e) => setJsonTexto(e.target.value)}
        />
      </div>
      <div className={styles['sped-actions']}>
        <button
          type="button"
          className={joinClasses(styles['sped-btn'], styles['sped-btn-primary'])}
          disabled={salvando}
          onClick={handleSalvar}
        >
          {salvando ? 'Salvando...' : 'Salvar no Banco SQLite'}
        </button>
        <button
          type="button"
          className={styles['sped-btn']}
          disabled={salvando}
          onClick={onFechar}
        >
          Cancelar
        </button>
      </div>
    </div>
  );
};