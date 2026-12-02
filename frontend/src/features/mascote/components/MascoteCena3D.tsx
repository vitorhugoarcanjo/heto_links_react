import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ErrorInfo,
  type FC,
  type ReactNode,
} from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Color, MathUtils, type Group, type Mesh, type Object3D } from 'three';
import { MODELOS_GLB } from '../modelos/catalogoModelos';
import type {
  FreezaFormaId,
  GokuFormaId,
  MascoteHumor,
  MascotePersonagemId,
  SanguiniusFormaId,
} from '../types/mascote';
import { Goku3D } from './personagens/Goku3D';
import { Freeza3D } from './personagens/Freeza3D';
import { Boo3D } from './personagens/Boo3D';
import { Robo3D } from './personagens/Robo3D';
import { Gato3D } from './personagens/Gato3D';
import { Dev3D } from './personagens/Dev3D';
import { Faustao3D } from './personagens/Faustao3D';
import { Fudencio3D } from './personagens/Fudencio3D';
import { Manteiga3D } from './personagens/Manteiga3D';
import { Sanguinius3D } from './personagens/Sanguinius3D';
import { EnergyAura } from './mascotCore/effects/EnergyAura';
import { LightningArcs } from './mascotCore/effects/LightningArcs';
import { GOKU_FORMAS } from './mascotCore/formasConfig';

export interface MascoteCena3DProps {
  personagem: MascotePersonagemId;
  humor: MascoteHumor;
  formaGoku?: GokuFormaId;
  formaFreeza?: FreezaFormaId;
  formaSanguinius?: SanguiniusFormaId;
  size?: number;
  falando?: boolean;
  olhar: { x: number; y: number };
}

function limparCloneGlb(raiz: Object3D | null) {
  if (!raiz) return;
  raiz.traverse((obj) => {
    const malha = obj as Mesh;
    if (malha.geometry) malha.geometry.dispose();
    if (malha.material) {
      const materiais = Array.isArray(malha.material) ? malha.material : [malha.material];
      for (const mat of materiais) mat.dispose();
    }
  });
}

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  falhou: boolean;
}

class ErroModeloGlbBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { falhou: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { falhou: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // fallback automático para o boneco 3D procedural do personagem
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (prevProps.children !== this.props.children && this.state.falhou) {
      this.setState({ falhou: false });
    }
  }

  render() {
    if (this.state.falhou) return this.props.fallback;
    return this.props.children;
  }
}

function ModeloExternoGlb({
  url,
  personagem,
  formaGoku,
  humor,
  olhar,
}: {
  url: string;
  personagem: MascotePersonagemId;
  formaGoku: GokuFormaId;
  humor: MascoteHumor;
  olhar: { x: number; y: number };
}) {
  const { scene } = useGLTF(url);
  const raizRef = useRef<Group>(null);
  const vivo = useRef({ humor, olhar });
  vivo.current = { humor, olhar };

  const { cenaClonada, headBone, headRestX, headRestY } = useMemo(() => {
    const clone = scene.clone(true);
    clone.position.set(0, -0.78, 0);
    clone.scale.setScalar(0.98);

    let foundHead: Object3D | null = null;
    clone.traverse((obj) => {
      if (!foundHead && /head/i.test(obj.name)) {
        foundHead = obj;
      }
    });

    const headObj = foundHead as Object3D | null;
    return {
      cenaClonada: clone,
      headBone: headObj,
      headRestX: headObj ? headObj.rotation.x : 0,
      headRestY: headObj ? headObj.rotation.y : 0,
    };
  }, [scene]);

  useEffect(() => {
    return () => {
      limparCloneGlb(cenaClonada);
    };
  }, [cenaClonada]);

  useFrame((state, rawDelta) => {
    const raiz = raizRef.current;
    if (!raiz) return;

    const dt = Math.min(rawDelta, 0.05);
    const damp = (cur: number, target: number, speed: number) =>
      MathUtils.lerp(cur, target, 1 - Math.exp(-speed * dt));

    const t = state.clock.elapsedTime;
    const { humor: h, olhar: o } = vivo.current;

    const pulo =
      h === 'feliz' || h === 'animado' || h === 'clicado'
        ? Math.abs(Math.sin(t * 6)) * 0.085
        : h === 'dormindo'
          ? -0.04
          : Math.sin(t * 2.1) * 0.01;

    const tremor = h === 'doidao' || h === 'bravo' ? Math.sin(t * 40) * 0.018 : 0;

    raiz.position.y = damp(raiz.position.y, pulo, 11);
    raiz.position.x = damp(raiz.position.x, tremor, 22);
    raiz.rotation.y = damp(raiz.rotation.y, o.x * 0.36, 9);
    raiz.rotation.x = damp(raiz.rotation.x, -o.y * 0.12, 9);

    if (headBone) {
      headBone.rotation.x = damp(headBone.rotation.x, headRestX - o.y * 0.18, 10);
      headBone.rotation.y = damp(headBone.rotation.y, headRestY + o.x * 0.2, 10);
    }
  });

  const gokuCfg = GOKU_FORMAS[formaGoku] ?? GOKU_FORMAS.base;
  const mostrarAuraGoku = personagem === 'goku' && gokuCfg.auraOpacidade > 0;

  return (
    <group ref={raizRef}>
      {mostrarAuraGoku && (
        <>
          <EnergyAura
            visible
            outerColor={gokuCfg.auraExterna}
            innerColor={gokuCfg.auraInterna}
            opacity={gokuCfg.auraOpacidade}
            speed={gokuCfg.auraVelocidade}
            turbulence={gokuCfg.auraTurbulencia}
            particleColor={gokuCfg.particulasCor}
            particleCount={gokuCfg.particulasQtd}
          />
          <LightningArcs
            visible={Boolean(gokuCfg.temRaios)}
            color={gokuCfg.corRaios}
            intensity={gokuCfg.intensidadeRaios}
          />
        </>
      )}
      <primitive object={cenaClonada} />
    </group>
  );
}

const BonecoPorPersonagem: FC<MascoteCena3DProps> = ({
  personagem,
  humor,
  formaGoku = 'base',
  formaFreeza = 'final',
  formaSanguinius = 'base',
  falando = false,
  olhar,
}) => {
  switch (personagem) {
    case 'goku':
      return <Goku3D humor={humor} forma={formaGoku} falando={falando} olhar={olhar} />;
    case 'freeza':
      return <Freeza3D humor={humor} forma={formaFreeza} falando={falando} olhar={olhar} />;
    case 'boo':
      return <Boo3D humor={humor} falando={falando} olhar={olhar} />;
    case 'gato':
      return <Gato3D humor={humor} falando={falando} olhar={olhar} />;
    case 'dev':
      return <Dev3D humor={humor} falando={falando} olhar={olhar} />;
    case 'faustao':
      return <Faustao3D humor={humor} falando={falando} olhar={olhar} />;
    case 'fudencio':
      return <Fudencio3D humor={humor} falando={falando} olhar={olhar} />;
    case 'manteiga':
      return <Manteiga3D humor={humor} falando={falando} olhar={olhar} />;
    case 'sanguinius':
      return (
        <Sanguinius3D humor={humor} forma={formaSanguinius} falando={falando} olhar={olhar} />
      );
    case 'robo':
    default:
      return <Robo3D humor={humor} falando={falando} olhar={olhar} />;
  }
};

function calcularDimensaoAutomatica(baseSize: number) {
  const multiplicador = 1.38;
  const largura = Math.max(88, Math.round(baseSize * multiplicador));
  const altura = Math.max(100, Math.round(baseSize * multiplicador + (baseSize >= 100 ? 22 : 14)));
  return { largura, altura };
}

export const MascoteCena3D: FC<MascoteCena3DProps> = (props) => {
  const baseTamanho = props.size ?? 144;
  const formaGoku = props.formaGoku ?? 'base';
  const { largura, altura } = calcularDimensaoAutomatica(baseTamanho);
  const urlGlb = MODELOS_GLB[props.personagem];
  const fallbackPersonagem = <BonecoPorPersonagem {...props} />;
  const isMiniatura = baseTamanho < 100;

  return (
    <Canvas
      style={{ width: largura, height: altura, background: 'transparent' }}
      camera={{ position: [0, 0.18, 4.72], fov: 38 }}
      dpr={isMiniatura ? 1 : [1, 2]}
      gl={{
        alpha: true,
        antialias: !isMiniatura,
        powerPreference: isMiniatura ? 'default' : 'high-performance',
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(new Color(0x000000), 0);
      }}
    >
      <ambientLight intensity={0.34} />
      <hemisphereLight args={['#f8fafc', '#1e293b', 0.34]} />
      <directionalLight position={[2.6, 3.8, 3.8]} intensity={1.35} color="#ffffff" />
      <directionalLight position={[-2.8, 1.8, -2.6]} intensity={0.48} color="#e0f2fe" />

      {urlGlb ? (
        <ErroModeloGlbBoundary fallback={fallbackPersonagem}>
          <Suspense fallback={fallbackPersonagem}>
            <ModeloExternoGlb
              url={urlGlb}
              personagem={props.personagem}
              formaGoku={formaGoku}
              humor={props.humor}
              olhar={props.olhar}
            />
          </Suspense>
        </ErroModeloGlbBoundary>
      ) : (
        fallbackPersonagem
      )}
    </Canvas>
  );
};