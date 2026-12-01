import { useEffect, useMemo, useRef, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getAuraShellGeometry } from '../geometries';

export interface EnergyAuraProps {
  visible: boolean;
  outerColor: string;
  innerColor: string;
  opacity: number;
  speed: number;
  turbulence: number;
  particleColor: string;
  particleCount: number;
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
    float wave = sin(uv.y * 10.0 - uTime * 5.0 + pos.x * 6.0)
               + cos(uv.y * 7.0 - uTime * 3.8 + pos.z * 6.0);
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
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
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
    float fresnel = pow(1.0 - abs(dot(normalize(vNormalView), viewDir)), 1.35);

    // Fluxo contínuo em UV horizontal com repetição suave
    float angleU = sin(vUv.x * 6.2831853) * 1.4 + cos(vUv.x * 6.2831853) * 1.4;
    vec2 flowUv = vec2(angleU * 1.6 + vUv.y * 0.8, vUv.y * 3.8 * uTurbulence - uTime * 2.2);
    float n = fbm(flowUv);

    float bottomFade = smoothstep(0.0, 0.16, vUv.y);
    float topFade = 1.0 - smoothstep(0.45, 1.0, vUv.y + (n - 0.5) * 0.28);
    float flameEdge = smoothstep(0.26, 0.78, n + fresnel * 0.55);

    float alpha = flameEdge * bottomFade * topFade * (0.35 + fresnel * 0.85) * uOpacity;
    if (alpha < 0.01) discard;

    vec3 col = mix(uOuterColor, uInnerColor, smoothstep(0.45, 0.92, n * 0.7 + fresnel * 0.6));
    gl_FragColor = vec4(col, alpha);
  }
`;

export const EnergyAura: FC<EnergyAuraProps> = ({
  visible,
  outerColor,
  innerColor,
  opacity,
  speed,
  turbulence,
  particleColor,
  particleCount,
}) => {
  const shellGeo = useMemo(() => getAuraShellGeometry(), []);
  const pointsRef = useRef<THREE.Points>(null);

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
          uOpacity: { value: opacity },
          uTurbulence: { value: turbulence },
          uOuterColor: { value: new THREE.Color(outerColor) },
          uInnerColor: { value: new THREE.Color(innerColor) },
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
          uOpacity: { value: opacity * 0.65 },
          uTurbulence: { value: turbulence * 0.85 },
          uOuterColor: { value: new THREE.Color(innerColor) },
          uInnerColor: { value: new THREE.Color('#ffffff') },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    outerMat.uniforms.uOpacity.value = opacity;
    outerMat.uniforms.uTurbulence.value = turbulence;
    outerMat.uniforms.uOuterColor.value.set(outerColor);
    outerMat.uniforms.uInnerColor.value.set(innerColor);

    innerMat.uniforms.uOpacity.value = opacity * 0.6;
    innerMat.uniforms.uTurbulence.value = turbulence * 0.85;
    innerMat.uniforms.uOuterColor.value.set(innerColor);
  }, [outerMat, innerMat, outerColor, innerColor, opacity, turbulence]);

  useEffect(() => {
    return () => {
      outerMat.dispose();
      innerMat.dispose();
    };
  }, [outerMat, innerMat]);

  const MAX_PARTICLES = 48;
  const particleState = useMemo(() => {
    const positions = new Float32Array(MAX_PARTICLES * 3);
    const speeds = new Float32Array(MAX_PARTICLES);
    const angles = new Float32Array(MAX_PARTICLES);
    const radii = new Float32Array(MAX_PARTICLES);

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const a = (i / MAX_PARTICLES) * Math.PI * 2 + (i % 5) * 0.37;
      const r = 0.38 + ((i * 19) % 10) * 0.036;
      const y = -0.75 + ((i * 31) % 24) * 0.095;
      angles[i] = a;
      radii[i] = r;
      speeds[i] = 0.9 + ((i * 13) % 10) * 0.14;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(a) * r * 0.75;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setDrawRange(0, Math.min(MAX_PARTICLES, particleCount));
    return { geo, positions, speeds, angles, radii };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    particleState.geo.setDrawRange(0, Math.min(MAX_PARTICLES, particleCount));
  }, [particleState, particleCount]);

  useEffect(() => {
    return () => {
      particleState.geo.dispose();
    };
  }, [particleState]);

  useFrame((_, rawDelta) => {
    if (!visible) return;
    const dt = Math.min(rawDelta, 0.05);
    outerMat.uniforms.uTime.value += dt * speed;
    innerMat.uniforms.uTime.value += dt * speed * 1.25;

    const pts = pointsRef.current;
    if (pts && particleCount > 0) {
      const { positions, speeds, angles, radii, geo } = particleState;
      const count = Math.min(MAX_PARTICLES, particleCount);
      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        positions[idx + 1] += dt * speeds[i] * (0.7 + speed * 0.35);
        angles[i] += dt * 0.9;
        if (positions[idx + 1] > 1.45) {
          positions[idx + 1] = -0.82;
        }
        positions[idx] = Math.cos(angles[i]) * radii[i];
        positions[idx + 2] = Math.sin(angles[i]) * radii[i] * 0.75;
      }
      (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }
  });

  if (!visible || opacity <= 0) return null;

  return (
    <group position={[0, -0.02, -0.02]}>
      <mesh geometry={shellGeo} material={outerMat} scale={[1.02, 1, 0.82]} />
      <mesh geometry={shellGeo} material={innerMat} scale={[0.82, 0.92, 0.66]} />

      {particleCount > 0 && (
        <points ref={pointsRef} geometry={particleState.geo}>
          <pointsMaterial
            color={particleColor}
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
  );
};