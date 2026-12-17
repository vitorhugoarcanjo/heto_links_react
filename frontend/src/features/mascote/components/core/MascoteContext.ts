// Caminho: frontend/src/features/mascote/components/core/MascoteContext.ts
import { createContext, useContext } from 'react';
import type { MascoteCapacidades, MascoteEstado } from './tipos/MascoteEstado';
import type {
  MascoteEvento,
  MascoteEventoListener,
} from './tipos/MascoteEventos';
import type { MascoteController } from './tipos/MascoteControllerTypes';

export interface MascoteCoreContextValue {
  estado: MascoteEstado;
  capacidades: Required<MascoteCapacidades>;
  registrarController: (controller: MascoteController | null) => () => void;
  emitirEvento: (evento: MascoteEvento) => void;
  inscreverEventos: (listener: MascoteEventoListener) => () => void;
}

export const MascoteContext = createContext<MascoteCoreContextValue | null>(
  null
);

export function useMascoteCoreContext(): MascoteCoreContextValue | null {
  return useContext(MascoteContext);
}