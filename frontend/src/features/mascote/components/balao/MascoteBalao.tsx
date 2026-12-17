// Caminho: frontend/src/features/mascote/components/balao/MascoteBalao.tsx
import React, { useMemo } from 'react';
import type {
  MascoteHumor,
  MascoteMensagem,
  MascoteModoBalao,
} from '../../types/mascote';
import { resolverEstiloBalao } from './balaoEstilo';
import baseStyles from '../../styles/base.module.css';
import balaoStyles from '../../styles/balao.module.css';

export interface MascoteBalaoProps {
  humor: MascoteHumor;
  texto: string;
  mensagem: MascoteMensagem | null;
  modoBalao?: MascoteModoBalao;
  pausado?: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onDispensar?: () => void;
}

const CLASSE_VARIACAO_BALAO: Record<string, string | undefined> = {
  alerta: balaoStyles.alerta,
  sucesso: balaoStyles.sucesso,
  carinho: balaoStyles.carinho,
  pensamento: balaoStyles.pensamento,
  grito: balaoStyles.grito,
  sussurro: balaoStyles.sussurro,
  zonzo: balaoStyles.zonzo,
};

export const MascoteBalao: React.FC<MascoteBalaoProps> = ({
  humor,
  texto,
  mensagem,
  modoBalao = 'inteligente',
  pausado = false,
  onMouseEnter,
  onMouseLeave,
  onDispensar,
}) => {
  const estilo = useMemo(
    () => resolverEstiloBalao(humor, texto, mensagem),
    [humor, texto, mensagem]
  );

  const tagExibida = mensagem?.tag?.trim() || estilo.tag;
  const chaveEstavel = mensagem
    ? `msg-${mensagem.id}`
    : `sistema-${estilo.origem ?? 'sistema'}`;

  const dica =
    modoBalao === 'fixo'
      ? 'Modo fixo ativo • Clique no balão para dispensar'
      : pausado
        ? 'Leitura pausada • Tire o mouse ou clique para dispensar'
        : 'Passe o mouse para pausar • Clique para dispensar';

  const classeVariacao = CLASSE_VARIACAO_BALAO[estilo.classe] ?? '';

  return (
    <div
      key={chaveEstavel}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={(e) => {
        e.stopPropagation();
        onDispensar?.();
      }}
      className={`${baseStyles.escopo} ${balaoStyles.balaoWrap} ${classeVariacao} ${
        estilo.origem === 'ia' ? balaoStyles.origemIa : ''
      }`}
      title={mensagem ? dica : undefined}
      role="status"
      aria-live="polite"
    >
      <div className={balaoStyles.balao}>
        <div className={balaoStyles.topo}>
          <span className={balaoStyles.tag}>{tagExibida}</span>
          {onDispensar && (
            <button
              type="button"
              className={`${balaoStyles.fechar} ${baseStyles.focoVisivel}`}
              aria-label="Fechar mensagem"
              title="Fechar mensagem"
              onClick={(e) => {
                e.stopPropagation();
                onDispensar();
              }}
            >
              ✕
            </button>
          )}
        </div>
        <span className={balaoStyles.texto}>{texto}</span>
        {mensagem?.url && (
          <a
            href={mensagem.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${balaoStyles.link} ${baseStyles.focoVisivel}`}
            onClick={(e) => e.stopPropagation()}
          >
            {mensagem.rotuloLink ?? 'Abrir portal'} ↗
          </a>
        )}
      </div>
    </div>
  );
};