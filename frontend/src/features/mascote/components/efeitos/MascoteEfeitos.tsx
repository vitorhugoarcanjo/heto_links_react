// Caminho: frontend/src/features/mascote/components/efeitos/MascoteEfeitos.tsx
import React, { useMemo } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type {
  MascoteHumor,
  MascoteRajada,
  MascoteRajadaTipo,
} from '../../types/mascote';
import './mascoteEfeitos.css';

export interface MascoteEfeitosProps {
  humor: MascoteHumor;
  rajada: MascoteRajada | null;
  coresConfete?: readonly string[];
  habilitado?: boolean;
}

interface Particula {
  emoji?: string;
  x: number;
  y: number;
  r: number;
  d: number;
  s: number;
  cor?: string;
}

const CORES_CONFETE_PADRAO = [
  '#f43f5e',
  '#facc15',
  '#38bdf8',
  '#4ade80',
  '#a78bfa',
  '#fb923c',
];
const CORACOES = ['💖', '💗', '💕'];

const sorteio = (min: number, max: number) => min + Math.random() * (max - min);

function estiloParticula(p: Particula): CSSProperties {
  return {
    '--x': `${p.x.toFixed(1)}px`,
    '--y': `${p.y.toFixed(1)}px`,
    '--r': `${p.r.toFixed(0)}deg`,
    '--d': `${p.d.toFixed(2)}s`,
    '--s': p.s.toFixed(2),
    ...(p.cor ? { '--cor': p.cor } : {}),
  } as CSSProperties;
}

function criarContinuas(
  humor: MascoteHumor,
  coresConfete: readonly string[]
): Particula[] {
  switch (humor) {
    case 'feliz':
      return Array.from({ length: 7 }, (_, i) => ({
        emoji: CORACOES[i % CORACOES.length],
        x: sorteio(-42, 42),
        y: -sorteio(56, 92),
        r: sorteio(-28, 28),
        d: i * 0.34,
        s: sorteio(0.85, 1.2),
      }));
    case 'animado':
      return Array.from({ length: 16 }, (_, i) => ({
        x: sorteio(-62, 62),
        y: -sorteio(50, 95),
        r: sorteio(-420, 420),
        d: i * 0.08,
        s: sorteio(0.85, 1.2),
        cor: coresConfete[i % coresConfete.length],
      }));
    case 'doidao':
      return Array.from({ length: 8 }, (_, i) => ({
        emoji: i % 2 === 0 ? '⚡' : '✨',
        x: sorteio(-60, 60),
        y: sorteio(-58, 28),
        r: sorteio(-35, 35),
        d: i * 0.13 + sorteio(0, 0.14),
        s: sorteio(0.85, 1.35),
      }));
    case 'bravo':
      return Array.from({ length: 6 }, (_, i) => ({
        emoji: i % 3 === 0 ? '💢' : '💨',
        x: i % 2 === 0 ? -40 : 40,
        y: -sorteio(32, 56),
        r: sorteio(-15, 15),
        d: i * 0.25,
        s: sorteio(0.95, 1.25),
      }));
    case 'triste':
      return Array.from({ length: 5 }, (_, i) => ({
        emoji: '💧',
        x: -20 + i * 10,
        y: 0,
        r: 0,
        d: i * 0.22,
        s: sorteio(0.75, 0.95),
      }));
    case 'tonto':
    case 'zonzo':
      return ['⭐', '💫', '✨', '🌟'].map((emoji, i) => ({
        emoji,
        x: 0,
        y: 0,
        r: 0,
        d: -i * 0.55,
        s: 1.05,
      }));
    case 'surpreso':
    case 'susto':
      return [
        { emoji: '💦', x: -50, y: -36, r: -28, d: 0, s: 1.05 },
        { emoji: '💦', x: 50, y: -36, r: 28, d: 0.04, s: 1.05 },
        { emoji: '💦', x: 0, y: -66, r: 0, d: 0.08, s: 1 },
        { emoji: '❗', x: 34, y: -58, r: 12, d: 0.06, s: 0.9 },
      ];
    case 'pensando':
      return [{ emoji: '💡', x: 24, y: -52, r: 8, d: 0.2, s: 1.15 }];
    case 'dormindo':
      return [{ emoji: '💤', x: 26, y: -46, r: 10, d: 0.1, s: 1.05 }];
    default:
      return [];
  }
}

function renderContinuas(
  humor: MascoteHumor,
  particulas: Particula[]
): ReactNode {
  switch (humor) {
    case 'feliz':
      return particulas.map((p, i) => (
        <span
          key={i}
          className="mascote-fx mascote-fx-subir"
          style={estiloParticula(p)}
        >
          {p.emoji}
        </span>
      ));
    case 'animado':
      return particulas.map((p, i) => (
        <span
          key={i}
          className="mascote-fx mascote-fx-confete"
          style={estiloParticula(p)}
        />
      ));
    case 'doidao':
      return particulas.map((p, i) => (
        <span
          key={i}
          className="mascote-fx mascote-fx-faisca"
          style={estiloParticula(p)}
        >
          {p.emoji}
        </span>
      ));
    case 'bravo':
      return particulas.map((p, i) => (
        <span
          key={i}
          className="mascote-fx mascote-fx-vapor"
          style={estiloParticula(p)}
        >
          {p.emoji}
        </span>
      ));
    case 'triste':
      return (
        <>
          <span className="mascote-fx-nuvem" />
          {particulas.map((p, i) => (
            <span
              key={i}
              className="mascote-fx mascote-fx-gota"
              style={estiloParticula(p)}
            >
              {p.emoji}
            </span>
          ))}
        </>
      );
    case 'tonto':
    case 'zonzo':
      return particulas.map((p, i) => (
        <span
          key={i}
          className="mascote-fx-orbita"
          style={estiloParticula(p)}
        >
          <span className="mascote-fx-orbita-y">{p.emoji}</span>
        </span>
      ));
    case 'surpreso':
    case 'susto':
      return (
        <>
          <span className="mascote-fx-anel" />
          {particulas.map((p, i) => (
            <span
              key={i}
              className="mascote-fx mascote-fx-voar"
              style={estiloParticula(p)}
            >
              {p.emoji}
            </span>
          ))}
        </>
      );
    case 'pensando':
      return particulas.map((p, i) => (
        <span
          key={i}
          className="mascote-fx mascote-fx-lampada"
          style={estiloParticula(p)}
        >
          {p.emoji}
        </span>
      ));
    case 'dormindo':
      return (
        <>
          <span className="mascote-fx-bolha" />
          {particulas.map((p, i) => (
            <span
              key={i}
              className="mascote-fx mascote-fx-subir"
              style={estiloParticula(p)}
            >
              {p.emoji}
            </span>
          ))}
        </>
      );
    default:
      return null;
  }
}

const CONFIG_RAJADA: Record<
  MascoteRajadaTipo,
  {
    qtd: number;
    emojis: string[];
    arco: [number, number];
    dist: [number, number];
  }
> = {
  poof: { qtd: 10, emojis: ['✨', '⭐', '💫'], arco: [0, 360], dist: [42, 72] },
  coracoes: {
    qtd: 8,
    emojis: ['💖', '💕', '💗'],
    arco: [-160, -20],
    dist: [48, 86],
  },
  faiscas: { qtd: 8, emojis: ['⚡', '✨'], arco: [0, 360], dist: [44, 74] },
  confete: { qtd: 20, emojis: [], arco: [-170, -10], dist: [58, 108] },
  raiva: { qtd: 6, emojis: ['💢', '💥'], arco: [-155, -25], dist: [44, 74] },
};

function criarRajada(
  tipo: MascoteRajadaTipo,
  coresConfete: readonly string[]
): Particula[] {
  const cfg = CONFIG_RAJADA[tipo];
  return Array.from({ length: cfg.qtd }, (_, i) => {
    const angulo = (sorteio(cfg.arco[0], cfg.arco[1]) * Math.PI) / 180;
    const distancia = sorteio(cfg.dist[0], cfg.dist[1]);
    return {
      emoji: cfg.emojis.length ? cfg.emojis[i % cfg.emojis.length] : undefined,
      x: Math.cos(angulo) * distancia,
      y: Math.sin(angulo) * distancia,
      r: sorteio(-140, 140),
      d: 0,
      s: sorteio(0.85, 1.35),
      cor:
        tipo === 'confete'
          ? coresConfete[i % coresConfete.length]
          : undefined,
    };
  });
}

export const MascoteEfeitos: React.FC<MascoteEfeitosProps> = ({
  humor,
  rajada,
  coresConfete = CORES_CONFETE_PADRAO,
  habilitado = true,
}) => {
  const listaCores = useMemo(
    () => (coresConfete.length > 0 ? coresConfete : CORES_CONFETE_PADRAO),
    [coresConfete]
  );

  const continuas = useMemo(
    () => (habilitado ? criarContinuas(humor, listaCores) : []),
    [humor, listaCores, habilitado]
  );

  const rajadaId = rajada?.id ?? 0;
  const rajadaTipo = rajada?.tipo;

  const particulasRajada = useMemo(() => {
    if (!habilitado || !rajadaTipo || rajadaId === 0) return [];
    return criarRajada(rajadaTipo, listaCores);
  }, [habilitado, rajadaId, rajadaTipo, listaCores]);

  if (!habilitado) return null;

  return (
    <div className="mascote-efeitos" aria-hidden="true">
      <div key={humor} className="mascote-efeitos-humor">
        {renderContinuas(humor, continuas)}
      </div>

      {rajadaTipo &&
        particulasRajada.map((p, i) => (
          <span
            key={`${rajadaId}-${i}`}
            className={`mascote-fx-rajada ${
              rajadaTipo === 'confete' ? 'mascote-fx-rajada-confete' : ''
            }`}
            style={estiloParticula(p)}
          >
            {p.emoji}
          </span>
        ))}
    </div>
  );
};