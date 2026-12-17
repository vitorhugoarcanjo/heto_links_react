// Caminho: frontend/src/features/mascote/components/core/MascoteController.ts
import type { MascoteCapacidades, MascoteEstado } from './tipos/MascoteEstado';
import type { MascoteEvento } from './tipos/MascoteEventos';
import type {
  MascoteController,
  MascoteFrameContext,
} from './tipos/MascoteControllerTypes';

const CAPACIDADES_PADRAO: Required<MascoteCapacidades> = {
  expressao: true,
  olhar: true,
  fala: true,
  movimento: true,
  piscar: true,
  transformacoes: false,
  arraste: true,
  efeitos: true,
};

export function normalizarCapacidades(
  capacidades?: MascoteCapacidades
): Required<MascoteCapacidades> {
  if (!capacidades) return { ...CAPACIDADES_PADRAO };
  return {
    expressao: capacidades.expressao ?? CAPACIDADES_PADRAO.expressao,
    olhar: capacidades.olhar ?? CAPACIDADES_PADRAO.olhar,
    fala: capacidades.fala ?? CAPACIDADES_PADRAO.fala,
    movimento: capacidades.movimento ?? CAPACIDADES_PADRAO.movimento,
    piscar: capacidades.piscar ?? CAPACIDADES_PADRAO.piscar,
    transformacoes:
      capacidades.transformacoes ?? CAPACIDADES_PADRAO.transformacoes,
    arraste: capacidades.arraste ?? CAPACIDADES_PADRAO.arraste,
    efeitos: capacidades.efeitos ?? CAPACIDADES_PADRAO.efeitos,
  };
}

export function combinarCapacidades(
  lista: ReadonlyArray<MascoteCapacidades | undefined>
): MascoteCapacidades {
  const resultado: MascoteCapacidades = {};
  for (const item of lista) {
    if (!item) continue;
    if (item.expressao !== undefined) resultado.expressao = item.expressao;
    if (item.olhar !== undefined) resultado.olhar = item.olhar;
    if (item.fala !== undefined) resultado.fala = item.fala;
    if (item.movimento !== undefined) resultado.movimento = item.movimento;
    if (item.piscar !== undefined) resultado.piscar = item.piscar;
    if (item.transformacoes !== undefined) {
      resultado.transformacoes = item.transformacoes;
    }
    if (item.arraste !== undefined) resultado.arraste = item.arraste;
    if (item.efeitos !== undefined) resultado.efeitos = item.efeitos;
  }
  return resultado;
}

/**
 * Compõe múltiplos controladores (ex.: adaptador de rig + adaptador de acessórios do personagem)
 * mantendo um único contrato MascoteController para o MascoteCore.
 */
export function criarMascoteControllerComposto(
  id: string,
  controllers: ReadonlyArray<MascoteController | null | undefined>
): MascoteController {
  const ativos = controllers.filter(
    (c): c is MascoteController => Boolean(c)
  );

  return {
    id,
    capacidades: combinarCapacidades(ativos.map((c) => c.capacidades)),
    atualizarEstado(estado: MascoteEstado) {
      for (const ctrl of ativos) {
        ctrl.atualizarEstado(estado);
      }
    },
    atualizarFrame(frame: MascoteFrameContext) {
      for (const ctrl of ativos) {
        ctrl.atualizarFrame?.(frame);
      }
    },
    executarEvento(evento: MascoteEvento) {
      for (const ctrl of ativos) {
        ctrl.executarEvento?.(evento);
      }
    },
    destruir() {
      for (const ctrl of ativos) {
        ctrl.destruir?.();
      }
    },
  };
}