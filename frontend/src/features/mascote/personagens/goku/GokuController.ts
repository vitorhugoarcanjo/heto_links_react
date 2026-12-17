// Caminho: frontend/src/features/mascote/personagens/goku/GokuController.ts
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import type {
  MascoteController,
  MascoteFrameContext,
} from '../../components/core/tipos/MascoteControllerTypes';
import type { GokuFormaId } from './config';

function damp(
  current: number,
  target: number,
  speed: number,
  dt: number
): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-speed * dt));
}

export interface UseGokuControllerParams {
  formaId: GokuFormaId;
  cabeloRef: RefObject<THREE.Group | null>;
  caudaRef: RefObject<THREE.Object3D | null>;
  faixaPontaRef: RefObject<THREE.Group | null>;
}

/**
 * Adaptador comportamental do Goku.
 * Traduz estados e eventos do MascoteCore para cabelo, juba SSJ3, cauda e faixa Obi.
 */
export function useGokuController({
  formaId,
  cabeloRef,
  caudaRef,
  faixaPontaRef,
}: UseGokuControllerParams): MascoteController {
  const formaRef = useRef<GokuFormaId>(formaId);
  const pulsoTransformacaoRef = useRef(0);

  useEffect(() => {
    formaRef.current = formaId;
  }, [formaId]);

  return useMemo<MascoteController>(
    () => ({
      id: 'goku-controller',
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
          formaRef.current = estado.forma as GokuFormaId;
        }
      },
      executarEvento(evento) {
        if (
          evento.tipo === 'forma:alterada' ||
          evento.tipo === 'interacao:clique'
        ) {
          pulsoTransformacaoRef.current = 1;
        }
      },
      atualizarFrame(frame: MascoteFrameContext) {
        const { tempo, dt, estado, arraste } = frame;
        const forma = formaRef.current;
        const isSsj3 = forma === 'ssj3';
        const isSsj4 = forma === 'ssj4';
        const isUi = forma === 'ui';

        pulsoTransformacaoRef.current = Math.max(
          0,
          pulsoTransformacaoRef.current - dt * 2.4
        );
        const pulsoKi = pulsoTransformacaoRef.current;

        const cabelo = cabeloRef.current;
        if (cabelo) {
          const intensidade = isSsj3 ? 0.012 : isSsj4 ? 0.009 : 0.008;
          const frequencia = isSsj3 ? 11 : isUi ? 19 : 17;
          const alvoY =
            forma !== 'base'
              ? Math.sin(tempo * frequencia) * intensidade + pulsoKi * 0.018
              : pulsoKi * 0.01;

          cabelo.position.y = damp(cabelo.position.y, alvoY, 16, dt);

          const alvoRotZ = isSsj3
            ? Math.sin(tempo * 1.6) * 0.008 - arraste.vx * 0.05
            : -arraste.vx * 0.03;
          cabelo.rotation.z = damp(cabelo.rotation.z, alvoRotZ, 5, dt);

          const alvoRotX = arraste.peso * 0.06 * arraste.rapidez;
          cabelo.rotation.x = damp(cabelo.rotation.x, alvoRotX, 8, dt);
        }

        const cauda = caudaRef.current;
        if (cauda) {
          const agitado =
            estado.humor === 'animado' ||
            estado.humor === 'doidao' ||
            estado.humor === 'bravo' ||
            estado.humor === 'clicado';
          const freqCauda = agitado ? 7.5 : 2.6;
          const ampCauda = agitado ? 0.24 : 0.11;
          const baseZ = isSsj4 ? -0.08 : 0;

          const alvoCaudaZ =
            baseZ +
            Math.sin(tempo * freqCauda) * ampCauda -
            arraste.vx * 0.28 * arraste.peso;
          const alvoCaudaX =
            (isSsj4 ? 0.12 : 0.72) +
            Math.cos(tempo * 1.9) * 0.06 +
            arraste.peso * 0.18;

          cauda.rotation.z = damp(cauda.rotation.z, alvoCaudaZ, 9, dt);
          cauda.rotation.x = damp(cauda.rotation.x, alvoCaudaX, 9, dt);
        }

        const faixa = faixaPontaRef.current;
        if (faixa) {
          const forcaKi = forma === 'base' ? 0.04 : isUi ? 0.16 : 0.12;
          const freqKi = forma === 'base' ? 2.4 : 11;
          const alvoFaixaZ =
            Math.sin(tempo * freqKi) * forcaKi -
            arraste.vx * 0.35 * arraste.peso;
          const alvoFaixaX =
            -0.06 -
            Math.abs(Math.cos(tempo * freqKi * 0.7)) * forcaKi * 0.7 -
            arraste.peso * 0.22;

          faixa.rotation.z = damp(faixa.rotation.z, alvoFaixaZ, 12, dt);
          faixa.rotation.x = damp(faixa.rotation.x, alvoFaixaX, 12, dt);
        }
      },
    }),
    [cabeloRef, caudaRef, faixaPontaRef]
  );
}