import React, { useState } from 'react';
import type { LinhaAgrupadaWord } from '../../types/nfeNfce/types';
import styles from '../../pages/PreenchimentoNfeNfcePage.module.css';

interface ListaAgrupadaCardProps {
  linhasAgrupadas: LinhaAgrupadaWord[];
  temRegistros: boolean;
  gerando: boolean;
  onRemoverDocumento: (id: string) => void;
  onRemoverLinha: (chaveGrupo: string) => void;
  onReordenarLinhas: (novaOrdemChaves: string[]) => void;
  onLimparTudo: () => void;
  onGerarDocx: () => void;
}

function joinClasses(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export const ListaAgrupadaCard: React.FC<ListaAgrupadaCardProps> = ({
  linhasAgrupadas,
  temRegistros,
  gerando,
  onRemoverDocumento,
  onRemoverLinha,
  onReordenarLinhas,
  onLimparTudo,
  onGerarDocx,
}) => {
  const [indiceArrastando, setIndiceArrastando] = useState<number | null>(null);
  const [indiceSobre, setIndiceSobre] = useState<number | null>(null);

  function limparEstadoArraste() {
    setIndiceArrastando(null);
    setIndiceSobre(null);
  }

  function handleDragStart(e: React.DragEvent<HTMLDivElement>, idx: number) {
    if (gerando) return;
    setIndiceArrastando(idx);
    setIndiceSobre(idx);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(idx));
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>, idx: number) {
    if (gerando) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (indiceArrastando !== null && indiceSobre !== idx) {
      setIndiceSobre(idx);
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>, idxDestino: number) {
    if (gerando) return;
    e.preventDefault();

    const origemBruta = indiceArrastando ?? Number(e.dataTransfer.getData('text/plain'));
    const origem = Number.isInteger(origemBruta) ? origemBruta : -1;

    if (
      origem < 0 ||
      origem >= linhasAgrupadas.length ||
      idxDestino < 0 ||
      idxDestino >= linhasAgrupadas.length ||
      origem === idxDestino
    ) {
      limparEstadoArraste();
      return;
    }

    const copia = [...linhasAgrupadas];
    const [movido] = copia.splice(origem, 1);
    if (!movido) {
      limparEstadoArraste();
      return;
    }

    copia.splice(idxDestino, 0, movido);
    onReordenarLinhas(copia.map((item) => item.chaveGrupo));
    limparEstadoArraste();
  }

  return (
    <div className={styles['nfe-card']}>
      <div className={styles['nfe-section-title']}>
        <div>
          <h3>Lista ({linhasAgrupadas.length} linha(s) no Word)</h3>
          {linhasAgrupadas.length > 1 && (
            <span className={styles['nfe-hint']}>
              Arraste qualquer linha para cima ou para baixo.
            </span>
          )}
        </div>
        <div className={styles['nfe-actions']}>
          {temRegistros && (
            <button
              type="button"
              className={joinClasses(styles['nfe-btn'], styles['nfe-btn-sm'])}
              disabled={gerando}
              onClick={onLimparTudo}
            >
              Limpar
            </button>
          )}
          <button
            type="button"
            className={joinClasses(styles['nfe-btn'], styles['nfe-btn-primary'])}
            disabled={gerando || linhasAgrupadas.length === 0}
            onClick={onGerarDocx}
          >
            {gerando ? 'Gerando...' : 'Gerar Word (.docx)'}
          </button>
        </div>
      </div>

      {linhasAgrupadas.length === 0 ? (
        <p className={styles['nfe-hint']}>Nenhum documento adicionado.</p>
      ) : (
        <div className={styles['nfe-lista-compacta']}>
          {linhasAgrupadas.map((grupo, idx) => {
            const estaArrastando = indiceArrastando === idx;
            const abreEmbaixo =
              indiceArrastando !== null &&
              indiceSobre !== null &&
              indiceArrastando > indiceSobre &&
              idx >= indiceSobre &&
              idx < indiceArrastando;
            const abreEmcima =
              indiceArrastando !== null &&
              indiceSobre !== null &&
              indiceArrastando < indiceSobre &&
              idx > indiceArrastando &&
              idx <= indiceSobre;

            return (
              <div
                key={grupo.chaveGrupo}
                draggable={!gerando}
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={(e) => handleDrop(e, idx)}
                onDragEnd={limparEstadoArraste}
                className={joinClasses(
                  styles['nfe-linha-card'],
                  estaArrastando && styles['nfe-linha-card--arrastando'],
                  abreEmbaixo && styles['nfe-linha-card--abre-embaixo'],
                  abreEmcima && styles['nfe-linha-card--abre-emcima'],
                )}
              >
                <div className={styles['nfe-linha-header']}>
                  <div className={styles['nfe-linha-identidade']}>
                    <span className={styles['nfe-linha-numero']}>{idx + 1}</span>

                    <div>
                      <div className={styles['nfe-linha-titulo']}>
                        <strong>Linha {idx + 1}</strong>
                        <span>·</span>
                        <span>Série</span>
                        <code>{grupo.serie}</code>
                        {grupo.inutilizada && (
                          <>
                            <span>·</span>
                            <span className={styles['nfe-badge']}>INUTILIZADA</span>
                          </>
                        )}
                      </div>
                      <div className={styles['nfe-linha-meta']}>
                        <span>
                          Emissão: <strong>{grupo.inutilizada ? '—' : grupo.mesAnoEmissao || '—'}</strong>
                        </span>
                        <span>·</span>
                        <span>
                          Protocolo:{' '}
                          <strong>{grupo.inutilizada ? '—' : grupo.mesAnoProtocolo || '—'}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={gerando}
                    aria-label={`Remover linha ${idx + 1}`}
                    title="Remover linha"
                    className={styles['nfe-btn-remover-linha']}
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoverLinha(grupo.chaveGrupo);
                    }}
                  >
                    ✕
                  </button>
                </div>

                <div className={styles['nfe-tags-lista']}>
                  {grupo.itens.map((item) => (
                    <span
                      key={item.id}
                      className={joinClasses(styles['nfe-badge'], styles['nfe-tag-item'])}
                    >
                      <span>{item.numeroDoc}</span>
                      <button
                        type="button"
                        disabled={gerando}
                        aria-label={`Remover documento ${item.numeroDoc}`}
                        title={`Remover ${item.numeroDoc}`}
                        className={styles['nfe-btn-remover-tag']}
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoverDocumento(item.id);
                        }}
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>

                <p className={styles['nfe-linha-word']}>
                  <span>Word:</span>
                  <code>{grupo.numerosFormatados}</code>
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};