import React, { useEffect, useId, useRef, useState } from 'react';
import styles from '../../pages/SpedFiscalPage.module.css';

interface AjudaBlocoProps {
  texto: string;
}

export const AjudaBloco: React.FC<AjudaBlocoProps> = ({ texto }) => {
  const [aberto, setAberto] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const popoverId = useId();

  useEffect(() => {
    if (!aberto) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setAberto(false);
      }
    }

    function handleClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setAberto(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [aberto]);

  return (
    <span ref={wrapRef} className={styles['sped-ajuda-wrap']}>
      <button
        type="button"
        className={styles['sped-ajuda-btn']}
        aria-label="Ver explicação deste bloco"
        aria-expanded={aberto}
        aria-controls={aberto ? popoverId : undefined}
        onClick={() => setAberto((v) => !v)}
      >
        ?
      </button>
      {aberto && (
        <span id={popoverId} role="note" className={styles['sped-ajuda-popover']}>
          {texto}
        </span>
      )}
    </span>
  );
};