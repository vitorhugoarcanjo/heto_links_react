import React from 'react';
import styles from '../../pages/SpedFiscalPage.module.css';

export function joinClasses(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/** Separa os campos de uma linha SPED (o índice 0 é o REG). */
export function campos(linha: string | null | undefined): string[] {
  if (!linha) return [];
  const limpo = linha.trim();
  if (!limpo) return [];

  if (limpo.startsWith('|') && limpo.endsWith('|') && limpo.length >= 2) {
    return limpo.slice(1, -1).split('|');
  }

  let semBordas = limpo;
  if (semBordas.startsWith('|')) semBordas = semBordas.slice(1);
  if (semBordas.endsWith('|')) semBordas = semBordas.slice(0, -1);
  return semBordas.split('|');
}

export interface MudancaCampo {
  numero: string;
  antes: string;
  depois: string;
}

/** Lista os campos que mudaram. A numeração segue o leiaute (campo 01 = REG). */
export function diffCampos(
  original: string | null | undefined,
  nova: string | null | undefined,
): MudancaCampo[] {
  const o = campos(original);
  const n = campos(nova);
  const total = Math.max(o.length, n.length);
  const mudancas: MudancaCampo[] = [];

  for (let i = 0; i < total; i++) {
    const antes = o[i] ?? '';
    const depois = n[i] ?? '';
    if (antes !== depois) {
      mudancas.push({
        numero: String(i + 1).padStart(2, '0'),
        antes,
        depois,
      });
    }
  }

  return mudancas;
}

export interface LinhaComDestaqueProps {
  linha: string | null | undefined;
  outra: string | null | undefined;
  tipo: 'antes' | 'depois';
}

export const LinhaComDestaque: React.FC<LinhaComDestaqueProps> = ({ linha, outra, tipo }) => {
  const a = campos(linha);
  const b = campos(outra);

  if (a.length === 0) {
    return (
      <code
        className={joinClasses(
          styles['sped-res-linha'],
          tipo === 'antes' ? styles['sped-res-linha--antes'] : styles['sped-res-linha--depois'],
        )}
      />
    );
  }

  return (
    <code
      className={joinClasses(
        styles['sped-res-linha'],
        tipo === 'antes' ? styles['sped-res-linha--antes'] : styles['sped-res-linha--depois'],
      )}
    >
      |
      {a.map((c, i) => (
        <React.Fragment key={i}>
          <span className={c !== (b[i] ?? '') ? styles['sped-res-campo'] : undefined}>{c}</span>|
        </React.Fragment>
      ))}
    </code>
  );
};