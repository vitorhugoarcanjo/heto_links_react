// Caminho: frontend/src/features/mascote/personagens/sanguinius/SanguiniusModeloGlb.tsx
import { useMemo, type FC } from 'react';
import { Color } from 'three';
import type { MascoteHumor } from '../../types/mascote';
import { ModeloRiggado } from '../glb/ModeloRiggado';
import type { RefMovimento } from '../glb/tiposRig';
import { SANGUINIUS_FORMAS_CONFIG, type SanguiniusFormaId } from './config';
import { SanguiniusAura } from './efeitos';
import { SANGUINIUS_RIG } from './rig';

export interface SanguiniusModeloGlbProps {
  url: string;
  humor: MascoteHumor;
  formaId: SanguiniusFormaId;
  falando: boolean;
  olhar: { x: number; y: number };
  movimento?: RefMovimento;
}

const VELOCIDADE: Record<SanguiniusFormaId, number> = { base: 1, ascensao: 1.15, furia: 1.35 };

export const SanguiniusModeloGlb: FC<SanguiniusModeloGlbProps> = ({
  url,
  humor,
  formaId,
  falando,
  olhar,
  movimento,
}) => {
  const cfg = SANGUINIUS_FORMAS_CONFIG[formaId] ?? SANGUINIUS_FORMAS_CONFIG.base;
  const base = formaId === 'base';
  const nervoso = humor === 'bravo' || humor === 'doidao';

  const tinta = useMemo(() => {
    const cor = new Color('#ffffff');
    if (!base) cor.lerp(new Color(cfg.brilhoEmissivo), 0.45);
    return `#${cor.getHexString()}`;
  }, [base, cfg]);

  return (
    <group>
      <ambientLight intensity={0.6} color="#fffbeb" />
      <directionalLight position={[2.5, 4.5, 4]} intensity={0.8} color="#fef3c7" />
      <pointLight
        position={[0, 0.8, 2.4]}
        intensity={base ? 0.8 : 1.4}
        distance={6.5}
        color={cfg.brilhoEmissivo}
      />

      <ModeloRiggado
        url={url}
        config={SANGUINIUS_RIG}
        humor={humor}
        falando={falando}
        olhar={olhar}
        movimento={movimento}
        forma={formaId}
        velocidade={VELOCIDADE[formaId] ?? 1}
        tinta={tinta}
        brilho={base ? 0.4 : 0.62}
      />

      <SanguiniusAura
        visible={!base || nervoso}
        intensidade={base ? 0.65 : 0.95}
        corPrincipal={cfg.particulasCor}
        corSecundaria={cfg.auraExterna}
        comRaios={Boolean(cfg.temRaios)}
        corRaio={cfg.corRaios}
      />
    </group>
  );
};
