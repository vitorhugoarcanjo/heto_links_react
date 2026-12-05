// Caminho: frontend/src/features/mascote/components/MascoteSeletorModal.tsx
import React, { useMemo } from 'react';
import { MascoteCena3D } from './MascoteCena3D';
import {
  listarDefinicoesPersonagens,
  obterDefinicaoPersonagem,
} from '../personagens/registroPersonagens';
import {
  MASCOTE_PERSONAGENS,
  type FreezaFormaId,
  type GokuFormaId,
  type MascotePersonagemId,
  type SanguiniusFormaId,
} from '../types/mascote';
import './mascote.css';

export interface MascoteSeletorModalProps {
  aberto: boolean;
  ativo: boolean;
  personagemAtual: MascotePersonagemId;
  formaGoku?: GokuFormaId;
  formaFreeza?: FreezaFormaId;
  formaSanguinius?: SanguiniusFormaId;
  formasAtivas?: Partial<Record<MascotePersonagemId, string>>;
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
  formasAtivas,
  onSelecionarPersonagem,
  onAlternarAtivo,
  onFechar,
}) => {
  const personagens = useMemo(() => {
    const doRegistro = listarDefinicoesPersonagens();
    if (doRegistro.length > 0) {
      return doRegistro.map((def) => ({
        id: def.id,
        nome: def.nome,
        titulo: def.titulo,
        descricao: def.descricao,
        temFormas: Boolean(def.formas && def.formas.length > 0),
      }));
    }
    return MASCOTE_PERSONAGENS.map((item) => ({
      id: item.id,
      nome: item.nome,
      titulo: item.titulo,
      descricao: item.descricao,
      temFormas: false,
    }));
  }, []);

  if (!aberto) return null;

  const resolverFormaCena = (id: MascotePersonagemId) => {
    const customizada = formasAtivas?.[id];
    const def = obterDefinicaoPersonagem(id);
    const formaValida =
      customizada && def?.formas?.some((f) => f.id === customizada) ? customizada : undefined;

    return {
      formaGoku:
        id === 'goku' ? ((formaValida ?? formaGoku) as GokuFormaId) : formaGoku,
      formaFreeza:
        id === 'freeza' ? ((formaValida ?? formaFreeza) as FreezaFormaId) : formaFreeza,
      formaSanguinius:
        id === 'sanguinius'
          ? ((formaValida ?? formaSanguinius) as SanguiniusFormaId)
          : formaSanguinius,
    };
  };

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
          {personagens.map((item) => {
            const selecionado = item.id === personagemAtual;
            const formas = resolverFormaCena(item.id);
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
                  formaGoku={formas.formaGoku}
                  formaFreeza={formas.formaFreeza}
                  formaSanguinius={formas.formaSanguinius}
                  size={92}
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