import React, { useEffect, useMemo, useState } from 'react';
import { useToast } from '../../../../hooks/useToast';
import { baixarTxtCorrigido, type CorrecaoPayload } from '../../utils/spedFiscal/downloadTxt';
import type {
  CorrecaoAutomatica,
  DiagnosticoFiscalResultado,
  ItemDiagnosticoVisual,
} from '../../types/spedFiscal/types';
import { AjudaBloco } from './AjudaBloco';
import { SpedCollapseBtn } from './SpedCollapseBtn';
import { SpedCorrecoesAutomaticas } from './SpedCorrecoesAutomaticas';
import { LinhaComDestaque, diffCampos, joinClasses } from '../../utils/spedFiscal/SpedLinhaDiff';
import { SpedVarreduraPanel } from './SpedVarreduraPanel';
import styles from '../../pages/SpedFiscalPage.module.css';

interface SpedDiagnosticoResultProps {
  diagnostico: DiagnosticoFiscalResultado;
  conteudoTxtOriginal: string;
}

export const SpedDiagnosticoResult: React.FC<SpedDiagnosticoResultProps> = ({
  diagnostico,
  conteudoTxtOriginal,
}) => {
  const { toastSuccess, toastWarning, toastError } = useToast();

  const itens = useMemo<ItemDiagnosticoVisual[]>(() => diagnostico.itens ?? [], [diagnostico.itens]);
  const correcoesAuto = useMemo<CorrecaoAutomatica[]>(
    () => diagnostico.correcoes_deterministicas ?? [],
    [diagnostico.correcoes_deterministicas],
  );
  const varredura = diagnostico.varredura ?? null;
  const isIa = diagnostico.modo === 'ia';
  const temTxt = Boolean(conteudoTxtOriginal.trim());

  const [linhasEditadas, setLinhasEditadas] = useState<Record<number, string>>({});

  useEffect(() => {
    const iniciais: Record<number, string> = {};
    itens.forEach((it, idx) => {
      const base = (it.linha_txt_sugerida || it.linha_txt_original || '').trim();
      if (base) iniciais[idx] = base;
    });
    setLinhasEditadas(iniciais);
  }, [itens]);

  const itensDisponiveis = useMemo(() => {
    if (!temTxt) return [];
    return itens
      .map((it, idx) => {
        const original = (it.linha_txt_original ?? '').trim();
        const sugeridaAtual = (linhasEditadas[idx] ?? it.linha_txt_sugerida ?? '').trim();
        const podeIncluir = Boolean(original && sugeridaAtual && original !== sugeridaAtual);
        return podeIncluir ? idx : -1;
      })
      .filter((idx) => idx >= 0);
  }, [itens, linhasEditadas, temTxt]);

  const [aberto, setAberto] = useState(true);
  const [selecionados, setSelecionados] = useState<Set<number>>(new Set());
  const [autoSelecionadas, setAutoSelecionadas] = useState<Set<string>>(new Set());
  const [gerando, setGerando] = useState(false);

  useEffect(() => {
    setSelecionados(new Set(itensDisponiveis));
    setAberto(true);
  }, [itensDisponiveis]);

  useEffect(() => {
    setAutoSelecionadas(new Set(correcoesAuto.map((c) => c.indice)));
  }, [correcoesAuto]);

  /* Itens da IA realmente marcados (só os que têm mudança) */
  const iaMarcados = useMemo(
    () =>
      [...selecionados]
        .filter((i) => itensDisponiveis.includes(i))
        .sort((a, b) => a - b),
    [selecionados, itensDisponiveis],
  );

  /* Se a IA e a varredura mexem na mesma linha, a da IA (revisada pelo usuário) tem prioridade */
  const conflitosAuto = useMemo(() => {
    const linhasIa = new Set<number>();
    iaMarcados.forEach((i) => {
      const n = itens[i]?.numero_linha;
      if (n) linhasIa.add(n);
    });
    return new Set(correcoesAuto.filter((c) => linhasIa.has(c.numero_linha)).map((c) => c.indice));
  }, [iaMarcados, itens, correcoesAuto]);

  const autoEfetivas = useMemo(
    () => correcoesAuto.filter((c) => autoSelecionadas.has(c.indice) && !conflitosAuto.has(c.indice)),
    [correcoesAuto, autoSelecionadas, conflitosAuto],
  );

  const totalParaGerar = iaMarcados.length + autoEfetivas.length;

  function alternar(i: number) {
    if (gerando) return;
    setSelecionados((prev) => {
      const novo = new Set(prev);
      if (novo.has(i)) novo.delete(i);
      else novo.add(i);
      return novo;
    });
  }

  function alternarAuto(indice: string) {
    if (gerando) return;
    setAutoSelecionadas((prev) => {
      const novo = new Set(prev);
      if (novo.has(indice)) novo.delete(indice);
      else novo.add(indice);
      return novo;
    });
  }

  function atualizarLinha(i: number, valor: string) {
    if (gerando) return;
    setLinhasEditadas((prev) => ({ ...prev, [i]: valor }));
    const original = (itens[i]?.linha_txt_original ?? '').trim();
    const limpa = valor.trim();
    if (original && limpa && original !== limpa) {
      setSelecionados((prev) => {
        const novo = new Set(prev);
        novo.add(i);
        return novo;
      });
    }
  }

  async function gerar() {
    if (gerando) return;
    setGerando(true);
    try {
      const daIa: CorrecaoPayload[] = iaMarcados.map((i) => ({
        indice: i,
        origem: 'ia',
        linha_original: itens[i].linha_txt_original ?? '',
        linha_nova: (linhasEditadas[i] ?? itens[i].linha_txt_sugerida ?? '').trim(),
        numero_linha: itens[i].numero_linha || null,
      }));

      const daVarredura: CorrecaoPayload[] = autoEfetivas.map((c) => ({
        indice: c.indice,
        origem: 'varredura',
        linha_original: c.linha_original,
        linha_nova: c.linha_nova,
        numero_linha: c.numero_linha,
      }));

      const correcoes = [...daVarredura, ...daIa];

      if (correcoes.length === 0) {
        toastWarning('Nenhuma linha alterada está selecionada para gerar o .txt.');
        return;
      }

      await baixarTxtCorrigido(conteudoTxtOriginal, correcoes);
      toastSuccess(
        `Arquivo .txt gerado com ${correcoes.length} correção(ões) ` +
          `(${daVarredura.length} automática(s) e ${daIa.length} da IA).`,
      );
    } catch (e) {
      toastError(
        e instanceof Error && e.message.trim()
          ? e.message
          : 'Falha ao gerar o .txt corrigido.'
      );
    } finally {
      setGerando(false);
    }
  }

  const podeGerar = temTxt && totalParaGerar > 0;
  const mostrarRodape = temTxt && (isIa || correcoesAuto.length > 0);
  const manuais = Math.max(0, itens.length - itensDisponiveis.length);

  return (
    <div className={styles['sped-card']}>
      <div className={styles['sped-section-title']}>
        <div className={styles['sped-titulo-com-ajuda']}>
          <SpedCollapseBtn aberto={aberto} onToggle={() => setAberto((v) => !v)} rotulo="resultado" />
          <h3>2. Resultado do Diagnóstico</h3>
          <AjudaBloco texto="Veja a varredura do arquivo e o diagnóstico da IA, edite a linha sugerida se precisar ajustar algum campo na mão, marque as correções que quer incluir e baixe o novo .txt para testar no PVA." />
        </div>
        <div className={styles['sped-badges']}>
          <span
            className={joinClasses(
              styles['sped-badge'],
              isIa ? styles['sped-badge--ia'] : styles['sped-badge--erro'],
            )}
          >
            {isIa ? `IA · ${diagnostico.modelo || 'Gemini'}` : 'IA indisponível'}
          </span>
          {varredura && (
            <span className={styles['sped-badge']}>
              Varredura: {varredura.totais.ERRO} erro(s) · {varredura.totais.ADVERTENCIA} adv.
            </span>
          )}
          {typeof diagnostico.total_linhas_txt === 'number' && diagnostico.total_linhas_txt > 0 && (
            <span className={styles['sped-badge']}>
              {diagnostico.total_linhas_txt.toLocaleString('pt-BR')} linhas no arquivo
            </span>
          )}
          {typeof diagnostico.linhas_txt_analisadas === 'number' &&
            diagnostico.linhas_txt_analisadas > 0 && (
              <span className={styles['sped-badge']}>
                {diagnostico.linhas_txt_analisadas} linhas enviadas à IA
              </span>
            )}
        </div>
      </div>

      {aberto && (
        <>
          {!isIa && (
            <div className={styles['sped-alert-erro']}>
              <strong>Não deu certo consultar a IA.</strong>
              {varredura && (
                <div className={styles['sped-motivo-detalhe']}>
                  A varredura local foi concluída e os achados estão abaixo.
                </div>
              )}
              {diagnostico.motivo_fallback && (
                <div className={styles['sped-motivo-detalhe']}>
                  Motivo: {diagnostico.motivo_fallback}
                </div>
              )}
            </div>
          )}

          {diagnostico.resumo_geral && (
            <p className={styles['sped-resumo']}>{diagnostico.resumo_geral}</p>
          )}

          {varredura && <SpedVarreduraPanel varredura={varredura} />}

          <SpedCorrecoesAutomaticas
            correcoes={correcoesAuto}
            selecionadas={autoSelecionadas}
            conflitos={conflitosAuto}
            desabilitado={gerando}
            onAlternar={alternarAuto}
            onSelecionarTodas={() => setAutoSelecionadas(new Set(correcoesAuto.map((c) => c.indice)))}
            onLimpar={() => setAutoSelecionadas(new Set())}
          />

          {itens.length > 0 && (
            <>
              <h4 className={styles['sped-res-subtitulo']}>
                {isIa ? 'Apontamentos da IA' : 'Apontamentos da varredura'}
              </h4>
              <div className={styles['sped-res-resumo']}>
                <div className={styles['sped-res-kpi']}>
                  <strong>{itens.length}</strong>
                  <span>apontamentos</span>
                </div>
                <div className={joinClasses(styles['sped-res-kpi'], styles['sped-res-kpi--ok'])}>
                  <strong>{itensDisponiveis.length}</strong>
                  <span>com correção no .txt</span>
                </div>
                <div
                  className={joinClasses(styles['sped-res-kpi'], styles['sped-res-kpi--manual'])}
                >
                  <strong>{manuais}</strong>
                  <span>sem alteração / manual</span>
                </div>
              </div>
            </>
          )}

          {itens.length > 0 ? (
            <div className={styles['sped-res-lista']}>
              {itens.map((item, i) => {
                const original = (item.linha_txt_original ?? '').trim();
                const linhaNovaAtual = (linhasEditadas[i] ?? item.linha_txt_sugerida ?? '').trim();
                const temLinhaOriginal = Boolean(original && temTxt);
                const temMudanca = Boolean(
                  temLinhaOriginal && linhaNovaAtual && original !== linhaNovaAtual
                );
                const marcado = selecionados.has(i) && temMudanca;
                const mudancas = temMudanca ? diffCampos(original, linhaNovaAtual) : [];

                return (
                  <article
                    key={`${i}-${item.registro_alvo}`}
                    className={joinClasses(
                      styles['sped-res-item'],
                      temMudanca ? styles['sped-res-item--ok'] : styles['sped-res-item--manual'],
                      marcado && styles['sped-res-item--marcado'],
                    )}
                  >
                    <header className={styles['sped-res-topo']}>
                      <span className={styles['sped-item-indice']}>#{i + 1}</span>
                      <strong className={styles['sped-res-erro']}>{item.erro}</strong>
                      {item.registro_alvo && (
                        <code className={styles['sped-tag-alvo']}>{item.registro_alvo}</code>
                      )}
                      {isIa && (
                        <span
                          className={joinClasses(
                            styles['sped-res-status'],
                            temMudanca
                              ? styles['sped-res-status--ok']
                              : styles['sped-res-status--manual'],
                          )}
                        >
                          {temMudanca ? 'Pronta p/ .txt' : 'Edite ou ajuste manual'}
                        </span>
                      )}
                    </header>

                    <div className={styles['sped-res-grade']}>
                      <section>
                        <span className={styles['sped-mini-label']}>O que significa</span>
                        <p className={styles['sped-resultado-texto']}>{item.significado}</p>
                      </section>
                      <section>
                        <span className={styles['sped-mini-label']}>Onde conferir</span>
                        <p className={styles['sped-resultado-texto']}>{item.onde_procurar}</p>
                      </section>
                    </div>

                    {(item.colunas_movimentos?.length > 0 || item.colunas_itens?.length > 0) && (
                      <section>
                        <span className={styles['sped-mini-label']}>Campos relacionados</span>
                        <div className={styles['sped-colunas-tags']}>
                          {item.colunas_movimentos?.map((c) => (
                            <code key={`mov-${c}`}>MOVIMENTOS · {c}</code>
                          ))}
                          {item.colunas_itens?.map((c) => (
                            <code key={`item-${c}`}>MOVIMENTOS_ITENS · {c}</code>
                          ))}
                        </div>
                      </section>
                    )}

                    {item.sugestao_ajuste_txt && (
                      <section>
                        <span className={styles['sped-mini-label']}>Ação recomendada</span>
                        <p className={styles['sped-resultado-texto']}>{item.sugestao_ajuste_txt}</p>
                      </section>
                    )}

                    {isIa && temLinhaOriginal && (
                      <section className={styles['sped-res-diff']}>
                        <div className={styles['sped-res-diff-topo']}>
                          <span className={styles['sped-mini-label']}>
                            Linha do arquivo{item.numero_linha ? ` · linha ${item.numero_linha}` : ''}
                          </span>
                          <label className={styles['sped-res-check']}>
                            <input
                              type="checkbox"
                              checked={marcado}
                              disabled={!temMudanca || gerando}
                              onChange={() => alternar(i)}
                            />
                            Incluir no novo .txt
                          </label>
                        </div>

                        <div className={styles['sped-res-diff-linhas']}>
                          <LinhaComDestaque
                            linha={original}
                            outra={linhaNovaAtual || original}
                            tipo="antes"
                          />
                          <LinhaComDestaque
                            linha={linhaNovaAtual || original}
                            outra={original}
                            tipo="depois"
                          />
                        </div>

                        <div className={styles['sped-res-editor']}>
                          <label
                            htmlFor={`sped-linha-edit-${i}`}
                            className={styles['sped-mini-label']}
                          >
                            Editar linha corrigida (altere os campos entre | e teste no PVA)
                          </label>
                          <input
                            id={`sped-linha-edit-${i}`}
                            type="text"
                            disabled={gerando}
                            className={styles['sped-input']}
                            value={linhasEditadas[i] ?? ''}
                            onChange={(e) => atualizarLinha(i, e.target.value)}
                          />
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
                      </section>
                    )}

                    {isIa && !temLinhaOriginal && item.linha_txt_sugerida && (
                      <section>
                        <span className={styles['sped-mini-label']}>Linha de referência</span>
                        <pre
                          className={joinClasses(
                            styles['sped-diagnostico-pre'],
                            styles['sped-pre--compact'],
                          )}
                        >
                          {item.linha_txt_sugerida}
                        </pre>
                      </section>
                    )}

                    {isIa && item.motivo_nao_aplicavel && (
                      <p className={styles['sped-res-motivo']}>{item.motivo_nao_aplicavel}</p>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            !diagnostico.resumo_geral &&
            !varredura && (
              <p className={styles['sped-hint']}>
                Nenhum apontamento estruturado foi retornado para este envio.
              </p>
            )
          )}

          {mostrarRodape && (
            <footer className={styles['sped-res-rodape']}>
              <div className={styles['sped-res-rodape-info']}>
                <strong>{totalParaGerar}</strong> correção(ões) pronta(s) para o .txt
                <span className={styles['sped-hint']}>
                  {' '}
                  ({autoEfetivas.length} automática(s) + {iaMarcados.length} da IA)
                </span>
                {itensDisponiveis.length > 0 && (
                  <span className={styles['sped-res-rodape-links']}>
                    <button
                      type="button"
                      className={styles['sped-link-btn']}
                      disabled={gerando}
                      onClick={() => setSelecionados(new Set(itensDisponiveis))}
                    >
                      marcar todas da IA
                    </button>
                    <button
                      type="button"
                      className={styles['sped-link-btn']}
                      disabled={gerando}
                      onClick={() => setSelecionados(new Set())}
                    >
                      limpar da IA
                    </button>
                  </span>
                )}
                <p className={styles['sped-hint']}>
                  {podeGerar
                    ? 'Baixe o novo .txt e valide no PVA. Lembre-se de corrigir também na origem dentro do sistema.'
                    : 'Marque uma correção automática ou edite uma linha sugerida (alterando algum campo) para liberar o download do .txt.'}
                </p>
              </div>
              <button
                type="button"
                className={joinClasses(styles['sped-btn'], styles['sped-btn-primary'])}
                disabled={!podeGerar || gerando}
                onClick={gerar}
              >
                {gerando ? 'Gerando...' : 'Baixar .txt corrigido'}
              </button>
            </footer>
          )}
        </>
      )}
    </div>
  );
};