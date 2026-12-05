// Caminho: frontend/src/components/layout/SidebarLayout.tsx
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { AppConfig } from '../../features/links-board/types';
import type { RotaMenu } from '../../types/navigation';
import { GlobalFooter } from './GlobalFooter';
import styles from './SidebarLayout.module.css';

interface SidebarLayoutProps {
  config: AppConfig;
  rotaAtiva: RotaMenu;
  onSelecionarRota: (rota: RotaMenu) => void;
  erroApi?: string | null;
  children: ReactNode;
}

const ITENS_FISCAL: Array<{ rota: RotaMenu; titulo: string; icone: string }> = [
  { rota: 'sped_fiscal', titulo: 'SPED Fiscal', icone: '📄' },
  { rota: 'sped_contribuicoes', titulo: 'SPED Contribuições', icone: '📑' },
  { rota: 'preenchimento_nfe_nfce', titulo: 'Preenchimento NF-e e NFC-e', icone: '🧾' },
  { rota: 'monitoramento_fiscal', titulo: 'Monitoramento Fiscal', icone: '📡' },
];

function joinClasses(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function SidebarLayout({
  config,
  rotaAtiva,
  onSelecionarRota,
  erroApi = null,
  children,
}: SidebarLayoutProps) {
  const isFiscalAtivo = ITENS_FISCAL.some((item) => item.rota === rotaAtiva);
  const [fiscalAberto, setFiscalAberto] = useState<boolean>(isFiscalAtivo);
  const [menuMobileAberto, setMenuMobileAberto] = useState<boolean>(false);
  const [recolhido, setRecolhido] = useState<boolean>(true);
  const leaveTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (isFiscalAtivo) {
      setFiscalAberto(true);
    }
  }, [isFiscalAtivo]);

  useEffect(() => {
    setMenuMobileAberto(false);
  }, [rotaAtiva]);

  useEffect(() => {
    return () => {
      if (leaveTimeoutRef.current !== null) {
        window.clearTimeout(leaveTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!menuMobileAberto) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuMobileAberto(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuMobileAberto]);

  function cancelarFechamento() {
    if (leaveTimeoutRef.current !== null) {
      window.clearTimeout(leaveTimeoutRef.current);
      leaveTimeoutRef.current = null;
    }
  }

  function agendarFechamento(delayMs = 150) {
    cancelarFechamento();
    leaveTimeoutRef.current = window.setTimeout(() => {
      setRecolhido(true);
    }, delayMs);
  }

  function handleMouseEnterSidebar() {
    if (window.innerWidth <= 768) return;
    cancelarFechamento();
    setRecolhido(false);
  }

  function handleMouseLeaveSidebar() {
    if (window.innerWidth <= 768) return;
    agendarFechamento(150);
  }

  function handleToggleFiscal() {
    setFiscalAberto((prev) => !prev);
  }

  function handleNavegar(rota: RotaMenu) {
    onSelecionarRota(rota);
    setMenuMobileAberto(false);
    if (window.innerWidth > 768) {
      agendarFechamento(120);
    }
  }

  return (
    <div className={joinClasses(styles['app-shell'], recolhido && styles['app-shell--collapsed'])}>
      <div className={styles['mobile-topbar']}>
        <button
          type="button"
          className={styles['mobile-topbar__btn']}
          aria-label={menuMobileAberto ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
          aria-expanded={menuMobileAberto}
          onClick={() => setMenuMobileAberto((prev) => !prev)}
        >
          {menuMobileAberto ? '✕' : '☰'}
        </button>

        <div className={styles['mobile-topbar__brand']}>
          <span className={styles['sidebar__title']}>BUSCA DE AJUDA</span>
          <span className={styles['mobile-topbar__empresa']}>{config.empresa}</span>
        </div>
      </div>

      {menuMobileAberto && (
        <button
          type="button"
          className={styles['sidebar-backdrop']}
          aria-label="Fechar menu"
          tabIndex={-1}
          onClick={() => setMenuMobileAberto(false)}
        />
      )}

      <aside
        className={joinClasses(
          styles.sidebar,
          menuMobileAberto && styles['sidebar--mobile-open'],
        )}
        aria-label="Menu principal"
        onMouseEnter={handleMouseEnterSidebar}
        onMouseLeave={handleMouseLeaveSidebar}
      >
        <div className={styles['sidebar__brand']}>
          <div className={styles['sidebar__logo']}>H</div>
          <div className={styles['sidebar__brand-text']}>
            <span className={styles['sidebar__title']}>BUSCA DE AJUDA</span>
            <span className={styles['sidebar__sub']}>{config.empresa}</span>
          </div>

          <button
            type="button"
            className={styles['sidebar__close-btn']}
            aria-label="Fechar menu"
            onClick={() => setMenuMobileAberto(false)}
          >
            ✕
          </button>
        </div>

        <nav className={styles['sidebar__nav']}>
          <button
            type="button"
            title="Links"
            className={joinClasses(
              styles['sidebar__item'],
              rotaAtiva === 'links' && styles['sidebar__item--active'],
            )}
            onClick={() => handleNavegar('links')}
          >
            <span className={styles['sidebar__item-main']}>
              <span className={styles['sidebar__icon']} aria-hidden="true">🔗</span>
              <span className={styles['sidebar__label']}>Links</span>
            </span>
          </button>

          <div
            className={joinClasses(
              styles['sidebar__group'],
              isFiscalAtivo && styles['sidebar__group--has-active'],
            )}
          >
            <button
              type="button"
              title="Fiscal"
              className={joinClasses(
                styles['sidebar__item'],
                styles['sidebar__item--toggle'],
                isFiscalAtivo && styles['sidebar__item--parent-active'],
              )}
              aria-expanded={fiscalAberto}
              onClick={handleToggleFiscal}
            >
              <span className={styles['sidebar__item-main']}>
                <span className={styles['sidebar__icon']} aria-hidden="true">📊</span>
                <span className={styles['sidebar__label']}>Fiscal</span>
              </span>
              <span
                className={joinClasses(
                  styles['sidebar__caret'],
                  fiscalAberto && styles['sidebar__caret--open'],
                )}
                aria-hidden="true"
              >
                ▾
              </span>
            </button>

            {recolhido && isFiscalAtivo && (
              <div className={styles['sidebar__mini-tree']} aria-hidden="true">
                {ITENS_FISCAL.map((item) => {
                  const ativo = rotaAtiva === item.rota;
                  return (
                    <span
                      key={item.rota}
                      title={item.titulo}
                      className={joinClasses(
                        styles['sidebar__mini-tree-step'],
                        ativo && styles['sidebar__mini-tree-step--active'],
                      )}
                    >
                      <span className={styles['sidebar__mini-tree-dot']} />
                      <span className={styles['sidebar__mini-tree-icon']}>{item.icone}</span>
                    </span>
                  );
                })}
              </div>
            )}

            {fiscalAberto && (
              <div className={styles['sidebar__submenu']} role="group" aria-label="Submódulos de Fiscal">
                {ITENS_FISCAL.map((item) => (
                  <button
                    key={item.rota}
                    type="button"
                    title={item.titulo}
                    className={joinClasses(
                      styles['sidebar__subitem'],
                      rotaAtiva === item.rota && styles['sidebar__subitem--active'],
                    )}
                    onClick={() => handleNavegar(item.rota)}
                  >
                    <span className={styles['sidebar__label']}>{item.titulo}</span>
                    {item.rota === 'sped_contribuicoes' && (
                      <span className={styles['sidebar__badge']}>Futuro</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            title="Clientes"
            className={joinClasses(
              styles['sidebar__item'],
              rotaAtiva === 'clientes' && styles['sidebar__item--active'],
            )}
            onClick={() => handleNavegar('clientes')}
          >
            <span className={styles['sidebar__item-main']}>
              <span className={styles['sidebar__icon']} aria-hidden="true">🏢</span>
              <span className={styles['sidebar__label']}>Clientes</span>
            </span>
            <span className={styles['sidebar__badge']}>Em breve</span>
          </button>

          <button
            type="button"
            title="Debug Mascote"
            className={joinClasses(
              styles['sidebar__item'],
              rotaAtiva === 'mascote_debug' && styles['sidebar__item--active'],
            )}
            onClick={() => handleNavegar('mascote_debug')}
          >
            <span className={styles['sidebar__item-main']}>
              <span className={styles['sidebar__icon']} aria-hidden="true">🧪</span>
              <span className={styles['sidebar__label']}>Debug Mascote</span>
            </span>
          </button>
        </nav>
      </aside>

      <div className={styles['app-main-area']}>{children}</div>

      <GlobalFooter config={config} erroApi={erroApi} />
    </div>
  );
}