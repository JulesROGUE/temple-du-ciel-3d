// L'autel de la prière pour les grains : trois terrasses circulaires de marbre blanc,
// balustrades à poteaux (InstancedMesh), gargouilles, escaliers et rampe sculptée au sud.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TERRACE } from './dimensions.js';
import { getPalette, registerGlow } from '../scene/palette.js';

const LEVEL_H = TERRACE.height / TERRACE.levels;
const RISERS = 11;

// Escaliers : angle (0 = sud), largeur des volées, rampe sculptée centrale
const STAIRS = [
  { angle: 0, flights: [-3.0, 3.0], flightW: 3.2, ramp: 2.6 },
  { angle: Math.PI / 2, flights: [0], flightW: 5.0, ramp: 0 },
  { angle: Math.PI, flights: [0], flightW: 5.0, ramp: 0 },
  { angle: -Math.PI / 2, flights: [0], flightW: 5.0, ramp: 0 },
];

function stairHalfWidth(s) {
  if (s.ramp) return s.ramp / 2 + s.flightW + 0.5;
  return s.flightW / 2 + 0.5;
}

// Matrice : repère local (x latéral, z radial vers l'extérieur) → monde, pour la direction a
function dirMatrix(a, radial, lateral, y) {
  const m = new THREE.Matrix4().makeRotationY(a);
  const pos = new THREE.Vector3(Math.sin(a) * radial + Math.cos(a) * lateral, y, Math.cos(a) * radial - Math.sin(a) * lateral);
  m.setPosition(pos);
  return m;
}

export function buildTerrace() {
  const p = getPalette();
  const group = new THREE.Group();
  group.name = 'terrasse';
  const R = TERRACE.radii;

  // Les trois niveaux (flanc en panneaux de marbre, dessus dallé)
  for (let k = 0; k < TERRACE.levels; k++) {
    const r = R[k];
    const circ = 2 * Math.PI * r;
    const side = new THREE.MeshStandardMaterial({ map: p.tex('marble', Math.round(circ / 3.6), 1), roughness: 0.85 });
    const topTex = p.tex('slab', r / 2.2, r / 2.2);
    const top = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.9 });
    const geo = new THREE.CylinderGeometry(r, r + 0.12, LEVEL_H, 160);
    geo.translate(0, k * LEVEL_H + LEVEL_H / 2, 0);
    const m = new THREE.Mesh(geo, [side, top, top]);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }

  // Balustrades : poteaux à chapiteau arrondi, panneaux entre les poteaux, gargouilles en saillie
  const postGeo = mergeGeometries([
    new THREE.BoxGeometry(0.28, 1.12, 0.28).translate(0, 0.56, 0),
    new THREE.CylinderGeometry(0.16, 0.2, 0.32, 10).translate(0, 1.28, 0),
    new THREE.SphereGeometry(0.15, 10, 6).translate(0, 1.46, 0),
  ]);
  const posts = [];
  const panels = [];
  const spouts = [];
  for (let k = 0; k < TERRACE.levels; k++) {
    const rr = R[k] - 0.3;
    const yTop = (k + 1) * LEVEL_H;
    const n = Math.round((2 * Math.PI * rr) / TERRACE.postSpacing);
    const step = (Math.PI * 2) / n;
    const blocked = (a) =>
      STAIRS.some((s) => {
        const d = a - s.angle;
        return Math.cos(d) > 0 && Math.abs(rr * Math.sin(d)) < stairHalfWidth(s);
      });
    for (let i = 0; i < n; i++) {
      const a = i * step;
      if (blocked(a)) continue;
      posts.push({ a, r: rr, y: yTop });
      spouts.push({ a, r: R[k] + 0.25, y: yTop - 0.28 });
      const an = a + step / 2;
      if (!blocked(a + step)) panels.push({ a: an, r: rr * Math.cos(step / 2), y: yTop, len: 2 * rr * Math.sin(step / 2) - 0.26 });
    }
  }
  const dummy = new THREE.Object3D();
  const postMesh = new THREE.InstancedMesh(postGeo, p.marble, posts.length);
  posts.forEach((q, i) => {
    dummy.position.set(Math.sin(q.a) * q.r, q.y, Math.cos(q.a) * q.r);
    dummy.rotation.set(0, q.a, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    postMesh.setMatrixAt(i, dummy.matrix);
  });
  postMesh.castShadow = true;
  postMesh.receiveShadow = true;
  group.add(postMesh);

  const panelGeo = mergeGeometries([
    new THREE.BoxGeometry(1, 0.62, 0.14).translate(0, 0.36, 0),
    new THREE.BoxGeometry(1, 0.12, 0.22).translate(0, 0.86, 0),
    new THREE.BoxGeometry(1, 0.08, 0.2).translate(0, 0.04, 0),
  ]);
  const panelMesh = new THREE.InstancedMesh(panelGeo, p.marble, panels.length);
  panels.forEach((q, i) => {
    dummy.position.set(Math.sin(q.a) * q.r, q.y, Math.cos(q.a) * q.r);
    dummy.rotation.set(0, q.a, 0);
    dummy.scale.set(q.len, 1, 1);
    dummy.updateMatrix();
    panelMesh.setMatrixAt(i, dummy.matrix);
  });
  panelMesh.castShadow = true;
  panelMesh.receiveShadow = true;
  group.add(panelMesh);

  const spoutGeo = new THREE.BoxGeometry(0.18, 0.16, 0.46);
  const spoutMesh = new THREE.InstancedMesh(spoutGeo, p.stone, spouts.length);
  spouts.forEach((q, i) => {
    dummy.position.set(Math.sin(q.a) * q.r, q.y, Math.cos(q.a) * q.r);
    dummy.rotation.set(0, q.a, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    spoutMesh.setMatrixAt(i, dummy.matrix);
  });
  group.add(spoutMesh);

  // Escaliers (volées de marches), rampes sculptées et rampes d'appui
  const stepGeos = [];
  const rampGeos = [];
  const railGeos = [];
  const run = TERRACE.stairRun;
  const tread = run / RISERS;
  const riser = LEVEL_H / RISERS;
  const slope = Math.atan2(LEVEL_H, run);
  const slopeLen = Math.hypot(LEVEL_H, run);
  for (let k = 0; k < TERRACE.levels; k++) {
    const r0 = R[k];
    const base = k * LEVEL_H;
    for (const s of STAIRS) {
      const widths = s.ramp ? s.flights.map((x) => ({ x: Math.sign(x) * (s.ramp / 2 + s.flightW / 2), w: s.flightW })) : [{ x: 0, w: s.flightW }];
      for (const f of widths) {
        for (let i = 0; i < RISERS; i++) {
          const h = (i + 1) * riser;
          const radial = r0 + run - (i + 0.5) * tread;
          const g = new THREE.BoxGeometry(f.w, h, tread + 0.02);
          g.translate(0, h / 2, 0);
          g.applyMatrix4(dirMatrix(s.angle, radial, f.x, base));
          stepGeos.push(g);
        }
        // massif intérieur caché dans la terrasse (évite les jours contre le flanc courbe)
        const fill = new THREE.BoxGeometry(f.w, LEVEL_H, 1.0);
        fill.translate(0, LEVEL_H / 2, 0);
        fill.applyMatrix4(dirMatrix(s.angle, r0 - 0.45, f.x, base));
        stepGeos.push(fill);
      }
      if (s.ramp) {
        const g = new THREE.BoxGeometry(s.ramp, 0.3, slopeLen + 0.6);
        g.rotateX(slope);
        g.translate(0, LEVEL_H / 2, 0);
        g.applyMatrix4(dirMatrix(s.angle, r0 + run / 2 - 0.1, 0, base));
        rampGeos.push(g);
      }
      const hw = stairHalfWidth(s) - 0.25;
      for (const side of [-1, 1]) {
        // balustrade rampante : main courante, panneau et poteaux comme sur les terrasses
        const rail = new THREE.BoxGeometry(0.24, 0.14, slopeLen + 0.2);
        rail.rotateX(slope);
        rail.translate(0, LEVEL_H / 2 + 1.0, 0);
        rail.applyMatrix4(dirMatrix(s.angle, r0 + run / 2 - 0.1, side * hw, base));
        railGeos.push(rail);
        const pan = new THREE.BoxGeometry(0.14, 0.6, slopeLen);
        pan.rotateX(slope);
        pan.translate(0, LEVEL_H / 2 + 0.42, 0);
        pan.applyMatrix4(dirMatrix(s.angle, r0 + run / 2 - 0.1, side * hw, base));
        railGeos.push(pan);
        for (let j = 1; j < 4; j++) {
          const f = j / 4;
          const post = new THREE.BoxGeometry(0.26, 1.25, 0.26);
          post.translate(0, LEVEL_H * (1 - f) + 0.62, 0);
          post.applyMatrix4(dirMatrix(s.angle, r0 + run * f, side * hw, base));
          railGeos.push(post);
        }
        const block = new THREE.BoxGeometry(0.55, 1.5, 0.55);
        block.translate(0, 0.75, 0);
        block.applyMatrix4(dirMatrix(s.angle, r0 + run + 0.1, side * hw, base));
        railGeos.push(block);
        const wall = new THREE.BoxGeometry(0.5, LEVEL_H + 0.05, run);
        wall.translate(0, LEVEL_H / 2, 0);
        wall.applyMatrix4(dirMatrix(s.angle, r0 + run / 2, side * hw, base));
        railGeos.push(wall);
      }
    }
  }
  const stepsMesh = new THREE.Mesh(mergeGeometries(stepGeos), new THREE.MeshStandardMaterial({ map: p.tex('slab', 1, 1), roughness: 0.85 }));
  stepsMesh.castShadow = true;
  stepsMesh.receiveShadow = true;
  group.add(stepsMesh);
  const rampMesh = new THREE.Mesh(mergeGeometries(rampGeos), new THREE.MeshStandardMaterial({ map: p.tex('ramp', 1, 1), roughness: 0.8 }));
  rampMesh.receiveShadow = true;
  group.add(rampMesh);
  const railMesh = new THREE.Mesh(mergeGeometries(railGeos), p.marble);
  railMesh.castShadow = true;
  railMesh.receiveShadow = true;
  group.add(railMesh);

  // Boîtes-lanternes rouges à toit pyramidal au pied de la terrasse
  const lanternAngles = [14, -14, 30, -30, 76, 104, -76, -104, 166, -166].map((d) => (d * Math.PI) / 180);
  const frameGeo = mergeGeometries([
    ...[
      [-0.62, -0.62],
      [0.62, -0.62],
      [-0.62, 0.62],
      [0.62, 0.62],
    ].map(([x, z]) => new THREE.BoxGeometry(0.12, 2.4, 0.12).translate(x, 1.2, z)),
    new THREE.BoxGeometry(1.45, 0.14, 1.45).translate(0, 0.75, 0),
    new THREE.BoxGeometry(1.45, 0.14, 1.45).translate(0, 2.4, 0),
    new THREE.ConeGeometry(1.25, 0.9, 4, 1).rotateY(Math.PI / 4).translate(0, 2.92, 0),
    new THREE.SphereGeometry(0.14, 8, 6).translate(0, 3.45, 0),
  ]);
  const glassGeo = new THREE.BoxGeometry(1.15, 1.5, 1.15).translate(0, 1.58, 0);
  const lanternFrame = new THREE.InstancedMesh(frameGeo, p.red, lanternAngles.length);
  const glassMat = new THREE.MeshStandardMaterial({ color: '#c0392b', roughness: 0.6 });
  registerGlow(glassMat, { color: '#ff7a1f', night: 0.95, day: 0 });
  const lanternGlass = new THREE.InstancedMesh(glassGeo, glassMat, lanternAngles.length);
  lanternAngles.forEach((a, i) => {
    const r = R[0] + 3.2;
    dummy.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
    dummy.rotation.set(0, a, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lanternFrame.setMatrixAt(i, dummy.matrix);
    lanternGlass.setMatrixAt(i, dummy.matrix);
  });
  lanternFrame.castShadow = true;
  group.add(lanternFrame, lanternGlass);

  return group;
}
