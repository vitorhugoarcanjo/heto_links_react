// Caminho: frontend/src/features/mascote/components/balao/MascoteBalao.tsx
import React, { useMemo } from 'react';
import type { MascoteHumor, MascoteMensagem } from '../../types/mascote';
import { resolverEstiloBalao } from './balaoEstilo';

export interface MascoteBalaoProps {
  humor: MascoteHumor;
  texto: string;
  mensagem: MascoteMensagem | null;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onDispensar?: () => void;
}

export const MascoteBalao: React.FC<MascoteBalaoProps> = ({
  humor,
  texto,
  mensagem,
  onMouseEnter,
  onMouseLeave,
  onDispensar,
}) => {
  const estilo = useMemo(
    () => resolverEstiloBalao(humor, texto, mensagem),
    [humor, texto, mensagem]
  );

  const tagExibida = mensagem?.tag?.trim() || estilo.tag;
  const chaveEstavel = `${estilo.classe}:${estilo.origem ?? 'sistema'}`;

  return (
    <div
      key={chaveEstavel}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onDispensar}
      className={`mascote-balao-wrap mascote-balao-${estilo.classe}${
        estilo.origem ? ` mascote-balao-origem-${estilo.origem}` : ''
      }`}
      title={mensagem ? 'Passe o mouse para pausar • Clique para dispensar' : undefined}
    >
      <div className="mascote-balao">
        <span className="mascote-balao-tag">{tagExibida}</span>
        <span className="mascote-balao-texto">{texto}</span>
        {mensagem?.url && (
          <a
            href={mensagem.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mascote-balao-link"
            onClick={(e) => e.stopPropagation()}
          >
            {mensagem.rotuloLink ?? 'Abrir portal'} ↗
          </a>
        )}
      </div>
    </div>
  );
};