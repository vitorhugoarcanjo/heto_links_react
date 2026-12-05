# HETOSOFT — Arquitetura e Guia de Evolução do Mascote Desktop (SaaS)

## 1. Visão Geral do Produto e Princípios Arquiteturais
O sistema **HETOSOFT** combina backend Python/Flask, frontend React/TypeScript e desktop Electron (`desktop-mascote/`) com janela transparente *always-on-top* (`/?mascote=1` e `window.mascoteDesktop`).

Regras inegociáveis para manter nível SaaS e evitar gambiarras:
1. **Separação de responsabilidades:**
   - **Backend (`backend/`):** validação, catálogo de personagens/humores/categorias, cache thread-safe com TTL, chamada a provedores de IA (`gemini`, `openai`, `groq`, `ollama`) com modelo principal e modelo reserva, fallback seguro sem chave/erro, e agregação de contextos/alertas (SEFAZ/NFS-e, consultas fiscais e futuros provedores como clima ou avisos internos).
   - **Frontend (`frontend/src/features/mascote/`):** arquitetura totalmente desacoplada de legados (`mascotCore`), com personagens autocontidos em `personagens/<id>/`, reações visuais e físicas imediatas (clique, duplo clique, clique direito, movimento/inversão do mouse, CPS do teclado, arraste web/Electron, atalhos `Ctrl + ↑/↓`), fila com prioridade/cooldown/hover/link, sorteio local em 0ms + mesclagem com lote em cache da IA, e renderização 3D (`MascoteCena3D` / `RigBase` / `MascoteEfeitos`).
2. **0ms na tela + resiliência:** o mascote nunca depende de rede para reagir ou falar no dia a dia. Sem API ou em falha de rede, usa catálogo local em 0ms; com API ativa, gera e guarda em cache lotes por personagem/categoria (`AI_FRASES_CACHE_TTL_MINUTES`).
3. **Sem soluções hardcoded espalhadas:** novos personagens, humores ou fontes de contexto entram por catálogo/registro modular (`registroPersonagens.ts` no front e `catalogo.py` no back), nunca por `if/else` solto em rotas ou componentes visuais.
4. **Integridade de tipos:** `npx tsc -p tsconfig.app.json --noEmit` é a fonte de verdade para contratos entre componentes, hooks, serviços e registro de personagens.

---

## 2. Configuração do `.env` e Isolamento da IA

O `.env` separa as credenciais do SPED Fiscal das credenciais da API de IA do Mascote/Atendimento, mantendo a mesma estrutura de modelo principal + modelo reserva:

```env
SECRET_KEY=hetosoft-links-local-key
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://10.1.1.218:5173

# ---- SPED FISCAL --- #
GEMINI_API_KEY=SUA_CHAVE_AQUI
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_MODEL_RESERVA=gemini-3.1-flash-lite

# ---- IA / MASCOTE (API SEPARADA) --- #
AI_PROVIDER=gemini
AI_API_KEY=SUA_CHAVE_AQUI
AI_MODEL=gemini-3.5-flash-lite
AI_MODEL_RESERVA=gemini-3.1-flash-lite
AI_TIMEOUT_SECONDS=20
AI_FRASES_CACHE_TTL_MINUTES=120

# --- Monitoramento SEFAZ (NF-e / NFC-e) e NFS-e ---
SEFAZ_MONITOR_ENABLED=true
SEFAZ_CHECK_INTERVAL_SECONDS=120
SEFAZ_TIMEOUT_SECONDS=8
SEFAZ_ALERT_COOLDOWN_SECONDS=600
SEFAZ_UFS=SP,MG,MT,MS,PR,RS,BA,SVRS,AN
NFSE_ENDPOINTS=https://www.nfse.gov.br/EmissorNacional

# --- Opcional SOAP oficial (NfeStatusServico4) ---
SEFAZ_CERT_PFX_PATH=
SEFAZ_CERT_PFX_PASSWORD=
```

### Checklist de Conexão Geral da IA (100% Integrada)
1. **Chave e Modelos no `.env`:** `AI_API_KEY` preenchida (pode usar a mesma chave ou uma chave dedicada para a API separada do mascote), `AI_MODEL=gemini-3.5-flash-lite` e `AI_MODEL_RESERVA=gemini-3.1-flash-lite`.
2. **Fallback no `ai_service.py` / `settings.py`:** garantir que `AI_MODEL_RESERVA` seja acionado caso `AI_MODEL` falhe ou atinja limite de cota, e que `AI_API_KEY` possa herdar `GEMINI_API_KEY` como fallback se deixada em branco.
3. **Endpoints ativos no Flask (`/api/mascote`):**
   - `POST /api/mascote/ia` recebe `{ personagem, forma, humor, categoria, evento, contexto, prioridade, catalogoPersonagens }` e retorna `{ texto, humor, tag, origem }`.
   - `GET /api/mascote/frases-ia` retorna `{ frases, origem }` para abastecer o cache em 0ms do frontend.
4. **Gatilhos no Frontend:**
   - Passar `formaAtual: formaAtualConfig?.id` no `useMascoteIa` dentro de `MascoteWidget.tsx` para que a IA saiba a transformação ativa (ex.: SSJ, Blue, UI, Dourado, Fúria).
   - Disparar `perguntarIa` / `falarComIa` (ou `window.mascotePerguntarIa`) nos módulos de negócio (erros de validação SPED, retorno de NF-e/NFC-e, falhas SEFAZ e consultas fiscais).

---

## 3. Estrutura Atualizada do Projeto

### 3.1 Backend (`backend/`)
- `backend/app.py`: Application Factory (`create_app()`), carrega `.env`, aplica `CORS` (`settings.CORS_ORIGINS`), inicializa tabelas, registra `close_db` e `registrar_blueprints(flask_app)` na porta `5000`.
- `backend/config/imports_rotas.py`: registra blueprints (`/api`, `/api/links`, `/api/sped_fiscal`, `preenc_nfe_nfce_bp`, `/api/monitoramento-fiscal`, `/api/mascote`) e dispara `iniciar_monitor_background()`.
- `backend/services/ai_service.py`: comunica com `gemini`, `openai`, `groq` e `ollama`; falha rápido/limpo quando `AI_API_KEY` falta; suporta modelo principal e reserva; retorna JSON estruturado ou `fallback_local`; mantém cache em memória para `obter_frases_dinamicas`.
- `backend/services/sefaz_monitor.py`: sondagem em background para UFs SEFAZ e endpoints NFS-e, calculando `estado` (`online`, `lento`, `instavel`, `fora`), `contingencia`, `resumo` e `historico_mudancas`.
- `backend/services/fiscal_lookup.py`: consultas cacheadas de CNPJ, NCM e CEP via BrasilAPI.
- `backend/routes/mascote/` (arquitetura modular em camadas):
  - `__init__.py`: exporta `mascote_bp`.
  - `catalogo.py`: `HUMORES_OFICIAIS`, `CATEGORIAS_EVENTO_OFICIAIS` (`suporte`, `alerta_fiscal`, `clima`, `sistema`, `social`), `PerfilPersonagem`, `CATALOGO_PERSONAGENS`, `registrar_personagem_dinamico`, `resolver_perfil_personagem` e `serializar_catalogo_resumo`.
  - `validators.py`: valida `personagem`, `categoria_evento`, `pergunta`/`mensagem`, `incluir_contexto_fiscal`, `contexto_fiscal` e `refresh`.
  - `queries.py`: registry de provedores de contexto (`registrar_provedor_contexto`), contexto fiscal padrão e enriquecimento com `fiscal_lookup.py`.
  - `formatters.py` e `schemas.py`: sanitização de textos, normalização de `humor` e padronização de payloads (`montar_schema_frases`).
  - `service.py` e `routes.py`: cache TTL por `personagem:categoria_evento`, orquestração com `ai_service.py` e rotas `POST /api/mascote/ia` e `GET /api/mascote/frases-ia`.

### 3.2 Desktop Electron (`desktop-mascote/`)
- Janela transparente *always-on-top* carregando `/?mascote=1` e expondo `window.mascoteDesktop` (`moverJanela`, `minimizar`, `fechar`, `redimensionar`, `onMouseGlobal`, `onCliqueGlobal`, `onTeclaGlobal`).

### 3.3 Frontend (`frontend/src/features/mascote/`)
- `index.ts`: *barrel file* oficial exportando `MascoteWidget`, `MascoteBalao`, `useMascoteIa`, funções/tipos de `mascoteApi`, registro de personagens, mensageria, storage e tipos centrais.
- `types/mascote.ts`: taxonomia central (`MASCOTE_HUMORES`, `MascoteCategoriaEvento`, `GokuFormaId`, `FreezaFormaId`, `SanguiniusFormaId`, `MascoteBalaoFormato`, `MascoteRajada`, `MascotePrioridade`, `MascoteMensagemEntrada`, `MascoteMensagem`, `MascotePersonagemId`, `MascotePrefs` e `MASCOTE_PERSONAGENS`).
- `services/mascoteApi.ts`: camada de comunicação HTTP com `/api/mascote/ia` (`consultarMascoteIa`) e `/api/mascote/frases-ia` (`buscarFrasesMascoteIa` / `buscarFrasesIaPersonagem`), enviando automaticamente `montarResumoCatalogoParaIa()`.
- `personagens/` (arquitetura modular por personagem):
  - `registroPersonagens.ts`: registro central (`REGISTRO_PERSONAGENS`), `obterDefinicaoPersonagem`, `listarDefinicoesPersonagens`, `registrarPersonagemNoFront` e `montarResumoCatalogoParaIa`.
  - `useFormasPersonagem.ts`: gerencia transformações via `Ctrl + ↑/↓` (local e global Electron) e dispara falas/efeitos por forma.
  - `personagens/<id>/` (`robo`, `gato`, `dev`, `goku`, `boo`, `freeza`, `faustao`, `fudencio`, `manteiga`, `sanguinius`): cada pasta possui `config.ts` (perfil IA, bordões, efeitos e formas) e componente 3D próprio (`<Id>3D.tsx`).
- `hooks/`:
  - `ia/useMascoteIa.ts`: gerencia cache local de frases da IA (`buscarFrasesMascoteIa`) e consultas sob demanda (`falarComIa` / `perguntarIa`) com fallback automático para cache e bordões do personagem.
  - `interacoes/useTypingMood.ts`: calcula `cps` e `humorTeclado`.
  - `interacoes/useTelaEMouseReacoes.ts`: rastreia olhar e reações de proximidade/movimento do ponteiro.
  - `interacoes/useDraggablePosition.ts`: arraste no modo web com clamp na viewport e ponte para `mascoteDesktop`.
  - `interacoes/useMascoteMensagens.ts`: fila com prioridade, deduplicação + cooldown, pausa/retomada no *hover* e `dispensar`.
  - `interacoes/useFiscalMonitor.ts`: consome `/api/monitoramento-fiscal/status`, detecta mudanças de estado (`online`, `lento`, `instavel`, `fora`) e dispara alertas priorizados com link.
- `utils/`:
  - `mascoteFrases.ts`, `mascoteMensagens.ts` (`CustomEvent` + `BroadcastChannel`), `mascoteReacoes.ts` e `mascoteStorage.ts`.
- `components/`:
  - `MascoteWidget.tsx`, `MascoteCena3D.tsx`, `MascoteSeletorModal.tsx`, `RigBase.tsx`, `balao/MascoteBalao.tsx` e `efeitos/MascoteEfeitos.tsx`.

---

## 4. Como Proceder para Atualizar e Conectar Novos Recursos

1. **Conectar um novo módulo do sistema à IA do Mascote:**
   - Importe `useMascoteIa` (ou use `window.mascotePerguntarIa`) e dispare `{ evento, categoria, humor, contexto }` nos pontos-chave (ex.: rejeição SEFAZ, inconsistência no SPED, conclusão de lote).
   - O backend receberá `contexto` + `catalogoPersonagens` e responderá já na personalidade e forma ativa do personagem selecionado.
2. **Adicionar um novo personagem:**
   - Crie `frontend/src/features/mascote/personagens/<id>/config.ts` e `<Id>3D.tsx`, registre em `types/mascote.ts` e `personagens/registroPersonagens.ts`.
   - Opcionalmente adicione `PerfilPersonagem` em `backend/routes/mascote/catalogo.py` (caso contrário, `resolver_perfil_personagem` usa o resumo enviado pelo frontend automaticamente).
3. **Adicionar um novo provedor de contexto no Backend (ex.: clima, avisos internos):**
   - Adicione a categoria em `CATEGORIAS_EVENTO_OFICIAIS` (`catalogo.py`) e registre via `registrar_provedor_contexto("categoria", fn)` em `queries.py`.