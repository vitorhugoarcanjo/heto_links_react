import { useCallback, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ToastContainer } from '../components/ui/Toast/Toast';
import type { ToastItem, ToastTipo } from '../components/ui/Toast/Toast';
import { ToastContext } from '../context/ToastContext';
import type { ToastContextValue } from '../context/ToastContext';

const DURACAO_PADRAO_MS: Record<ToastTipo, number> = {
  success: 3500,
  info: 4000,
  warning: 5000,
  error: 6000,
};

const MAX_TOASTS_NA_TELA = 4;

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const proximoId = useRef(1);

  const fecharToast = useCallback((id: number) => {
    setToasts((atuais) => atuais.filter((toast) => toast.id !== id));
  }, []);

  const mostrarToast = useCallback(
    (mensagem: string, tipo: ToastTipo = 'info', duracaoMs?: number) => {
      const textoLimpo = mensagem.trim();
      if (!textoLimpo) return;

      const id = proximoId.current++;
      const novo: ToastItem = {
        id,
        tipo,
        mensagem: textoLimpo,
        duracaoMs: duracaoMs ?? DURACAO_PADRAO_MS[tipo],
      };

      setToasts((atuais) =>
        [
          ...atuais.filter((t) => !(t.tipo === tipo && t.mensagem === textoLimpo)),
          novo,
        ].slice(-MAX_TOASTS_NA_TELA),
      );
    },
    [],
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      mostrarToast,
      toastSuccess: (mensagem, duracaoMs) => mostrarToast(mensagem, 'success', duracaoMs),
      toastError: (mensagem, duracaoMs) => mostrarToast(mensagem, 'error', duracaoMs),
      toastWarning: (mensagem, duracaoMs) => mostrarToast(mensagem, 'warning', duracaoMs),
      toastInfo: (mensagem, duracaoMs) => mostrarToast(mensagem, 'info', duracaoMs),
    }),
    [mostrarToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onFechar={fecharToast} />
    </ToastContext.Provider>
  );
}