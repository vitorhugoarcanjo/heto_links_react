import React, { useState } from 'react';
import type { CorrecaoAutomatica } from '../../types/spedFiscal/types';
import { AjudaBloco } from './AjudaBloco';
import { SpedCollapseBtn } from './SpedCollapseBtn';
import { LinhaComDestaque, diffCampos, joinClasses } from '../../utils/spedFiscal/SpedLinhaDiff';
import styles from '../../pages/SpedFiscalPage.module.css';

interface SpedCorrecoesAutomaticasProps {
  correcoes: CorrecaoAutomatica[];
  selecionadas: Set<string>;
  /** Correções que batem com a mesma linha de um apontamento da IA já marcado. */
  conflitos: Set<string>;
  desabilitado: boolean;
  onAlternar: (indice: string) => void;
  onSelecionarTodas: () => void;
  onLimpar: () => void;
}

export const SpedCorrecoesAutomaticas: React.FC<SpedCorrecoesAutomaticasProps> = ({
  correcoes,
  selecionadas,
  conflitos,
  desabilitado,
  onAlternar,
  onSelecionarTodas,
  onLimpar,
}) => {
  const [aberto, setAberto] = useState(true);

  if (correcoes.length === 0) return null;

  const efetivas = correcoes.filter(
    (c) => selecionadas.has(c.indice) && !conflitos.has(c.indice),
  ).length;

  return (
    <section className={styles['sped-vr']}>
      <div className={styles['sped-section-title']}>
        <div className={styles['sped-titulo-com-ajuda']}>
          <SpedCollapseBtn
            aberto={aberto}
            onToggle={() => setAberto((v) => !v)}
            rotulo="correções automáticas"
          />
          <h4 className={styles['sped-res-subtitulo']}>Correções automáticas seguras</h4>
          <AjudaBloco texto="São ajustes 100% determinísticos feitos pelo validador: totais do Bloco 9 (9900, 9990, 9999), contadores x990 e espaços sobrando. Mantêm o mesmo registro e a mesma quantidade de campos. Nada de valor fiscal é inventado." />
        </div>
        <div className={styles['sped-badges']}>
          <span className={joinClasses(styles['sped-badge'], styles['sped-badge--ia'])}>
            {efetivas} de {correcoes.length} marcada(s)
          </span>
        </div>
      </div>

      {aberto && (
        <>
          <div className={styles['sped-res-rodape-links']}>
            <button
              type="button"
              className={styles['sped-link-btn']}
              disabled={desabilitado}
              onClick={onSelecionarTodas}
            >
              marcar todas
            </button>
            <button
              type="button"
              className={styles['sped-link-btn']}
              disabled={desabilitado}
              onClick={onLimpar}
            >
              limpar
            </button>
          </div>

          <div className={styles['sped-res-lista']}>
            {correcoes.map((c) => {
              const emConflito = conflitos.has(c.indice);
              const marcada = selecionadas.has(c.indice) && !emConflito;
              const mudancas = diffCampos(c.linha_original, c.linha_nova);
              const motivos = c.descricao.split(' | ').filter(Boolean);

              return (
                <article
                  key={c.indice}
                  className={joinClasses(
                    styles['sped-res-item'],
                    styles['sped-res-item--ok'],
                    marcada && styles['sped-res-item--marcado'],
                  )}
                >
                  <header className={styles['sped-res-topo']}>
                    <span className={styles['sped-item-indice']}>linha {c.numero_linha}</span>
                    <code className={styles['sped-tag-alvo']}>{c.registro}</code>
                    <label className={styles['sped-res-check']}>
                      <input
                        type="checkbox"
                        checked={marcada}
                        disabled={desabilitado || emConflito}
                        onChange={() => onAlternar(c.indice)}
                      />
                      Incluir no novo .txt
                    </label>
                  </header>

                  {motivos.length > 0 && (
                    <ul className={styles['sped-res-mudancas']}>
                      {motivos.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  )}

                  <div className={styles['sped-res-diff-linhas']}>
                    <LinhaComDestaque linha={c.linha_original} outra={c.linha_nova} tipo="antes" />
                    <LinhaComDestaque linha={c.linha_nova} outra={c.linha_original} tipo="depois" />
                  </div>

                  {mudancas.length > 0 && (
                    <ul className={styles['sped-res-mudancas']}>
                      {mudancas.map((m) => (
                        <li key={m.numero}>
                          Campo {m.numero}: <s>{m.antes || '(vazio)'}</s> →{' '}
                          <b>{m.depois || '(vazio)'}</b>
                        </li>
                      ))}
                    </ul>
                  )}

                  {emConflito && (
                    <p className={styles['sped-res-motivo']}>
                      Esta linha também tem uma correção da IA marcada. Desmarque a da IA para usar
                      esta correção automática.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
};