import { apiDownload } from '../../../../api/client';

export interface CorrecaoPayload {
  /** Número para itens da IA; texto (ex.: "varredura-9") para as correções automáticas. */
  indice: number | string;
  linha_original: string;
  linha_nova: string;
  numero_linha?: number | null;
  origem?: 'ia' | 'varredura';
}

export async function baixarTxtCorrigido(
  conteudoTxt: string,
  correcoes: CorrecaoPayload[],
  nomeArquivo = 'sped_corrigido.txt',
): Promise<void> {
  const nomeFinal = nomeArquivo.trim() || 'sped_corrigido.txt';

  const blob = await apiDownload('/api/sped_fiscal/gerar_txt', {
    method: 'POST',
    body: JSON.stringify({
      conteudo_txt: conteudoTxt,
      correcoes,
      nome_arquivo: nomeFinal,
    }),
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeFinal;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}