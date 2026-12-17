// Caminho: frontend/src/features/mascote/components/MascoteConfigTagsModal.tsx
import React, { memo, useEffect, useState } from 'react';
import baseStyles from '../styles/base.module.css';
import modalStyles from '../styles/modais.module.css';
import type { MascoteModoBalao } from '../types/mascote';
import { SeletorModoBalao } from './shared/SeletorModoBalao';
import { TAGS_SUPORTE } from './shared/tagsSuporte';

export interface MascoteConfigTagsModalProps {
  aberto: boolean;
  modoBalao: MascoteModoBalao;
  tagsAtivas: Record<string, boolean>;
  onAlterarModoBalao: (modo: MascoteModoBalao) => void;
  onAlternarTag: (tagId: string) => void;
  onFechar: () => void;
}

export const MascoteConfigTagsModal: React.FC<MascoteConfigTagsModalProps> =
  memo(
    ({
      aberto,
      modoBalao,
      tagsAtivas,
      onAlterarModoBalao,
      onAlternarTag,
      onFechar,
    }) => {
      const [infoAbertaId, setInfoAbertaId] = useState<string | null>(null);

      useEffect(() => {
        if (!aberto) {
          setInfoAbertaId(null);
          return;
        }
        const aoTecla = (e: KeyboardEvent) => {
          if (e.key === 'Escape') onFechar();
        };
        window.addEventListener('keydown', aoTecla);
        return () => window.removeEventListener('keydown', aoTecla);
      }, [aberto, onFechar]);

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
          aria-label="Configurações de balão e tags"
        >
          <div
            className={`${modalStyles.card} ${modalStyles.configPopup}`}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
          >
            <div className={modalStyles.header}>
              <div>
                <h3>SYS // Tags e Comportamento do Balão</h3>
                <p>
                  Escolha quais tags podem exibir balão e clique em &ldquo;i&rdquo;
                  para ver o que cada uma faz.
                </p>
              </div>
              <button
                type="button"
                className={`${modalStyles.btnIcon} ${baseStyles.focoVisivel}`}
                onClick={onFechar}
                aria-label="Fechar pop-up de configurações"
              >
                ✕
              </button>
            </div>

            <div className={modalStyles.configGrid}>
              <SeletorModoBalao
                label="Modo do balão:"
                modoBalao={modoBalao}
                onAlterarModoBalao={onAlterarModoBalao}
              />
            </div>

            <div className={modalStyles.tagsLista}>
              {TAGS_SUPORTE.map((tag) => {
                const habilitada = tagsAtivas[tag.id] ?? true;
                const expandida = infoAbertaId === tag.id;

                return (
                  <div
                    key={tag.id}
                    className={`${modalStyles.tagItem} ${
                      habilitada ? '' : modalStyles.tagInativa
                    }`}
                  >
                    <div className={modalStyles.tagLinha}>
                      <label className={modalStyles.tagCheck}>
                        <input
                          type="checkbox"
                          checked={habilitada}
                          onChange={() => onAlternarTag(tag.id)}
                        />
                        <span className={modalStyles.tagBadge}>{tag.nome}</span>
                        <span className={modalStyles.tagResumo}>
                          {tag.resumo}
                        </span>
                      </label>

                      <button
                        type="button"
                        className={`${modalStyles.tagInfoBtn} ${baseStyles.focoVisivel} ${
                          expandida ? modalStyles.tagInfoBtnAberto : ''
                        }`}
                        onClick={() =>
                          setInfoAbertaId((atual) =>
                            atual === tag.id ? null : tag.id
                          )
                        }
                        aria-expanded={expandida}
                        aria-label={`Explicação da tag ${tag.nome}`}
                      >
                        i
                      </button>
                    </div>

                    {expandida && (
                      <div className={modalStyles.tagExplicacao}>
                        {tag.detalhes}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }
  );

MascoteConfigTagsModal.displayName = 'MascoteConfigTagsModal';