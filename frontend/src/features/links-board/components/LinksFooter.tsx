import styles from './LinksFooter.module.css';

interface LinksFooterProps {
  totalGrupos: number;
  totalLinksVisiveis: number;
  totalLinksGeral: number;
  modoEdicao: boolean;
  onToggleEdicao: () => void;
  onNovoGrupo: () => void;
  onNovoLink: () => void;
}

export function LinksFooter({
  totalGrupos,
  totalLinksVisiveis,
  totalLinksGeral,
  modoEdicao,
  onToggleEdicao,
  onNovoGrupo,
  onNovoLink,
}: LinksFooterProps) {
  return (
    <footer className={styles['links-footer']}>
      <div className={styles['links-footer-acoes']}>
        <button
          type="button"
          className={`${styles['links-footer-btn']} ${styles['links-footer-btn--primary']}`}
          onClick={onNovoLink}
        >
          + Novo Link
        </button>

        <button
          type="button"
          className={styles['links-footer-btn']}
          onClick={onNovoGrupo}
        >
          + Grupo
        </button>

        <button
          type="button"
          className={`${styles['links-footer-btn']} ${modoEdicao ? styles['links-footer-btn--active'] : ''}`}
          onClick={onToggleEdicao}
        >
          {modoEdicao ? 'Concluir edição' : 'Editar'}
        </button>
      </div>

      <div className={styles['links-footer-resumo']}>
        <span>
          Grupos: <strong>{totalGrupos}</strong>
        </span>
        <span className={styles['links-footer-sep']}>·</span>
        <span>
          Links: <strong>{totalLinksVisiveis}</strong>
          {totalLinksVisiveis !== totalLinksGeral ? ` / ${totalLinksGeral}` : ''}
        </span>
      </div>
    </footer>
  );
}