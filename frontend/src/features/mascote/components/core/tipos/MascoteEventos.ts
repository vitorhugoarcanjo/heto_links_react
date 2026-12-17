// Caminho: frontend/src/features/mascote/components/core/tipos/MascoteEventos.ts
import type {
  MascoteAnimacaoAbstrata,
  MascoteHumor,
  MascoteRajadaTipo,
} from './MascoteEstado';

export type MascoteDirecaoForma = 'subir' | 'descer' | 'direta';

export type MascoteEvento =
  | {
      tipo: 'interacao:clique';
      cliquesRecentes: number;
      timestamp: number;
    }
  | {
      tipo: 'interacao:carinho';
      timestamp: number;
    }
  | {
      tipo: 'fala:inicio';
      texto?: string;
      humor?: MascoteHumor;
    }
  | {
      tipo: 'fala:fim';
    }
  | {
      tipo: 'humor:alterado';
      anterior: MascoteHumor;
      atual: MascoteHumor;
    }
  | {
      tipo: 'forma:alterada';
      anterior?: string;
      atual?: string;
      direcao?: MascoteDirecaoForma;
    }
  | {
      tipo: 'rajada:disparada';
      rajada: MascoteRajadaTipo;
    }
  | {
      tipo: 'atencao:alterada';
      atento: boolean;
    }
  | {
      tipo: 'comando:animar';
      animacao: MascoteAnimacaoAbstrata | (string & {});
      duracaoMs?: number;
    };

export type MascoteEventoListener = (evento: MascoteEvento) => void;