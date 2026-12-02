import { useEffect, useState } from 'react';
import { LoadingModal } from '../../../components/ui/LoadingModal/LoadingModal';
import { useToast } from '../../../hooks/useToast';
import { BoardColunas } from '../components/BoardColunas';
import { LinksFooter } from '../components/LinksFooter';
import { ModalGrupo } from '../components/ModalGrupo';
import { ModalLink } from '../components/ModalLink';
import { TabelaLinks } from '../components/TabelaLinks';
import { TopBarFiltro } from '../components/TopBarFiltro';
import { useLinksBoard } from '../hooks';
import type { GrupoLinks, LinkItem } from '../types';
import styles from './LinksBoardPage.module.css';

interface LinksBoardPageProps {
  boardState?: ReturnType<typeof useLinksBoard>;
}

const ETAPAS_CARREGAMENTO_LINKS = [
  'Buscando grupos e links salvos...',
  'Organizando colunas e visualização...',
  'Preparando painel de links...',
];

export function LinksBoardPage({ boardState }: LinksBoardPageProps) {
  const { toastError } = useToast();
  const hookState = useLinksBoard();
  const state = boardState ?? hookState;

  const {
    grupos = [],
    gruposFiltrados = [],
    loading = false,
    erroApi = null,
    busca = '',
    setBusca,
    modoVisualizacao = 'colunas',
    setModoVisualizacao,
    modoEdicao = false,
    setModoEdicao,
    totalLinksVisiveis = 0,
    totalLinksGeral = 0,
    salvarLink,
    excluirLink,
    salvarGrupo,
    excluirGrupo,
  } = state;

  const [modalLinkAberto, setModalLinkAberto] = useState(false);
  const [linkEmEdicao, setLinkEmEdicao] = useState<LinkItem | null>(null);

  const [modalGrupoAberto, setModalGrupoAberto] = useState(false);
  const [grupoEmEdicao, setGrupoEmEdicao] = useState<GrupoLinks | null>(null);

  useEffect(() => {
    if (erroApi) {
      toastError(erroApi);
    }
  }, [erroApi, toastError]);

  const abrirNovoLink = () => {
    setLinkEmEdicao(null);
    setModalLinkAberto(true);
  };

  const abrirEditarLink = (link: LinkItem) => {
    setLinkEmEdicao(link);
    setModalLinkAberto(true);
  };

  const handleExcluirLink = async (link: LinkItem) => {
    if (!window.confirm(`Excluir o link "${link.titulo}"?`)) return;
    await excluirLink(link.id);
  };

  const abrirNovoGrupo = () => {
    setGrupoEmEdicao(null);
    setModalGrupoAberto(true);
  };

  const abrirEditarGrupo = (grupo: GrupoLinks) => {
    setGrupoEmEdicao(grupo);
    setModalGrupoAberto(true);
  };

  const handleExcluirGrupo = async (grupo: GrupoLinks) => {
    if (!window.confirm(`Excluir o grupo "${grupo.titulo}" e todos os links dele?`)) return;
    await excluirGrupo(grupo.id);
  };

  return (
    <section className={styles['links-page']}>
      <LoadingModal
        aberto={loading}
        titulo="Carregando painel de links"
        etapas={ETAPAS_CARREGAMENTO_LINKS}
        detalhes={[`${grupos.length} grupo(s)`, `${totalLinksGeral} link(s)`]}
      />

      <div className={styles['links-sticky-top']}>
        <TopBarFiltro
          busca={busca}
          onBuscaChange={setBusca}
          modoVisualizacao={modoVisualizacao}
          onModoChange={setModoVisualizacao}
        />
      </div>

      <div className={styles['links-body']}>
        {modoVisualizacao === 'colunas' ? (
          <BoardColunas
            grupos={gruposFiltrados}
            modoEdicao={modoEdicao}
            onEditarGrupo={abrirEditarGrupo}
            onExcluirGrupo={handleExcluirGrupo}
            onEditarLink={abrirEditarLink}
            onExcluirLink={handleExcluirLink}
          />
        ) : (
          <TabelaLinks
            grupos={gruposFiltrados}
            modoEdicao={modoEdicao}
            onEditarLink={abrirEditarLink}
            onExcluirLink={handleExcluirLink}
          />
        )}

        <div className={styles['links-footer-wrap']}>
          <LinksFooter
            totalGrupos={gruposFiltrados.length}
            totalLinksVisiveis={totalLinksVisiveis}
            totalLinksGeral={totalLinksGeral}
            modoEdicao={modoEdicao}
            onToggleEdicao={() => setModoEdicao((prev) => !prev)}
            onNovoGrupo={abrirNovoGrupo}
            onNovoLink={abrirNovoLink}
          />
        </div>
      </div>

      <ModalLink
        aberto={modalLinkAberto}
        grupos={grupos}
        linkEmEdicao={linkEmEdicao}
        onFechar={() => setModalLinkAberto(false)}
        onSalvar={salvarLink}
      />

      <ModalGrupo
        aberto={modalGrupoAberto}
        grupoEmEdicao={grupoEmEdicao}
        onFechar={() => setModalGrupoAberto(false)}
        onSalvar={salvarGrupo}
      />
    </section>
  );
}