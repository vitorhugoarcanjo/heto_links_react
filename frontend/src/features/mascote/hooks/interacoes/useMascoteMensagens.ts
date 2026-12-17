// frontend/src/features/mascote/hooks/interacoes/useMascoteMensagens.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  MascoteMensagem,
  MascoteMensagemEntrada,
  MascoteModoBalao,
  MascotePrioridade,
} from '../../types/mascote';
import { ouvirMensagensMascote } from '../../utils/mascoteMensagens';
import { analisarMensagem } from '../../utils/mascoteReacoes';

const TAMANHO_MAXIMO_FILA = 6;
const COOLDOWN_PADRAO_MS = 12000;
const LIMITE_CHAVES_COOLDOWN = 200;

const PESO_PRIORIDADE: Record<MascotePrioridade, number> = {
  baixa: 0,
  normal: 1,
  alta: 2,
  critica: 3,
};

const TERMOS_RUIDO_ROTINA = [
  'ambiente',
  'rotina',
  'idle',
  'digitando',
  'dormindo',
  'morgado',
  'standby',
];

function ehMensagemRelevanteParaBalao(entrada: MascoteMensagemEntrada): boolean {
  const prioridade = entrada.prioridade ?? 'normal';
  if (prioridade === 'alta' || prioridade === 'critica') {
    return true;
  }

  if (entrada.url) {
    return true;
  }

  if (entrada.origem === 'usuario' || entrada.origem === 'ia' || entrada.ia) {
    return true;
  }

  const tag = (entrada.tag ?? '').toLowerCase();
  if (TERMOS_RUIDO_ROTINA.some((termo) => tag.includes(termo))) {
    return false;
  }

  if (
    tag.includes('alerta') ||
    tag.includes('fiscal') ||
    tag.includes('erro') ||
    tag.includes('aviso') ||
    tag.includes('sistema') ||
    tag.includes('suporte')
  ) {
    return true;
  }

  return entrada.origem === 'sistema' || entrada.origem === undefined;
}

function calcularDuracaoInteligente(
  entrada: MascoteMensagemEntrada,
  texto: string,
  prioridade: MascotePrioridade
): number {
  if (typeof entrada.duracaoMs === 'number' && Number.isFinite(entrada.duracaoMs)) {
    return entrada.duracaoMs;
  }

  const temConteudoRico = Boolean(
    entrada.url || entrada.origem === 'ia' || entrada.ia
  );

  if (prioridade === 'baixa') {
    return Math.min(Math.max(2000 + texto.length * 25, 2200), 3600);
  }

  if (prioridade === 'normal' && !temConteudoRico) {
    return Math.min(Math.max(2400 + texto.length * 32, 2600), 4800);
  }

  const extraLeitura = temConteudoRico ? 1600 : 0;
  const baseMinima = prioridade === 'critica' ? 5200 : 4000;
  return Math.min(
    Math.max(baseMinima + texto.length * 45 + extraLeitura, baseMinima),
    12000
  );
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

function ordenarPorPrioridade(lista: MascoteMensagem[]): void {
  lista.sort(
    (a, b) => PESO_PRIORIDADE[b.prioridade] - PESO_PRIORIDADE[a.prioridade]
  );
}

export function useMascoteMensagens(
  ativo: boolean,
  modoBalao: MascoteModoBalao = 'inteligente'
) {
  const [mensagem, setMensagem] = useState<MascoteMensagem | null>(null);
  const [pausado, setPausado] = useState<boolean>(false);

  const filaRef = useRef<MascoteMensagem[]>([]);
  const timerRef = useRef<number | null>(null);
  const idRef = useRef<number>(0);
  const exibindoRef = useRef<boolean>(false);
  const mensagemAtualRef = useRef<MascoteMensagem | null>(null);
  const pausadoRef = useRef<boolean>(false);
  const modoBalaoRef = useRef<MascoteModoBalao>(modoBalao);
  const restanteMsRef = useRef<number>(0);
  const inicioExibicaoRef = useRef<number>(0);
  const cooldownsRef = useRef(new Map<string, number>());
  const avancarRef = useRef<() => void>(() => {});

  useEffect(() => {
    modoBalaoRef.current = modoBalao;
  }, [modoBalao]);

  useEffect(() => {
    pausadoRef.current = pausado;
  }, [pausado]);

  useEffect(() => {
    mensagemAtualRef.current = mensagem;
  }, [mensagem]);

  const limparTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const agendarTimer = useCallback(
    (ms: number) => {
      limparTimer();
      if (modoBalaoRef.current === 'fixo') {
        restanteMsRef.current = ms;
        return;
      }
      inicioExibicaoRef.current = Date.now();
      restanteMsRef.current = ms;
      timerRef.current = window.setTimeout(() => {
        avancarRef.current();
      }, ms);
    },
    [limparTimer]
  );

  useEffect(() => {
    if (!ativo || !mensagemAtualRef.current) return;
    if (modoBalao === 'fixo') {
      limparTimer();
    } else if (!pausadoRef.current) {
      const alvoMs =
        restanteMsRef.current > 0
          ? restanteMsRef.current
          : mensagemAtualRef.current.duracaoMs;
      agendarTimer(alvoMs);
    }
  }, [agendarTimer, ativo, limparTimer, modoBalao]);

  const avancar = useCallback(() => {
    limparTimer();
    restanteMsRef.current = 0;
    // O balão que estava sob o mouse sumiu e o "mouseleave" pode não disparar
    pausadoRef.current = false;
    setPausado(false);

    ordenarPorPrioridade(filaRef.current);
    const proxima = filaRef.current.shift() ?? null;
    exibindoRef.current = proxima !== null;
    mensagemAtualRef.current = proxima;
    setMensagem(proxima);

    if (proxima && modoBalaoRef.current !== 'fixo' && !pausadoRef.current) {
      agendarTimer(proxima.duracaoMs);
    } else if (proxima) {
      restanteMsRef.current = proxima.duracaoMs;
    }
  }, [agendarTimer, limparTimer]);

  useEffect(() => {
    avancarRef.current = avancar;
  }, [avancar]);

  const pausarTimer = useCallback(() => {
    if (pausadoRef.current) return;
    pausadoRef.current = true;
    setPausado(true);
    if (
      modoBalaoRef.current !== 'fixo' &&
      timerRef.current !== null &&
      inicioExibicaoRef.current > 0
    ) {
      const decorrido = Date.now() - inicioExibicaoRef.current;
      restanteMsRef.current = Math.max(1000, restanteMsRef.current - decorrido);
      limparTimer();
    }
  }, [limparTimer]);

  const retomarTimer = useCallback(() => {
    if (!pausadoRef.current) return;
    pausadoRef.current = false;
    setPausado(false);
    if (exibindoRef.current && modoBalaoRef.current !== 'fixo') {
      const alvoMs = restanteMsRef.current > 0 ? restanteMsRef.current : 3200;
      agendarTimer(alvoMs);
    }
  }, [agendarTimer]);

  useEffect(() => {
    if (!ativo) {
      filaRef.current = [];
      exibindoRef.current = false;
      pausadoRef.current = false;
      mensagemAtualRef.current = null;
      setPausado(false);
      limparTimer();
      setMensagem(null);
      return;
    }

    return ouvirMensagensMascote((entrada) => {
      const textoLimpo = entrada.texto?.trim();
      if (!textoLimpo) return;
      if (!ehMensagemRelevanteParaBalao(entrada)) return;

      const agora = Date.now();
      limparCooldownsExpirados(cooldownsRef.current, agora);

      const chave =
        entrada.chaveDeduplicacao?.trim() || `texto:${textoLimpo.toLowerCase()}`;
      const cooldownMs = entrada.cooldownMs ?? COOLDOWN_PADRAO_MS;
      const ultimoUso = cooldownsRef.current.get(chave) ?? 0;
      if (cooldownMs > 0 && agora - ultimoUso < cooldownMs) {
        return;
      }

      const jaNaFila = filaRef.current.some(
        (item) => item.texto.toLowerCase() === textoLimpo.toLowerCase()
      );
      if (jaNaFila) return;

      cooldownsRef.current.set(chave, agora);

      idRef.current += 1;
      const prioridade: MascotePrioridade = entrada.prioridade ?? 'normal';
      const nova: MascoteMensagem = {
        ...entrada,
        id: idRef.current,
        texto: textoLimpo,
        humor: entrada.humor ?? analisarMensagem(textoLimpo),
        duracaoMs: calcularDuracaoInteligente(entrada, textoLimpo, prioridade),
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
      ordenarPorPrioridade(filaRef.current);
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

  return {
    mensagem,
    dispensar: avancar,
    pausarTimer,
    retomarTimer,
    pausado,
    modoBalao,
  };
}