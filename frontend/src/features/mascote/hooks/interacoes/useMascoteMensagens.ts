// frontend/src/features/mascote/hooks/interacoes/useMascoteMensagens.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MascoteMensagem, MascotePrioridade } from '../../types/mascote';
import { ouvirMensagensMascote } from '../../utils/mascoteMensagens';
import { analisarMensagem } from '../../utils/mascoteReacoes';

const TAMANHO_MAXIMO_FILA = 6;
const COOLDOWN_PADRAO_MS = 15000;
const LIMITE_CHAVES_COOLDOWN = 200;

const PESO_PRIORIDADE: Record<MascotePrioridade, number> = {
  baixa: 0,
  normal: 1,
  alta: 2,
  critica: 3,
};

function calcularDuracao(texto: string): number {
  return Math.min(Math.max(3000 + texto.length * 55, 3400), 14000);
}

function limparCooldownsExpirados(
  mapa: Map<string, number>,
  agora: number
): void {
  if (mapa.size <= LIMITE_CHAVES_COOLDOWN) return;
  for (const [chave, timestamp] of mapa.entries()) {
    if (agora - timestamp > 3_600_000) {
      mapa.delete(chave);
    }
  }
}

export function useMascoteMensagens(ativo: boolean) {
  const [mensagem, setMensagem] = useState<MascoteMensagem | null>(null);
  const [pausado, setPausado] = useState<boolean>(false);

  const filaRef = useRef<MascoteMensagem[]>([]);
  const timerRef = useRef<number | null>(null);
  const idRef = useRef<number>(0);
  const exibindoRef = useRef<boolean>(false);
  const mensagemAtualRef = useRef<MascoteMensagem | null>(null);
  const pausadoRef = useRef<boolean>(false);
  const restanteMsRef = useRef<number>(0);
  const inicioExibicaoRef = useRef<number>(0);
  const cooldownsRef = useRef<Map<string, number>>(new Map());
  const avancarRef = useRef<() => void>(() => {});

  pausadoRef.current = pausado;
  mensagemAtualRef.current = mensagem;

  const limparTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const agendarTimer = useCallback(
    (ms: number) => {
      limparTimer();
      inicioExibicaoRef.current = Date.now();
      restanteMsRef.current = ms;
      timerRef.current = window.setTimeout(() => {
        avancarRef.current();
      }, ms);
    },
    [limparTimer]
  );

  const avancar = useCallback(() => {
    limparTimer();
    restanteMsRef.current = 0;

    filaRef.current.sort(
      (a, b) => PESO_PRIORIDADE[b.prioridade] - PESO_PRIORIDADE[a.prioridade]
    );
    const proxima = filaRef.current.shift() ?? null;
    exibindoRef.current = proxima !== null;
    setMensagem(proxima);

    if (proxima && !pausadoRef.current) {
      agendarTimer(proxima.duracaoMs);
    } else if (proxima) {
      restanteMsRef.current = proxima.duracaoMs;
    }
  }, [agendarTimer, limparTimer]);

  avancarRef.current = avancar;

  const pausarTimer = useCallback(() => {
    if (pausadoRef.current) return;
    pausadoRef.current = true;
    setPausado(true);
    if (timerRef.current !== null && inicioExibicaoRef.current > 0) {
      const decorrido = Date.now() - inicioExibicaoRef.current;
      restanteMsRef.current = Math.max(1000, restanteMsRef.current - decorrido);
      limparTimer();
    }
  }, [limparTimer]);

  const retomarTimer = useCallback(() => {
    if (!pausadoRef.current) return;
    pausadoRef.current = false;
    setPausado(false);
    if (exibindoRef.current) {
      const alvoMs = restanteMsRef.current > 0 ? restanteMsRef.current : 3500;
      agendarTimer(alvoMs);
    }
  }, [agendarTimer]);

  useEffect(() => {
    if (!ativo) {
      filaRef.current = [];
      exibindoRef.current = false;
      pausadoRef.current = false;
      setPausado(false);
      limparTimer();
      setMensagem(null);
      return;
    }

    return ouvirMensagensMascote((entrada) => {
      const textoLimpo = entrada.texto?.trim();
      if (!textoLimpo) return;

      const agora = Date.now();
      limparCooldownsExpirados(cooldownsRef.current, agora);

      const chave =
        entrada.chaveDeduplicacao?.trim() || `texto:${textoLimpo.toLowerCase()}`;
      const cooldownMs = entrada.cooldownMs ?? COOLDOWN_PADRAO_MS;
      const ultimoUso = cooldownsRef.current.get(chave) ?? 0;
      if (cooldownMs > 0 && agora - ultimoUso < cooldownMs) {
        return;
      }
      cooldownsRef.current.set(chave, agora);

      idRef.current += 1;
      const prioridade: MascotePrioridade = entrada.prioridade ?? 'normal';
      const nova: MascoteMensagem = {
        ...entrada,
        id: idRef.current,
        texto: textoLimpo,
        humor: entrada.humor ?? analisarMensagem(textoLimpo),
        duracaoMs: entrada.duracaoMs ?? calcularDuracao(textoLimpo),
        prioridade,
        chaveDeduplicacao: entrada.chaveDeduplicacao,
        url: entrada.url,
        rotuloLink: entrada.rotuloLink,
      };

      const atual = mensagemAtualRef.current;
      if (
        exibindoRef.current &&
        atual &&
        PESO_PRIORIDADE[prioridade] > PESO_PRIORIDADE[atual.prioridade]
      ) {
        filaRef.current.unshift(atual);
        filaRef.current.unshift(nova);
        if (filaRef.current.length > TAMANHO_MAXIMO_FILA) {
          filaRef.current.splice(TAMANHO_MAXIMO_FILA);
        }
        avancarRef.current();
        return;
      }

      filaRef.current.push(nova);
      filaRef.current.sort(
        (a, b) => PESO_PRIORIDADE[b.prioridade] - PESO_PRIORIDADE[a.prioridade]
      );
      if (filaRef.current.length > TAMANHO_MAXIMO_FILA) {
        filaRef.current.pop();
      }

      if (!exibindoRef.current) {
        avancarRef.current();
      }
    });
  }, [ativo, limparTimer]);

  useEffect(() => {
    return () => {
      limparTimer();
    };
  }, [limparTimer]);

  return { mensagem, dispensar: avancar, pausarTimer, retomarTimer, pausado };
}