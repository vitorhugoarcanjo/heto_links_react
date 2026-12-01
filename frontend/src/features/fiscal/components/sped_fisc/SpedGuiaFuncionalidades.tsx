import React, { useState } from 'react';
import styles from '../../pages/SpedFiscalPage.module.css';

interface TopicoGuia {
  titulo: string;
  quandoUsar: string;
  oQueFaz: string;
}

const TOPICOS_GUIA: TopicoGuia[] = [
  {
    titulo: '1. Arquivo .txt e Erros do PVA',
    quandoUsar: 'Sempre que for analisar um arquivo SPED Fiscal gerado pelo sistema.',
    oQueFaz:
      'Recebe o .txt e os erros do PVA (ou faz varredura se você deixar os erros em branco). Com o filtro de Registro/Chave/ID, foca na nota ou linha problemática.',
  },
  {
    titulo: '2. Resultado do Diagnóstico e .txt Corrigido',
    quandoUsar: 'Logo após clicar em "Analisar SPED com IA".',
    oQueFaz:
      'Explica o problema, indica onde olhar na nota e nos campos de Cabeçalho ou Itens, permite editar a linha sugerida e baixar um novo .txt com as correções marcadas para testar no PVA.',
  },
  {
    titulo: '3. Dicionário de Campos (SQLite)',
    quandoUsar: 'Para calibrar quais colunas do sistema ajudam a IA a achar os dados corretos.',
    oQueFaz:
      'Permite marcar "Usar na IA", agrupar por categoria e descrever o que cada campo guarda (ex.: chave de acesso, ID do movimento, CFOP, CST). Salva direto no SQLite.',
  },
  {
    titulo: '4. Importar Lista de Colunas (JSON)',
    quandoUsar: 'Quando quiser carregar ou atualizar em lote as colunas de MOVIMENTOS e MOVIMENTOS_ITENS.',
    oQueFaz:
      'Atualiza a lista de campos armazenada no SQLite a partir do JSON exportado.',
  },
];

function joinClasses(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export const SpedGuiaFuncionalidades: React.FC = () => {
  const [aberto, setAberto] = useState(false);

  return (
    <div className={joinClasses(styles['sped-card'], styles['sped-guia-card'])}>
      <div className={styles['sped-section-title']}>
        <div>
          <h3>Como este módulo funciona (Guia Rápido)</h3>
          <p className={styles['sped-hint']}>
            Resumo direto de cada bloco da tela para consulta rápida ou apresentação para a equipe.
          </p>
        </div>
        <button
          type="button"
          className={styles['sped-btn']}
          aria-expanded={aberto}
          onClick={() => setAberto((v) => !v)}
        >
          {aberto ? 'Esconder guia' : 'Ver como funciona'}
        </button>
      </div>

      {aberto && (
        <div className={styles['sped-guia-grid']}>
          {TOPICOS_GUIA.map((topico) => (
            <div key={topico.titulo} className={styles['sped-guia-item']}>
              <strong>{topico.titulo}</strong>
              <p className={styles['sped-resultado-texto']}>
                <span className={styles['sped-mini-label']}>Quando usar:</span>
                {topico.quandoUsar}
              </p>
              <p className={styles['sped-resultado-texto']}>
                <span className={styles['sped-mini-label']}>O que faz:</span>
                {topico.oQueFaz}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};