import { useCallback, useEffect, useRef } from 'react';
import { buscarFrasesMascoteIa } from '../../services/mascoteApi';
import type { MascoteHumor, MascotePersonagemId } from '../../types/mascote';

const COOLDOWN_VARIAR_FRASE_MS = 1800;

interface UseFilaFrasesParams {
  ativo: boolean;
  personagem: MascotePersonagemId;
  formaId?: string;
  humorTeclado: MascoteHumor;
  humorAtual: MascoteHumor;
  baseUrl: string;
}

export function useFilaFrasesMascote({
  ativo,
  personagem,
  formaId,
  humorTeclado,
  humorAtual,
  baseUrl,
}: UseFilaFrasesParams) {
  const ultimoVariarRef = useRef(0);
  const filaRef = useRef<string[]>([]);
  const usadasRef = useRef<Set<string>>(new Set());
  const buscandoRef = useRef(false);
  const escopoAnteriorRef = useRef('');
  const humorAnteriorRef = useRef<MascoteHumor | null>(null);

  const recarregarFila = useCallback(
    async (humorAlvo: MascoteHumor, forcarRefresh = false): Promise<string[]> => {
      if (!ativo || buscandoRef.current) return [];
      buscandoRef.current = true;
      try {
        const frases = await buscarFrasesMascoteIa(
          {
            personagem,
            forma: formaId ?? 'padrao',
            humor: humorAlvo,
            categoria: 'suporte',
            quantidade: 10,
            refresh: forcarRefresh,
          },
          baseUrl
        );
        const chaveEscopo = `${personagem}:${formaId ?? 'padrao'}:${humorAlvo}`;
        const novas: string[] = [];
        for (const f of frases) {
          const limpo = f.trim();
          if (!limpo) continue;
          const marker = `${chaveEscopo}:${limpo.toLowerCase()}`;
          if (!usadasRef.current.has(marker) && !filaRef.current.includes(limpo)) {
            novas.push(limpo);
          }
        }
        if (novas.length > 0) {
          filaRef.current = [...filaRef.current, ...novas].slice(0, 30);
        }
        return novas;
      } catch {
        return [];
      } finally {
        buscandoRef.current = false;
      }
    },
    [ativo, baseUrl, formaId, personagem]
  );

  const variarFrase = useCallback(
    (ignorarCooldown = false) => {
      const agora = Date.now();
      if (!ignorarCooldown && agora - ultimoVariarRef.current < COOLDOWN_VARIAR_FRASE_MS) {
        return;
      }
      ultimoVariarRef.current = agora;
      if (filaRef.current.length <= 2) {
        void recarregarFila(humorAtual, false);
      }
    },
    [humorAtual, recarregarFila]
  );

  useEffect(() => {
    if (!ativo) return;
    const escopoAtual = `${personagem}:${formaId ?? 'padrao'}`;
    const mudouEscopo = escopoAnteriorRef.current !== escopoAtual;
    const mudouHumor = humorAnteriorRef.current !== humorTeclado;

    escopoAnteriorRef.current = escopoAtual;
    humorAnteriorRef.current = humorTeclado;

    if (mudouEscopo) {
      filaRef.current = [];
    } else if (mudouHumor) {
      void recarregarFila(humorTeclado, false);
    }
  }, [ativo, formaId, humorTeclado, personagem, recarregarFila]);

  return { variarFrase, recarregarFila };
}