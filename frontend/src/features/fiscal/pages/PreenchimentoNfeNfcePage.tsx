import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LoadingModal } from '../../../components/ui/LoadingModal/LoadingModal';
import { useToast } from '../../../hooks/useToast';
import type { ModeloDocumentoFiscal } from '../../../types/navigation';
import { EmpresaModeloCard } from '../components/preenc_nfe_nfce/EmpresaModeloCard';
import { LancamentoDocumentosCard } from '../components/preenc_nfe_nfce/LancamentoDocumentosCard';
import { ListaAgrupadaCard } from '../components/preenc_nfe_nfce/ListaAgrupadaCard';
import { baixarSequenciaDocx } from '../services/nfeNfce/api';
import { CONFIG_MODELO_FISCAL, type RegistroDocItem } from '../types/nfeNfce/types';
import {
  agruparRegistrosParaWord,
  cnpjTem14Digitos,
  formatarCnpj,
  montarLinhasPayloadWord,
  normalizarChaveGrupo,
  parsearNumerosDocumento,
} from '../utils/nfeNfce/nfeNfceUtils';
import styles from './PreenchimentoNfeNfcePage.module.css';

interface PreenchimentoNfeNfcePageProps {
  modeloInicial?: ModeloDocumentoFiscal;
}

const ETAPAS_GERACAO_DOCX = [
  'Consolidando documentos e linhas...',
  'Enviando sequência ao servidor...',
  'Montando arquivo Word (.docx)...',
];

function sanitizarParteArquivo(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_');
}

export const PreenchimentoNfeNfcePage: React.FC<PreenchimentoNfeNfcePageProps> = ({
  modeloInicial = 'NF-E',
}) => {
  const { toastWarning, toastSuccess, toastError, toastInfo } = useToast();

  const [modeloDocumento, setModeloDocumento] = useState<ModeloDocumentoFiscal>(modeloInicial);
  const [nomeEmpresa, setNomeEmpresa] = useState('');
  const [cnpjEmpresa, setCnpjEmpresa] = useState('');

  const [serie, setSerie] = useState('');
  const [mesAnoEmissao, setMesAnoEmissao] = useState('');
  const [mesAnoProtocolo, setMesAnoProtocolo] = useState('');
  const [inutilizada, setInutilizada] = useState(false);
  const [numerosTexto, setNumerosTexto] = useState('');

  const [registros, setRegistros] = useState<RegistroDocItem[]>([]);
  const [ordemChaves, setOrdemChaves] = useState<string[]>([]);
  const [gerando, setGerando] = useState(false);

  const serieInputRef = useRef<HTMLInputElement | null>(null);
  const geracaoIdRef = useRef(0);
  const emExecucaoRef = useRef(false);

  function liberarGeracao() {
    emExecucaoRef.current = false;
    setGerando(false);
  }

  useEffect(() => {
    setModeloDocumento(modeloInicial);
  }, [modeloInicial]);

  useEffect(() => {
    geracaoIdRef.current += 1;
    liberarGeracao();
  }, [modeloDocumento]);

  useEffect(() => () => liberarGeracao(), []);

  const configAtual = CONFIG_MODELO_FISCAL[modeloDocumento];
  const linhasAgrupadas = useMemo(
    () => agruparRegistrosParaWord(registros, ordemChaves),
    [registros, ordemChaves],
  );

  const detalhesModal = useMemo(
    () => [
      `Modelo ${modeloDocumento}`,
      `${registros.length} doc(s)`,
      `${linhasAgrupadas.length} linha(s) Word`,
    ],
    [modeloDocumento, registros.length, linhasAgrupadas.length],
  );

  function handleToggleInutilizada(marcada: boolean) {
    setInutilizada(marcada);
    if (marcada) {
      setMesAnoEmissao('');
      setMesAnoProtocolo('');
    }
  }

  function limparCamposLancamento() {
    setSerie('');
    setMesAnoEmissao('');
    setMesAnoProtocolo('');
    setInutilizada(false);
    setNumerosTexto('');

    window.requestAnimationFrame(() => {
      serieInputRef.current?.focus();
    });
  }

  function handleAdicionar(e: React.FormEvent) {
    e.preventDefault();

    const serieLimpa = serie.trim();
    const emissaoLimpa = inutilizada ? '' : mesAnoEmissao.trim();
    const protocoloLimpa = inutilizada ? '' : mesAnoProtocolo.trim();
    const candidatos = parsearNumerosDocumento(numerosTexto);

    if (!serieLimpa) {
      toastWarning('Informe a Série (até 3 dígitos, ex.: 001).');
      return;
    }
    if (candidatos.length === 0) {
      toastWarning('Informe os números dos documentos (ex.: 1, 4 ou 1 a 4).');
      return;
    }

    const chaveAlvo = normalizarChaveGrupo(serieLimpa, emissaoLimpa, protocoloLimpa, inutilizada);
    const jaExistentes = new Set(
      registros
        .filter(
          (r) =>
            normalizarChaveGrupo(
              r.serie,
              r.mesAnoEmissao,
              r.mesAnoProtocolo,
              Boolean(r.inutilizada),
            ) === chaveAlvo,
        )
        .map((r) => r.numeroDoc.trim().toLowerCase()),
    );

    const duplicados: string[] = [];
    const novos: RegistroDocItem[] = [];
    const vistosAgora = new Set<string>();

    for (const num of candidatos) {
      const chaveNum = num.toLowerCase();
      if (jaExistentes.has(chaveNum) || vistosAgora.has(chaveNum)) {
        duplicados.push(num);
      } else {
        vistosAgora.add(chaveNum);
        novos.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${novos.length}`,
          serie: serieLimpa,
          numeroDoc: num,
          mesAnoEmissao: emissaoLimpa,
          mesAnoProtocolo: protocoloLimpa,
          inutilizada,
        });
      }
    }

    if (novos.length > 0) {
      setRegistros((prev) => [...prev, ...novos]);
      setOrdemChaves((prev) => (prev.includes(chaveAlvo) ? prev : [...prev, chaveAlvo]));
      limparCamposLancamento();
      toastSuccess(`${novos.length} item(ns) adicionado(s).`);
    }

    if (duplicados.length > 0) {
      toastWarning(`Ignorado(s) por já existir(em): ${duplicados.join(', ')}.`);
    }
  }

  function handleRemoverDocumento(id: string) {
    setRegistros((prev) => prev.filter((item) => item.id !== id));
  }

  function handleRemoverLinha(chaveGrupo: string) {
    setRegistros((prev) =>
      prev.filter(
        (item) =>
          normalizarChaveGrupo(
            item.serie,
            item.mesAnoEmissao,
            item.mesAnoProtocolo,
            Boolean(item.inutilizada),
          ) !== chaveGrupo,
      ),
    );
    setOrdemChaves((prev) => prev.filter((c) => c !== chaveGrupo));
  }

  function handleLimparTudo() {
    geracaoIdRef.current += 1;
    liberarGeracao();
    setRegistros([]);
    setOrdemChaves([]);
    toastInfo('Lista limpa.');
  }

  async function handleGerarDocx() {
    if (emExecucaoRef.current) return;

    if (!nomeEmpresa.trim()) {
      toastWarning('Informe o nome da Empresa antes de gerar o Word.');
      return;
    }
    if (!cnpjTem14Digitos(cnpjEmpresa)) {
      toastWarning('Informe um CNPJ válido com 14 dígitos antes de gerar o Word.');
      return;
    }
    if (linhasAgrupadas.length === 0) {
      toastWarning('Adicione ao menos um documento na lista antes de gerar o Word.');
      return;
    }

    const idExecucao = ++geracaoIdRef.current;
    emExecucaoRef.current = true;
    setGerando(true);

    try {
      const empresaSlug = sanitizarParteArquivo(nomeEmpresa.trim()) || 'Empresa';
      const nomeArquivo = `Sequencia_Faltante_${configAtual.sufixoArquivo}_${empresaSlug}.docx`;

      await baixarSequenciaDocx(
        {
          modelo: modeloDocumento,
          variaveis: {
            NOME_EMPRESA: nomeEmpresa.trim(),
            CNPJ_EMPRESA: formatarCnpj(cnpjEmpresa),
          },
          linhas_word: montarLinhasPayloadWord(linhasAgrupadas),
        },
        nomeArquivo,
      );
      if (idExecucao !== geracaoIdRef.current) return;
      toastSuccess(`Arquivo ${nomeArquivo} gerado com ${linhasAgrupadas.length} linha(s).`);
    } catch (err) {
      if (idExecucao !== geracaoIdRef.current) return;
      const mensagemErro =
        err instanceof Error && err.message.trim()
          ? err.message
          : 'Não foi possível gerar o arquivo .docx. Tente novamente.';
      toastError(mensagemErro);
    } finally {
      if (idExecucao === geracaoIdRef.current) {
        liberarGeracao();
      }
    }
  }

  return (
    <section className={styles['nfe-page']}>
      <LoadingModal
        aberto={gerando}
        titulo="Gerando documento Word"
        etapas={ETAPAS_GERACAO_DOCX}
        detalhes={detalhesModal}
        dica="Aguarde a conclusão do download para evitar cliques duplicados."
      />

      <header className={styles['nfe-header']}>
        <div className={styles['nfe-header-main']}>
          <h2>Preenchimento NF-e e NFC-e</h2>
          <p className={styles['nfe-subtitle']}>
            <strong>{configAtual.titulo}</strong> · Coluna:{' '}
            <strong>{configAtual.colunaSequencia}</strong>
          </p>
        </div>

        <div className={styles['nfe-stats']}>
          <div className={styles['nfe-stat-pill']}>
            <span className={styles['nfe-stat-label']}>Docs</span>
            <strong>{registros.length}</strong>
          </div>
          <div className={styles['nfe-stat-pill']}>
            <span className={styles['nfe-stat-label']}>Linhas Word</span>
            <strong>{linhasAgrupadas.length}</strong>
          </div>
          <span className={styles['nfe-modelo-pill']}>{modeloDocumento}</span>
        </div>
      </header>

      <EmpresaModeloCard
        modeloDocumento={modeloDocumento}
        onChangeModelo={setModeloDocumento}
        nomeEmpresa={nomeEmpresa}
        onChangeNomeEmpresa={setNomeEmpresa}
        cnpjEmpresa={cnpjEmpresa}
        onChangeCnpjEmpresa={setCnpjEmpresa}
      />

      <LancamentoDocumentosCard
        serieInputRef={serieInputRef}
        serie={serie}
        onChangeSerie={setSerie}
        onExcedeuSerie={() => toastWarning('A Série aceita no máximo 3 dígitos.')}
        mesAnoEmissao={mesAnoEmissao}
        onChangeMesAnoEmissao={setMesAnoEmissao}
        mesAnoProtocolo={mesAnoProtocolo}
        onChangeMesAnoProtocolo={setMesAnoProtocolo}
        inutilizada={inutilizada}
        onToggleInutilizada={handleToggleInutilizada}
        numerosTexto={numerosTexto}
        onChangeNumerosTexto={setNumerosTexto}
        onAdicionar={handleAdicionar}
      />

      <ListaAgrupadaCard
        linhasAgrupadas={linhasAgrupadas}
        temRegistros={registros.length > 0}
        gerando={gerando}
        onRemoverDocumento={handleRemoverDocumento}
        onRemoverLinha={handleRemoverLinha}
        onReordenarLinhas={setOrdemChaves}
        onLimparTudo={handleLimparTudo}
        onGerarDocx={handleGerarDocx}
      />
    </section>
  );
};