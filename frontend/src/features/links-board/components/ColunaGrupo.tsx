import type { CSSProperties } from 'react';
import type { GrupoLinks, LinkItem } from '../types';
import styles from './ColunaGrupo.module.css';

interface ColunaGrupoProps {
  grupo: GrupoLinks;
  modoEdicao: boolean;
  onEditarGrupo: (grupo: GrupoLinks) => void;
  onExcluirGrupo: (grupo: GrupoLinks) => void;
  onEditarLink: (link: LinkItem) => void;
  onExcluirLink: (link: LinkItem) => void;
}

function joinClasses(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

function normalizarHref(url: string): string {
  const limpa = url.trim();
  if (!limpa) return '#';
  if (/^(https?:\/\/|\/)/i.test(limpa)) return limpa;
  return `https://${limpa}`;
}

function obterFaviconUrl(url: string): string {
  try {
    const href = normalizarHref(url);
    if (href === '#') return '';
    const parsed = new URL(href, window.location.origin);
    if (!parsed.hostname) return '';
    return `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=32`;
  } catch {
    return '';
  }
}

export function ColunaGrupo({
  grupo,
  modoEdicao,
  onEditarGrupo,
  onExcluirGrupo,
  onEditarLink,
  onExcluirLink,
}: ColunaGrupoProps) {
  const styleVar = { '--grupo-cor': grupo.cor_topo } as CSSProperties;

  return (
    <article className={styles['coluna-grupo']} style={styleVar}>
      <div className={styles['coluna-grupo__header']}>
        <div className={styles['coluna-grupo__title-wrap']}>
          <span className={styles['coluna-grupo__dot']} />
          <h2 className={styles['coluna-grupo__title']} title={grupo.titulo}>
            {grupo.titulo}
          </h2>
          <span className={styles['coluna-grupo__count']}>{grupo.links.length}</span>
        </div>

        {modoEdicao && (
          <div className={styles['coluna-grupo__actions']}>
            <button
              type="button"
              className={styles['icon-btn']}
              title="Editar grupo"
              aria-label={`Editar grupo ${grupo.titulo}`}
              onClick={() => onEditarGrupo(grupo)}
            >
              ✎
            </button>
            <button
              type="button"
              className={joinClasses(styles['icon-btn'], styles['icon-btn--danger'])}
              title="Excluir grupo"
              aria-label={`Excluir grupo ${grupo.titulo}`}
              onClick={() => onExcluirGrupo(grupo)}
            >
              🗑
            </button>
          </div>
        )}
      </div>

      <div className={styles['coluna-grupo__list']}>
        {grupo.links.length === 0 ? (
          <div className={styles['coluna-grupo__empty']}>Nenhum link neste grupo</div>
        ) : (
          grupo.links.map((link) => {
            const href = normalizarHref(link.url);
            const favicon = obterFaviconUrl(link.url);
            return (
              <div key={link.id} className={styles['link-row']}>
                <a
                  href={href}
                  target={link.abrir_nova_aba ? '_blank' : '_self'}
                  rel={link.abrir_nova_aba ? 'noopener noreferrer' : undefined}
                  className={styles['link-row__anchor']}
                  title={link.url}
                >
                  {favicon && (
                    <img
                      src={favicon}
                      alt=""
                      className={styles['link-row__favicon']}
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  )}
                  <div className={styles['link-row__text']}>
                    <span className={styles['link-row__label']}>{link.titulo}</span>
                    {link.descricao && (
                      <span className={styles['link-row__desc']}>{link.descricao}</span>
                    )}
                  </div>
                  {!modoEdicao && <span className={styles['link-row__arrow']}>↗</span>}
                </a>

                {modoEdicao && (
                  <div className={styles['link-row__edit-actions']}>
                    <button
                      type="button"
                      className={styles['icon-btn']}
                      title="Editar link"
                      aria-label={`Editar link ${link.titulo}`}
                      onClick={() => onEditarLink(link)}
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      className={joinClasses(styles['icon-btn'], styles['icon-btn--danger'])}
                      title="Excluir link"
                      aria-label={`Excluir link ${link.titulo}`}
                      onClick={() => onExcluirLink(link)}
                    >
                      🗑
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </article>
  );
}