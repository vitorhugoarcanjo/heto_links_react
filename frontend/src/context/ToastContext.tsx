import { createContext } from 'react';
import type { ToastTipo } from '../components/ui/Toast/Toast';

export interface ToastContextValue {
  mostrarToast: (mensagem: string, tipo?: ToastTipo, duracaoMs?: number) => void;
  toastSuccess: (mensagem: string, duracaoMs?: number) => void;
  toastError: (mensagem: string, duracaoMs?: number) => void;
  toastWarning: (mensagem: string, duracaoMs?: number) => void;
  toastInfo: (mensagem: string, duracaoMs?: number) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);