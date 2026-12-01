import React from 'react';
import styles from '../../pages/SpedFiscalPage.module.css';

interface SpedCollapseBtnProps {
  aberto: boolean;
  onToggle: () => void;
  rotulo: string;
  controlsId?: string;
}

export const SpedCollapseBtn: React.FC<SpedCollapseBtnProps> = ({
  aberto,
  onToggle,
  rotulo,
  controlsId,
}) => {
  const acao = aberto ? `Recolher ${rotulo}` : `Expandir ${rotulo}`;

  return (
    <button
      type="button"
      className={styles['sped-collapse-btn']}
      aria-expanded={aberto}
      aria-controls={controlsId}
      aria-label={acao}
      title={acao}
      onClick={onToggle}
    >
      <span
        className={styles['sped-chevron']}
        data-aberto={aberto ? 'true' : 'false'}
        aria-hidden="true"
      />
    </button>
  );
};