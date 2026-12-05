// Caminho: frontend/src/features/mascote/personagens/glb/useAnimacaoRig.ts
import { useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, type Group, type Object3D } from 'three';
import type { MascoteHumor } from '../../types/mascote';
import type { ConfigRig } from './tiposRig';

export interface UseAnimacaoRigParams {
  modelo: Object3D;
  raizRef: RefObject<Group | null>;
  config: ConfigRig;
  humor: MascoteHumor;
  falando: boolean;
  olhar: { x: number; y: number };
  forma: string;
  velocidade: number;
}

const DURACAO_TRANSFORMACAO = 1;

/** Único dono da animação do modelo: poses por humor, olhar, fala e transformação */
export function useAnimacaoRig(params: UseAnimacaoRigParams): void {
  const vivo = useRef(params);
  vivo.current = params;

  const ossos = useMemo(() => {
    const mapa = new Map<string, { osso: Object3D; x: number; y: number; z: number }>();
    params.modelo.traverse((osso) => {
      if (!(osso as { isBone?: boolean }).isBone) return;
      const { x, y, z } = osso.rotation;
      mapa.set(osso.name, { osso, x, y, z });
    });
    return mapa;
  }, [params.modelo]);

  const estado = useRef({
    nome: 'idle',
    inicio: 0,
    relogio: 0,
    transformando: 0,
    forma: params.forma,
  });

  useFrame((_, rawDelta) => {
    const { raizRef, config, humor, falando, olhar, forma, velocidade } = vivo.current;
    const raiz = raizRef.current;
    if (!raiz) return;

    const dt = Math.min(rawDelta, 0.05);
    const e = estado.current;
    e.relogio += dt * velocidade;
    const t = e.relogio;

    const pedido = config.humores[humor] ?? 'idle';
    const nome = config.poses[pedido] ? pedido : 'idle';
    if (nome !== e.nome) {
      e.nome = nome;
      e.inicio = t;
    }
    if (forma !== e.forma) {
      e.forma = forma;
      e.transformando = DURACAO_TRANSFORMACAO;
    }

    const pose = (config.poses[nome] ?? config.poses.idle)({ t, desde: t - e.inicio });
    const suave = 1 - Math.exp(-16 * dt);

    e.transformando = Math.max(0, e.transformando - dt);
    const ativo = e.transformando > 0;
    const p = 1 - e.transformando / DURACAO_TRANSFORMACAO;
    const forca = ativo ? Math.sin(p * Math.PI) : 0;
    const giro = ativo ? (1 - Math.pow(1 - p, 3)) * Math.PI * 2 : 0;

    const olharX = MathUtils.clamp(olhar.x, -1, 1);
    const olharY = MathUtils.clamp(olhar.y, -1, 1);

    ossos.forEach(({ osso, x, y, z }, chave) => {
      const [gx, gy, gz] = pose.ossos[chave] ?? [0, 0, 0];
      let ax = MathUtils.degToRad(gx);
      let ay = MathUtils.degToRad(gy);
      const az = MathUtils.degToRad(gz);

      // olhar.y negativo = mouse acima; rotação X negativa = rosto para cima
      if (chave === config.ossoCabeca) {
        ax += olharY * 0.35 + (falando ? Math.sin(t * 13) * 0.07 : 0);
        ay += olharX * 0.5;
      } else if (chave === config.ossoTronco) {
        // o tronco acompanha só um pouco, para o pescoço não torcer sozinho
        ax += olharY * 0.05;
        ay += olharX * 0.08;
      }

      osso.rotation.x = MathUtils.lerp(osso.rotation.x, x + ax, suave);
      osso.rotation.y = MathUtils.lerp(osso.rotation.y, y + ay, suave);
      osso.rotation.z = MathUtils.lerp(osso.rotation.z, z + az, suave);
    });

    // o corpo não gira com o mouse: só na transformação
    raiz.rotation.y = giro;
    raiz.rotation.z = MathUtils.lerp(raiz.rotation.z, pose.inclinacao ?? 0, suave);
    raiz.position.y = MathUtils.lerp(raiz.position.y, pose.altura ?? 0, suave) + forca * 0.03;
    raiz.position.x = pose.tremor ?? 0;

    const esticar = 1 + (pose.esticar ?? 0) + forca * 0.06;
    raiz.scale.set(2 - esticar, esticar, 2 - esticar);
  });
}
