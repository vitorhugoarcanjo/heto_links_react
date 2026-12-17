// Caminho: frontend/src/features/mascote/components/rig/materials.ts
import * as THREE from 'three';

let cachedToonGradient: THREE.DataTexture | null = null;

/**
 * Textura de 3 degraus para MeshToonMaterial (sombra definida estilo anime).
 */
export function getAnimeGradientMap(): THREE.DataTexture {
  if (cachedToonGradient) return cachedToonGradient;

  const tones = new Uint8Array([122, 198, 255]);
  const tex = new THREE.DataTexture(tones, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;

  cachedToonGradient = tex;
  return tex;
}

export interface AnimeToonMaterialOptions {
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  rimColor?: string;
  rimIntensity?: number;
  rimStart?: number;
  rimEnd?: number;
}

export interface AnimeMaterialUniforms {
  uRimColor: { value: THREE.Color };
  uRimStrength: { value: number };
  uRimStart: { value: number };
  uRimEnd: { value: number };
}

function normalizarIntervaloRim(
  inicioRaw: number | undefined,
  fimRaw: number | undefined
): { rimStart: number; rimEnd: number } {
  const rimStart = Math.min(Math.max(inicioRaw ?? 0.56, 0), 0.95);
  const rimEnd = Math.min(
    Math.max(fimRaw ?? 0.94, rimStart + 0.02),
    1
  );
  return { rimStart, rimEnd };
}

/**
 * Cria um MeshToonMaterial com luz de recorte (Fresnel Rim) embutida no shader.
 */
export function createAnimeToonMaterial(
  opts: AnimeToonMaterialOptions
): THREE.MeshToonMaterial {
  const { rimStart, rimEnd } = normalizarIntervaloRim(opts.rimStart, opts.rimEnd);

  const mat = new THREE.MeshToonMaterial({
    color: new THREE.Color(opts.color),
    gradientMap: getAnimeGradientMap(),
    emissive: new THREE.Color(opts.emissive ?? '#000000'),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
  });

  const uniforms: AnimeMaterialUniforms = {
    uRimColor: { value: new THREE.Color(opts.rimColor ?? '#ffffff') },
    uRimStrength: { value: opts.rimIntensity ?? 0.2 },
    uRimStart: { value: rimStart },
    uRimEnd: { value: rimEnd },
  };

  mat.userData.rimUniforms = uniforms;
  mat.customProgramCacheKey = () => 'anime-toon-rim-v1';

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = uniforms.uRimColor;
    shader.uniforms.uRimStrength = uniforms.uRimStrength;
    shader.uniforms.uRimStart = uniforms.uRimStart;
    shader.uniforms.uRimEnd = uniforms.uRimEnd;

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uRimColor;
        uniform float uRimStrength;
        uniform float uRimStart;
        uniform float uRimEnd;`
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        {
          vec3 rimViewDir = normalize(vViewPosition);
          float rimDot = 1.0 - max(dot(normalize(normal), rimViewDir), 0.0);
          float rimFactor = smoothstep(uRimStart, uRimEnd, rimDot);
          totalEmissiveRadiance += uRimColor * (rimFactor * uRimStrength);
        }`
      );
  };

  return mat;
}

export function updateAnimeToonMaterial(
  mat: THREE.MeshToonMaterial,
  opts: AnimeToonMaterialOptions
): void {
  mat.color.set(opts.color);
  mat.emissive.set(opts.emissive ?? '#000000');
  mat.emissiveIntensity = opts.emissiveIntensity ?? 0;

  const u = mat.userData.rimUniforms as AnimeMaterialUniforms | undefined;
  if (u) {
    u.uRimColor.value.set(opts.rimColor ?? '#ffffff');
    u.uRimStrength.value = opts.rimIntensity ?? 0.2;
    if (opts.rimStart !== undefined || opts.rimEnd !== undefined) {
      const { rimStart, rimEnd } = normalizarIntervaloRim(
        opts.rimStart ?? u.uRimStart.value,
        opts.rimEnd ?? u.uRimEnd.value
      );
      u.uRimStart.value = rimStart;
      u.uRimEnd.value = rimEnd;
    }
  }
}