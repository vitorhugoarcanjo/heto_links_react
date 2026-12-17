import { useEffect, useRef, type RefObject } from 'react';

interface MascoteDesktopBridge {
  redimensionar?: (largura: number, altura: number) => void;
}

const obterBridge = () =>
  typeof window === 'undefined'
    ? undefined
    : (window as unknown as { mascoteDesktop?: MascoteDesktopBridge }).mascoteDesktop;

const numeroOuZero = (valor: string) => Number.parseFloat(valor) || 0;

interface UseRedimensionarJanelaParams {
  modoDesktop: boolean;
  elementoRef: RefObject<HTMLElement | null>;
  larguraPadrao: number;
  alturaMinima: number;
  modalAberto: boolean;
  tamanhoModal: { largura: number; altura: number };
  deps: ReadonlyArray<unknown>;
}

export function useRedimensionarJanelaDesktop({
  modoDesktop,
  elementoRef,
  larguraPadrao,
  alturaMinima,
  modalAberto,
  tamanhoModal,
  deps,
}: UseRedimensionarJanelaParams) {
  const ultimoTamanhoRef = useRef({ w: 0, h: 0 });

  useEffect(() => {
    if (!modoDesktop) return;
    const bridge = obterBridge();
    const el = elementoRef.current;
    if (!bridge?.redimensionar || !el) return;

    const frame = window.requestAnimationFrame(() => {
      let largura = larguraPadrao;
      let altura: number;

      if (modalAberto) {
        largura = tamanhoModal.largura;
        altura = tamanhoModal.altura;
      } else {
        const estiloRaiz = window.getComputedStyle(el);
        let total =
          numeroOuZero(estiloRaiz.paddingTop) + numeroOuZero(estiloRaiz.paddingBottom);

        Array.from(el.children).forEach((filho) => {
          const item = filho as HTMLElement;
          const estilo = window.getComputedStyle(item);
          total +=
            item.offsetHeight +
            numeroOuZero(estilo.marginTop) +
            numeroOuZero(estilo.marginBottom);
        });

        altura = Math.max(alturaMinima, Math.ceil(total) + 28);
      }

      const ultimo = ultimoTamanhoRef.current;
      if (ultimo.w === largura && Math.abs(ultimo.h - altura) < 4) return;

      ultimoTamanhoRef.current = { w: largura, h: altura };
      bridge.redimensionar?.(largura, altura);
    });

    return () => window.cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modoDesktop, elementoRef, larguraPadrao, alturaMinima, modalAberto, tamanhoModal, ...deps]);
}