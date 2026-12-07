// Caminho: frontend/src/features/mascote/components/MascoteCena3D.tsx
import {
  Component,
  Suspense,
  useMemo,
  useRef,
  type ErrorInfo,
  type FC,
  type ReactNode,
} from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, Color, MathUtils, Vector3, type Group, type Object3D } from 'three';
import { clone as clonarComEsqueleto } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { MascoteHumor, MascotePersonagemId } from '../types/mascote';
import {
  obterDefinicaoPersonagem,
  REGISTRO_PERSONAGENS,
} from '../personagens/registroPersonagens';
import {
  GOKU_FORMAS_CONFIG,
  type GokuFormaId,
} from '../personagens/goku/config';
import { GokuEfeitos } from '../personagens/goku/efeitos';
import type { FreezaFormaId } from '../personagens/freeza/config';
import type { SanguiniusFormaId } from '../personagens/sanguinius/config';
import type { RefMovimento } from '../personagens/glb/tiposRig';
import { ContextoArraste, type ConfigArraste } from './rig/contextoArraste';

export interface MascoteCena3DProps {
  personagem: MascotePersonagemId;
  humor: MascoteHumor;
  formaGoku?: GokuFormaId;
  formaFreeza?: FreezaFormaId;
  formaSanguinius?: SanguiniusFormaId;
  size?: number;
  falando?: boolean;
  olhar: { x: number; y: number };
  modelosGlb?: Partial<Record<string, string>>;
  /** Movimento do arraste (ref vinda do MascoteWidget) */
  movimento?: RefMovimento;
}

const URLS_GLB_PADRAO: Partial<Record<string, string>> = {};

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  falhou: boolean;
}

class ErroModeloGlbBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { falhou: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { falhou: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Fallback automatico para o componente 3D do personagem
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

class ErroWebglBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { falhou: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { falhou: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Fallback visual HTML/CSS quando o contexto WebGL falhar
  }

  render() {
    if (this.state.falhou) return this.props.fallback;
    return this.props.children;
  }
}

let cacheSuporteWebgl: boolean | null = null;

function verificarSuporteWebgl(): boolean {
  if (cacheSuporteWebgl !== null) return cacheSuporteWebgl;
  if (typeof document === 'undefined') {
    cacheSuporteWebgl = false;
    return false;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');

    if (!gl) {
      cacheSuporteWebgl = false;
      return false;
    }

    const loseContext = (gl as WebGLRenderingContext).getExtension?.(
      'WEBGL_lose_context'
    );
    loseContext?.loseContext();

    cacheSuporteWebgl = true;
    return true;
  } catch {
    cacheSuporteWebgl = false;
    return false;
  }
}

const ICONE_FALLBACK_POR_AMBIENTE: Record<
  'aura' | 'faiscas' | 'asas' | 'calmo' | 'caos',
  string
> = {
  aura: '🔥',
  asas: '🪽',
  faiscas: '🤖',
  calmo: '🐾',
  caos: '⚡',
};

function normalizarCenaGlb(clone: Object3D, alturaAlvo = 1.95) {
  clone.position.set(0, 0, 0);
  clone.rotation.set(0, 0, 0);
  clone.scale.setScalar(1);
  clone.updateMatrixWorld(true);

  const box = new Box3().setFromObject(clone);
  const tamanho = new Vector3();
  box.getSize(tamanho);

  const maiorDimensao = Math.max(tamanho.y, tamanho.x, tamanho.z, 0.0001);
  const escala = alturaAlvo / maiorDimensao;
  clone.scale.setScalar(escala);
  clone.updateMatrixWorld(true);

  const boxEscalado = new Box3().setFromObject(clone);
  const centro = new Vector3();
  boxEscalado.getCenter(centro);

  clone.position.x = -centro.x;
  clone.position.z = -centro.z;
  clone.position.y = -0.82 - boxEscalado.min.y;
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
    // mantém a malha ligada aos ossos em modelos .glb com esqueleto
    const clone = clonarComEsqueleto(scene);
    normalizarCenaGlb(clone, 1.95);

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

  const gokuCfg = GOKU_FORMAS_CONFIG[formaGoku] ?? GOKU_FORMAS_CONFIG.base;
  const mostrarAuraGoku = personagem === 'goku' && gokuCfg.auraOpacidade > 0;

  return (
    <group ref={raizRef}>
      {mostrarAuraGoku && <GokuEfeitos cfg={gokuCfg} />}
      <primitive object={cenaClonada} />
    </group>
  );
}

function resolverFormaAtiva(props: MascoteCena3DProps): string | undefined {
  if (props.personagem === 'goku') return props.formaGoku ?? 'base';
  if (props.personagem === 'freeza') return props.formaFreeza ?? 'final';
  if (props.personagem === 'sanguinius') return props.formaSanguinius ?? 'base';
  return undefined;
}

function resolverUrlGlb(props: MascoteCena3DProps): string | undefined {
  const definicao = obterDefinicaoPersonagem(props.personagem);
  return (
    props.modelosGlb?.[props.personagem] ??
    definicao.glbUrl ??
    URLS_GLB_PADRAO[props.personagem]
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
  modelosGlb,
  movimento,
}) => {
  const definicao = obterDefinicaoPersonagem(personagem);
  const Componente3D =
    definicao.componente3D ?? REGISTRO_PERSONAGENS.robo?.componente3D;

  if (!Componente3D) return null;

  const forma = resolverFormaAtiva({
    personagem,
    humor,
    formaGoku,
    formaFreeza,
    formaSanguinius,
    falando,
    olhar,
    modelosGlb,
  });

  const glbUrl = resolverUrlGlb({
    personagem,
    humor,
    formaGoku,
    formaFreeza,
    formaSanguinius,
    falando,
    olhar,
    modelosGlb,
  });

  return (
    <Componente3D
      humor={humor}
      forma={forma}
      falando={falando}
      olhar={olhar}
      glbUrl={glbUrl}
      movimento={movimento}
    />
  );
};

const ESCALA_PADRAO = 1.38;

function calcularDimensaoAutomatica(baseSize: number, personagem: MascotePersonagemId) {
  // cada boneco define o próprio tamanho no registro; miniaturas usam sempre o padrão
  const escalaDoBoneco = obterDefinicaoPersonagem(personagem).escalaWidget;
  const multiplicador = baseSize >= 100 ? (escalaDoBoneco ?? ESCALA_PADRAO) : ESCALA_PADRAO;
  const largura = Math.max(88, Math.round(baseSize * multiplicador));
  const altura = Math.max(
    100,
    Math.round(baseSize * multiplicador + (baseSize >= 100 ? 22 : 14))
  );
  return { largura, altura };
}

export const MascoteCena3D: FC<MascoteCena3DProps> = (props) => {
  const baseTamanho = props.size ?? 144;
  const formaGoku = props.formaGoku ?? 'base';
  const { largura, altura } = calcularDimensaoAutomatica(baseTamanho, props.personagem);
  const usarGlbExternoNoContainer = props.personagem !== 'sanguinius';
  const urlGlb = usarGlbExternoNoContainer ? resolverUrlGlb(props) : undefined;
  const fallbackPersonagem = <BonecoPorPersonagem {...props} />;
  const isMiniatura = baseTamanho < 100;
  const definicaoArraste = obterDefinicaoPersonagem(props.personagem);
  const webglDisponivel = useMemo(() => verificarSuporteWebgl(), []);

  const ctxArraste = useMemo<ConfigArraste | null>(
    () =>
      props.movimento
        ? {
            movimento: props.movimento,
            intensidade: definicaoArraste.intensidadeArraste ?? 1,
            estilo: definicaoArraste.estiloArraste ?? 'bater',
          }
        : null,
    [props.movimento, definicaoArraste.intensidadeArraste, definicaoArraste.estiloArraste]
  );

  const formaAtiva = resolverFormaAtiva(props);
  const iconeFallback =
    ICONE_FALLBACK_POR_AMBIENTE[definicaoArraste.efeitos.efeitoAmbiente] ?? '🤖';

  const fallbackSemWebgl = (
    <div
      style={{
        width: largura,
        height: altura,
        borderRadius: 18,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        padding: 10,
        textAlign: 'center',
        background:
          'radial-gradient(circle at 50% 25%, rgba(56, 189, 248, 0.24), rgba(15, 23, 42, 0.92))',
        border: '1px solid rgba(148, 163, 184, 0.45)',
        boxShadow: '0 10px 24px rgba(2, 6, 23, 0.45)',
        color: '#f8fafc',
        boxSizing: 'border-box',
        userSelect: 'none',
        transform: `translate3d(${Math.round(props.olhar.x * 4)}px, ${Math.round(props.olhar.y * 4)}px, 0)`,
        transition: 'transform 120ms ease-out',
      }}
      title="Modo visual 2D ativo (WebGL indisponível nesta janela)"
    >
      <span style={{ fontSize: Math.max(26, Math.round(altura * 0.26)), lineHeight: 1 }}>
        {iconeFallback}
      </span>
      <strong style={{ fontSize: isMiniatura ? 11 : 13, lineHeight: 1.2 }}>
        {definicaoArraste.nome}
      </strong>
      {!isMiniatura && (
        <span style={{ fontSize: 10, opacity: 0.8 }}>
          {formaAtiva ? `${formaAtiva} • ` : ''}
          {props.humor}
        </span>
      )}
    </div>
  );

  if (!webglDisponivel) {
    return fallbackSemWebgl;
  }

  return (
    <ErroWebglBoundary fallback={fallbackSemWebgl}>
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
        <ContextoArraste.Provider value={ctxArraste}>
          <ambientLight intensity={0.45} />
          <hemisphereLight args={['#f8fafc', '#1e293b', 0.45]} />
          <directionalLight position={[2.6, 3.8, 3.8]} intensity={1.45} color="#ffffff" />
          <directionalLight position={[-2.8, 1.8, -2.6]} intensity={0.55} color="#e0f2fe" />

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
        </ContextoArraste.Provider>
      </Canvas>
    </ErroWebglBoundary>
  );
};