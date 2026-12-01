import type { ModoVisualizacao } from '../types';
import styles from './TopBarFiltro.module.css';

interface TopBarFiltroProps {
  busca: string;
  onBuscaChange: (valor: string) => void;
  modoVisualizacao: ModoVisualizacao;
  onModoChange: (modo: ModoVisualizacao) => void;
}

function joinClasses(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function TopBarFiltro({
  busca,
  onBuscaChange,
  modoVisualizacao,
  onModoChange,
}: TopBarFiltroProps) {
  return (
    <header className={styles['topbar-links']}>
      <div className={styles['topbar-links__heading']}>
        <h1>Links e Portais</h1>
        <p>Acesso rápido por grupos ou tabela direta</p>
      </div>

      <div className={styles['topbar-links__controls']}>
        <div className={styles['search-box']}>
          <span className={styles['search-box__icon']} aria-hidden="true">⌕</span>
          <input
            type="text"
            className={styles['search-box__input']}
            placeholder="Buscar link, grupo ou URL..."
            aria-label="Buscar link, grupo ou URL"
            value={busca}
            onChange={(e) => onBuscaChange(e.target.value)}
          />
          {busca && (
            <button
              type="button"
              className={styles['search-box__clear']}
              onClick={() => onBuscaChange('')}
              aria-label="Limpar busca"
            >
              ✕
            </button>
          )}
        </div>

        <div className={styles['view-switcher']} role="group" aria-label="Modo de visualização">
          <button
            type="button"
            aria-pressed={modoVisualizacao === 'colunas'}
            className={joinClasses(
              styles['view-switcher__btn'],
              modoVisualizacao === 'colunas' && styles['view-switcher__btn--active'],
            )}
            onClick={() => onModoChange('colunas')}
          >
            Colunas
          </button>
          <button
            type="button"
            aria-pressed={modoVisualizacao === 'tabela'}
            className={joinClasses(
              styles['view-switcher__btn'],
              modoVisualizacao === 'tabela' && styles['view-switcher__btn--active'],
            )}
            onClick={() => onModoChange('tabela')}
          >
            Tabela
          </button>
        </div>
      </div>
    </header>
  );
}