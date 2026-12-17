// Caminho: frontend/src/features/mascote/components/core/hooks/useMascoteEstado.ts
import { useMemo } from 'react';
import type {
  MascoteAnimacaoAbstrata,
  MascoteEstado,
  MascoteHumor,
  MascoteIaContexto,
  MascoteOlhar,
} from '../tipos/MascoteEstado';

export interface UseMascoteEstadoParams {
  personagemId?: string;
  humor: MascoteHumor;
  falando?: boolean;
  olhar: MascoteOlhar;
  forma?: string;
  energia?: number;
  iaContexto?: MascoteIaContexto;
}

export function mapearHumorParaAnimacao(
  humor: MascoteHumor,
  falando: boolean
): MascoteAnimacaoAbstrata {
  if (falando) return 'falando';

  switch (humor) {
    case 'feliz':
      return 'alegre';
    case 'animado':
      return 'animado';
    case 'clicado':
      return 'atento';
    case 'surpreso':
    case 'susto':
      return 'surpresa';
    case 'bravo':
    case 'doidao':
      return 'irritado';
    case 'morgado':
    case 'triste':
      return 'cansado';
    case 'dormindo':
      return 'dormindo';
    case 'tonto':
    case 'zonzo':
      return 'tonto';
    case 'pensando':
      return 'pensando';
    case 'digitando':
    default:
      return 'digitando';
  }
}

function limitarEixo(valor: number): number {
  return Number.isFinite(valor) ? Math.max(-1, Math.min(1, valor)) : 0;
}

export function useMascoteEstado({
  personagemId,
  humor,
  falando = false,
  olhar,
  forma,
  energia,
  iaContexto,
}: UseMascoteEstadoParams): MascoteEstado {
  const olharX = limitarEixo(olhar.x);
  const olharY = limitarEixo(olhar.y);

  return useMemo<MascoteEstado>(() => {
    const animacao = mapearHumorParaAnimacao(humor, falando);
    const atento =
      falando ||
      humor === 'digitando' ||
      humor === 'clicado' ||
      humor === 'surpreso' ||
      humor === 'susto' ||
      humor === 'pensando';

    const formaEfetiva = forma ?? iaContexto?.formaAtiva;
    const energiaCalculada =
      typeof energia === 'number' && Number.isFinite(energia)
        ? energia
        : formaEfetiva && formaEfetiva !== 'base'
          ? 1.08
          : 1;

    return {
      personagemId,
      humor,
      falando,
      olhar: { x: olharX, y: olharY },
      forma: formaEfetiva,
      animacao,
      atento,
      energia: energiaCalculada,
      iaContexto,
    };
  }, [
    energia,
    falando,
    forma,
    humor,
    iaContexto,
    olharX,
    olharY,
    personagemId,
  ]);
}