// Caminho: frontend/src/features/mascote/components/MascoteSeletorModal.tsx
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { MascoteCena3D } from './MascoteCena3D';
import {
  listarDefinicoesPersonagens,
  obterDefinicaoPersonagem,
  resolverFormaPersonagem,
} from '../personagens/registroPersonagens';
import type { MascoteModoBalao, MascotePersonagemId } from '../types/mascote';
import baseStyles from '../styles/base.module.css';
import modalStyles from '../styles/modais.module.css';
import { SeletorModoBalao } from './shared/SeletorModoBalao';
import { resolverIconePersonagem } from './shared/iconePersonagem';

export interface MascoteSeletorModalProps {
  aberto: boolean;
  ativo: boolean;
  modoBalao?: MascoteModoBalao;
  personagemAtual: MascotePersonagemId;
  formasAtivas?: Partial<Record<MascotePersonagemId, string>>;
  onSelecionarPersonagem: (id: MascotePersonagemId) => void;
  onAlternarAtivo: (ativo: boolean) => void;
  onAlterarModoBalao?: (modo: MascoteModoBalao) => void;
  onFechar: () => void;
}

const OLHAR_PADRAO = { x: 0, y: 0 };

export const MascoteSeletorModal: React.FC<MascoteSeletorModalProps> = memo(
  ({
    aberto,
    ativo,
    modoBalao = 'inteligente',
    personagemAtual,
    formasAtivas,
    onSelecionarPersonagem,
    onAlternarAtivo,
    onAlterarModoBalao,
    onFechar,
  }) => {
    const personagemResolvidoId = obterDefinicaoPersonagem(personagemAtual).id;
    const [focoPreview, setFocoPreview] = useState<MascotePersonagemId>(
      personagemResolvidoId
    );

    useEffect(() => {
      if (aberto) {
        setFocoPreview(personagemResolvidoId);
      }
    }, [aberto, personagemResolvidoId]);

    const personagens = useMemo(
      () =>
        listarDefinicoesPersonagens().map((def) => ({
          id: def.id,
          nome: def.nome,
          titulo: def.titulo,
          descricao: def.descricao,
          icone: resolverIconePersonagem(def),
        })),
      []
    );

    useEffect(() => {
      if (!aberto || typeof window === 'undefined') return;
      const aoTecla = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onFechar();
        }
      };
      window.addEventListener('keydown', aoTecla);
      return () => window.removeEventListener('keydown', aoTecla);
    }, [aberto, onFechar]);

    const atualizarFocoPreview = useCallback((id: MascotePersonagemId) => {
      setFocoPreview((atual) => (atual === id ? atual : id));
    }, []);

    const resolverFormaPreview = useCallback(
      (id: MascotePersonagemId): string | undefined => {
        const customizada = formasAtivas?.[id];
        return resolverFormaPersonagem(id, customizada, {
          formasPorPersonagem: formasAtivas as Record<string, string> | undefined,
        });
      },
      [formasAtivas]
    );

    const handleEscolher = useCallback(
      (id: MascotePersonagemId) => {
        onSelecionarPersonagem(id);
        if (!ativo) {
          onAlternarAtivo(true);
        }
        onFechar();
      },
      [ativo, onAlternarAtivo, onFechar, onSelecionarPersonagem]
    );

    if (!aberto) return null;

    return (
      <div
        className={`${baseStyles.escopo} ${modalStyles.backdrop}`}
        data-mascote-bloqueia-drag="true"
        onClick={(e) => {
          if (e.target === e.currentTarget) onFechar();
        }}
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Escolher boneco do suporte"
      >
        <div
          className={modalStyles.card}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onWheel={(e) => e.stopPropagation()}
        >
          <div className={modalStyles.header}>
            <div>
              <h3>SYS // Unidade de Suporte</h3>
              <p>
                Selecione o módulo ativo e como os balões devem se comportar na
                tela.
              </p>
            </div>
            <button
              type="button"
              className={`${modalStyles.btnIcon} ${baseStyles.focoVisivel}`}
              onClick={onFechar}
              aria-label="Fechar modal"
            >
              ✕
            </button>
          </div>

          <div className={modalStyles.configGrid}>
            <label className={modalStyles.toggleRow}>
              <span>
                Unidade: <strong>{ativo ? 'ONLINE' : 'STANDBY'}</strong>
              </span>
              <input
                type="checkbox"
                checked={ativo}
                onChange={(e) => onAlternarAtivo(e.target.checked)}
              />
            </label>

            {onAlterarModoBalao && (
              <SeletorModoBalao
                label="Balão de mensagens:"
                modoBalao={modoBalao}
                onAlterarModoBalao={onAlterarModoBalao}
              />
            )}
          </div>

          <div className={modalStyles.grid}>
            {personagens.map((item) => {
              const selecionado = item.id === personagemResolvidoId;
              // Apenas 1 contexto WebGL ativo por vez (evita sobrecarga no Electron/navegador)
              const mostrar3d = item.id === focoPreview;
              const formaPreview = resolverFormaPreview(item.id);

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`${modalStyles.optionCard} ${baseStyles.focoVisivel} ${
                    selecionado ? modalStyles.selecionado : ''
                  }`}
                  onPointerEnter={() => atualizarFocoPreview(item.id)}
                  onFocus={() => atualizarFocoPreview(item.id)}
                  onClick={() => handleEscolher(item.id)}
                >
                  <div className={modalStyles.optionPreview}>
                    {mostrar3d ? (
                      <MascoteCena3D
                        personagem={item.id}
                        humor="digitando"
                        forma={formaPreview}
                        size={80}
                        olhar={OLHAR_PADRAO}
                      />
                    ) : (
                      <span
                        className={modalStyles.optionAvatar}
                        aria-hidden="true"
                      >
                        {item.icone}
                      </span>
                    )}
                  </div>
                  <strong>{item.nome}</strong>
                  <span className={modalStyles.optionSub}>{item.titulo}</span>
                  <small>{item.descricao}</small>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
);

MascoteSeletorModal.displayName = 'MascoteSeletorModal';