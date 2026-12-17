// Caminho: frontend/src/features/mascote/components/MascoteBarraInferior.tsx
import React, { memo } from 'react';
import baseStyles from '../styles/base.module.css';
import widgetStyles from '../styles/widget.module.css';

interface MascoteBarraInferiorProps {
  controlesAtivos: boolean;
  onAlternarControles: () => void;
}

/**
 * Alça do mascote.
 * - Segurar e arrastar: move o mascote (tratado no MascoteWidget via data-mascote-handle).
 * - Clique simples: liga/desliga os controles (barra superior + clique no boneco).
 *
 * Não é um <button> de propósito: os hooks de arraste ignoram qualquer <button>.
 */
export const MascoteBarraInferior: React.FC<MascoteBarraInferiorProps> = memo(
  ({ controlesAtivos, onAlternarControles }) => (
    <div className={widgetStyles.barraInferior}>
      <div
        role="button"
        tabIndex={0}
        data-mascote-handle="true"
        className={`${widgetStyles.barraInferiorBtn} ${baseStyles.focoVisivel}`}
        aria-pressed={controlesAtivos}
        aria-label="Alça do mascote: arraste para mover, clique para mostrar ou ocultar os controles"
        title="Arraste para mover • clique para controlar o boneco"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onAlternarControles();
          }
        }}
      >
        <span className={widgetStyles.barraTraco} aria-hidden="true" />
      </div>
    </div>
  )
);

MascoteBarraInferior.displayName = 'MascoteBarraInferior';