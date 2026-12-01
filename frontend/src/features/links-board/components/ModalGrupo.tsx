import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Modal } from '../../../components/ui/Modal/Modal';
import type { GrupoLinks, GrupoPayload } from '../types';
import styles from './ModalForm.module.css';

interface ModalGrupoProps {
  aberto: boolean;
  grupoEmEdicao: GrupoLinks | null;
  onFechar: () => void;
  onSalvar: (payload: GrupoPayload, grupoId?: number) => Promise<void>;
}

const COR_PADRAO_GRUPO = '#38bdf8';

export function ModalGrupo({
  aberto,
  grupoEmEdicao,
  onFechar,
  onSalvar,
}: ModalGrupoProps) {
  const mountedRef = useRef(true);
  const [titulo, setTitulo] = useState('');
  const [corTopo, setCorTopo] = useState(COR_PADRAO_GRUPO);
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
    if (grupoEmEdicao) {
      setTitulo(grupoEmEdicao.titulo);
      setCorTopo(grupoEmEdicao.cor_topo || COR_PADRAO_GRUPO);
    } else {
      setTitulo('');
      setCorTopo(COR_PADRAO_GRUPO);
    }
  }, [aberto, grupoEmEdicao]);

  const handleFecharSeguro = () => {
    if (salvando) return;
    onFechar();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);

    const tituloLimpo = titulo.trim();
    if (!tituloLimpo) {
      setErro('Informe o nome do grupo.');
      return;
    }

    setSalvando(true);
    try {
      await onSalvar(
        {
          titulo: tituloLimpo,
          cor_topo: corTopo,
          ...(grupoEmEdicao ? { ordem: grupoEmEdicao.ordem } : {}),
        },
        grupoEmEdicao?.id,
      );
      if (!mountedRef.current) return;
      onFechar();
    } catch (err) {
      if (!mountedRef.current) return;
      setErro(err instanceof Error ? err.message : 'Erro ao salvar grupo.');
    } finally {
      if (mountedRef.current) {
        setSalvando(false);
      }
    }
  };

  return (
    <Modal
      aberto={aberto}
      titulo={grupoEmEdicao ? 'Editar Grupo' : 'Novo Grupo'}
      onFechar={handleFecharSeguro}
    >
      <form className={styles['modal-form']} onSubmit={handleSubmit}>
        <div className={styles['form-group']}>
          <label htmlFor="grupo-titulo">Nome do Grupo</label>
          <input
            id="grupo-titulo"
            type="text"
            className={styles['form-control']}
            placeholder="Ex.: PORTAIS PREFEITURA"
            value={titulo}
            disabled={salvando}
            onChange={(e) => setTitulo(e.target.value)}
            autoFocus
          />
        </div>

        <div className={styles['form-group']}>
          <label htmlFor="grupo-cor">Cor de destaque da coluna</label>
          <div className={styles['form-color-row']}>
            <input
              id="grupo-cor"
              type="color"
              className={styles['form-color-input']}
              value={corTopo}
              disabled={salvando}
              onChange={(e) => setCorTopo(e.target.value)}
            />
            <span className={styles['form-color-hex']}>{corTopo.toUpperCase()}</span>
          </div>
        </div>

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