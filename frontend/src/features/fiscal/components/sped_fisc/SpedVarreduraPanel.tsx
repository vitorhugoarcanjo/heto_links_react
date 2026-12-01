import React, { useMemo, useState } from 'react';
import type {
  InconsistenciaVarredura,
  OrigemVarredura,
  SeveridadeVarredura,
  VarreduraSped,
} from '../../types/spedFiscal/types';
import { AjudaBloco } from './AjudaBloco';
import { SpedCollapseBtn } from './SpedCollapseBtn';
import { joinClasses } from '../../utils/spedFiscal/SpedLinhaDiff';
import styles from '../../pages/SpedFiscalPage.module.css';

interface SpedVarreduraPanelProps {
  varredura: VarreduraSped;
}

const POR_PAGINA = 100;

const BLOCOS_ROTULO: Record<string, string> = {
  '0': 'Abertura e cadastros',
  B: 'ISS',
  C: 'Documentos fiscais',
  D: 'Transporte e comunicação',
  E: 'Apuração',
  G: 'CIAP',
  H: 'Inventário',
  K: 'Produção e estoque',
  '1': 'Outras informações',
  '9': 'Controle e encerramento',
  '?': 'Estrutura do arquivo',
};

const ORIGEM_ROTULO: Record<OrigemVarredura, string> = {
  TXT: 'Ajuste no .txt',
  SISTEMA: 'Corrigir na origem',
  MANUAL: 'Análise manual',
};

const ORIGEM_CLASSE: Record<OrigemVarredura, string> = {
  TXT: styles['sped-origem--txt'],
  SISTEMA: styles['sped-origem--sistema'],
  MANUAL: styles['sped-origem--manual'],
};

type FiltroSeveridade = 'TODAS' | SeveridadeVarredura;
type FiltroOrigem = 'TODAS' | OrigemVarredura;

function blocoDe(registro: string): string {
  return registro ? registro.charAt(0).toUpperCase() : '?';
}

function formatarData(valor: string): string {
  return /^\d{8}$/.test(valor) ? `${valor.slice(0, 2)}/${valor.slice(2, 4)}/${valor.slice(4)}` : valor;
}

function formatarCnpj(valor: string): string {
  return /^\d{14}$/.test(valor)
    ? `${valor.slice(0, 2)}.${valor.slice(2, 5)}.${valor.slice(5, 8)}/${valor.slice(8, 12)}-${valor.slice(12)}`
    : valor;
}

function baixarRelatorio(varredura: VarreduraSped) {
  const blob = new Blob([JSON.stringify(varredura, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'varredura_sped.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function chaveDe(i: InconsistenciaVarredura): string {
  return `${i.numero_linha}-${i.codigo_regra}-${i.campo}-${i.mensagem}`;
}

export const SpedVarreduraPanel: React.FC<SpedVarreduraPanelProps> = ({ varredura }) => {
  const [aberto, setAberto] = useState(true);
  const [filtroSeveridade, setFiltroSeveridade] = useState<FiltroSeveridade>('TODAS');
  const [filtroOrigem, setFiltroOrigem] = useState<FiltroOrigem>('TODAS');
  const [filtroBloco, setFiltroBloco] = useState('');
  const [busca, setBusca] = useState('');
  const [limite, setLimite] = useState(POR_PAGINA);
  const [expandidos, setExpandidos] = useState<Set<string>>(new Set());

  const { cabecalho, totais, resumo_blocos: resumoBlocos } = varredura;
  const inconsistencias = varredura.inconsistencias;

  const blocos = useMemo(() => Object.entries(resumoBlocos), [resumoBlocos]);

  const regrasFrequentes = useMemo(() => {
    const contagem = new Map<string, { qtd: number; severidade: SeveridadeVarredura }>();
    for (const i of inconsistencias) {
      const atual = contagem.get(i.codigo_regra);
      if (atual) atual.qtd += 1;
      else contagem.set(i.codigo_regra, { qtd: 1, severidade: i.severidade });
    }
    return [...contagem.entries()]
      .sort((a, b) => b[1].qtd - a[1].qtd || a[0].localeCompare(b[0]))
      .slice(0, 10);
  }, [inconsistencias]);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return inconsistencias.filter((i) => {
      if (filtroSeveridade !== 'TODAS' && i.severidade !== filtroSeveridade) return false;
      if (filtroOrigem !== 'TODAS' && i.origem !== filtroOrigem) return false;
      if (filtroBloco && blocoDe(i.registro) !== filtroBloco) return false;
      if (
        termo &&
        !(
          i.codigo_regra.toLowerCase().includes(termo) ||
          i.registro.toLowerCase().includes(termo) ||
          i.mensagem.toLowerCase().includes(termo) ||
          String(i.numero_linha) === termo
        )
      ) {
        return false;
      }
      return true;
    });
  }, [inconsistencias, filtroSeveridade, filtroOrigem, filtroBloco, busca]);

  const visiveis = filtradas.slice(0, limite);
  const filtrosAtivos =
    filtroSeveridade !== 'TODAS' ||
    filtroOrigem !== 'TODAS' ||
    Boolean(filtroBloco) ||
    Boolean(busca.trim());

  function limparFiltros() {
    setFiltroSeveridade('TODAS');
    setFiltroOrigem('TODAS');
    setFiltroBloco('');
    setBusca('');
    setLimite(POR_PAGINA);
  }

  function alternarExpandido(chave: string) {
    setExpandidos((prev) => {
      const novo = new Set(prev);
      if (novo.has(chave)) novo.delete(chave);
      else novo.add(chave);
      return novo;
    });
  }

  const limpo = totais.ERRO === 0 && totais.ADVERTENCIA === 0;

  return (
    <section className={styles['sped-vr']}>
      <div className={styles['sped-section-title']}>
        <div className={styles['sped-titulo-com-ajuda']}>
          <SpedCollapseBtn
            aberto={aberto}
            onToggle={() => setAberto((v) => !v)}
            rotulo="varredura do arquivo"
          />
          <h4 className={styles['sped-res-subtitulo']}>Varredura do arquivo (antes da IA)</h4>
          <AjudaBloco texto="O sistema leu 100% das linhas do .txt e validou estrutura, blocos, cadastros, chaves de acesso, totais, apuração e inventário. A IA só explica e sugere em cima destes achados." />
        </div>
        <div className={styles['sped-badges']}>
          <span
            className={joinClasses(
              styles['sped-badge'],
              totais.ERRO > 0 ? styles['sped-badge--erro'] : styles['sped-badge--ia'],
            )}
          >
            {totais.ERRO} erro(s)
          </span>
          <span className={styles['sped-badge']}>{totais.ADVERTENCIA} advertência(s)</span>
          <button
            type="button"
            className={joinClasses(styles['sped-btn'], styles['sped-btn-sm'])}
            onClick={() => baixarRelatorio(varredura)}
          >
            Baixar relatório (JSON)
          </button>
        </div>
      </div>

      {aberto && (
        <>
          <div className={styles['sped-vr-cab']}>
            <span>
              <b>{varredura.total_linhas.toLocaleString('pt-BR')}</b> linhas
            </span>
            {cabecalho.dt_ini && cabecalho.dt_fin && (
              <span>
                Período <b>{formatarData(cabecalho.dt_ini)}</b> a <b>{formatarData(cabecalho.dt_fin)}</b>
              </span>
            )}
            {cabecalho.cnpj && (
              <span>
                CNPJ <b>{formatarCnpj(cabecalho.cnpj)}</b>
              </span>
            )}
            {cabecalho.uf && (
              <span>
                UF <b>{cabecalho.uf}</b>
              </span>
            )}
            {cabecalho.perfil && (
              <span>
                Perfil <b>{cabecalho.perfil}</b>
              </span>
            )}
          </div>

          {limpo && (
            <p className={styles['sped-vr-aviso']}>
              Nenhuma inconsistência encontrada pelas regras da varredura. Isso não substitui a
              validação do PVA: confira o arquivo lá antes de transmitir.
            </p>
          )}

          <div className={styles['sped-vr-blocos']}>
            {blocos.map(([bloco, dados]) => (
              <button
                type="button"
                key={bloco}
                className={joinClasses(
                  styles['sped-vr-bloco'],
                  filtroBloco === bloco && styles['sped-vr-bloco--ativo'],
                  dados.erros > 0 && styles['sped-vr-bloco--erro'],
                )}
                onClick={() => {
                  setFiltroBloco((atual) => (atual === bloco ? '' : bloco));
                  setLimite(POR_PAGINA);
                }}
                title={`Filtrar inconsistências do bloco ${bloco}`}
              >
                <span className={styles['sped-vr-bloco-num']}>{bloco === '?' ? '—' : bloco}</span>
                <span className={styles['sped-vr-bloco-nome']}>
                  {BLOCOS_ROTULO[bloco] ?? `Bloco ${bloco}`}
                </span>
                <span className={styles['sped-vr-bloco-dados']}>
                  {dados.linhas} linha(s) · {dados.erros} erro(s) · {dados.advertencias} adv.
                </span>
              </button>
            ))}
          </div>

          {regrasFrequentes.length > 0 && (
            <div>
              <span className={styles['sped-mini-label']}>Regras mais frequentes</span>
              <div className={styles['sped-vr-regras']}>
                {regrasFrequentes.map(([codigo, dados]) => (
                  <button
                    type="button"
                    key={codigo}
                    className={joinClasses(
                      styles['sped-vr-regra'],
                      dados.severidade === 'ERRO'
                        ? styles['sped-vr-regra--erro']
                        : styles['sped-vr-regra--adv'],
                    )}
                    onClick={() => {
                      setBusca(codigo);
                      setLimite(POR_PAGINA);
                    }}
                    title="Filtrar por esta regra"
                  >
                    {codigo} <b>{dados.qtd}</b>
                  </button>
                ))}
              </div>
            </div>
          )}

          {inconsistencias.length > 0 && (
            <>
              <div className={styles['sped-vr-filtros']}>
                <div className={styles['sped-filtro-campo']}>
                  <label htmlFor="sped-vr-sev">Severidade</label>
                  <select
                    id="sped-vr-sev"
                    className={styles['sped-select']}
                    value={filtroSeveridade}
                    onChange={(e) => {
                      setFiltroSeveridade(e.target.value as FiltroSeveridade);
                      setLimite(POR_PAGINA);
                    }}
                  >
                    <option value="TODAS">Todas</option>
                    <option value="ERRO">Erros</option>
                    <option value="ADVERTENCIA">Advertências</option>
                  </select>
                </div>
                <div className={styles['sped-filtro-campo']}>
                  <label htmlFor="sped-vr-origem">Onde corrigir</label>
                  <select
                    id="sped-vr-origem"
                    className={styles['sped-select']}
                    value={filtroOrigem}
                    onChange={(e) => {
                      setFiltroOrigem(e.target.value as FiltroOrigem);
                      setLimite(POR_PAGINA);
                    }}
                  >
                    <option value="TODAS">Todos</option>
                    <option value="TXT">{ORIGEM_ROTULO.TXT}</option>
                    <option value="SISTEMA">{ORIGEM_ROTULO.SISTEMA}</option>
                    <option value="MANUAL">{ORIGEM_ROTULO.MANUAL}</option>
                  </select>
                </div>
                <div className={joinClasses(styles['sped-filtro-campo'], styles['sped-vr-busca'])}>
                  <label htmlFor="sped-vr-busca">Buscar (regra, registro, linha ou texto)</label>
                  <input
                    id="sped-vr-busca"
                    type="text"
                    className={styles['sped-input']}
                    placeholder="Ex.: DOC-081, C170, 1234 ou 'chave'"
                    value={busca}
                    onChange={(e) => {
                      setBusca(e.target.value);
                      setLimite(POR_PAGINA);
                    }}
                  />
                </div>
              </div>

              <div className={styles['sped-filtro-rodape']}>
                <span className={styles['sped-hint']}>
                  {filtradas.length.toLocaleString('pt-BR')} de{' '}
                  {inconsistencias.length.toLocaleString('pt-BR')} inconsistência(s)
                  {varredura.inconsistencias_truncadas &&
                    ` — o servidor enviou as primeiras ${inconsistencias.length.toLocaleString('pt-BR')} de ${varredura.inconsistencias_total.toLocaleString('pt-BR')}; baixe o relatório para o resumo completo por bloco.`}
                </span>
                {filtrosAtivos && (
                  <button type="button" className={styles['sped-link-btn']} onClick={limparFiltros}>
                    limpar filtros
                  </button>
                )}
              </div>

              <div className={styles['sped-vr-lista']}>
                {visiveis.map((i, idx) => {
                  const chaveBase = chaveDe(i);
                  const chaveReact = `${chaveBase}-${idx}`;
                  const expandido = expandidos.has(chaveBase);
                  return (
                    <article
                      key={chaveReact}
                      className={joinClasses(
                        styles['sped-vr-item'],
                        i.severidade === 'ERRO'
                          ? styles['sped-vr-item--erro']
                          : styles['sped-vr-item--adv'],
                      )}
                    >
                      <header className={styles['sped-res-topo']}>
                        <span
                          className={joinClasses(
                            styles['sped-sev'],
                            i.severidade === 'ERRO' ? styles['sped-sev--erro'] : styles['sped-sev--adv'],
                          )}
                        >
                          {i.severidade === 'ERRO' ? 'Erro' : 'Advertência'}
                        </span>
                        <code className={styles['sped-tag-alvo']}>{i.codigo_regra}</code>
                        {i.registro && <code className={styles['sped-tag-alvo']}>{i.registro}</code>}
                        {i.numero_linha > 0 && (
                          <span className={styles['sped-item-indice']}>linha {i.numero_linha}</span>
                        )}
                        {i.campo && (
                          <span className={styles['sped-item-indice']}>campo {i.campo}</span>
                        )}
                        <span
                          className={joinClasses(
                            styles['sped-origem'],
                            ORIGEM_CLASSE[i.origem],
                          )}
                        >
                          {ORIGEM_ROTULO[i.origem] ?? i.origem}
                        </span>
                        {i.correcao_automatica && (
                          <span className={joinClasses(styles['sped-res-status'], styles['sped-res-status--ok'])}>
                            Correção automática
                          </span>
                        )}
                      </header>

                      <p className={styles['sped-vr-msg']}>{i.mensagem}</p>
                      {i.sugestao && <p className={styles['sped-vr-sug']}>{i.sugestao}</p>}

                      {i.linha_original && (
                        <>
                          <button
                            type="button"
                            className={styles['sped-link-btn']}
                            onClick={() => alternarExpandido(chaveBase)}
                          >
                            {expandido ? 'ocultar linha' : 'ver linha do arquivo'}
                          </button>
                          {expandido && <pre className={styles['sped-vr-linha']}>{i.linha_original}</pre>}
                        </>
                      )}
                    </article>
                  );
                })}

                {filtradas.length === 0 && (
                  <p className={styles['sped-tabela-vazia']}>
                    Nenhuma inconsistência com os filtros atuais.
                  </p>
                )}
              </div>

              {filtradas.length > visiveis.length && (
                <button
                  type="button"
                  className={joinClasses(styles['sped-btn'], styles['sped-vr-mais'])}
                  onClick={() => setLimite((l) => l + POR_PAGINA)}
                >
                  Mostrar mais {Math.min(POR_PAGINA, filtradas.length - visiveis.length)} (
                  {visiveis.length} de {filtradas.length})
                </button>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
};