// Caminho: frontend/src/features/mascote/personagens/sanguinius/materiais.ts
import { Color, Mesh, MeshStandardMaterial, type Object3D } from 'three';

/**
 * O .glb vem como metal puro, que fica preto sem mapa de ambiente.
 * Aqui o material é clonado (não afeta outros bonecos) e ganha brilho próprio.
 */
export function clarearMateriais(objeto: Object3D): MeshStandardMaterial[] {
  const criados: MeshStandardMaterial[] = [];

  objeto.traverse((obj) => {
    if (!(obj instanceof Mesh) || !(obj.material instanceof MeshStandardMaterial)) return;

    const mat = obj.material.clone();
    mat.metalness = 0.2;
    mat.roughness = 0.5;
    mat.emissive = new Color('#ffffff');
    mat.emissiveMap = mat.map;
    mat.emissiveIntensity = 0.4;
    mat.transparent = false;
    mat.opacity = 1;
    mat.depthWrite = true;
    obj.material = mat;
    criados.push(mat);
  });

  return criados;
}
