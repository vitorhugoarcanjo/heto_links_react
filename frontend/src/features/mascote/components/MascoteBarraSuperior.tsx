// Caminho: frontend/src/features/mascote/components/MascoteBarraSuperior.tsx
import React, { memo } from 'react';
import baseStyles from '../styles/base.module.css';
import widgetStyles from '../styles/widget.module.css';

interface MascoteBarraSuperiorProps {
  labelStatus: string;
  temFormas: boolean;
  onSubirForma: () => void;
  onDescerForma: () => void;
  onAbrirConfig: () => void;
  onAbrirSeletor: () => void;
  onMinimizar: () => void;
  onFechar: () => void;
}

export const MascoteBarraSuperior: React.FC<MascoteBarraSuperiorProps> = memo(
  ({
    labelStatus,
    temFormas,
    onSubirForma,
    onDescerForma,
    onAbrirConfig,
    onAbrirSeletor,
    onMinimizar,
    onFechar,
  }) => (
    <div className={widgetStyles.barraSuperior}>
      <span className={widgetStyles.statusTexto} title={labelStatus}>
        ⠿ {labelStatus}
      </span>
      <div className={widgetStyles.acoes}>
        {temFormas && (
          <>
            <button
              type="button"
              className={`${widgetStyles.btnAcao} ${baseStyles.focoVisivel}`}
              onClick={onDescerForma}
              aria-label="Forma anterior"
              title="Forma anterior (Ctrl + ↓)"
            >
              ↓
            </button>
            <button
              type="button"
              className={`${widgetStyles.btnAcao} ${baseStyles.focoVisivel}`}
              onClick={onSubirForma}
              aria-label="Próxima forma"
              title="Próxima forma (Ctrl + ↑)"
            >
              ↑
            </button>
          </>
        )}
        <button
          type="button"
          className={`${widgetStyles.btnAcao} ${baseStyles.focoVisivel}`}
          onClick={onAbrirConfig}
          aria-label="Configurar balão e tags"
          title="Configurar balão e tags"
        >
          ⚙
        </button>
        <button
          type="button"
          className={`${widgetStyles.btnAcao} ${baseStyles.focoVisivel}`}
          onClick={onAbrirSeletor}
          aria-label="Escolher boneco"
          title="Escolher boneco"
        >
          🎭
        </button>
        <button
          type="button"
          className={`${widgetStyles.btnAcao} ${baseStyles.focoVisivel}`}
          onClick={onMinimizar}
          aria-label="Minimizar"
          title="Minimizar"
        >
          —
        </button>
        <button
          type="button"
          className={`${widgetStyles.btnAcao} ${baseStyles.focoVisivel}`}
          onClick={onFechar}
          aria-label="Fechar mascote"
          title="Fechar mascote"
        >
          ✕
        </button>
      </div>
    </div>
  )
);

MascoteBarraSuperior.displayName = 'MascoteBarraSuperior';