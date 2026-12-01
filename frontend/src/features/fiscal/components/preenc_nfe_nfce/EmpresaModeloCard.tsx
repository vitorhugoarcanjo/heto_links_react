import React, { useRef } from 'react';
import type { ModeloDocumentoFiscal } from '../../../../types/navigation';
import { formatarCnpj, formatarNomeEmpresa } from '../../utils/nfeNfce/nfeNfceUtils';
import styles from '../../pages/PreenchimentoNfeNfcePage.module.css';

interface EmpresaModeloCardProps {
  modeloDocumento: ModeloDocumentoFiscal;
  onChangeModelo: (modelo: ModeloDocumentoFiscal) => void;
  nomeEmpresa: string;
  onChangeNomeEmpresa: (valor: string) => void;
  cnpjEmpresa: string;
  onChangeCnpjEmpresa: (valor: string) => void;
  serieInputRef?: React.RefObject<HTMLInputElement | null>;
}

function joinClasses(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export const EmpresaModeloCard: React.FC<EmpresaModeloCardProps> = ({
  modeloDocumento,
  onChangeModelo,
  nomeEmpresa,
  onChangeNomeEmpresa,
  cnpjEmpresa,
  onChangeCnpjEmpresa,
  serieInputRef,
}) => {
  const cnpjRef = useRef<HTMLInputElement>(null);

  function handleKeyDownEmpresa(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      cnpjRef.current?.focus();
    }
  }

  function handleKeyDownCnpj(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (serieInputRef?.current) {
        serieInputRef.current.focus();
      } else {
        const campoSerie = document.getElementById('doc-serie') as HTMLInputElement | null;
        campoSerie?.focus();
      }
    }
  }

  return (
    <div className={styles['nfe-card']}>
      <div className={styles['nfe-section-title']}>
        <h3>Empresa e Modelo</h3>
        <div className={styles['nfe-actions']}>
          <button
            type="button"
            aria-pressed={modeloDocumento === 'NF-E'}
            className={joinClasses(
              styles['nfe-btn'],
              styles['nfe-btn-sm'],
              modeloDocumento === 'NF-E' && styles['nfe-btn-primary'],
            )}
            onClick={() => onChangeModelo('NF-E')}
          >
            NF-E
          </button>
          <button
            type="button"
            aria-pressed={modeloDocumento === 'NFC-E'}
            className={joinClasses(
              styles['nfe-btn'],
              styles['nfe-btn-sm'],
              modeloDocumento === 'NFC-E' && styles['nfe-btn-primary'],
            )}
            onClick={() => onChangeModelo('NFC-E')}
          >
            NFC-E
          </button>
        </div>
      </div>

      <div className={styles['nfe-grid-2']}>
        <div className={styles['nfe-form-group']}>
          <label htmlFor="empresa-nome">Razão Social / Nome da Empresa</label>
          <input
            id="empresa-nome"
            type="text"
            className={styles['nfe-input']}
            placeholder="Ex.: Empresa Exemplo Ltda"
            value={nomeEmpresa}
            onChange={(e) => onChangeNomeEmpresa(formatarNomeEmpresa(e.target.value))}
            onKeyDown={handleKeyDownEmpresa}
          />
        </div>

        <div className={styles['nfe-form-group']}>
          <label htmlFor="empresa-cnpj">CNPJ</label>
          <input
            ref={cnpjRef}
            id="empresa-cnpj"
            type="text"
            inputMode="numeric"
            maxLength={18}
            className={styles['nfe-input']}
            placeholder="00.000.000/0000-00"
            value={cnpjEmpresa}
            onChange={(e) => onChangeCnpjEmpresa(formatarCnpj(e.target.value))}
            onKeyDown={handleKeyDownCnpj}
          />
        </div>
      </div>
    </div>
  );
};