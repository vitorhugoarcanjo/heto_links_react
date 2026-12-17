// Caminho: frontend/src/features/mascote/components/MascoteCena3D.tsx
import {
  Suspense,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FC,
} from 'react';
import { Canvas, useFrame, type RootState } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import {
  Box3,
  Color,
  MathUtils,
  Vector3,
  type Group,
  type Material,
  type Mesh,
  type Object3D,
} from 'three';
import { clone as clonarComEsqueleto } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { MascoteHumor, MascotePersonagemId } from '../types/mascote';
import {
  listarDefinicoesPersonagens,
  obterDefinicaoPersonagem,
  resolverFormaPersonagem,
} from '../personagens/registroPersonagens';
import { TAMANHO_BONECO } from '../config/tamanho';
import type { RefMovimento } from '../personagens/glb/tiposRig';
import { ContextoArraste, type ConfigArraste } from './rig/contextoArraste';
import { ErroBoundary } from './shared/ErroBoundary';
import { resolverIconePersonagem } from './shared/iconePersonagem';

export interface MascoteCena3DProps {
  personagem: MascotePersonagemId;
  humor: MascoteHumor;
  forma?: string;
  size?: number;
  falando?: boolean;
  olhar: { x: number; y: number };
  modelosGlb?: Partial<Record<string, string>>;
  movimento?: RefMovimento;
}

const URLS_GLB_PADRAO: Partial<Record<string, string>> = {};
const CAMERA_CONFIG = { position: [0, 0.14, 5.25] as [number, number, number], fov: 38 };
const DPR_MINIATURA = 1 as const;
const DPR_PADRAO: [number, number] = [1, 2];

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

function normalizarCenaGlb(clone: Object3D, alturaAlvo = 1.9) {
  clone.position.set(0, 0, 0);
  clone.rotation.set(0, 0, 0);
  clone.scale.setScalar(1);
  clone.updateMatrixWorld(true);

  const box = new Box3().setFromObject(clone);
  const tamanho = new Vector3();
  box.getSize(tamanho);

  const maiorDimensao = Math.max(tamanho.y, tamanho.x, tamanho.z, 0.0001);
  const escalaBruta = alturaAlvo / maiorDimensao;
  const escala = Math.min(Math.max(escalaBruta, 0.05), 25);
  clone.scale.setScalar(escala);
  clone.updateMatrixWorld(true);

  const boxEscalado = new Box3().setFromObject(clone);
  const centro = new Vector3();
  boxEscalado.getCenter(centro);

  clone.position.x = -centro.x;
  clone.position.z = -centro.z;
  clone.position.y = -0.82 - boxEscalado.min.y;
}

function descartarCloneGlb(raiz: Object3D) {
  const materiais = new Set<Material>();
  raiz.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.isMesh) {
      mesh.geometry?.dispose?.();
      const mat = mesh.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => materiais.add(m));
      } else if (mat) {
        materiais.add(mat);
      }
    }
  });
  materiais.forEach((m) => m.dispose?.());
}

const ModeloExternoGlb: FC<{
  url: string;
  personagem: MascotePersonagemId;
  forma?: string;
  humor: MascoteHumor;
  falando: boolean;
  olhar: { x: number; y: number };
}> = memo(({ url, personagem, forma, humor, falando, olhar }) => {
  const { scene } = useGLTF(url);
  const raizRef = useRef<Group>(null);
  const vivoRef = useRef({ humor, falando, olhar });
  const headInfoRef = useRef<{
    bone: Object3D | null;
    restX: number;
    restY: number;
  }>({ bone: null, restX: 0, restY: 0 });

  useEffect(() => {
    vivoRef.current = { humor, falando, olhar };
  }, [humor, falando, olhar]);

  const definicao = useMemo(
    () => obterDefinicaoPersonagem(personagem),
    [personagem]
  );
  const EfeitosGlb = definicao.efeitosGlb;

  const cenaClonada = useMemo(() => {
    const clone = clonarComEsqueleto(scene);
    normalizarCenaGlb(clone, 1.9);
    return clone;
  }, [scene]);

  useEffect(() => {
    let foundHead: Object3D | null = null;
    cenaClonada.traverse((obj) => {
      if (!foundHead && /head/i.test(obj.name)) {
        foundHead = obj;
      }
    });
    const headObj = foundHead as Object3D | null;
    headInfoRef.current = {
      bone: headObj,
      restX: headObj ? headObj.rotation.x : 0,
      restY: headObj ? headObj.rotation.y : 0,
    };

    return () => {
      headInfoRef.current = { bone: null, restX: 0, restY: 0 };
      descartarCloneGlb(cenaClonada);
    };
  }, [cenaClonada]);

  useFrame((state, rawDelta) => {
    const raiz = raizRef.current;
    if (!raiz) return;

    const dt = Math.min(rawDelta, 0.05);
    const damp = (cur: number, target: number, speed: number) =>
      MathUtils.lerp(cur, target, 1 - Math.exp(-speed * dt));

    const t = state.clock.elapsedTime;
    const { humor: h, falando: fal, olhar: o } = vivoRef.current;

    const pulo =
      h === 'feliz' || h === 'animado' || h === 'clicado'
        ? Math.abs(Math.sin(t * 6)) * 0.085
        : h === 'dormindo'
          ? -0.04
          : Math.sin(t * 2.1) * 0.01;

    const balancoFala = fal ? Math.sin(t * 14) * 0.025 : 0;
    const tremor =
      h === 'doidao' || h === 'bravo' ? Math.sin(t * 40) * 0.018 : 0;

    raiz.position.y = damp(raiz.position.y, pulo + Math.abs(balancoFala) * 0.4, 11);
    raiz.position.x = damp(raiz.position.x, tremor, 22);
    raiz.rotation.y = damp(raiz.rotation.y, o.x * 0.36, 9);
    raiz.rotation.x = damp(raiz.rotation.x, -o.y * 0.12 + balancoFala, 9);

    const { bone: headBone, restX, restY } = headInfoRef.current;
    if (headBone) {
      headBone.rotation.x = damp(
        headBone.rotation.x,
        restX - o.y * 0.18 + balancoFala * 1.3,
        10
      );
      headBone.rotation.y = damp(headBone.rotation.y, restY + o.x * 0.2, 10);
    }
  });

  return (
    <group ref={raizRef}>
      {EfeitosGlb && <EfeitosGlb humor={humor} forma={forma} />}
      <primitive object={cenaClonada} />
    </group>
  );
});

ModeloExternoGlb.displayName = 'ModeloExternoGlb';

function resolverUrlGlb(
  definicaoId: string,
  personagem: MascotePersonagemId,
  glbUrlDefinicao?: string,
  modelosGlb?: Partial<Record<string, string>>
): string | undefined {
  return (
    modelosGlb?.[definicaoId] ??
    modelosGlb?.[personagem] ??
    glbUrlDefinicao ??
    URLS_GLB_PADRAO[definicaoId]
  );
}

const BonecoPorPersonagem: FC<
  MascoteCena3DProps & { formaResolvida?: string; urlGlb?: string }
> = memo(({ personagem, humor, formaResolvida, falando = false, olhar, urlGlb, movimento }) => {
  const definicao = useMemo(
    () => obterDefinicaoPersonagem(personagem),
    [personagem]
  );

  const Componente3D = useMemo(
    () =>
      definicao.componente3D ??
      listarDefinicoesPersonagens().find((d) => Boolean(d.componente3D))
        ?.componente3D,
    [definicao.componente3D]
  );

  if (!Componente3D) return null;

  return (
    <Componente3D
      humor={humor}
      forma={formaResolvida}
      falando={falando}
      olhar={olhar}
      glbUrl={urlGlb}
      movimento={movimento}
    />
  );
});

BonecoPorPersonagem.displayName = 'BonecoPorPersonagem';

export const MascoteCena3D: FC<MascoteCena3DProps> = memo((props) => {
  const [contextoPerdido, setContextoPerdido] = useState(false);
  const glDomRef = useRef<HTMLCanvasElement | null>(null);
  const listenersRef = useRef<{
    lost: (ev: Event) => void;
    restored: () => void;
  } | null>(null);

  const baseTamanho = props.size ?? TAMANHO_BONECO;
  const isMiniatura = baseTamanho < 100;
  const webglDisponivel = useMemo(() => verificarSuporteWebgl(), []);

  const definicao = useMemo(
    () => obterDefinicaoPersonagem(props.personagem),
    [props.personagem]
  );

  const formaAtiva = useMemo(
    () => resolverFormaPersonagem(definicao.id, props.forma),
    [definicao.id, props.forma]
  );

  const urlGlbResolvida = useMemo(
    () =>
      resolverUrlGlb(
        definicao.id,
        props.personagem,
        definicao.glbUrl,
        props.modelosGlb
      ),
    [definicao.id, definicao.glbUrl, props.modelosGlb, props.personagem]
  );

  const urlGlbNoContainer = definicao.renderizarGlbProprio
    ? undefined
    : urlGlbResolvida;

  const ctxArraste = useMemo<ConfigArraste | null>(
    () =>
      props.movimento
        ? {
            movimento: props.movimento,
            intensidade: definicao.intensidadeArraste ?? 1,
            estilo: definicao.estiloArraste ?? 'bater',
          }
        : null,
    [props.movimento, definicao.intensidadeArraste, definicao.estiloArraste]
  );

  const canvasStyle = useMemo<CSSProperties>(
    () => ({
      width: baseTamanho,
      height: baseTamanho,
      background: 'transparent',
      display: 'block',
      margin: '0 auto',
    }),
    [baseTamanho]
  );

  const glConfig = useMemo(
    () => ({
      alpha: true,
      antialias: !isMiniatura,
      preserveDrawingBuffer: !isMiniatura, // necessário para o hit-test por pixel
      powerPreference: (isMiniatura ? 'default' : 'high-performance') as
        | 'default'
        | 'high-performance',
    }),
    [isMiniatura]
  );

  const limparListenersContexto = useCallback(() => {
    const dom = glDomRef.current;
    const listeners = listenersRef.current;
    if (dom && listeners) {
      dom.removeEventListener('webglcontextlost', listeners.lost);
      dom.removeEventListener('webglcontextrestored', listeners.restored);
    }
    glDomRef.current = null;
    listenersRef.current = null;
  }, []);

  useEffect(() => limparListenersContexto, [limparListenersContexto]);

  const handleCanvasCreated = useCallback(
    ({ gl }: RootState) => {
      gl.setClearColor(new Color(0x000000), 0);
      limparListenersContexto();

      const dom = gl.domElement;
      const lost = (ev: Event) => {
        ev.preventDefault();
        setContextoPerdido(true);
      };
      const restored = () => {
        setContextoPerdido(false);
      };

      dom.addEventListener('webglcontextlost', lost);
      dom.addEventListener('webglcontextrestored', restored);
      glDomRef.current = dom;
      listenersRef.current = { lost, restored };
    },
    [limparListenersContexto]
  );

  const iconeFallback = useMemo(
    () => resolverIconePersonagem(definicao),
    [definicao]
  );

  const fallbackSemWebgl = (
    <div
      style={{
        width: baseTamanho,
        height: baseTamanho,
        borderRadius: 16,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        padding: 8,
        textAlign: 'center',
        background:
          'radial-gradient(circle at 50% 25%, rgba(56, 189, 248, 0.24), rgba(15, 23, 42, 0.92))',
        border: '1px solid rgba(148, 163, 184, 0.45)',
        boxShadow: '0 10px 24px rgba(2, 6, 23, 0.45)',
        color: '#f8fafc',
        boxSizing: 'border-box',
        userSelect: 'none',
        transform: `translate3d(${Math.round(props.olhar.x * 4)}px, ${Math.round(
          props.olhar.y * 4
        )}px, 0)`,
        transition: 'transform 120ms ease-out',
      }}
      title="Modo visual 2D ativo (WebGL indisponível nesta janela)"
    >
      <span
        style={{
          fontSize: Math.max(22, Math.round(baseTamanho * 0.24)),
          lineHeight: 1,
        }}
      >
        {iconeFallback}
      </span>
      <strong style={{ fontSize: isMiniatura ? 11 : 13, lineHeight: 1.2 }}>
        {definicao.nome}
      </strong>
      {!isMiniatura && (
        <span style={{ fontSize: 10, opacity: 0.8 }}>
          {formaAtiva ? `${formaAtiva} • ` : ''}
          {props.humor}
        </span>
      )}
    </div>
  );

  if (!webglDisponivel || contextoPerdido) {
    return fallbackSemWebgl;
  }

  const fallbackPersonagem = (
    <BonecoPorPersonagem
      {...props}
      formaResolvida={formaAtiva}
      urlGlb={urlGlbResolvida}
    />
  );

  return (
    <ErroBoundary fallback={fallbackSemWebgl}>
      <Canvas
        style={canvasStyle}
        camera={CAMERA_CONFIG}
        dpr={isMiniatura ? DPR_MINIATURA : DPR_PADRAO}
        gl={glConfig}
        onCreated={handleCanvasCreated}
      >
        <ContextoArraste.Provider value={ctxArraste}>
          <ambientLight intensity={0.45} />
          <hemisphereLight args={['#f8fafc', '#1e293b', 0.45]} />
          <directionalLight
            position={[2.6, 3.8, 3.8]}
            intensity={1.45}
            color="#ffffff"
          />
          <directionalLight
            position={[-2.8, 1.8, -2.6]}
            intensity={0.55}
            color="#e0f2fe"
          />

          {urlGlbNoContainer ? (
            <ErroBoundary
              key={urlGlbNoContainer}
              fallback={fallbackPersonagem}
            >
              <Suspense fallback={fallbackPersonagem}>
                <ModeloExternoGlb
                  url={urlGlbNoContainer}
                  personagem={props.personagem}
                  forma={formaAtiva}
                  humor={props.humor}
                  falando={Boolean(props.falando)}
                  olhar={props.olhar}
                />
              </Suspense>
            </ErroBoundary>
          ) : (
            fallbackPersonagem
          )}
        </ContextoArraste.Provider>
      </Canvas>
    </ErroBoundary>
  );
});

MascoteCena3D.displayName = 'MascoteCena3D';