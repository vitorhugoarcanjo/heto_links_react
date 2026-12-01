import { useEffect, useId, useState } from 'react';
import styles from './LoadingModal.module.css';

export interface LoadingModalProps {
  aberto: boolean;
  /** Título do modal. Ex.: "Analisando SPED Fiscal" */
  titulo?: string;
  /** Mensagem fixa. Ignorada se `etapas` for informada. */
  mensagem?: string;
  /** Mensagens que vão trocando sozinhas enquanto carrega. Ficam na última até fechar. */
  etapas?: readonly string[];
  intervaloEtapaMs?: number;
  /** Informações curtas separadas por "·". Ex.: ["3 erros na fila", "Arquivo carregado"] */
  detalhes?: readonly string[];
  /** Texto pequeno no rodapé. Ex.: "Aguarde para evitar cliques duplicados." */
  dica?: string;
}

export function LoadingModal({
  aberto,
  titulo = 'Carregando',
  mensagem,
  etapas,
  intervaloEtapaMs = 1400,
  detalhes = [],
  dica,
}: LoadingModalProps) {
  const tituloId = useId();
  const [indiceEtapa, setIndiceEtapa] = useState(0);
  const totalEtapas = etapas?.length ?? 0;

  useEffect(() => {
    if (!aberto || totalEtapas === 0) {
      setIndiceEtapa(0);
      return;
    }

    const intervaloSeguro = Math.max(200, intervaloEtapaMs);
    const timer = window.setInterval(() => {
      setIndiceEtapa((anterior) => (anterior < totalEtapas - 1 ? anterior + 1 : anterior));
    }, intervaloSeguro);

    return () => window.clearInterval(timer);
  }, [aberto, totalEtapas, intervaloEtapaMs]);

  useEffect(() => {
    if (!aberto) return;

    const overflowAnterior = document.body.style.overflow;
    const elementoAtivo =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    elementoAtivo?.blur();
    document.body.style.overflow = 'hidden';

    const bloquearTeclas = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    window.addEventListener('keydown', bloquearTeclas, true);

    return () => {
      window.removeEventListener('keydown', bloquearTeclas, true);
      document.body.style.overflow = overflowAnterior;
      elementoAtivo?.focus?.();
    };
  }, [aberto]);

  if (!aberto) return null;

  const mensagemAtual =
    etapas && etapas.length > 0
      ? etapas[Math.min(indiceEtapa, etapas.length - 1)]
      : mensagem;

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby={tituloId}
      aria-busy="true"
    >
      <div className={styles.caixa}>
        <div className={styles.spinner} aria-hidden="true" />

        <h3 id={tituloId} className={styles.titulo}>
          {titulo}
        </h3>

        {mensagemAtual && (
          <p className={styles.mensagem} aria-live="polite">
            {mensagemAtual}
          </p>
        )}

        {detalhes.length > 0 && (
          <ul className={styles.detalhes}>
            {detalhes.map((detalhe, i) => (
              <li key={`${i}-${detalhe}`}>{detalhe}</li>
            ))}
          </ul>
        )}

        <div className={styles.barra} aria-hidden="true">
          <span className={styles.barraPreenchimento} />
        </div>

        {dica && <p className={styles.dica}>{dica}</p>}
      </div>
    </div>
  );
}