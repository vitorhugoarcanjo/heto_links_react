import React, { useRef } from 'react';
import { formatarMesAno } from '../../utils/nfeNfce/nfeNfceUtils';
import styles from '../../pages/PreenchimentoNfeNfcePage.module.css';

interface LancamentoDocumentosCardProps {
  serie: string;
  onChangeSerie: (valor: string) => void;
  onExcedeuSerie: () => void;
  mesAnoEmissao: string;
  onChangeMesAnoEmissao: (valor: string) => void;
  mesAnoProtocolo: string;
  onChangeMesAnoProtocolo: (valor: string) => void;
  inutilizada: boolean;
  onToggleInutilizada: (marcada: boolean) => void;
  numerosTexto: string;
  onChangeNumerosTexto: (valor: string) => void;
  onAdicionar: (e: React.FormEvent) => void;
  serieInputRef?: React.RefObject<HTMLInputElement | null>;
  disabled?: boolean;
}

function joinClasses(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export const LancamentoDocumentosCard: React.FC<LancamentoDocumentosCardProps> = ({
  serie,
  onChangeSerie,
  onExcedeuSerie,
  mesAnoEmissao,
  onChangeMesAnoEmissao,
  mesAnoProtocolo,
  onChangeMesAnoProtocolo,
  inutilizada,
  onToggleInutilizada,
  numerosTexto,
  onChangeNumerosTexto,
  onAdicionar,
  serieInputRef,
  disabled = false,
}) => {
  const localSerieRef = useRef<HTMLInputElement>(null);
  const inputSerieRef = serieInputRef ?? localSerieRef;
  const emissaoRef = useRef<HTMLInputElement>(null);
  const protocoloRef = useRef<HTMLInputElement>(null);
  const numerosRef = useRef<HTMLTextAreaElement>(null);

  function handleSerieChange(e: React.ChangeEvent<HTMLInputElement>) {
    const digitos = e.target.value.replace(/\D/g, '');
    if (digitos.length > 3) {
      onExcedeuSerie();
    }
    onChangeSerie(digitos.slice(0, 3));
  }

  function handleKeyDownCampo(
    e: React.KeyboardEvent<HTMLInputElement>,
    proximo?: HTMLElement | null,
  ) {
    if (e.key === 'Enter') {
      e.preventDefault();
      proximo?.focus();
    }
  }

  function handleKeyDownTextarea(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  }

  const bloquearDatas = disabled || inutilizada;

  return (
    <form className={styles['nfe-card']} onSubmit={onAdicionar}>
      <div className={styles['nfe-section-title']}>
        <h3>Lançar Documentos</h3>
      </div>

      <div className={styles['nfe-lancamento-grid']}>
        <div className={styles['nfe-campo-bloco']}>
          <label htmlFor="doc-serie">Série (máx. 3)</label>
          <input
            ref={inputSerieRef}
            id="doc-serie"
            type="text"
            inputMode="numeric"
            maxLength={3}
            disabled={disabled}
            className={styles['nfe-input']}
            placeholder="001"
            value={serie}
            onChange={handleSerieChange}
            onKeyDown={(e) =>
              handleKeyDownCampo(e, inutilizada ? numerosRef.current : emissaoRef.current)
            }
          />
        </div>

        <div className={styles['nfe-campo-bloco']}>
          <label htmlFor="doc-emissao">Emissão</label>
          <input
            ref={emissaoRef}
            id="doc-emissao"
            type="text"
            inputMode="numeric"
            maxLength={7}
            disabled={bloquearDatas}
            className={styles['nfe-input']}
            placeholder={inutilizada ? 'Bloqueado' : '10/2026'}
            value={inutilizada ? '' : mesAnoEmissao}
            onChange={(e) => onChangeMesAnoEmissao(formatarMesAno(e.target.value))}
            onKeyDown={(e) => handleKeyDownCampo(e, protocoloRef.current)}
          />
        </div>

        <div className={styles['nfe-campo-bloco']}>
          <div className={styles['nfe-protocolo-topo']}>
            <label htmlFor="doc-protocolo">Protocolo</label>
            <label
              htmlFor="doc-inutilizada"
              className={joinClasses(
                styles['nfe-inutilizada-tag'],
                inutilizada && styles['nfe-inutilizada-tag--ativa'],
              )}
            >
              <input
                id="doc-inutilizada"
                type="checkbox"
                checked={inutilizada}
                disabled={disabled}
                onChange={(e) => onToggleInutilizada(e.target.checked)}
              />
              <span>INUTILIZADA</span>
            </label>
          </div>
          <input
            ref={protocoloRef}
            id="doc-protocolo"
            type="text"
            inputMode="numeric"
            maxLength={7}
            disabled={bloquearDatas}
            className={styles['nfe-input']}
            placeholder={inutilizada ? 'Bloqueado' : '11/2026'}
            value={inutilizada ? '' : mesAnoProtocolo}
            onChange={(e) => onChangeMesAnoProtocolo(formatarMesAno(e.target.value))}
            onKeyDown={(e) => handleKeyDownCampo(e, numerosRef.current)}
          />
        </div>

        <div className={joinClasses(styles['nfe-campo-bloco'], styles['nfe-campo-numeros-wrap'])}>
          <label htmlFor="doc-numeros">Números (1, 4 ou 1 a 4)</label>
          <textarea
            ref={numerosRef}
            id="doc-numeros"
            rows={1}
            disabled={disabled}
            className={styles['nfe-textarea-numeros']}
            placeholder="Ex.: 1, 4 ou 1 a 4"
            value={numerosTexto}
            onChange={(e) => onChangeNumerosTexto(e.target.value)}
            onKeyDown={handleKeyDownTextarea}
          />
        </div>

        <div className={styles['nfe-btn-adicionar-wrap']}>
          <button
            type="submit"
            disabled={disabled}
            className={joinClasses(styles['nfe-btn'], styles['nfe-btn-primary'])}
          >
            + Adicionar
          </button>
        </div>
      </div>

      <span className={styles['nfe-dica-texto']}>
        <code>Enter</code> avança os campos e adiciona · <code>Shift+Enter</code> quebra linha · vírgula
        separa avulsos (<code>1, 4</code>) · <code>1 a 4</code> entra como faixa única.
      </span>
    </form>
  );
};