import React from 'react';
import { MascoteCena3D } from './MascoteCena3D';
import {
  MASCOTE_PERSONAGENS,
  type FreezaFormaId,
  type GokuFormaId,
  type MascotePersonagemId,
  type SanguiniusFormaId,
} from '../types/mascote';
import './mascote.css';

interface MascoteSeletorModalProps {
  aberto: boolean;
  ativo: boolean;
  personagemAtual: MascotePersonagemId;
  formaGoku?: GokuFormaId;
  formaFreeza?: FreezaFormaId;
  formaSanguinius?: SanguiniusFormaId;
  onSelecionarPersonagem: (id: MascotePersonagemId) => void;
  onAlternarAtivo: (ativo: boolean) => void;
  onFechar: () => void;
}

const OLHAR_PADRAO = { x: 0, y: 0 };

export const MascoteSeletorModal: React.FC<MascoteSeletorModalProps> = ({
  aberto,
  ativo,
  personagemAtual,
  formaGoku = 'base',
  formaFreeza = 'final',
  formaSanguinius = 'base',
  onSelecionarPersonagem,
  onAlternarAtivo,
  onFechar,
}) => {
  if (!aberto) return null;

  return (
    <div className="mascote-modal-backdrop" onClick={onFechar}>
      <div className="mascote-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="mascote-modal-header">
          <div>
            <h3>Escolher Boneco do Suporte</h3>
            <p>Clique no personagem para trocar na hora. Ele reage ao teclado e aos seus cliques.</p>
          </div>
          <button type="button" className="mascote-btn-icon" onClick={onFechar} title="Fechar">
            ✕
          </button>
        </div>

        <label className="mascote-toggle-row">
          <span>Mascote ativo na tela</span>
          <input
            type="checkbox"
            checked={ativo}
            onChange={(e) => onAlternarAtivo(e.target.checked)}
          />
        </label>

        <div className="mascote-grid">
          {MASCOTE_PERSONAGENS.map((item) => {
            const selecionado = item.id === personagemAtual;
            return (
              <button
                key={item.id}
                type="button"
                className={`mascote-option-card ${selecionado ? 'selecionado' : ''}`}
                onClick={() => {
                  onSelecionarPersonagem(item.id);
                  if (!ativo) onAlternarAtivo(true);
                  onFechar();
                }}
              >
                <MascoteCena3D
                  personagem={item.id}
                  humor="digitando"
                  formaGoku={formaGoku}
                  formaFreeza={formaFreeza}
                  formaSanguinius={formaSanguinius}
                  size={76}
                  olhar={OLHAR_PADRAO}
                />
                <strong>{item.nome}</strong>
                <span className="mascote-option-sub">{item.titulo}</span>
                <small>{item.descricao}</small>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};