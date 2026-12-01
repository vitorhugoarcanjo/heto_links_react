import { apiRequest } from '../../api/client';
import { ENDPOINTS } from '../../api/endpoints';
import type { AppConfig, GrupoLinks, GrupoPayload, LinkItem, LinkPayload } from './types';

export const FALLBACK_CONFIG: AppConfig = {
  nome_sistema: 'HETOSOFT • Central de Links',
  empresa: 'Hetosoft Sistemas',
  versao: 'v1.0.0',
};

function normalizarUrl(raw: string): string {
  const limpa = raw.trim();
  if (!limpa) return '';
  if (/^https?:\/\//i.test(limpa) || limpa.startsWith('/')) return limpa;
  return `https://${limpa}`;
}

function normalizarLinkPayload(payload: LinkPayload): LinkPayload {
  return {
    ...payload,
    titulo: payload.titulo.trim(),
    url: normalizarUrl(payload.url),
  };
}

function normalizarGrupoPayload(payload: GrupoPayload): GrupoPayload {
  return {
    ...payload,
    titulo: payload.titulo.trim().toUpperCase(),
  };
}

export const linksApi = {
  async obterConfig(): Promise<AppConfig> {
    try {
      const cfg = await apiRequest<Partial<AppConfig>>(ENDPOINTS.SETTINGS);
      return {
        ...FALLBACK_CONFIG,
        ...cfg,
      };
    } catch {
      return FALLBACK_CONFIG;
    }
  },

  async carregarBoard(): Promise<GrupoLinks[]> {
    return apiRequest<GrupoLinks[]>(ENDPOINTS.LINKS_BOARD);
  },

  async criarLink(payload: LinkPayload): Promise<LinkItem> {
    return apiRequest<LinkItem>(ENDPOINTS.LINKS, {
      method: 'POST',
      body: JSON.stringify(normalizarLinkPayload(payload)),
    });
  },

  async editarLink(id: number, payload: LinkPayload): Promise<LinkItem> {
    return apiRequest<LinkItem>(ENDPOINTS.LINK_BY_ID(id), {
      method: 'PUT',
      body: JSON.stringify(normalizarLinkPayload(payload)),
    });
  },

  async excluirLink(id: number): Promise<void> {
    await apiRequest<null>(ENDPOINTS.LINK_BY_ID(id), { method: 'DELETE' });
  },

  async criarGrupo(payload: GrupoPayload): Promise<GrupoLinks> {
    return apiRequest<GrupoLinks>(ENDPOINTS.GRUPOS, {
      method: 'POST',
      body: JSON.stringify(normalizarGrupoPayload(payload)),
    });
  },

  async editarGrupo(id: number, payload: GrupoPayload): Promise<GrupoLinks> {
    return apiRequest<GrupoLinks>(ENDPOINTS.GRUPO_BY_ID(id), {
      method: 'PUT',
      body: JSON.stringify(normalizarGrupoPayload(payload)),
    });
  },

  async excluirGrupo(id: number): Promise<void> {
    await apiRequest<null>(ENDPOINTS.GRUPO_BY_ID(id), { method: 'DELETE' });
  },
};