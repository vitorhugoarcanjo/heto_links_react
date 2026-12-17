// Caminho: frontend/src/features/mascote/components/MascotePillMinimizado.tsx
import React, { memo } from 'react';
import baseStyles from '../styles/base.module.css';
import widgetStyles from '../styles/widget.module.css';

interface MascotePillMinimizadoProps {
  elementoRef: React.RefObject<HTMLDivElement | null>;
  estilo: React.CSSProperties;
  modoDesktop: boolean;
  arrastando: boolean;
  icone: string;
  nome: string;
  onRestaurar: () => void;
  foiArrastado: () => boolean;
  onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerCancel: (e: React.PointerEvent<HTMLElement>) => void;
}

export const MascotePillMinimizado: React.FC<MascotePillMinimizadoProps> = memo(
  ({
    elementoRef,
    estilo,
    modoDesktop,
    arrastando,
    icone,
    nome,
    onRestaurar,
    foiArrastado,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
  }) => (
    <div
      ref={elementoRef}
      style={estilo}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      className={`${baseStyles.escopo} ${widgetStyles.pillMinimizado} ${
        modoDesktop ? widgetStyles.desktopRoot : ''
      } ${arrastando ? widgetStyles.arrastando : ''}`}
    >
      <button
        type="button"
        className={`${widgetStyles.pillBtn} ${baseStyles.focoVisivel}`}
        onClick={() => {
          if (!foiArrastado()) onRestaurar();
        }}
        aria-label={`Restaurar ${nome}`}
      >
        <span aria-hidden="true">{icone}</span>
        <span>{nome}</span>
      </button>
    </div>
  )
);

MascotePillMinimizado.displayName = 'MascotePillMinimizado';