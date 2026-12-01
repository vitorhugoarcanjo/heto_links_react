import type { AppConfig } from '../../features/links-board/types';
import styles from './GlobalFooter.module.css';

interface GlobalFooterProps {
  config: AppConfig;
  erroApi?: string | null;
}

export function GlobalFooter({ config, erroApi = null }: GlobalFooterProps) {
  const statusLabel = erroApi ? `Erro na API: ${erroApi}` : 'Backend conectado';
  const dotClassName = [
    styles['global-footer__dot'],
    erroApi ? styles['global-footer__dot--erro'] : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <footer className={styles['global-footer']} role="contentinfo">
      <div className={styles['global-footer__left']}>
        <span
          className={dotClassName}
          title={statusLabel}
          aria-label={statusLabel}
        />
        <span>{config.empresa}</span>
      </div>

      <div className={styles['global-footer__right']}>
        <span>{config.nome_sistema}</span>
        <span className={styles['global-footer__version']}>{config.versao}</span>
      </div>
    </footer>
  );
}