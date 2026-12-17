// Caminho: frontend/src/features/mascote/personagens/boo/roupas/geometries.ts
import * as THREE from 'three';

export function createBooPuffyPantsGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.088, -0.215),
    new THREE.Vector2(0.116, -0.19),
    new THREE.Vector2(0.168, -0.125),
    new THREE.Vector2(0.175, -0.03),
    new THREE.Vector2(0.145, 0.055),
    new THREE.Vector2(0.001, 0.058),
  ];
  const geo = new THREE.LatheGeometry(pts, 22);
  geo.computeVertexNormals();
  return geo;
}

export function createBooCapeGeometry(
  largura = 0.62,
  altura = 0.74
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(largura, altura, 10, 14);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const v = (altura / 2 - y) / altura;
    const xNorm = x / (largura / 2);

    const alargamento = 0.72 + v * 0.42;
    const dobraZ =
      -Math.pow(v, 1.35) * 0.14 - Math.cos(xNorm * Math.PI * 0.5) * 0.04;
    const ondaBarra =
      v > 0.7 ? Math.sin(xNorm * Math.PI * 2.5) * 0.025 * (v - 0.7) : 0;

    pos.setXYZ(i, x * alargamento, y - altura / 2 + ondaBarra, dobraZ);
  }

  geo.computeVertexNormals();
  return geo;
}

export function createBooCollarGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.15, 0.19);
  shape.lineTo(-0.08, 0.21);
  shape.lineTo(0, -0.02);
  shape.lineTo(0.08, 0.21);
  shape.lineTo(0.15, 0.19);
  shape.lineTo(0.035, -0.09);
  shape.lineTo(-0.035, -0.09);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.computeVertexNormals();
  return geo;
}