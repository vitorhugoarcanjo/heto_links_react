// Caminho: frontend/src/features/mascote/components/shared/tagsSuporte.ts
export interface TagSuporteInfo {
  id: string;
  nome: string;
  resumo: string;
  detalhes: string;
}

export const TAGS_SUPORTE: readonly TagSuporteInfo[] = [
  {
    id: 'fiscal',
    nome: 'fiscal',
    resumo: 'Avisos de documentos e rotinas fiscais.',
    detalhes:
      'Exibe alertas e retornos relacionados a NF-e, NFC-e, CT-e, NFS-e, inutilizações ou status de portais/serviços monitorados.',
  },
  {
    id: 'alerta',
    nome: 'alerta',
    resumo: 'Avisos importantes que pedem atenção.',
    detalhes:
      'Destaca ocorrências críticas, falhas de comunicação ou condições que podem impactar o fluxo atual.',
  },
  {
    id: 'erro',
    nome: 'erro',
    resumo: 'Falhas de execução, rede ou validação.',
    detalhes:
      'Aparece quando uma operação encontra exceção, resposta inválida ou bloqueio técnico.',
  },
  {
    id: 'sistema',
    nome: 'sistema',
    resumo: 'Eventos internos da aplicação e da unidade.',
    detalhes:
      'Informa mudanças de estado, sincronizações ou mensagens gerais emitidas pelo sistema.',
  },
  {
    id: 'suporte',
    nome: 'suporte',
    resumo: 'Dicas, respostas da IA e orientações.',
    detalhes:
      'Agrupa respostas geradas para apoio rápido, explicações e sugestões de próximos passos.',
  },
];

const STORAGE_KEY_TAGS = 'mascote_tags_ativas_v1';

export function criarTagsPadrao(): Record<string, boolean> {
  return TAGS_SUPORTE.reduce<Record<string, boolean>>((acc, tag) => {
    acc[tag.id] = true;
    return acc;
  }, {});
}

export function lerTagsAtivas(): Record<string, boolean> {
  const padrao = criarTagsPadrao();
  if (typeof window === 'undefined') return padrao;
  try {
    const bruto = window.localStorage.getItem(STORAGE_KEY_TAGS);
    if (!bruto) return padrao;
    const salvo = JSON.parse(bruto) as Record<string, unknown>;
    for (const tag of TAGS_SUPORTE) {
      if (typeof salvo[tag.id] === 'boolean') {
        padrao[tag.id] = salvo[tag.id] as boolean;
      }
    }
    return padrao;
  } catch {
    return padrao;
  }
}

export function salvarTagsAtivas(tags: Record<string, boolean>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_TAGS, JSON.stringify(tags));
  } catch {
    // Ignora falha de armazenamento em ambientes restritos
  }
}