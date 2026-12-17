// Caminho: frontend/src/features/mascote/utils/mascoteStorage.ts
import type { MascoteModoBalao, MascotePrefs } from '../types/mascote';

const STORAGE_KEY = 'hetosoft_mascote_prefs_v3';
export const MASCOTE_PREFS_EVENT = 'hetosoft:mascote-prefs-updated';

export const PREFS_PADRAO: MascotePrefs = {
  ativo: true,
  minimizado: false,
  modoBalao: 'inteligente',
  personagem: '',
  formasPorPersonagem: {},
  posicao: null,
};

const MODOS_BALAO_VALIDOS = new Set<MascoteModoBalao>(['inteligente', 'fixo']);

function sanitizarStringNaoVazia(valor: unknown): string | undefined {
  if (typeof valor !== 'string') return undefined;
  const limpo = valor.trim();
  return limpo.length > 0 ? limpo : undefined;
}

function extrairFormasGenericas(
  parsed: Record<string, unknown>
): Record<string, string> {
  const resultado: Record<string, string> = {};

  // Migração genérica de chaves legadas `forma<Personagem>` sem citar nenhum personagem
  for (const [chave, valor] of Object.entries(parsed)) {
    if (
      chave.startsWith('forma') &&
      chave !== 'formasPorPersonagem' &&
      chave.length > 5
    ) {
      const idPersonagem = chave.slice(5).trim().toLowerCase();
      const formaLimpa = sanitizarStringNaoVazia(valor);
      if (idPersonagem && formaLimpa) {
        resultado[idPersonagem] = formaLimpa;
      }
    }
  }

  const mapa = parsed.formasPorPersonagem;
  if (mapa && typeof mapa === 'object' && !Array.isArray(mapa)) {
    for (const [chave, valor] of Object.entries(
      mapa as Record<string, unknown>
    )) {
      const idLimpo = chave.trim().toLowerCase();
      const formaLimpa = sanitizarStringNaoVazia(valor);
      if (idLimpo && formaLimpa) {
        resultado[idLimpo] = formaLimpa;
      }
    }
  }

  return resultado;
}

export function lerPrefsMascote(): MascotePrefs {
  try {
    if (typeof localStorage === 'undefined') {
      return { ...PREFS_PADRAO, formasPorPersonagem: {} };
    }

    const salvo = localStorage.getItem(STORAGE_KEY);
    if (!salvo) {
      return { ...PREFS_PADRAO, formasPorPersonagem: {} };
    }

    const parsed = JSON.parse(salvo) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...PREFS_PADRAO, formasPorPersonagem: {} };
    }

    const pos = parsed.posicao as
      | { x?: unknown; y?: unknown }
      | null
      | undefined;
    const posValida =
      pos &&
      typeof pos.x === 'number' &&
      typeof pos.y === 'number' &&
      Number.isFinite(pos.x) &&
      Number.isFinite(pos.y)
        ? { x: pos.x, y: pos.y }
        : null;

    const ativo =
      typeof parsed.ativo === 'boolean' ? parsed.ativo : PREFS_PADRAO.ativo;
    const minimizado =
      typeof parsed.minimizado === 'boolean'
        ? parsed.minimizado
        : PREFS_PADRAO.minimizado;

    const modoBalao: MascoteModoBalao =
      typeof parsed.modoBalao === 'string' &&
      MODOS_BALAO_VALIDOS.has(parsed.modoBalao as MascoteModoBalao)
        ? (parsed.modoBalao as MascoteModoBalao)
        : PREFS_PADRAO.modoBalao;

    const personagem = sanitizarStringNaoVazia(parsed.personagem) ?? '';
    const formasPorPersonagem = extrairFormasGenericas(parsed);

    return {
      ativo,
      minimizado,
      modoBalao,
      personagem,
      formasPorPersonagem,
      posicao: posValida,
    };
  } catch {
    return { ...PREFS_PADRAO, formasPorPersonagem: {} };
  }
}

export function salvarPrefsMascote(prefs: MascotePrefs): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(MASCOTE_PREFS_EVENT));
    }
  } catch {
    // fallback seguro
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (ev) => {
    if (ev.key === STORAGE_KEY) {
      window.dispatchEvent(new Event(MASCOTE_PREFS_EVENT));
    }
  });
}