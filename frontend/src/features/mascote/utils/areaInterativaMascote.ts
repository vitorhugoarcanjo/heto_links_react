// Caminho: frontend/src/features/mascote/utils/areaInterativaMascote.ts
import { ehAreaInterativa } from './areaInterativa';

/**
 * Igual a `ehAreaInterativa`, mas também reconhece a alça (barra inferior),
 * que não é mais um <button> para poder iniciar o arraste da janela.
 */
export function ehAreaInterativaMascote(alvo: EventTarget | null): boolean {
  if (alvo instanceof Element && alvo.closest('[data-mascote-handle="true"]')) {
    return true;
  }
  return ehAreaInterativa(alvo);
}
