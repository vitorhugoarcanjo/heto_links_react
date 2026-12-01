import { useCallback, useEffect, useRef, useState } from 'react';
import type { MascoteMensagem } from '../types/mascote';
import { ouvirMensagensMascote } from '../utils/mascoteMensagens';
import { analisarMensagem } from '../utils/mascoteReacoes';

const TAMANHO_MAXIMO_FILA = 4;

function calcularDuracao(texto: string): number {
  return Math.min(Math.max(2800 + texto.length * 55, 3200), 12000);
}

/**
 * Recebe mensagens enviadas ao mascote, mostra uma de cada vez
 * (as demais esperam numa fila curta) e devolve a que está na tela.
 */
export function useMascoteMensagens(ativo: boolean) {
  const [mensagem, setMensagem] = useState<MascoteMensagem | null>(null);

  const filaRef = useRef<MascoteMensagem[]>([]);
  const timerRef = useRef<number | null>(null);
  const idRef = useRef<number>(0);
  const exibindoRef = useRef<boolean>(false);
  const avancarRef = useRef<() => void>(() => {});

  const avancar = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const proxima = filaRef.current.shift() ?? null;
    exibindoRef.current = proxima !== null;
    setMensagem(proxima);

    if (proxima) {
      timerRef.current = window.setTimeout(() => avancarRef.current(), proxima.duracaoMs);
    }
  }, []);
  avancarRef.current = avancar;

  useEffect(() => {
    if (!ativo) {
      filaRef.current = [];
      exibindoRef.current = false;
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setMensagem(null);
      return;
    }

    return ouvirMensagensMascote((entrada) => {
      idRef.current += 1;
      const nova: MascoteMensagem = {
        id: idRef.current,
        texto: entrada.texto,
        humor: entrada.humor ?? analisarMensagem(entrada.texto),
        duracaoMs: entrada.duracaoMs ?? calcularDuracao(entrada.texto),
      };

      filaRef.current.push(nova);
      if (filaRef.current.length > TAMANHO_MAXIMO_FILA) {
        filaRef.current.shift();
      }

      if (!exibindoRef.current) {
        avancarRef.current();
      }
    });
  }, [ativo]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return { mensagem, dispensar: avancar };
}
