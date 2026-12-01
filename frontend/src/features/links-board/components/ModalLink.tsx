import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Modal } from '../../../components/ui/Modal/Modal';
import type { GrupoLinks, LinkItem, LinkPayload } from '../types';
import styles from './ModalForm.module.css';

interface ModalLinkProps {
  aberto: boolean;
  grupos: GrupoLinks[];
  linkEmEdicao: LinkItem | null;
  onFechar: () => void;
  onSalvar: (payload: LinkPayload, linkId?: number) => Promise<void>;
}

export function ModalLink({
  aberto,
  grupos,
  linkEmEdicao,
  onFechar,
  onSalvar,
}: ModalLinkProps) {
  const mountedRef = useRef(true);
  const [grupoId, setGrupoId] = useState<number>(0);
  const [titulo, setTitulo] = useState('');
  const [url, setUrl] = useState('');
  const [descricao, setDescricao] = useState('');
  const [abrirNovaAba, setAbrirNovaAba] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!aberto) return;
    setErro(null);
    if (linkEmEdicao) {
      setGrupoId(linkEmEdicao.grupo_id);
      setTitulo(linkEmEdicao.titulo);
      setUrl(linkEmEdicao.url);
      setDescricao(linkEmEdicao.descricao || '');
      setAbrirNovaAba(linkEmEdicao.abrir_nova_aba);
    } else {
      setGrupoId(grupos[0]?.id ?? 0);
      setTitulo('');
      setUrl('');
      setDescricao('');
      setAbrirNovaAba(true);
    }
  }, [aberto, linkEmEdicao, grupos]);

  const handleFecharSeguro = () => {
    if (salvando) return;
    onFechar();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!grupoId) {
      setErro('Crie ou selecione um grupo antes de salvar o link.');
      return;
    }

    const tituloLimpo = titulo.trim();
    const urlLimpa = url.trim();
    if (!tituloLimpo || !urlLimpa) {
      setErro('Preencha o título e a URL do link.');
      return;
    }

    setSalvando(true);
    try {
      await onSalvar(
        {
          grupo_id: grupoId,
          titulo: tituloLimpo,
          url: urlLimpa,
          descricao: descricao.trim() || undefined,
          ...(linkEmEdicao ? { ordem: linkEmEdicao.ordem } : {}),
          abrir_nova_aba: abrirNovaAba,
        },
        linkEmEdicao?.id,
      );
      if (!mountedRef.current) return;
      onFechar();
    } catch (err) {
      if (!mountedRef.current) return;
      setErro(err instanceof Error ? err.message : 'Erro ao salvar link.');
    } finally {
      if (mountedRef.current) {
        setSalvando(false);
      }
    }
  };

  return (
    <Modal
      aberto={aberto}
      titulo={linkEmEdicao ? 'Editar Link' : 'Novo Link'}
      onFechar={handleFecharSeguro}
    >
      <form className={styles['modal-form']} onSubmit={handleSubmit}>
        <div className={styles['form-group']}>
          <label htmlFor="link-grupo">Grupo</label>
          <select
            id="link-grupo"
            className={styles['form-control']}
            value={grupoId}
            disabled={salvando || grupos.length === 0}
            onChange={(e) => setGrupoId(Number(e.target.value))}
          >
            {grupos.length === 0 ? (
              <option value={0}>Nenhum grupo disponível</option>
            ) : (
              grupos.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.titulo}
                </option>
              ))
            )}
          </select>
        </div>

        <div className={styles['form-group']}>
          <label htmlFor="link-titulo">Título</label>
          <input
            id="link-titulo"
            type="text"
            className={styles['form-control']}
            placeholder="Ex.: Portal SEFAZ MT"
            value={titulo}
            disabled={salvando}
            onChange={(e) => setTitulo(e.target.value)}
            autoFocus
          />
        </div>

        <div className={styles['form-group']}>
          <label htmlFor="link-url">URL</label>
          <input
            id="link-url"
            type="text"
            className={styles['form-control']}
            placeholder="https://..."
            value={url}
            disabled={salvando}
            onChange={(e) => setUrl(e.target.value)}
          />
        </div>

        <div className={styles['form-group']}>
          <label htmlFor="link-desc">Descrição curta (opcional)</label>
          <input
            id="link-desc"
            type="text"
            className={styles['form-control']}
            placeholder="Ex.: Consulta de disponibilidade e notas"
            value={descricao}
            disabled={salvando}
            onChange={(e) => setDescricao(e.target.value)}
          />
        </div>

        <label className={styles['form-check']}>
          <input
            type="checkbox"
            checked={abrirNovaAba}
            disabled={salvando}
            onChange={(e) => setAbrirNovaAba(e.target.checked)}
          />
          <span>Abrir em nova aba</span>
        </label>

        {erro && <div className={styles['form-error']}>{erro}</div>}

        <div className={styles['modal-form__footer']}>
          <button
            type="button"
            className={styles['btn-secondary']}
            disabled={salvando}
            onClick={handleFecharSeguro}
          >
            Cancelar
          </button>
          <button type="submit" className={styles['btn-submit']} disabled={salvando}>
            {salvando ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}