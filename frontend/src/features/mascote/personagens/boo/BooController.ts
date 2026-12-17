// Caminho: frontend/src/features/mascote/personagens/boo/BooController.ts
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import type {
  MascoteController,
  MascoteFrameContext,
} from '../../components/core/tipos/MascoteControllerTypes';
import type { BooFormaId } from './config';

function damp(
  current: number,
  target: number,
  speed: number,
  dt: number
): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-speed * dt));
}

export interface UseBooControllerParams {
  formaId: BooFormaId;
  antenaRef: RefObject<THREE.Group | null>;
  capaRef: RefObject<THREE.Group | null>;
}

/**
 * Adaptador comportamental do Majin Boo.
 * Controla a física orgânica da antena e da capa a partir dos estados do Core.
 */
export function useBooController({
  formaId,
  antenaRef,
  capaRef,
}: UseBooControllerParams): MascoteController {
  const formaRef = useRef<BooFormaId>(formaId);
  const pulsoRef = useRef(0);

  useEffect(() => {
    formaRef.current = formaId;
  }, [formaId]);

  return useMemo<MascoteController>(
    () => ({
      id: 'boo-controller',
      capacidades: {
        expressao: true,
        olhar: true,
        fala: true,
        movimento: true,
        piscar: true,
        transformacoes: true,
        arraste: true,
        efeitos: true,
      },
      atualizarEstado(estado) {
        if (estado.forma) {
          formaRef.current = estado.forma as BooFormaId;
        }
      },
      executarEvento(evento) {
        if (
          evento.tipo === 'forma:alterada' ||
          evento.tipo === 'interacao:clique' ||
          evento.tipo === 'interacao:carinho'
        ) {
          pulsoRef.current = 1;
        }
      },
      atualizarFrame(frame: MascoteFrameContext) {
        const { tempo, dt, estado, capacidades, arraste } = frame;
        const forma = formaRef.current;

        pulsoRef.current = Math.max(0, pulsoRef.current - dt * 2.5);
        const pulso = pulsoRef.current;

        const antena = antenaRef.current;
        if (antena) {
          const agitado =
            estado.humor === 'bravo' ||
            estado.humor === 'doidao' ||
            estado.humor === 'animado' ||
            estado.humor === 'surpreso';

          const velocidade = agitado ? 8.5 : 3.1;
          const amplitude = forma === 'kid' ? 0.32 : 0.23;

          const baseZ = -0.45;
          const falaExtra =
            capacidades.fala && estado.falando
              ? Math.sin(tempo * 17) * 0.045
              : 0;
          const arrasteZ = -arraste.vx * 0.38 * arraste.peso;
          const arrasteX = arraste.peso * 0.24 * (0.4 + arraste.rapidez);

          const alvoZ =
            baseZ +
            Math.sin(tempo * velocidade) * amplitude +
            falaExtra +
            pulso * 0.28 +
            arrasteZ;
          const alvoX = Math.cos(tempo * 2.3) * 0.11 + arrasteX;

          antena.rotation.z = damp(antena.rotation.z, alvoZ, 8, dt);
          antena.rotation.x = damp(antena.rotation.x, alvoX, 6, dt);
        }

        const capa = capaRef.current;
        if (capa) {
          const vento =
            0.12 +
            Math.sin(tempo * 2.8) * 0.045 +
            arraste.peso * (0.35 + arraste.rapidez * 0.35) +
            pulso * 0.16;
          const balancoZ =
            Math.sin(tempo * 2.1) * 0.03 - arraste.vx * 0.22 * arraste.peso;

          capa.rotation.x = damp(capa.rotation.x, vento, 8, dt);
          capa.rotation.z = damp(capa.rotation.z, balancoZ, 8, dt);
        }
      },
    }),
    [antenaRef, capaRef]
  );
}