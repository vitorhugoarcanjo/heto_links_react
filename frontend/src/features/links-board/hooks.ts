import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useToast } from '../../hooks/useToast';
import { FALLBACK_CONFIG, linksApi } from './api';
import type { AppConfig, GrupoLinks, GrupoPayload, LinkPayload, ModoVisualizacao } from './types';

export function useLinksBoard() {
  const { toastError, toastSuccess } = useToast();
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const [config, setConfig] = useState<AppConfig>(FALLBACK_CONFIG);
  const [grupos, setGrupos] = useState<GrupoLinks[]>([]);
  const [loading, setLoading] = useState(true);
  const [erroApi, setErroApi] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [modoVisualizacao, setModoVisualizacao] = useState<ModoVisualizacao>('colunas');
  const [modoEdicao, setModoEdicao] = useState(false);

  const atualizarBoard = useCallback(async () => {
    const board = await linksApi.carregarBoard();
    if (!mountedRef.current) return;
    setGrupos(Array.isArray(board) ? board : []);
  }, []);

  const recarregar = useCallback(
    async (silencioso = false) => {
      if (!silencioso && mountedRef.current) setLoading(true);
      if (mountedRef.current) setErroApi(null);
      try {
        const [cfg, board] = await Promise.all([
          linksApi.obterConfig(),
          linksApi.carregarBoard(),
        ]);
        if (!mountedRef.current) return;
        setConfig(cfg);
        setGrupos(Array.isArray(board) ? board : []);
      } catch (err) {
        if (!mountedRef.current) return;
        const msg = err instanceof Error ? err.message : 'Falha ao conectar na API.';
        setErroApi(msg);
        toastError(msg);
      } finally {
        if (!silencioso && mountedRef.current) setLoading(false);
      }
    },
    [toastError],
  );

  useEffect(() => {
    recarregar(false);
  }, [recarregar]);

  const gruposFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return grupos;

    return grupos
      .map((grupo) => {
        const bateGrupo = grupo.titulo.toLowerCase().includes(termo);
        const linksBatendo = (grupo.links || []).filter(
          (l) =>
            l.titulo.toLowerCase().includes(termo) ||
            l.url.toLowerCase().includes(termo) ||
            (l.descricao && l.descricao.toLowerCase().includes(termo)),
        );
        if (bateGrupo) return grupo;
        if (linksBatendo.length > 0) return { ...grupo, links: linksBatendo };
        return null;
      })
      .filter((g): g is GrupoLinks => g !== null);
  }, [grupos, busca]);

  const totalLinksVisiveis = useMemo(
    () => gruposFiltrados.reduce((acc, g) => acc + (g.links?.length || 0), 0),
    [gruposFiltrados],
  );

  const totalLinksGeral = useMemo(
    () => grupos.reduce((acc, g) => acc + (g.links?.length || 0), 0),
    [grupos],
  );

  const salvarLink = async (payload: LinkPayload, linkId?: number) => {
    try {
      if (linkId) {
        await linksApi.editarLink(linkId, payload);
        if (mountedRef.current) toastSuccess('Link atualizado.');
      } else {
        await linksApi.criarLink(payload);
        if (mountedRef.current) toastSuccess('Link adicionado.');
      }
      await atualizarBoard();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível salvar o link.';
      if (mountedRef.current) toastError(msg);
      throw err;
    }
  };

  const excluirLink = async (linkId: number) => {
    try {
      await linksApi.excluirLink(linkId);
      if (mountedRef.current) toastSuccess('Link removido.');
      await atualizarBoard();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível excluir o link.';
      if (mountedRef.current) toastError(msg);
      throw err;
    }
  };

  const salvarGrupo = async (payload: GrupoPayload, grupoId?: number) => {
    try {
      if (grupoId) {
        await linksApi.editarGrupo(grupoId, payload);
        if (mountedRef.current) toastSuccess('Grupo atualizado.');
      } else {
        await linksApi.criarGrupo(payload);
        if (mountedRef.current) toastSuccess('Grupo criado.');
      }
      await atualizarBoard();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível salvar o grupo.';
      if (mountedRef.current) toastError(msg);
      throw err;
    }
  };

  const excluirGrupo = async (grupoId: number) => {
    try {
      await linksApi.excluirGrupo(grupoId);
      if (mountedRef.current) toastSuccess('Grupo removido.');
      await atualizarBoard();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível excluir o grupo.';
      if (mountedRef.current) toastError(msg);
      throw err;
    }
  };

  return {
    config,
    grupos,
    gruposFiltrados,
    loading,
    erroApi,
    busca,
    setBusca,
    modoVisualizacao,
    setModoVisualizacao,
    modoEdicao,
    setModoEdicao,
    totalLinksVisiveis,
    totalLinksGeral,
    recarregar,
    salvarLink,
    excluirLink,
    salvarGrupo,
    excluirGrupo,
  };
}