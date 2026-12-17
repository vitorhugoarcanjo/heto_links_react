// Caminho: frontend/src/features/mascote/components/shared/SeletorModoBalao.tsx
import React, { memo } from 'react';
import type { MascoteModoBalao } from '../../types/mascote';
import modalStyles from '../../styles/modais.module.css';

interface SeletorModoBalaoProps {
  label: string;
  modoBalao: MascoteModoBalao;
  onAlterarModoBalao: (modo: MascoteModoBalao) => void;
}

const OPCOES_MODO: readonly { id: MascoteModoBalao; label: string }[] = [
  { id: 'inteligente', label: 'Inteligente' },
  { id: 'fixo', label: 'Fixo' },
];

export const SeletorModoBalao: React.FC<SeletorModoBalaoProps> = memo(
  ({ label, modoBalao, onAlterarModoBalao }) => (
    <div className={modalStyles.modoBalaoBox}>
      <span className={modalStyles.modoBalaoLabel}>{label}</span>
      <div
        className={modalStyles.segmented}
        role="group"
        aria-label="Modo de exibição do balão"
      >
        {OPCOES_MODO.map((opcao) => {
          const ativo = modoBalao === opcao.id;
          return (
            <button
              key={opcao.id}
              type="button"
              aria-pressed={ativo}
              className={ativo ? modalStyles.ativo : ''}
              onClick={() => onAlterarModoBalao(opcao.id)}
            >
              {opcao.label}
            </button>
          );
        })}
      </div>
    </div>
  )
);

SeletorModoBalao.displayName = 'SeletorModoBalao';