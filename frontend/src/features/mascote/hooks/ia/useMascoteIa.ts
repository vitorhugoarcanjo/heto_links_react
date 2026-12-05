// Caminho: frontend/src/features/mascote/hooks/ia/useMascoteIa.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  MascoteCategoriaEvento,
  MascoteHumor,
  MascotePersonagemId,
  MascotePrioridade,
} from '../../types/mascote';
import {
  buscarFrasesMascoteIa,
  consultarMascoteIa,
} from '../../services/mascoteApi';
import { obterDefinicaoPersonagem } from '../../personagens/registroPersonagens';
import { enviarMensagemMascote } from '../../utils/mascoteMensagens';

export interface DispararFalaIaParams {
  evento: string;
  categoria?: MascoteCategoriaEvento;
  humor?: MascoteHumor;
  prioridade?: MascotePrioridade;
  duracaoMs?: number;
  chaveDeduplicacao?: string;
  cooldownMs?: number;
  contexto?: Record<string, unknown>;
}

export interface UseMascoteIaOptions {
  ativo: boolean;
  personagem: MascotePersonagemId;
  formaAtual?: string;
  categoriaPadrao?: MascoteCategoriaEvento;
  baseUrl?: string;
  onLoteSincronizado?: () => void;
}

/** Alterna entre os humores do personagem para ele não repetir sempre a mesma animação */
function sortearHumor(
  preferidos: readonly MascoteHumor[],
  anterior: MascoteHumor | null
): MascoteHumor {
  const opcoes = preferidos.filter((h) => h !== anterior);
  const lista = opcoes.length > 0 ? opcoes : preferidos;
  return lista[Math.floor(Math.random() * lista.length)] ?? 'feliz';
}

export function useMascoteIa({
  ativo,
  personagem,
  formaAtual,
  categoriaPadrao = 'sistema',
  baseUrl = 'http://127.0.0.1:5000',
  onLoteSincronizado,
}: UseMascoteIaOptions) {
  const [carregandoIa, setCarregandoIa] = useState(false);
  const cacheFrasesRef = useRef<string[]>([]);
  const indiceFraseRef = useRef<number>(0);
  const montadoRef = useRef<boolean>(true);
  const ultimoHumorRef = useRef<MascoteHumor | null>(null);
  const onLoteSincronizadoRef = useRef<(() => void) | undefined>(onLoteSincronizado);
  onLoteSincronizadoRef.current = onLoteSincronizado;

  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!ativo) {
      cacheFrasesRef.current = [];
      indiceFraseRef.current = 0;
      return;
    }
    let cancelado = false;

    void buscarFrasesMascoteIa(
      {
        personagem,
        forma: formaAtual,
        categoria: categoriaPadrao,
        quantidade: 12,
      },
      baseUrl
    ).then((frases) => {
      if (cancelado || !montadoRef.current || frases.length === 0) return;
      cacheFrasesRef.current = frases;
      indiceFraseRef.current = 0;
      onLoteSincronizadoRef.current?.();
    });

    return () => {
      cancelado = true;
    };
  }, [ativo, personagem, formaAtual, categoriaPadrao, baseUrl]);

  const falarComIa = useCallback(
    async ({
      evento,
      categoria = categoriaPadrao,
      humor,
      prioridade = 'normal',
      duracaoMs = 5500,
      chaveDeduplicacao,
      cooldownMs,
      contexto,
    }: DispararFalaIaParams): Promise<string | undefined> => {
      if (!ativo || !montadoRef.current) return undefined;

      const definicao = obterDefinicaoPersonagem(personagem);
      const humorPadrao: MascoteHumor =
        humor ?? sortearHumor(definicao.humoresPreferidos, ultimoHumorRef.current);
      ultimoHumorRef.current = humorPadrao;

      if (montadoRef.current) setCarregandoIa(true);

      try {
        const resposta = await consultarMascoteIa(
          {
            personagem,
            forma: formaAtual,
            humor: humorPadrao,
            categoria,
            evento,
            prioridade,
            contexto: {
              ...contexto,
              estiloIa: definicao.estiloIa,
              humoresPreferidos: definicao.humoresPreferidos,
            },
          },
          baseUrl
        );

        if (!ativo || !montadoRef.current) return undefined;

        if (resposta?.texto) {
          const veioDeIa =
            resposta.origem !== 'fallback' &&
            resposta.origem !== 'fallback_local';
          const humorFinal = resposta.humor ?? humorPadrao;
          ultimoHumorRef.current = humorFinal;
          enviarMensagemMascote({
            texto: resposta.texto,
            humor: humorFinal,
            tag: resposta.tag ?? categoria,
            origem: veioDeIa ? 'ia' : 'sistema',
            ia: veioDeIa,
            duracaoMs,
            prioridade,
            chaveDeduplicacao,
            cooldownMs,
          });
          return resposta.texto;
        }

        const frasesCache = cacheFrasesRef.current;
        if (frasesCache.length > 0) {
          const frase = frasesCache[indiceFraseRef.current % frasesCache.length];
          indiceFraseRef.current += 1;
          enviarMensagemMascote({
            texto: frase,
            humor: humorPadrao,
            tag: categoria,
            origem: 'ia',
            ia: true,
            duracaoMs,
            prioridade,
            chaveDeduplicacao,
            cooldownMs,
          });
          return frase;
        }

        const bordao =
          definicao.bordoes[
            indiceFraseRef.current % Math.max(1, definicao.bordoes.length)
          ] ?? `${definicao.nome} na escuta.`;
        indiceFraseRef.current += 1;
        enviarMensagemMascote({
          texto: bordao,
          humor: humorPadrao,
          tag: categoria,
          duracaoMs,
          prioridade,
          chaveDeduplicacao,
          cooldownMs,
        });
        return bordao;
      } finally {
        if (montadoRef.current) setCarregandoIa(false);
      }
    },
    [ativo, baseUrl, categoriaPadrao, formaAtual, personagem]
  );

  return {
    falarComIa,
    perguntarIa: falarComIa,
    carregandoIa,
  };
}