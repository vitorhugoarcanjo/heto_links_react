// frontend\src\features\fiscal\services\nfeNfce\api.ts
import { apiDownload } from '../../../../api/client';
import type { GerarSequenciaDocxPayload } from '../../types/nfeNfce/types';

export async function baixarSequenciaDocx(
  payload: GerarSequenciaDocxPayload,
  nomeArquivo: string,
): Promise<void> {
  const blob = await apiDownload('/api/fiscal/gerar-sequencia-docx', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nomeArquivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}