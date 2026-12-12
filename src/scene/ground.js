// Sol du parc, forêt de cyprès anciens (InstancedMesh) et chaussée Danbi vers le sud.
import * as THREE from 'three';
import { COURT, BRIDGE } from '../model/dimensions.js';
import { getPalette } from './palette.js';
import { rng, toTexture, bridgeCanvas, makeCanvas } from './textures.js';

function grassCanvas() {
  const r = rng(5);
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = '#6d7a4c';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2500; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? 'rgba(92,110,60,0.5)' : v < 0.8 ? 'rgba(130,128,84,0.45)' : 'rgba(150,132,96,0.4)';
    g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 2 + r() * 4);
  }
  return c;
}

export function createGround(scene) {
  const p = getPalette();
  const group = new THREE.Group();
  group.name = 'parc';

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(3200, 3200),
    new THREE.MeshStandardMaterial({ map: toTexture(grassCanvas(), 260, 260), roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Chaussée Danbi (Vermilion Steps Bridge) : 30 m de large, légèrement en pente vers le sud
  const z0 = BRIDGE.zStart;
  const len = BRIDGE.length;
  const topTex = toTexture(bridgeCanvas(), 1, len / 8);
  const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.92 });
  const sideMat = new THREE.MeshStandardMaterial({ color: '#7f7b74', roughness: 0.95 });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE.width, 3, len), [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
  const hN = 1.6;
  const hS = 0.9;
  bridge.rotation.x = Math.atan2(hN - hS, len);
  bridge.position.set(0, (hN + hS) / 2 - 1.5, z0 + len / 2);
  bridge.receiveShadow = true;
  bridge.castShadow = true;
  group.add(bridge);

  // Cyprès : tronc + houppier irrégulier, couleurs variées
  const r = rng(2026);
  const trees = [];
  const step = 15;
  for (let x = -330; x <= 330; x += step) {
    for (let z = -300; z <= 480; z += step) {
      const px = x + (r() - 0.5) * 10;
      const pz = z + (r() - 0.5) * 10;
      if (px > COURT.xMin - 9 && px < COURT.xMax + 9 && pz > COURT.zMin - 9 && pz < COURT.zMax + 12) continue;
      if (Math.abs(px) < BRIDGE.width / 2 + 7 && pz > COURT.zMax) continue;
      if (Math.hypot(px, (pz - 90) * 0.85) > 360) continue;
      if (r() < 0.12) continue;
      trees.push([px, pz, 0.8 + r() * 0.55, r()]);
    }
  }
  const trunkGeo = new THREE.CylinderGeometry(0.35, 0.55, 5, 6).translate(0, 2.5, 0);
  const crownGeo = new THREE.IcosahedronGeometry(1, 1);
  const trunks = new THREE.InstancedMesh(trunkGeo, p.trunk, trees.length);
  const crowns = new THREE.InstancedMesh(crownGeo, p.leaves, trees.length);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  trees.forEach(([x, z, s, v], i) => {
    dummy.position.set(x, 0, z);
    dummy.rotation.set(0, v * 6.28, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, 8.6 * s, z);
    dummy.scale.set(3.6 * s, 6.0 * s, 3.4 * s);
    dummy.rotation.set(0.15 * (v - 0.5), v * 6.28, 0);
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
    col.setHSL(0.29 + v * 0.07, 0.28 + v * 0.14, 0.075 + v * 0.06);
    crowns.setColorAt(i, col);
  });
  trunks.castShadow = true;
  crowns.castShadow = true;
  crowns.receiveShadow = true;
  group.add(trunks, crowns);

  scene.add(group);
  return group;
}
