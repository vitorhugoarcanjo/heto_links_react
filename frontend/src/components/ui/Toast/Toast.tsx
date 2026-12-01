import styles from './Toast.module.css';

export type ToastTipo = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: number;
  tipo: ToastTipo;
  mensagem: string;
  duracaoMs: number;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onFechar: (id: number) => void;
}

const TITULOS: Record<ToastTipo, string> = {
  success: 'Sucesso',
  error: 'Erro',
  warning: 'Atenção',
  info: 'Informação',
};

const CAMINHOS_ICONE: Record<ToastTipo, string> = {
  success: 'M5 13l4 4L19 7',
  error: 'M6 6l12 12M18 6L6 18',
  warning: 'M12 7v6M12 17h.01',
  info: 'M12 11v6M12 7h.01',
};

export function ToastContainer({ toasts, onFechar }: ToastContainerProps) {
  return (
    <div className={styles.container} aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => {
        const duracaoSegura = Math.max(500, toast.duracaoMs || 4000);

        return (
          <div
            key={toast.id}
            className={`${styles.toast} ${styles[toast.tipo]}`}
            role={toast.tipo === 'error' ? 'alert' : 'status'}
          >
            <span className={styles.icone}>
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={CAMINHOS_ICONE[toast.tipo]} />
              </svg>
            </span>

            <div className={styles.conteudo}>
              <strong className={styles.titulo}>{TITULOS[toast.tipo]}</strong>
              <span className={styles.mensagem}>{toast.mensagem}</span>
            </div>

            <button
              type="button"
              className={styles.fechar}
              onClick={() => onFechar(toast.id)}
              aria-label="Fechar aviso"
            >
              ×
            </button>

            <span
              className={styles.progresso}
              style={{ animationDuration: `${duracaoSegura}ms` }}
              onAnimationEnd={() => onFechar(toast.id)}
            />
          </div>
        );
      })}
    </div>
  );
}