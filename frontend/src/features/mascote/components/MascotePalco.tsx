// Caminho: frontend/src/features/mascote/components/MascotePalco.tsx
import React, { memo } from 'react';
import { MascoteCena3D } from './MascoteCena3D';
import { MascoteEfeitos } from './efeitos/MascoteEfeitos';
import widgetStyles from '../styles/widget.module.css';
import cena3dStyles from '../styles/cena3d.module.css';
import type {
  MascoteHumor,
  MascotePersonagemId,
  MascoteRajada,
} from '../types/mascote';
import type { RefMovimento } from '../personagens/glb/tiposRig';

interface MascotePalcoProps {
  personagem: MascotePersonagemId;
  humor: MascoteHumor;
  formaId?: string;
  pulsoAnimacao: boolean;
  falando: boolean;
  olhar: { x: number; y: number };
  movimento: RefMovimento;
  rajada: MascoteRajada | null;
  onContextMenu: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export const MascotePalco: React.FC<MascotePalcoProps> = memo(
  ({
    personagem,
    humor,
    formaId,
    pulsoAnimacao,
    falando,
    olhar,
    movimento,
    rajada,
    onContextMenu,
  }) => (
    <div className={widgetStyles.cena}>
      <div
        data-mascote-palco="true"
        className={`${widgetStyles.palco} ${widgetStyles.palco3d} ${cena3dStyles.palco3dExtra} ${
          pulsoAnimacao ? cena3dStyles.pulsoClique : ''
        }`}
        onContextMenu={onContextMenu}
        aria-label="Área interativa do mascote"
      >
        <MascoteCena3D
          personagem={personagem}
          humor={humor}
          forma={formaId}
          falando={falando}
          olhar={olhar}
          movimento={movimento}
        />
      </div>

      <MascoteEfeitos humor={humor} rajada={rajada} />
    </div>
  )
);

MascotePalco.displayName = 'MascotePalco';