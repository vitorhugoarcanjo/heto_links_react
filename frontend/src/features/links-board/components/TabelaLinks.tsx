import type { GrupoLinks, LinkItem } from '../types';
import styles from './TabelaLinks.module.css';

interface TabelaLinksProps {
  grupos: GrupoLinks[];
  modoEdicao: boolean;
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

export function TabelaLinks({
  grupos,
  modoEdicao,
  onEditarLink,
  onExcluirLink,
}: TabelaLinksProps) {
  const linhas = grupos.flatMap((grupo) =>
    grupo.links.map((link) => ({
      link,
      grupoTitulo: grupo.titulo,
      grupoCor: grupo.cor_topo,
    })),
  );

  if (linhas.length === 0) {
    return (
      <div className={styles['board-empty']}>
        Nenhum link encontrado para exibir na tabela.
      </div>
    );
  }

  return (
    <div className={styles['tabela-wrapper']}>
      <table className={styles['tabela-links']}>
        <thead>
          <tr>
            <th>Grupo</th>
            <th>Título</th>
            <th>URL</th>
            {modoEdicao && <th className={styles['tabela-links__th-acoes']}>Ações</th>}
          </tr>
        </thead>
        <tbody>
          {linhas.map(({ link, grupoTitulo, grupoCor }) => {
            const href = normalizarHref(link.url);
            return (
              <tr key={link.id}>
                <td>
                  <span className={styles['tabela-links__grupo-badge']}>
                    <span
                      className={styles['tabela-links__dot']}
                      style={{ backgroundColor: grupoCor }}
                    />
                    {grupoTitulo}
                  </span>
                </td>
                <td>
                  <a
                    href={href}
                    target={link.abrir_nova_aba ? '_blank' : '_self'}
                    rel={link.abrir_nova_aba ? 'noopener noreferrer' : undefined}
                    className={styles['tabela-links__link']}
                  >
                    {link.titulo}
                  </a>
                </td>
                <td>
                  <span className={styles['tabela-links__url']} title={link.url}>
                    {link.url}
                  </span>
                </td>
                {modoEdicao && (
                  <td>
                    <div className={styles['tabela-links__acoes']}>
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
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}