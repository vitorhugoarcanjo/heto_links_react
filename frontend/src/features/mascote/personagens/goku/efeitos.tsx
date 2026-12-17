import { useEffect, useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getAuraShellGeometry } from '../../components/rig/geometries';
import type { GokuFormaSpec } from './config';

export interface GokuEfeitosProps {
  cfg: GokuFormaSpec;
}

export interface GokuRaiosProps {
  visible: boolean;
  color?: string;
  intensity?: number;
}

const AURA_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  uniform float uTime;
  uniform float uTurbulence;

  void main() {
    vUv = uv;

    vec3 pos = position;

    float heightFactor = smoothstep(0.0, 0.85, uv.y);

    float wave =
      sin(uv.y * 10.0 - uTime * 5.0 + pos.x * 6.0) +
      cos(uv.y * 7.0 - uTime * 3.8 + pos.z * 6.0);

    pos += normal * (wave * 0.028 * heightFactor * uTurbulence);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);

    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPos;
  }
`;

const AURA_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  uniform float uTime;
  uniform float uOpacity;
  uniform float uTurbulence;

  uniform vec3 uOuterColor;
  uniform vec3 uInnerColor;

  float hash(vec2 p) {
    return fract(
      sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123
    );
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);

    vec2 u = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(
        hash(i + vec2(0.0, 0.0)),
        hash(i + vec2(1.0, 0.0)),
        u.x
      ),
      mix(
        hash(i + vec2(0.0, 1.0)),
        hash(i + vec2(1.0, 1.0)),
        u.x
      ),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.55;

    for (int i = 0; i < 3; i++) {
      v += amp * noise(p);
      p *= 2.08;
      amp *= 0.5;
    }

    return v;
  }

  void main() {
    vec3 viewDir = normalize(vViewPos);

    float fresnel = pow(
      1.0 - abs(dot(normalize(vNormalView), viewDir)),
      1.35
    );

    float angleU =
      sin(vUv.x * 6.2831853) * 1.4 +
      cos(vUv.x * 6.2831853) * 1.4;

    vec2 flowUv = vec2(
      angleU * 1.6 + vUv.y * 0.8,
      vUv.y * 3.8 * uTurbulence - uTime * 2.2
    );

    float n = fbm(flowUv);

    float bottomFade = smoothstep(0.0, 0.16, vUv.y);

    float topFade =
      1.0 -
      smoothstep(
        0.45,
        1.0,
        vUv.y + (n - 0.5) * 0.28
      );

    float flameEdge = smoothstep(
      0.26,
      0.78,
      n + fresnel * 0.55
    );

    float alpha =
      flameEdge *
      bottomFade *
      topFade *
      (0.35 + fresnel * 0.85) *
      uOpacity;

    if (alpha < 0.01) discard;

    vec3 col = mix(
      uOuterColor,
      uInnerColor,
      smoothstep(0.45, 0.92, n * 0.7 + fresnel * 0.6)
    );

    gl_FragColor = vec4(col, alpha);
  }
`;

const MAX_PARTICLES = 48;
const BOLT_COUNT = 5;
const SEGMENTS_PER_BOLT = 8;
const VERTS_PER_BOLT = (SEGMENTS_PER_BOLT + 1) * 2;

function limitar(
  valor: number,
  minimo: number,
  maximo: number
): number {
  if (!Number.isFinite(valor)) return minimo;
  return Math.max(minimo, Math.min(maximo, valor));
}

function writeBoltRibbon(
  posArr: Float32Array,
  boltIdx: number,
  start: THREE.Vector3,
  end: THREE.Vector3,
  jitter: number,
  width: number,
  work: {
    dir: THREE.Vector3;
    side: THREE.Vector3;
    side2: THREE.Vector3;
    pt: THREE.Vector3;
  }
): void {
  const baseVertex = boltIdx * VERTS_PER_BOLT;

  const { dir, side, side2, pt } = work;

  dir.subVectors(end, start);

  side.set(-dir.y, dir.x, dir.z * 0.3);

  if (side.lengthSq() < 1e-6) {
    side.set(1, 0, 0);
  } else {
    side.normalize();
  }

  side2.crossVectors(dir, side);

  if (side2.lengthSq() < 1e-6) {
    side2.set(0, 1, 0);
  } else {
    side2.normalize();
  }

  for (let i = 0; i <= SEGMENTS_PER_BOLT; i++) {
    const t = i / SEGMENTS_PER_BOLT;
    const envelope = Math.sin(t * Math.PI);

    pt.lerpVectors(start, end, t);

    if (i > 0 && i < SEGMENTS_PER_BOLT) {
      pt.addScaledVector(
        side,
        (Math.random() - 0.5) * jitter * envelope
      );

      pt.addScaledVector(
        side2,
        (Math.random() - 0.5) * jitter * 0.7 * envelope
      );
    }

    const halfW = width * (0.35 + 0.85 * envelope);

    const vLeft = (baseVertex + i * 2) * 3;
    const vRight = (baseVertex + i * 2 + 1) * 3;

    posArr[vLeft] = pt.x - side.x * halfW;
    posArr[vLeft + 1] = pt.y - side.y * halfW;
    posArr[vLeft + 2] = pt.z - side.z * halfW;

    posArr[vRight] = pt.x + side.x * halfW;
    posArr[vRight + 1] = pt.y + side.y * halfW;
    posArr[vRight + 2] = pt.z + side.z * halfW;
  }
}

export const GokuRaios: FC<GokuRaiosProps> = ({
  visible,
  color = '#7dd3fc',
  intensity = 1,
}) => {
  const timerRef = useRef(0);

  const lightRef = useRef<THREE.PointLight>(null);

  const intensitySafe = limitar(intensity, 0, 2);

  const workRef = useRef({
    start: new THREE.Vector3(),
    end: new THREE.Vector3(),
    dir: new THREE.Vector3(),
    side: new THREE.Vector3(),
    side2: new THREE.Vector3(),
    pt: new THREE.Vector3(),
  });

  const { coreGeo, haloGeo } = useMemo(() => {
    const makeGeo = () => {
      const positions = new Float32Array(
        BOLT_COUNT * VERTS_PER_BOLT * 3
      );

      const indices: number[] = [];

      for (let b = 0; b < BOLT_COUNT; b++) {
        const vBase = b * VERTS_PER_BOLT;

        for (let s = 0; s < SEGMENTS_PER_BOLT; s++) {
          const a = vBase + s * 2;
          const c = a + 1;
          const d = a + 2;
          const e = a + 3;

          indices.push(a, c, d, c, e, d);
        }
      }

      const geometry = new THREE.BufferGeometry();

      geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(positions, 3)
      );

      geometry.setIndex(indices);

      return geometry;
    };

    return {
      coreGeo: makeGeo(),
      haloGeo: makeGeo(),
    };
  }, []);

  useEffect(() => {
    return () => {
      coreGeo.dispose();
      haloGeo.dispose();
    };
  }, [coreGeo, haloGeo]);

  useFrame((_, rawDelta) => {
    if (!visible) return;

    const dt = Math.min(rawDelta, 0.05);

    timerRef.current += dt;

    if (timerRef.current < 0.09) return;

    timerRef.current = 0;

    const coreAttr = coreGeo.attributes.position as THREE.BufferAttribute;
    const haloAttr = haloGeo.attributes.position as THREE.BufferAttribute;

    const corePos = coreAttr.array as Float32Array;
    const haloPos = haloAttr.array as Float32Array;

    const {
      start,
      end,
      dir,
      side,
      side2,
      pt,
    } = workRef.current;

    let activeCount = 0;

    for (let b = 0; b < BOLT_COUNT; b++) {
      const active =
        Math.random() < 0.45 + intensitySafe * 0.3;

      if (!active) {
        const base = b * VERTS_PER_BOLT * 3;

        corePos.fill(
          0,
          base,
          base + VERTS_PER_BOLT * 3
        );

        haloPos.fill(
          0,
          base,
          base + VERTS_PER_BOLT * 3
        );

        continue;
      }

      activeCount++;

      const a1 = Math.random() * Math.PI * 2;

      const a2 =
        a1 + (Math.random() - 0.5) * 1.4;

      const r1 = 0.44 + Math.random() * 0.28;
      const r2 = 0.46 + Math.random() * 0.3;

      const y1 = -0.5 + Math.random() * 1.35;
      const y2 = y1 + (Math.random() - 0.5) * 0.75;

      start.set(
        Math.cos(a1) * r1,
        y1,
        Math.sin(a1) * r1 * 0.75 + 0.08
      );

      end.set(
        Math.cos(a2) * r2,
        y2,
        Math.sin(a2) * r2 * 0.75 + 0.08
      );

      writeBoltRibbon(
        corePos,
        b,
        start,
        end,
        0.24,
        0.011 * intensitySafe,
        { dir, side, side2, pt }
      );

      writeBoltRibbon(
        haloPos,
        b,
        start,
        end,
        0.24,
        0.032 * intensitySafe,
        { dir, side, side2, pt }
      );
    }

    coreAttr.needsUpdate = true;
    haloAttr.needsUpdate = true;

    if (lightRef.current) {
      lightRef.current.intensity =
        activeCount > 0
          ? (0.4 + Math.random() * 0.9) * intensitySafe
          : 0;
    }
  });

  if (!visible) return null;

  return (
    <group>
      <pointLight
        ref={lightRef}
        position={[0, 0.25, 0.45]}
        color={color}
        distance={3.5}
        decay={2}
      />

      <mesh geometry={haloGeo}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh geometry={coreGeo}>
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

export const GokuEfeitos: FC<GokuEfeitosProps> = ({ cfg }) => {
  const shellGeo = useMemo(() => getAuraShellGeometry(), []);

  const pointsRef = useRef<THREE.Points>(null);

  const visible = cfg.auraOpacidade > 0;

  const outerMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: AURA_VERTEX,
        fragmentShader: AURA_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: cfg.auraOpacidade },
          uTurbulence: { value: cfg.auraTurbulencia },
          uOuterColor: {
            value: new THREE.Color(cfg.auraExterna),
          },
          uInnerColor: {
            value: new THREE.Color(cfg.auraInterna),
          },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const innerMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: AURA_VERTEX,
        fragmentShader: AURA_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 1.7 },
          uOpacity: { value: cfg.auraOpacidade * 0.65 },
          uTurbulence: {
            value: cfg.auraTurbulencia * 0.85,
          },
          uOuterColor: {
            value: new THREE.Color(cfg.auraInterna),
          },
          uInnerColor: {
            value: new THREE.Color('#ffffff'),
          },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    outerMat.uniforms.uTurbulence.value =
      cfg.auraTurbulencia;

    outerMat.uniforms.uOuterColor.value.set(
      cfg.auraExterna
    );

    outerMat.uniforms.uInnerColor.value.set(
      cfg.auraInterna
    );

    innerMat.uniforms.uTurbulence.value =
      cfg.auraTurbulencia * 0.85;

    innerMat.uniforms.uOuterColor.value.set(
      cfg.auraInterna
    );
  }, [outerMat, innerMat, cfg]);

  useEffect(() => {
    return () => {
      outerMat.dispose();
      innerMat.dispose();
    };
  }, [outerMat, innerMat]);

  const particleState = useMemo(() => {
    const positions = new Float32Array(MAX_PARTICLES * 3);
    const speeds = new Float32Array(MAX_PARTICLES);
    const angles = new Float32Array(MAX_PARTICLES);
    const radii = new Float32Array(MAX_PARTICLES);

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const angle =
        (i / MAX_PARTICLES) * Math.PI * 2 +
        (i % 5) * 0.37;

      const radius =
        0.38 + ((i * 19) % 10) * 0.036;

      const y =
        -0.75 + ((i * 31) % 24) * 0.095;

      angles[i] = angle;
      radii[i] = radius;

      speeds[i] =
        0.9 + ((i * 13) % 10) * 0.14;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] =
        Math.sin(angle) * radius * 0.75;
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3)
    );

    geometry.setDrawRange(
      0,
      Math.min(MAX_PARTICLES, cfg.particulasQtd)
    );

    return {
      geo: geometry,
      positions,
      speeds,
      angles,
      radii,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    particleState.geo.setDrawRange(
      0,
      Math.min(
        MAX_PARTICLES,
        Math.max(0, cfg.particulasQtd)
      )
    );
  }, [particleState, cfg.particulasQtd]);

  useEffect(() => {
    return () => {
      particleState.geo.dispose();
    };
  }, [particleState]);

  useFrame((_, rawDelta) => {
    if (!visible) return;

    const dt = Math.min(rawDelta, 0.05);

    const blend = 1 - Math.exp(-10 * dt);

    outerMat.uniforms.uTime.value +=
      dt * cfg.auraVelocidade;

    innerMat.uniforms.uTime.value +=
      dt * cfg.auraVelocidade * 1.25;

    outerMat.uniforms.uOpacity.value =
      THREE.MathUtils.lerp(
        outerMat.uniforms.uOpacity.value,
        cfg.auraOpacidade,
        blend
      );

    innerMat.uniforms.uOpacity.value =
      THREE.MathUtils.lerp(
        innerMat.uniforms.uOpacity.value,
        cfg.auraOpacidade * 0.6,
        blend
      );

    const points = pointsRef.current;

    if (points && cfg.particulasQtd > 0) {
      const {
        positions,
        speeds,
        angles,
        radii,
        geo,
      } = particleState;

      const count = Math.min(
        MAX_PARTICLES,
        Math.max(0, cfg.particulasQtd)
      );

      for (let i = 0; i < count; i++) {
        const idx = i * 3;

        positions[idx + 1] =
          (positions[idx + 1] ?? 0) +
          dt *
            (speeds[i] ?? 1) *
            (0.7 + cfg.auraVelocidade * 0.35);

        angles[i] = (angles[i] ?? 0) + dt * 0.9;

        if ((positions[idx + 1] ?? 0) > 1.45) {
          positions[idx + 1] = -0.82;
        }

        const angle = angles[i] ?? 0;
        const radius = radii[i] ?? 0.4;

        positions[idx] = Math.cos(angle) * radius;

        positions[idx + 2] =
          Math.sin(angle) * radius * 0.75;
      }

      const positionAttribute =
        geo.attributes.position as THREE.BufferAttribute;

      positionAttribute.needsUpdate = true;
    }
  });

  return (
    <>
      {visible && cfg.auraOpacidade > 0 && (
        <group position={[0, -0.02, -0.02]}>
          <mesh
            geometry={shellGeo}
            material={outerMat}
            scale={[1.02, 1, 0.82]}
          />

          <mesh
            geometry={shellGeo}
            material={innerMat}
            scale={[0.82, 0.92, 0.66]}
          />

          {cfg.particulasQtd > 0 && (
            <points
              ref={pointsRef}
              geometry={particleState.geo}
            >
              <pointsMaterial
                color={cfg.particulasCor}
                size={0.055}
                transparent
                opacity={0.85}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                sizeAttenuation
              />
            </points>
          )}
        </group>
      )}

      <GokuRaios
        visible={Boolean(cfg.temRaios)}
        color={cfg.corRaios}
        intensity={cfg.intensidadeRaios}
      />
    </>
  );
};