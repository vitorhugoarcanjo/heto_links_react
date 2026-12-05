// Caminho: frontend/src/features/mascote/utils/mascoteStorage.ts
import {
  FREEZA_FORMAS,
  GOKU_FORMAS,
  MASCOTE_PERSONAGENS,
  SANGUINIUS_FORMAS,
  type MascotePrefs,
} from '../types/mascote';

const STORAGE_KEY = 'hetosoft_mascote_prefs_v3';
export const MASCOTE_PREFS_EVENT = 'hetosoft:mascote-prefs-updated';

export const PREFS_PADRAO: MascotePrefs = {
  ativo: true,
  minimizado: false,
  personagem: 'robo',
  formaGoku: 'base',
  formaFreeza: 'final',
  formaSanguinius: 'base',
  posicao: null,
};

const PERSONAGEM_IDS = new Set<string>(MASCOTE_PERSONAGENS.map((p) => p.id));
const GOKU_FORMA_IDS = new Set<string>(GOKU_FORMAS);
const FREEZA_FORMA_IDS = new Set<string>(FREEZA_FORMAS);
const SANGUINIUS_FORMA_IDS = new Set<string>(SANGUINIUS_FORMAS);

function sanitizarSet<T extends string>(valor: unknown, permitidos: Set<string>, padrao: T): T {
  return typeof valor === 'string' && permitidos.has(valor) ? (valor as T) : padrao;
}

export function lerPrefsMascote(): MascotePrefs {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY);
    if (!salvo) return PREFS_PADRAO;
    const parsed = JSON.parse(salvo) as Partial<MascotePrefs>;

    const posValida =
      parsed.posicao &&
      typeof parsed.posicao.x === 'number' &&
      typeof parsed.posicao.y === 'number' &&
      Number.isFinite(parsed.posicao.x) &&
      Number.isFinite(parsed.posicao.y)
        ? { x: parsed.posicao.x, y: parsed.posicao.y }
        : null;

    return {
      ...PREFS_PADRAO,
      ...parsed,
      personagem: sanitizarSet<string>(parsed.personagem, PERSONAGEM_IDS, PREFS_PADRAO.personagem),
      formaGoku: sanitizarSet<string>(parsed.formaGoku, GOKU_FORMA_IDS, PREFS_PADRAO.formaGoku ?? 'base'),
      formaFreeza: sanitizarSet<string>(
        parsed.formaFreeza,
        FREEZA_FORMA_IDS,
        PREFS_PADRAO.formaFreeza ?? 'final'
      ),
      formaSanguinius: sanitizarSet<string>(
        parsed.formaSanguinius,
        SANGUINIUS_FORMA_IDS,
        PREFS_PADRAO.formaSanguinius ?? 'base'
      ),
      posicao: posValida,
    };
  } catch {
    return PREFS_PADRAO;
  }
}

export function salvarPrefsMascote(prefs: MascotePrefs): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    window.dispatchEvent(new Event(MASCOTE_PREFS_EVENT));
  } catch {
    // fallback seguro
  }
}