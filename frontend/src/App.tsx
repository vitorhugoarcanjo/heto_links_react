// Caminho: frontend/src/App.tsx
import { useEffect, useState } from 'react';
import { SidebarLayout } from './components/layout/SidebarLayout';
import { ToastProvider } from './providers/ToastProvider';
import type { AppConfig } from './features/links-board/types';
import { LinksBoardPage } from './features/links-board/pages/LinksBoardPage';
import { PreenchimentoNfeNfcePage } from './features/fiscal/pages/PreenchimentoNfeNfcePage';
import { SpedFiscalPage } from './features/fiscal/pages/SpedFiscalPage';
import { MonitoramentoFiscalPage } from './features/fiscal/pages/MonitoramentoFiscalPage';
import { useMonitoramentoFiscal } from './features/fiscal/hooks/monitoramentoFiscal/hooks';
import { MascoteWidget } from './features/mascote';
import { MascotePainelTeste } from './features/mascote/pages/MascotePainelTeste';
import type { RotaMenu } from './types/navigation';

const STORAGE_ROTA_KEY = 'busca_ajuda_rota_ativa_v1';
const ROTAS_VALIDAS: RotaMenu[] = [
  'links',
  'sped_fiscal',
  'sped_contribuicoes',
  'preenchimento_nfe_nfce',
  'monitoramento_fiscal',
  'clientes',
  'mascote_debug',
];

const CONFIG_PADRAO: AppConfig = {
  empresa: 'Busca de Ajuda',
  nome_sistema: 'Portal Fiscal',
  versao: '1.0.0',
};

function isModoJanelaMascote(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('mascote') === '1';
  } catch {
    return false;
  }
}

function lerRotaSalva(): RotaMenu {
  try {
    const valor = localStorage.getItem(STORAGE_ROTA_KEY) as RotaMenu | null;
    if (valor && ROTAS_VALIDAS.includes(valor)) {
      return valor;
    }
  } catch {
    // fallback seguro se storage não estiver acessível
  }
  return 'links';
}

export function App() {
  const modoJanelaMascote = isModoJanelaMascote();

  const [rotaAtiva, setRotaAtiva] = useState<RotaMenu>(lerRotaSalva);
  const [config, setConfig] = useState<AppConfig>(CONFIG_PADRAO);
  const [erroApi, setErroApi] = useState<string | null>(null);

  // Polling global ativo apenas na janela principal para evitar alertas duplicados no Electron
  useMonitoramentoFiscal({
    pollingAtivo: !modoJanelaMascote,
    alertarMascote: !modoJanelaMascote,
  });

  useEffect(() => {
    if (!modoJanelaMascote) return;

    document.documentElement.classList.add('mascote-janela-ativa');
    document.body.classList.add('mascote-janela-ativa');

    const rootEl = document.getElementById('root');
    const fundoAnteriorRoot = rootEl?.style.background ?? '';
    if (rootEl) {
      rootEl.style.background = 'transparent';
    }

    return () => {
      document.documentElement.classList.remove('mascote-janela-ativa');
      document.body.classList.remove('mascote-janela-ativa');
      if (rootEl) {
        rootEl.style.background = fundoAnteriorRoot;
      }
    };
  }, [modoJanelaMascote]);

  useEffect(() => {
    if (modoJanelaMascote) return;

    let ativo = true;

    async function carregarConfig() {
      try {
        const resposta = await fetch('/api/settings');
        if (!resposta.ok) {
          throw new Error(`HTTP ${resposta.status}`);
        }
        const raw = (await resposta.json()) as Record<string, unknown>;
        const dados =
          ((raw.data as Partial<AppConfig> | undefined) ??
            (raw as Partial<AppConfig>));

        if (!ativo) return;
        setConfig({
          empresa: dados.empresa || CONFIG_PADRAO.empresa,
          nome_sistema: dados.nome_sistema || CONFIG_PADRAO.nome_sistema,
          versao: dados.versao || CONFIG_PADRAO.versao,
        });
        setErroApi(null);
      } catch (err) {
        if (!ativo) return;
        setErroApi(err instanceof Error ? err.message : 'Falha ao conectar na API');
      }
    }

    carregarConfig();
    return () => {
      ativo = false;
    };
  }, [modoJanelaMascote]);

  function handleSelecionarRota(novaRota: RotaMenu) {
    setRotaAtiva(novaRota);
    try {
      localStorage.setItem(STORAGE_ROTA_KEY, novaRota);
    } catch {
      // fallback seguro se storage não estiver acessível
    }
  }

  if (modoJanelaMascote) {
    return (
      <ToastProvider>
        <div className="mascote-desktop-root">
          <MascoteWidget />
        </div>
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      <SidebarLayout
        config={config}
        rotaAtiva={rotaAtiva}
        onSelecionarRota={handleSelecionarRota}
        erroApi={erroApi}
      >
        {rotaAtiva === 'links' && <LinksBoardPage />}
        {rotaAtiva === 'sped_fiscal' && <SpedFiscalPage />}
        {rotaAtiva === 'preenchimento_nfe_nfce' && <PreenchimentoNfeNfcePage />}
        {rotaAtiva === 'monitoramento_fiscal' && <MonitoramentoFiscalPage />}
        {rotaAtiva === 'mascote_debug' && (
          <section className="sped-page">
            <div className="sped-card">
              <MascotePainelTeste />
            </div>
          </section>
        )}
        {rotaAtiva === 'sped_contribuicoes' && (
          <section className="sped-page">
            <div className="sped-card">
              <h3>SPED Contribuições</h3>
              <p className="sped-subtitle">Módulo planejado para próximas etapas.</p>
            </div>
          </section>
        )}
        {rotaAtiva === 'clientes' && (
          <section className="sped-page">
            <div className="sped-card">
              <h3>Clientes</h3>
              <p className="sped-subtitle">Módulo em breve.</p>
            </div>
          </section>
        )}
      </SidebarLayout>
    </ToastProvider>
  );
}

export default App;