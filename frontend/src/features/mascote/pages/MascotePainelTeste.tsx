// Caminho: frontend/src/features/mascote/pages/MascotePainelTeste.tsx
import React, { useMemo, useState } from 'react';
import {
  MASCOTE_HUMORES,
  type MascoteCategoriaEvento,
  type MascoteHumor,
  type MascotePersonagemId,
} from '../types/mascote';
import {
  listarDefinicoesPersonagens,
  obterIdPersonagemPadrao,
} from '../personagens/registroPersonagens';
import {
  buscarFrasesMascoteIa,
  consultarMascoteIa,
  MascoteApiError,
} from '../services/mascoteApi';
import { enviarMensagemMascote } from '../utils/mascoteMensagens';
import { LoadingModal } from '../../../components/ui/LoadingModal/LoadingModal';
import { useToast } from '../../../context/ToastContext';
import styles from './MascotePainelTeste.module.css';

export interface LogTesteMascote {
  id: string;
  hora: string;
  canal: string;
  ok: boolean;
  resumo: string;
  pesquisa: Record<string, unknown>;
  retorno: unknown;
}

export interface MascotePainelTesteProps {
  baseUrlInicial?: string;
  personagemInicial?: MascotePersonagemId;
  formaInicial?: string;
}

const CATEGORIAS_PADRAO: MascoteCategoriaEvento[] = [
  'sistema',
  'suporte',
  'fiscal',
  'alerta_fiscal',
  'clima',
  'social',
];

const PRESETS_CENARIO: Array<{
  rotulo: string;
  evento: string;
  categoria: MascoteCategoriaEvento;
  humor: MascoteHumor;
  contexto: string;
}> = [
  {
    rotulo: 'MT Fiscal',
    evento: 'monitoramento_sefaz_mt',
    categoria: 'alerta_fiscal',
    humor: 'pensando',
    contexto: '{"origem":"painel_debug","uf":"MT","servico":"NFe"}',
  },
  {
    rotulo: 'SP Fiscal',
    evento: 'monitoramento_sefaz_sp',
    categoria: 'alerta_fiscal',
    humor: 'animado',
    contexto: '{"origem":"painel_debug","uf":"SP","servico":"NFCe"}',
  },
  {
    rotulo: 'Ping IA',
    evento: 'teste_conexao_ia',
    categoria: 'sistema',
    humor: 'feliz',
    contexto: '{"origem":"painel_debug","modo":"diagnostico"}',
  },
];

function obterBaseUrlPadrao(baseUrlInicial?: string): string {
  if (baseUrlInicial && baseUrlInicial.trim()) {
    return baseUrlInicial.trim();
  }
  const envUrl =
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_API_URL ||
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_API_BASE_URL;
  return envUrl && envUrl.trim() ? envUrl.trim() : 'http://127.0.0.1:5000';
}

export const MascotePainelTeste: React.FC<MascotePainelTesteProps> = ({
  baseUrlInicial,
  personagemInicial,
  formaInicial = '',
}) => {
  const { toastSuccess, toastError, toastWarning, toastInfo } = useToast();

  const personagensDisponiveis = useMemo(
    () => listarDefinicoesPersonagens(),
    []
  );

  const [aberto, setAberto] = useState(true);
  const [baseUrl, setBaseUrl] = useState(() => obterBaseUrlPadrao(baseUrlInicial));
  const [personagem, setPersonagem] = useState<MascotePersonagemId>(
    () => personagemInicial || obterIdPersonagemPadrao()
  );
  const [forma, setForma] = useState(formaInicial);
  const [categoria, setCategoria] = useState<MascoteCategoriaEvento>('sistema');
  const [humor, setHumor] = useState<MascoteHumor>('feliz');
  const [evento, setEvento] = useState('teste_conexao_ia');
  const [textoBalao, setTextoBalao] = useState('Teste direto no balão do mascote');
  const [contextoRaw, setContextoRaw] = useState('{"origem":"painel_teste","uf":"MT"}');

  const [executando, setExecutando] = useState(false);
  const [tituloLoading, setTituloLoading] = useState('Executando teste');
  const [etapasLoading, setEtapasLoading] = useState<readonly string[]>([
    'Preparando requisição...',
    'Aguardando resposta do backend...',
  ]);
  const [logs, setLogs] = useState<LogTesteMascote[]>([]);

  const registrarLog = (
    canal: string,
    ok: boolean,
    resumo: string,
    pesquisa: Record<string, unknown>,
    retorno: unknown
  ) => {
    const agora = new Date().toLocaleTimeString('pt-BR');
    const item: LogTesteMascote = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      hora: agora,
      canal,
      ok,
      resumo,
      pesquisa,
      retorno,
    };
    setLogs((prev) => [item, ...prev].slice(0, 40));
  };

  const parseContexto = (): {
    ok: boolean;
    valor: Record<string, unknown>;
    erro?: string;
  } => {
    try {
      const parsed: unknown = JSON.parse(contextoRaw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return { ok: true, valor: parsed as Record<string, unknown> };
      }
      return {
        ok: false,
        valor: { raw: contextoRaw },
        erro: 'Contexto JSON deve ser um objeto chave/valor.',
      };
    } catch (err) {
      return {
        ok: false,
        valor: { raw: contextoRaw },
        erro: err instanceof Error ? err.message : 'JSON inválido',
      };
    }
  };

  const aplicarPreset = (preset: (typeof PRESETS_CENARIO)[number]) => {
    setEvento(preset.evento);
    setCategoria(preset.categoria);
    setHumor(preset.humor);
    setContextoRaw(preset.contexto);
    toastInfo(`Preset "${preset.rotulo}" aplicado`, 2200);
  };

  const copiarRegistro = async (item: LogTesteMascote) => {
    try {
      const texto = JSON.stringify(
        {
          hora: item.hora,
          canal: item.canal,
          ok: item.ok,
          resumo: item.resumo,
          pesquisa: item.pesquisa,
          retorno: item.retorno,
        },
        null,
        2
      );
      await navigator.clipboard.writeText(texto);
      toastSuccess('Pesquisa e retorno copiados em JSON', 2200);
    } catch {
      toastWarning('Não foi possível copiar o JSON automaticamente', 2500);
    }
  };

  const handleTestarIa = async () => {
    const baseLimpa = baseUrl.trim().replace(/\/+$/, '');
    const formaLimpa = forma.trim() || null;
    const eventoLimpo = evento.trim() || 'teste_conexao_ia';
    const ctx = parseContexto();

    const pesquisaPayload: Record<string, unknown> = {
      metodo: 'POST',
      endpoint: `${baseLimpa}/api/mascote/ia`,
      body: {
        personagem,
        forma: formaLimpa,
        humor,
        categoria,
        evento: eventoLimpo,
        contexto: ctx.ok ? ctx.valor : contextoRaw,
      },
    };

    if (!ctx.ok) {
      const retornoErro = { erro: `Contexto JSON inválido: ${ctx.erro}` };
      registrarLog(
        'POST /api/mascote/ia',
        false,
        `JSON inválido: ${ctx.erro}`,
        pesquisaPayload,
        retornoErro
      );
      toastError(`Contexto JSON inválido: ${ctx.erro}`, 3500);
      return;
    }

    setTituloLoading('Consultando IA do Mascote');
    setEtapasLoading([
      `Enviando evento "${eventoLimpo}" para ${baseLimpa}/api/mascote/ia...`,
      'Aguardando retorno do backend Flask...',
    ]);
    setExecutando(true);

    const inicio = performance.now();
    try {
      const resp = await consultarMascoteIa(
        {
          personagem,
          forma: formaLimpa,
          humor,
          categoria,
          evento: eventoLimpo,
          contexto: ctx.valor,
        },
        baseLimpa
      );
      const ms = Math.round(performance.now() - inicio);

      if (resp.texto) {
        enviarMensagemMascote({
          texto: resp.texto,
          humor: resp.humor ?? humor,
          tag: resp.tag ?? categoria,
          origem: resp.origem === 'ia' ? 'ia' : 'sistema',
          ia: resp.origem === 'ia',
          duracaoMs: 6500,
        });
      }

      const ok = Boolean(resp.texto);
      registrarLog(
        'POST /api/mascote/ia',
        ok,
        `HTTP ${resp.httpStatus ?? 200} • ${ms}ms • texto=${resp.texto ? 'OK' : 'VAZIO'} • origem=${resp.origem ?? 'null'}`,
        pesquisaPayload,
        resp
      );

      if (ok) {
        toastSuccess(`IA respondeu em ${ms}ms (${resp.origem ?? 'ok'})`, 3000);
      } else {
        toastWarning(
          `HTTP ${resp.httpStatus ?? 200} em ${ms}ms mas texto vazio — confira payload retornado`,
          4200
        );
      }
    } catch (err) {
      const ms = Math.round(performance.now() - inicio);
      const isApiErr = err instanceof MascoteApiError;
      const msgErro = err instanceof Error ? err.message : String(err);
      const retornoDetalhado = isApiErr
        ? {
            httpStatus: err.httpStatus,
            erro: msgErro,
            detalhe: err.detalhe,
            duracaoMs: ms,
          }
        : {
            erro: msgErro,
            detalhe: String(err),
            duracaoMs: ms,
          };

      registrarLog(
        'POST /api/mascote/ia',
        false,
        `${isApiErr ? `HTTP ${err.httpStatus} • ` : ''}${ms}ms • erro=${msgErro}`,
        pesquisaPayload,
        retornoDetalhado
      );
      toastError(`Erro em /api/mascote/ia: ${msgErro}`, 4000);
    } finally {
      setExecutando(false);
    }
  };

  const handleTestarFrases = async () => {
    const baseLimpa = baseUrl.trim().replace(/\/+$/, '');
    const formaLimpa = forma.trim() || undefined;
    const params = {
      personagem,
      forma: formaLimpa ?? null,
      categoria,
      quantidade: 8,
    };
    const pesquisaPayload: Record<string, unknown> = {
      metodo: 'GET',
      endpoint: `${baseLimpa}/api/mascote/frases-ia`,
      params,
    };

    setTituloLoading('Buscando Frases Dinâmicas');
    setEtapasLoading([
      `Consultando ${baseLimpa}/api/mascote/frases-ia...`,
      'Validando frases retornadas pelo backend...',
    ]);
    setExecutando(true);

    const inicio = performance.now();
    try {
      const frases = await buscarFrasesMascoteIa(
        {
          personagem,
          forma: formaLimpa,
          categoria,
          quantidade: 8,
        },
        baseLimpa
      );
      const ms = Math.round(performance.now() - inicio);

      if (frases[0]) {
        enviarMensagemMascote({
          texto: frases[0],
          humor,
          tag: categoria,
          origem: 'ia',
          ia: true,
          duracaoMs: 5500,
        });
      }

      registrarLog(
        'GET /api/mascote/frases-ia',
        frases.length > 0,
        `${ms}ms • qtd=${frases.length}`,
        pesquisaPayload,
        frases
      );

      if (frases.length > 0) {
        toastSuccess(`${frases.length} frase(s) carregada(s) em ${ms}ms`, 3000);
      } else {
        toastWarning('Nenhuma frase retornada pelo endpoint', 3500);
      }
    } catch (err) {
      const ms = Math.round(performance.now() - inicio);
      const msgErro = err instanceof Error ? err.message : String(err);
      registrarLog(
        'GET /api/mascote/frases-ia',
        false,
        `${ms}ms • erro=${msgErro}`,
        pesquisaPayload,
        { erro: msgErro, detalhe: String(err) }
      );
      toastError(`Erro em /api/mascote/frases-ia: ${msgErro}`, 4000);
    } finally {
      setExecutando(false);
    }
  };

  const handleTestarMonitorFiscal = async () => {
    const baseLimpa = baseUrl.trim().replace(/\/+$/, '');
    const url = `${baseLimpa}/api/monitoramento-fiscal/status`;
    const pesquisaPayload: Record<string, unknown> = {
      metodo: 'GET',
      endpoint: url,
      timeoutMs: 10000,
    };

    setTituloLoading('Verificando Status SEFAZ');
    setEtapasLoading([
      `Conectando em ${url}...`,
      'Aguardando resposta do monitoramento fiscal (limite 10s)...',
    ]);
    setExecutando(true);

    const inicio = performance.now();
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 10000);

    try {
      const r = await fetch(url, { signal: controller.signal });
      const ms = Math.round(performance.now() - inicio);
      const json: unknown = await r.json().catch(() => null);
      const retornoDetalhado = {
        httpStatus: r.status,
        ok: r.ok,
        duracaoMs: ms,
        body: json,
      };
      registrarLog(
        'GET /api/monitoramento-fiscal/status',
        r.ok,
        `HTTP ${r.status} • ${ms}ms`,
        pesquisaPayload,
        retornoDetalhado
      );
      if (r.ok) {
        toastSuccess(`Monitoramento fiscal respondeu HTTP ${r.status} em ${ms}ms`, 3500);
      } else {
        toastWarning(`Monitoramento retornou HTTP ${r.status}`, 3500);
      }
    } catch (err) {
      const ms = Math.round(performance.now() - inicio);
      const mensagem =
        err instanceof DOMException && err.name === 'AbortError'
          ? 'Timeout (10000ms)'
          : err instanceof Error
            ? err.message
            : String(err);
      registrarLog(
        'GET /api/monitoramento-fiscal/status',
        false,
        `${ms}ms • erro=${mensagem}`,
        pesquisaPayload,
        { erro: mensagem, duracaoMs: ms }
      );
      toastError(`Falha no monitoramento fiscal: ${mensagem}`, 4000);
    } finally {
      window.clearTimeout(timer);
      setExecutando(false);
    }
  };

  const handleBalaoDireto = () => {
    const mensagemPayload = {
      texto: textoBalao,
      humor,
      tag: categoria,
      origem: 'sistema' as const,
      ia: false,
      duracaoMs: 6000,
    };
    enviarMensagemMascote(mensagemPayload);
    registrarLog(
      'enviarMensagemMascote',
      true,
      `Balão enviado: "${textoBalao}"`,
      { canal: 'evento_local_mascote', payload: mensagemPayload },
      { despachado: true }
    );
    toastInfo('Mensagem enviada para o balão do mascote', 2500);
  };

  const handleWindowGlobal = () => {
    const ctx = parseContexto();
    const eventoLimpo = evento.trim() || 'teste_global_window';
    const chamadaPayload = {
      evento: eventoLimpo,
      categoria,
      humor,
      contexto: ctx.ok ? ctx.valor : contextoRaw,
    };

    if (!ctx.ok) {
      registrarLog(
        'window.mascotePerguntarIa',
        false,
        `JSON inválido: ${ctx.erro}`,
        { global: 'window.mascotePerguntarIa', args: chamadaPayload },
        { erro: ctx.erro }
      );
      toastError(`Contexto JSON inválido: ${ctx.erro}`, 3500);
      return;
    }

    const fn = (
      window as unknown as { mascotePerguntarIa?: (p: unknown) => Promise<unknown> }
    ).mascotePerguntarIa;

    if (typeof fn !== 'function') {
      registrarLog(
        'window.mascotePerguntarIa',
        false,
        'window.mascotePerguntarIa não está definido nesta janela',
        { global: 'window.mascotePerguntarIa', args: chamadaPayload },
        { temGlobal: false }
      );
      toastWarning('window.mascotePerguntarIa indisponível nesta janela', 3500);
      return;
    }

    void fn(chamadaPayload)
      .then((res) => {
        registrarLog(
          'window.mascotePerguntarIa',
          true,
          'Promise resolvida',
          { global: 'window.mascotePerguntarIa', args: chamadaPayload },
          { retorno: res }
        );
        toastSuccess('window.mascotePerguntarIa concluído', 2800);
      })
      .catch((err) => {
        registrarLog(
          'window.mascotePerguntarIa',
          false,
          'Promise rejeitada',
          { global: 'window.mascotePerguntarIa', args: chamadaPayload },
          { erro: String(err) }
        );
        toastError('window.mascotePerguntarIa rejeitou a chamada', 3500);
      });
  };

  if (!aberto) {
    return (
      <div className={styles['mascote-debug-page']}>
        <button
          type="button"
          className={styles['mascote-debug-btn']}
          onClick={() => setAberto(true)}
        >
          🧪 Abrir Painel Debug Mascote
        </button>
      </div>
    );
  }

  return (
    <div className={styles['mascote-debug-page']}>
      <LoadingModal
        aberto={executando}
        titulo={tituloLoading}
        etapas={etapasLoading}
        intervaloEtapaMs={1200}
        detalhes={[`Base: ${baseUrl.trim() || 'padrão'}`, `Personagem: ${personagem}`]}
        dica="Aguarde a resposta do backend para evitar requisições concorrentes."
      />

      <div className={styles['mascote-debug-card']}>
        <div className={styles['mascote-debug-header']}>
          <h2 className={styles['mascote-debug-title']}>🧪 Painel de Testes — Mascote & APIs</h2>
          <div className={styles['mascote-debug-controls']}>
            {PRESETS_CENARIO.map((preset) => (
              <button
                key={preset.rotulo}
                type="button"
                disabled={executando}
                onClick={() => aplicarPreset(preset)}
                className={`${styles['mascote-debug-btn']} ${styles['mascote-debug-btn--sm']}`}
              >
                {preset.rotulo}
              </button>
            ))}
            <button
              type="button"
              disabled={executando}
              onClick={() => {
                setLogs([]);
                toastInfo('Histórico de logs limpo', 2000);
              }}
              className={`${styles['mascote-debug-btn']} ${styles['mascote-debug-btn--sm']}`}
            >
              Limpar Log
            </button>
            <button
              type="button"
              disabled={executando}
              onClick={() => setAberto(false)}
              className={`${styles['mascote-debug-btn']} ${styles['mascote-debug-btn--sm']}`}
            >
              Recolher
            </button>
          </div>
        </div>

        <div className={styles['mascote-debug-grid']}>
          <label className={styles['mascote-debug-field']}>
            Base URL (editável)
            <input
              disabled={executando}
              className={styles['mascote-debug-input']}
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
            />
          </label>
          <label className={styles['mascote-debug-field']}>
            Personagem
            <select
              disabled={executando}
              className={styles['mascote-debug-select']}
              value={personagem}
              onChange={(e) => setPersonagem(e.target.value as MascotePersonagemId)}
            >
              {personagensDisponiveis.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} ({p.id})
                </option>
              ))}
            </select>
          </label>
          <label className={styles['mascote-debug-field']}>
            Categoria
            <select
              disabled={executando}
              className={styles['mascote-debug-select']}
              value={categoria}
              onChange={(e) => setCategoria(e.target.value as MascoteCategoriaEvento)}
            >
              {CATEGORIAS_PADRAO.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className={styles['mascote-debug-field']}>
            Humor
            <select
              disabled={executando}
              className={styles['mascote-debug-select']}
              value={humor}
              onChange={(e) => setHumor(e.target.value as MascoteHumor)}
            >
              {MASCOTE_HUMORES.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </label>
          <label className={styles['mascote-debug-field']}>
            Forma (opcional)
            <input
              disabled={executando}
              className={styles['mascote-debug-input']}
              value={forma}
              onChange={(e) => setForma(e.target.value)}
              placeholder="ex: base, forma_alternativa"
            />
          </label>
          <label className={styles['mascote-debug-field']}>
            Evento IA
            <input
              disabled={executando}
              className={styles['mascote-debug-input']}
              value={evento}
              onChange={(e) => setEvento(e.target.value)}
            />
          </label>
        </div>

        <label className={styles['mascote-debug-field']}>
          Texto Balão Direto
          <input
            disabled={executando}
            className={styles['mascote-debug-input']}
            value={textoBalao}
            onChange={(e) => setTextoBalao(e.target.value)}
          />
        </label>

        <label className={styles['mascote-debug-field']}>
          Contexto JSON (editável)
          <textarea
            disabled={executando}
            className={styles['mascote-debug-textarea']}
            rows={2}
            value={contextoRaw}
            onChange={(e) => setContextoRaw(e.target.value)}
          />
        </label>

        <div className={styles['mascote-debug-actions']}>
          <button
            type="button"
            disabled={executando}
            onClick={() => void handleTestarIa()}
            className={`${styles['mascote-debug-btn']} ${styles['mascote-debug-btn--primary']}`}
          >
            Testar IA (/api/mascote/ia)
          </button>
          <button
            type="button"
            disabled={executando}
            onClick={() => void handleTestarFrases()}
            className={styles['mascote-debug-btn']}
          >
            Testar Frases
          </button>
          <button
            type="button"
            disabled={executando}
            onClick={() => void handleTestarMonitorFiscal()}
            className={styles['mascote-debug-btn']}
          >
            Status SEFAZ
          </button>
          <button
            type="button"
            disabled={executando}
            onClick={handleBalaoDireto}
            className={styles['mascote-debug-btn']}
          >
            Balão Direto
          </button>
          <button
            type="button"
            disabled={executando}
            onClick={handleWindowGlobal}
            className={styles['mascote-debug-btn']}
          >
            window.mascotePerguntarIa
          </button>
        </div>

        <div className={styles['mascote-debug-logs']}>
          {logs.length === 0 ? (
            <p className={styles['mascote-debug-empty']}>Nenhum teste executado ainda.</p>
          ) : (
            logs.map((item) => (
              <div
                key={item.id}
                className={`${styles['mascote-debug-log-item']} ${
                  item.ok
                    ? styles['mascote-debug-log-item--ok']
                    : styles['mascote-debug-log-item--error']
                }`}
              >
                <div className={styles['mascote-debug-log-top']}>
                  <span>
                    <strong>
                      [{item.hora}] {item.canal}
                    </strong>{' '}
                    — {item.resumo}
                  </span>
                  <button
                    type="button"
                    onClick={() => void copiarRegistro(item)}
                    className={`${styles['mascote-debug-btn']} ${styles['mascote-debug-btn--sm']}`}
                  >
                    Copiar
                  </button>
                </div>
                <pre className={styles['mascote-debug-log-pre']}>
                  {JSON.stringify(
                    {
                      pesquisa: item.pesquisa,
                      retorno: item.retorno,
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};