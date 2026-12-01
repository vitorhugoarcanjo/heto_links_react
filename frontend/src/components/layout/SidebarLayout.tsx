import { useEffect, useState, type ReactNode } from 'react';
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

const ROTAS_FISCAL: RotaMenu[] = [
  'sped_fiscal',
  'sped_contribuicoes',
  'preenchimento_nfe_nfce',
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
  const isFiscalAtivo = ROTAS_FISCAL.includes(rotaAtiva);
  const [fiscalAberto, setFiscalAberto] = useState<boolean>(isFiscalAtivo);
  const [menuMobileAberto, setMenuMobileAberto] = useState<boolean>(false);

  useEffect(() => {
    if (isFiscalAtivo) {
      setFiscalAberto(true);
    }
  }, [isFiscalAtivo]);

  useEffect(() => {
    setMenuMobileAberto(false);
  }, [rotaAtiva]);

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

  function handleToggleFiscal() {
    setFiscalAberto((prev) => !prev);
  }

  function handleNavegar(rota: RotaMenu) {
    onSelecionarRota(rota);
    setMenuMobileAberto(false);
  }

  return (
    <div className={styles['app-shell']}>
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
            className={joinClasses(
              styles['sidebar__item'],
              rotaAtiva === 'links' && styles['sidebar__item--active'],
            )}
            onClick={() => handleNavegar('links')}
          >
            <span>🔗 Links</span>
          </button>

          <div className={styles['sidebar__group']}>
            <button
              type="button"
              className={joinClasses(
                styles['sidebar__item'],
                styles['sidebar__item--toggle'],
                isFiscalAtivo && styles['sidebar__item--parent-active'],
              )}
              aria-expanded={fiscalAberto}
              onClick={handleToggleFiscal}
            >
              <span>📊 Fiscal</span>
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

            {fiscalAberto && (
              <div className={styles['sidebar__submenu']} role="group" aria-label="Submódulos de Fiscal">
                <button
                  type="button"
                  className={joinClasses(
                    styles['sidebar__subitem'],
                    rotaAtiva === 'sped_fiscal' && styles['sidebar__subitem--active'],
                  )}
                  onClick={() => handleNavegar('sped_fiscal')}
                >
                  <span>SPED Fiscal</span>
                </button>

                <button
                  type="button"
                  className={joinClasses(
                    styles['sidebar__subitem'],
                    rotaAtiva === 'sped_contribuicoes' && styles['sidebar__subitem--active'],
                  )}
                  onClick={() => handleNavegar('sped_contribuicoes')}
                >
                  <span>SPED Contribuições</span>
                  <span className={styles['sidebar__badge']}>Futuro</span>
                </button>

                <button
                  type="button"
                  className={joinClasses(
                    styles['sidebar__subitem'],
                    rotaAtiva === 'preenchimento_nfe_nfce' && styles['sidebar__subitem--active'],
                  )}
                  onClick={() => handleNavegar('preenchimento_nfe_nfce')}
                >
                  <span>Preenchimento NF-e e NFC-e</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className={joinClasses(
              styles['sidebar__item'],
              rotaAtiva === 'clientes' && styles['sidebar__item--active'],
            )}
            onClick={() => handleNavegar('clientes')}
          >
            <span>🏢 Clientes</span>
            <span className={styles['sidebar__badge']}>Em breve</span>
          </button>
        </nav>
      </aside>

      <div className={styles['app-main-area']}>{children}</div>

      <GlobalFooter config={config} erroApi={erroApi} />
    </div>
  );
}