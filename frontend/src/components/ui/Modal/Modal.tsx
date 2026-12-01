import { type ReactNode, useEffect, useId } from 'react';
import styles from './Modal.module.css';

interface ModalProps {
  aberto: boolean;
  titulo: string;
  onFechar: () => void;
  children: ReactNode;
}

export function Modal({ aberto, titulo, onFechar, children }: ModalProps) {
  const tituloId = useId();

  useEffect(() => {
    if (!aberto) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [aberto, onFechar]);

  if (!aberto) return null;

  return (
    <div className={styles['modal-backdrop']} onClick={onFechar}>
      <div
        className={styles['modal-card']}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles['modal-card__header']}>
          <h3 id={tituloId} className={styles['modal-card__title']}>
            {titulo}
          </h3>
          <button
            type="button"
            className={styles['modal-card__close']}
            onClick={onFechar}
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>
        <div className={styles['modal-card__body']}>{children}</div>
      </div>
    </div>
  );
}