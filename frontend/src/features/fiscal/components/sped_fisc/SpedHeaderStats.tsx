import React from 'react';
import type { TotaisSpedColunas } from '../../types/spedFiscal/types';
import styles from '../../pages/SpedFiscalPage.module.css';

interface SpedHeaderStatsProps {
  totais: TotaisSpedColunas;
}

export const SpedHeaderStats: React.FC<SpedHeaderStatsProps> = ({ totais }) => {
  return (
    <header className={styles['sped-header']}>
      <div>
        <h2>Diagnóstico SPED Fiscal</h2>
        <p className={styles['sped-subtitle']}>
          Envie o .txt do SPED e os erros do PVA para localizar onde corrigir no sistema.
        </p>
      </div>

      <div className={styles['sped-stats']}>
        <div className={styles['sped-stat-pill']}>
          <span className={styles['sped-stat-label']}>Cabeçalho (MOVIMENTOS)</span>
          <strong>
            {totais.relevantes_movimentos} ativas / {totais.MOVIMENTOS}
          </strong>
        </div>
        <div className={styles['sped-stat-pill']}>
          <span className={styles['sped-stat-label']}>Itens (MOVIMENTOS_ITENS)</span>
          <strong>
            {totais.relevantes_itens} ativas / {totais.MOVIMENTOS_ITENS}
          </strong>
        </div>
      </div>
    </header>
  );
};