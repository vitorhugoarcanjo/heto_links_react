// Caminho: frontend/src/features/mascote/personagens/goku/roupas/geometries.ts
import * as THREE from 'three';

export function createGokuPuffyPantsGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.092, -0.215),
    new THREE.Vector2(0.118, -0.185),
    new THREE.Vector2(0.152, -0.115),
    new THREE.Vector2(0.156, -0.02),
    new THREE.Vector2(0.136, 0.055),
    new THREE.Vector2(0.001, 0.058),
  ];
  const geo = new THREE.LatheGeometry(pts, 20);
  geo.computeVertexNormals();
  return geo;
}

export function createGokuTornSleeveGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.125, -0.08),
    new THREE.Vector2(0.116, -0.03),
    new THREE.Vector2(0.105, 0.045),
    new THREE.Vector2(0.001, 0.05),
  ];
  const geo = new THREE.LatheGeometry(pts, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < -0.05) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dentado = Math.sin(Math.atan2(z, x) * 5) * 0.022;
      pos.setY(i, y + dentado);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function createGokuGiCollarGeometry(): THREE.BufferGeometry {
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

export function createGokuObiTailGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.026, 0);
  shape.lineTo(0.026, 0);
  shape.lineTo(0.044, -0.22);
  shape.lineTo(0.0, -0.25);
  shape.lineTo(-0.042, -0.21);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.computeVertexNormals();
  return geo;
}