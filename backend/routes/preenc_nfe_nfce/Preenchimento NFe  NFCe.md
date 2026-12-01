# Módulo de Preenchimento NF-e / NFC-e — Documentação de Referência

Este documento registra a estrutura, os fluxos e os padrões adotados no módulo de preenchimento de documentos fiscais (`PreenchimentoNfeNfcePage`) e na integração com SPED Fiscal, servindo como base para criar novos módulos no projeto.

---

## 1. Visão Geral do Módulo

O módulo permite lançar documentos fiscais faltantes na sequência (`NF-e` e `NFC-e`), organizar linhas/itens e gerar um documento Word (`.docx`) a partir dos dados informados.

* **Tela principal:** `PreenchimentoNfeNfcePage` (integrada ao fluxo de SPED Fiscal).
* **Entradas de contexto:** empresa (Razão Social / Nome da Empresa e CNPJ) e modelo do documento (`NF-E` ou `NFC-E`).
* **Lançamento de documentos:** campos para Série, Emissão, Protocolo e Números (suportando valores avulsos separados por vírgula e faixas numéricas).
* **Lista e ordenação:** exibição das linhas montadas, reordenação (arrastar para cima/baixo), limpeza da lista e disparo da geração do `.docx`.
* **Saída:** download de arquivo `.docx` gerado no backend via endpoint `POST /api/fiscal/gerar-sequencia-docx`.

---

## 2. Arquitetura e Arquivos Envolvidos

### Frontend (React + TypeScript + Vite)
* **Página do módulo:** `PreenchimentoNfeNfcePage.tsx` (contém resumo de contadores como documentos e linhas Word, dados da empresa/modelo, formulário de lançamento e ação de gerar `.docx`).
* **Card de lista agrupada:** `ListaAgrupadaCard.tsx` (gerencia a lista de linhas, ações de limpar/gerar e sincroniza o estado de carregamento `"Gerando..."` com a execução real da geração/download).
* **Estilos:** consolidados em `SpedFiscalPage.css` (estilo legado `PreencNfeNfce.css` removido/substituído para evitar duplicidade e conflito de regras).

### Backend (Python + Flask)
* **Servidor e rotas:** API Flask com CORS habilitado (`flask-cors`) expondo a rota `POST /api/fiscal/gerar-sequencia-docx` e recebendo o payload JSON com os dados da empresa, modelo e linhas/documentos.
* **Geração de Word:** utiliza `python-docx` para montar e retornar o arquivo `.docx` binário.
* **Configuração de ambiente:** lê variáveis de ambiente via `python-dotenv` (`.env` fora do versionamento).

### Scripts e Ambiente (Windows)
* **Instalador (`instalador.bat`):** verifica/instala via `winget` (quando disponível) Git, Python 3.12 e Node.js LTS, atualiza ou clona o repositório, cria/atualiza `backend\venv`, instala `requirements.txt` e dependências do `frontend` (`npm install`), roda rotinas iniciais e chama `iniciar_sistema.bat`.
* **Inicialização:** `iniciar_sistema.bat` (e variações como `iniciar_pc_local.bat` / `iniciar_na_rede.bat`) para subir backend e frontend.

---

## 3. Dependências Principais

### Backend (Python)
* `Flask==3.1.0`
* `flask-cors==5.0.0`
* `python-dotenv==1.0.1`
* `python-docx` (geração dos arquivos `.docx`)

### Frontend (Node / npm)
* Dependências definidas em `frontend/package.json` (React, TypeScript e Vite), instaladas via `npm install`.

---

## 4. Fluxo de Geração e Diagnóstico

1. **Preenchimento e adição:** usuário informa empresa, modelo (`NF-E`/`NFC-E`), série, emissão, protocolo e números/faixas e adiciona às linhas.
2. **Requisição ao backend:** clique em gerar envia `POST /api/fiscal/gerar-sequencia-docx` (`Content-Type: application/json`) via proxy do Vite (`localhost:5173` -> Flask).
3. **Resposta binária:** backend retorna status `200` com o conteúdo `.docx` (assinatura ZIP/OOXML `PK..`).
4. **Download e reset de estado:** frontend dispara o download do arquivo e libera o estado `"Gerando..."` ao concluir/falhar.

### Pontos de Atenção em Testes e Diagnóstico
* **Cache do navegador/Vite:** se textos ou estilos aparecerem desatualizados, forçar recarregamento sem cache (`Ctrl + Shift + R` ou *Disable cache* no DevTools).
* **Botão preso em `"Gerando..."`:** conferir se o `POST` concluiu no *Network*, checar erros no *Console* e garantir que o estado de geração sempre volte ao normal no encerramento da operação.

---

## 5. Checklist para Criar um Novo Módulo Similar

1. **Definir o contrato de dados:** mapear campos de entrada na tela, formato do JSON enviado no `POST` e nome/estrutura do arquivo gerado no backend.
2. **Criar a página e componentes:** implementar a tela em `frontend/src` e reutilizar padrões de cards, estados de carregamento e estilos em CSS compartilhado/consolidado.
3. **Criar a rota no backend:** implementar o endpoint Flask validando o payload de entrada e gerando a saída esperada (ex.: `.docx`, `.csv`, `.xlsx` ou JSON).
4. **Registrar dependências:** adicionar qualquer nova biblioteca Python ao `requirements.txt` e validar a importação dentro de `backend\venv`.
5. **Atualizar scripts de instalação:** incluir verificação/instalação de reforço no `.bat` se necessário e testar em instalação/atualização limpa.
6. **Versionar e publicar com segurança:** fazer backup do banco fora da pasta do projeto antes de atualizar ambientes existentes, conferir `git status` para não subir `.env` ou dados locais, e só então fazer `commit` e `push`.