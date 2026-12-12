// La cour : pavage, chaussée centrale, murs rouges à chaperon de tuiles, salles annexes est / ouest,
// porte de la prière au sud et lampadaires rouges.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { COURT, ANNEX, GATE, TERRACE } from './dimensions.js';
import { getPalette, registerGlow } from '../scene/palette.js';
import { buildAnnexHall } from './annexHall.js';

export function buildCourtyard() {
  const p = getPalette();
  const group = new THREE.Group();
  group.name = 'cour';
  const W = COURT.xMax - COURT.xMin;
  const D = COURT.zMax - COURT.zMin;
  const cx = (COURT.xMax + COURT.xMin) / 2;
  const cz = (COURT.zMax + COURT.zMin) / 2;

  // Pavage gris
  const pav = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshStandardMaterial({ map: p.tex('paving', W / 6, D / 6), roughness: 0.95 }),
  );
  pav.rotation.x = -Math.PI / 2;
  pav.position.set(cx, 0.03, cz);
  pav.receiveShadow = true;
  group.add(pav);

  // Chaussée centrale (de la porte à l'escalier sud)
  const z0 = TERRACE.radii[0] + TERRACE.stairRun;
  const z1 = COURT.zMax - GATE.depth / 2 - 1.5;
  const pathLen = z1 - z0;
  const path = new THREE.Mesh(
    new THREE.BoxGeometry(7, 0.14, pathLen),
    new THREE.MeshStandardMaterial({ map: p.tex('path', 7 / 4, pathLen / 4), roughness: 0.9 }),
  );
  path.position.set(0, 0.07, (z0 + z1) / 2);
  path.receiveShadow = true;
  group.add(path);

  // Murs d'enceinte (ouverture au sud pour la porte, petite porte au nord)
  const t = COURT.wallT;
  const h = COURT.wallH;
  const wallGeos = [];
  const copeGeos = [];
  const seg = (x0, z0_, x1, z1_) => {
    const len = Math.hypot(x1 - x0, z1_ - z0_);
    const ang = Math.atan2(x1 - x0, z1_ - z0_);
    const wg = new THREE.BoxGeometry(t, h, len);
    wg.rotateY(ang);
    wg.translate((x0 + x1) / 2, h / 2, (z0_ + z1_) / 2);
    wallGeos.push(wg);
    const cg = new THREE.BoxGeometry(t + 0.7, 0.55, len + 0.7);
    cg.rotateY(ang);
    cg.translate((x0 + x1) / 2, h + 0.2, (z0_ + z1_) / 2);
    copeGeos.push(cg);
    const ridge = new THREE.BoxGeometry(0.35, 0.35, len + 0.7);
    ridge.rotateY(ang);
    ridge.translate((x0 + x1) / 2, h + 0.6, (z0_ + z1_) / 2);
    copeGeos.push(ridge);
  };
  const { xMin, xMax, zMin, zMax } = COURT;
  const gateHalf = GATE.length / 2 + 1.6;
  seg(xMin, zMin, xMin, zMax);
  seg(xMax, zMin, xMax, zMax);
  seg(xMin, zMax, -gateHalf, zMax);
  seg(gateHalf, zMax, xMax, zMax);
  seg(xMin, zMin, -3, zMin);
  seg(3, zMin, xMax, zMin);
  const walls = new THREE.Mesh(mergeGeometries(wallGeos), p.wallRed);
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);
  const cope = new THREE.Mesh(mergeGeometries(copeGeos), p.coping);
  cope.castShadow = true;
  group.add(cope);

  // Salles annexes est et ouest (façades tournées vers l'axe)
  for (const s of [1, -1]) {
    const a = buildAnnexHall({ length: ANNEX.length, depth: ANNEX.depth, bays: ANNEX.bays, colH: ANNEX.colH, rise: ANNEX.rise, doorsBothSides: false });
    a.position.set(s * ANNEX.x, 0, ANNEX.z);
    a.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
    group.add(a);
  }

  // Porte de la prière pour de bonnes moissons (5 travées, 3 passages)
  const gate = buildAnnexHall({ length: GATE.length, depth: GATE.depth, bays: GATE.bays, colH: GATE.colH, rise: GATE.rise, platformH: 1.5, openBays: [1, 2, 3] });
  gate.position.set(0, 0, GATE.z);
  group.add(gate);

  // Lampadaires rouges le long de la chaussée
  const posts = [];
  for (let z = z0 + 10; z < z1 - 4; z += 14) for (const x of [-6.5, 6.5]) posts.push([x, z]);
  const postGeo = mergeGeometries([
    new THREE.BoxGeometry(0.5, 0.3, 0.5).translate(0, 0.15, 0),
    new THREE.CylinderGeometry(0.09, 0.11, 1.7, 8).translate(0, 1.1, 0),
    new THREE.ConeGeometry(0.38, 0.32, 4).rotateY(Math.PI / 4).translate(0, 2.55, 0),
  ]);
  const headMat = new THREE.MeshStandardMaterial({ color: '#c0392b', roughness: 0.6 });
  registerGlow(headMat, { color: '#ff7a1f', night: 1.0, day: 0 });
  const headGeo = new THREE.BoxGeometry(0.45, 0.55, 0.45).translate(0, 2.12, 0);
  const postMesh = new THREE.InstancedMesh(postGeo, p.red, posts.length);
  const headMesh = new THREE.InstancedMesh(headGeo, headMat, posts.length);
  const dummy = new THREE.Object3D();
  posts.forEach(([x, z], i) => {
    dummy.position.set(x, 0, z);
    dummy.updateMatrix();
    postMesh.setMatrixAt(i, dummy.matrix);
    headMesh.setMatrixAt(i, dummy.matrix);
  });
  postMesh.castShadow = true;
  group.add(postMesh, headMesh);

  return group;
}
