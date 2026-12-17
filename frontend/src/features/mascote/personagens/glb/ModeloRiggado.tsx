// Caminho: frontend/src/features/mascote/personagens/glb/ModeloRiggado.tsx
import { useEffect, useMemo, useRef, type FC } from 'react';
import { useGLTF } from '@react-three/drei';
import {
  Box3,
  Color,
  Mesh,
  MeshStandardMaterial,
  Vector3,
  type Group,
  type Object3D,
} from 'three';
import { clone as clonarComEsqueleto } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { MascoteHumor } from '../../types/mascote';
import type { ConfigRig, RefMovimento } from './tiposRig';
import { useAnimacaoRig } from './useAnimacaoRig';

export interface ModeloRiggadoProps {
  url: string;
  config: ConfigRig;
  humor: MascoteHumor;
  falando?: boolean;
  olhar: { x: number; y: number };
  movimento?: RefMovimento;
  forma?: string;
  velocidade?: number;
  tinta?: string;
  brilho?: number;
}

function enquadrar(objeto: Object3D, altura: number, baseY: number) {
  objeto.updateMatrixWorld(true);
  const tamanho = new Box3().setFromObject(objeto).getSize(new Vector3());
  objeto.scale.multiplyScalar(
    altura / Math.max(tamanho.x, tamanho.y, tamanho.z, 0.0001)
  );
  objeto.updateMatrixWorld(true);
  const caixa = new Box3().setFromObject(objeto);
  const centro = caixa.getCenter(new Vector3());
  objeto.position.x -= centro.x;
  objeto.position.z -= centro.z;
  objeto.position.y += baseY - caixa.min.y;
}

/** Clona os materiais para não afetar outras instâncias e evita metal preto */
function prepararMateriais(objeto: Object3D): MeshStandardMaterial[] {
  const criados: MeshStandardMaterial[] = [];
  objeto.traverse((obj) => {
    obj.frustumCulled = false;
    if (!(obj instanceof Mesh) || !(obj.material instanceof MeshStandardMaterial)) {
      return;
    }
    const mat = obj.material.clone();
    mat.metalness = 0.2;
    mat.roughness = 0.5;
    mat.emissiveMap = mat.map;
    obj.material = mat;
    criados.push(mat);
  });
  return criados;
}

export const ModeloRiggado: FC<ModeloRiggadoProps> = ({
  url,
  config,
  humor,
  falando = false,
  olhar,
  movimento,
  forma = 'base',
  velocidade = 1,
  tinta = '#ffffff',
  brilho = 0.4,
}) => {
  const { scene } = useGLTF(url);
  const raizRef = useRef<Group>(null);

  const { modelo, materiais } = useMemo(() => {
    const copia = clonarComEsqueleto(scene);
    enquadrar(copia, config.altura, config.baseY);
    return { modelo: copia, materiais: prepararMateriais(copia) };
  }, [scene, config.altura, config.baseY]);

  useEffect(() => {
    materiais.forEach((m) => {
      m.emissive = new Color(tinta);
      m.emissiveIntensity = brilho;
    });
  }, [materiais, tinta, brilho]);

  useEffect(() => {
    return () => {
      materiais.forEach((m) => m.dispose());
    };
  }, [materiais]);

  useAnimacaoRig({
    modelo,
    raizRef,
    config,
    humor,
    falando,
    olhar,
    forma,
    velocidade,
    movimento,
  });

  return (
    <group ref={raizRef}>
      <primitive object={modelo} />
    </group>
  );
};