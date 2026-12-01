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

function joinClasses(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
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
    <footer className={styles['links-page-footer']}>
      <div className={styles['links-page-footer__stats']}>
        <span className={styles['links-page-footer__stat']}>
          Grupos: <strong>{totalGrupos}</strong>
        </span>
        <span className={styles['links-page-footer__sep']} aria-hidden="true">
          •
        </span>
        <span className={styles['links-page-footer__stat']}>
          Links: <strong>{totalLinksVisiveis}</strong>
          {totalLinksVisiveis !== totalLinksGeral ? ` / ${totalLinksGeral}` : ''}
        </span>
      </div>

      <div className={styles['links-page-footer__actions']}>
        <button
          type="button"
          aria-pressed={modoEdicao}
          className={joinClasses(
            styles['btn-secondary'],
            modoEdicao && styles['btn-secondary--active'],
          )}
          onClick={onToggleEdicao}
        >
          {modoEdicao ? '✓ Concluir Edição' : '✎ Editar'}
        </button>

        <button
          type="button"
          className={styles['btn-secondary']}
          onClick={onNovoGrupo}
        >
          + Grupo
        </button>

        <button
          type="button"
          className={styles['btn-primary-novo']}
          onClick={onNovoLink}
        >
          + Novo Link
        </button>
      </div>
    </footer>
  );
}