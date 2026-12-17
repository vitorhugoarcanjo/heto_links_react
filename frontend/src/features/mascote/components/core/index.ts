// Caminho: frontend/src/features/mascote/components/core/index.ts
export { MascoteCore, type MascoteCoreProps } from './MascoteCore';
export {
  MascoteContext,
  useMascoteCoreContext,
  type MascoteCoreContextValue,
} from './MascoteContext';
export {
  combinarCapacidades,
  criarMascoteControllerComposto,
  normalizarCapacidades,
} from './MascoteController';
export {
  mapearHumorParaAnimacao,
  useMascoteEstado,
  type UseMascoteEstadoParams,
} from './hooks/useMascoteEstado';
export {
  useMascoteAnimacao,
  type UseMascoteAnimacaoParams,
} from './hooks/useMascoteAnimacao';
export {
  useMascoteInteracao,
  type UseMascoteInteracaoOptions,
} from './hooks/useMascoteInteracao';
export {
  MASCOTE_HUMORES,
  type MascoteAnimacaoAbstrata,
  type MascoteArrasteEstilo,
  type MascoteArrasteFrame,
  type MascoteCapacidades,
  type MascoteEstado,
  type MascoteHumor,
  type MascoteIaContexto,
  type MascoteOlhar,
  type MascoteRajadaTipo,
} from './tipos/MascoteEstado';
export type {
  MascoteDirecaoForma,
  MascoteEvento,
  MascoteEventoListener,
} from './tipos/MascoteEventos';
export type {
  MascoteCinematicaRaiz,
  MascoteController,
  MascoteFrameContext,
} from './tipos/MascoteControllerTypes';