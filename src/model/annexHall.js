// Bâtiment rectangulaire à colonnes rouges et toit à demi-croupe (xieshan) en tuiles bleues :
// sert pour les salles annexes est / ouest et pour la porte de la prière (Qinian Men).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { getPalette, registerGlow } from '../scene/palette.js';

// Toit à demi-croupe : longs pans, croupes basses et pignons verticaux (polygones plans)
function hipGableRoof(Le, De, ye, yr, inset) {
  const hx = Le / 2;
  const hz = De / 2;
  const rx = hx - inset;
  const yg = ye + (yr - ye) * 0.5;
  const zg = (hz * (yr - yg)) / (yr - ye);
  const pos = [];
  const uv = [];
  const tileGroup = [];
  const gableGroup = [];
  const v = (x, y, z) => new THREE.Vector3(x, y, z);

  function poly(pts, hint, target, uvFn) {
    // éventail de triangles, orienté vers l'extérieur (hint)
    const n = new THREE.Vector3().subVectors(pts[1], pts[0]).cross(new THREE.Vector3().subVectors(pts[2], pts[0]));
    const list = n.dot(hint) < 0 ? [...pts].reverse() : pts;
    for (let i = 1; i < list.length - 1; i++) {
      for (const q of [list[0], list[i], list[i + 1]]) {
        pos.push(q.x, q.y, q.z);
        const [u, w] = uvFn(q);
        uv.push(u, w);
      }
      target.push(1);
    }
  }
  const slopeV = (q, axis) => {
    // distance le long de la pente depuis la rive
    const d = axis === 'z' ? hz - Math.abs(q.z) : hx - Math.abs(q.x);
    const run = axis === 'z' ? hz : hx - rx;
    const rise = axis === 'z' ? yr - ye : yg - ye;
    return (d / run) * Math.hypot(run, rise) * 2.6;
  };
  for (const s of [1, -1]) {
    poly(
      [v(-hx, ye, s * hz), v(hx, ye, s * hz), v(rx, yg, s * zg), v(rx, yr, 0), v(-rx, yr, 0), v(-rx, yg, s * zg)],
      v(0, 1, s),
      tileGroup,
      (q) => [q.x * 2.2, slopeV(q, 'z')],
    );
    poly(
      [v(s * hx, ye, hz), v(s * hx, ye, -hz), v(s * rx, yg, -zg), v(s * rx, yg, zg)],
      v(s, 1, 0),
      tileGroup,
      (q) => [q.z * 2.2, slopeV(q, 'x')],
    );
  }
  const tileCount = pos.length / 3;
  for (const s of [1, -1]) {
    poly([v(s * rx, yg, zg), v(s * rx, yg, -zg), v(s * rx, yr, 0)], v(s, 0, 0), gableGroup, (q) => [q.z, q.y]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  geo.addGroup(0, tileCount, 0);
  geo.addGroup(tileCount, pos.length / 3 - tileCount, 1);
  return { geo, rx, yr, yg, zg };
}

// length : le long de x local ; façade principale vers +z local
export function buildAnnexHall({ length, depth, bays, colH, rise, platformH = 1.2, openBays = [], doorsBothSides = true }) {
  const p = getPalette();
  const group = new THREE.Group();
  const bayW = length / bays;

  // Socle de pierre et marches
  const plat = new THREE.Mesh(new THREE.BoxGeometry(length + 3.2, platformH, depth + 3.2), p.stone);
  plat.position.y = platformH / 2;
  plat.castShadow = true;
  plat.receiveShadow = true;
  group.add(plat);
  const stepGeos = [];
  for (const s of doorsBothSides ? [1, -1] : [1]) {
    for (let i = 0; i < 4; i++) {
      const h = (platformH * (i + 1)) / 4;
      const g = new THREE.BoxGeometry(bayW * 1.2, h, 0.4);
      g.translate(0, h / 2, s * (depth / 2 + 1.6 + (3 - i) * 0.4 + 0.2));
      stepGeos.push(g);
    }
  }
  const steps = new THREE.Mesh(mergeGeometries(stepGeos), p.stone);
  steps.receiveShadow = true;
  steps.castShadow = true;
  group.add(steps);

  const y0 = platformH;

  // Colonnes rouges (avant et arrière)
  const colGeos = [];
  for (let i = 0; i <= bays; i++) {
    for (const s of [1, -1]) {
      const c = new THREE.CylinderGeometry(0.34, 0.36, colH, 12);
      c.translate(-length / 2 + i * bayW, y0 + colH / 2, s * (depth / 2));
      colGeos.push(c);
    }
  }
  const cols = new THREE.Mesh(mergeGeometries(colGeos), p.red);
  cols.castShadow = true;
  group.add(cols);

  // Murs : portes à treillis sur les façades, murs pleins rouges aux extrémités
  const front = new THREE.MeshStandardMaterial({ map: p.tex('bay', bays, 1), emissiveMap: p.tex('bayGlow', bays, 1), roughness: 0.7 });
  registerGlow(front, { color: '#ffffff', night: 1.3, day: 0 });
  const back = doorsBothSides ? front : p.wallRed;
  const body = new THREE.Mesh(new THREE.BoxGeometry(length - 0.4, colH, depth - 1.2), [p.wallRed, p.wallRed, p.redDark, p.redDark, front, back]);
  body.position.y = y0 + colH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);
  if (openBays.length) {
    // passages ouverts (porte)
    const dark = new THREE.MeshStandardMaterial({ color: '#1a0c08', roughness: 1 });
    registerGlow(dark, { color: '#ffb35c', night: 0.9, day: 0 });
    for (const b of openBays) {
      for (const s of [1, -1]) {
        const d = new THREE.Mesh(new THREE.PlaneGeometry(bayW * 0.62, colH * 0.8), dark);
        d.position.set(-length / 2 + (b + 0.5) * bayW, y0 + colH * 0.4, s * ((depth - 1.2) / 2 + 0.02));
        if (s < 0) d.rotation.y = Math.PI;
        group.add(d);
      }
    }
  }

  // Frise peinte et consoles sous l'avant-toit
  const fr = new THREE.MeshStandardMaterial({ map: p.tex('frieze', Math.round(length / 4.2), 1), roughness: 0.65 });
  fr.emissiveMap = fr.map;
  registerGlow(fr, { color: '#ffffff', night: 0.35, day: 0.03 });
  const frEnd = new THREE.MeshStandardMaterial({ map: p.tex('frieze', Math.round(depth / 4.2), 1), roughness: 0.65 });
  const friezeH = 1.1;
  const frieze = new THREE.Mesh(new THREE.BoxGeometry(length + 0.8, friezeH, depth + 0.8), [frEnd, frEnd, p.navy, p.navy, fr, fr]);
  frieze.position.y = y0 + colH + friezeH / 2;
  frieze.castShadow = true;
  group.add(frieze);

  // Toit
  const ye = y0 + colH + friezeH;
  const yr = ye + rise;
  const Le = length + 4.6;
  const De = depth + 4.6;
  const roof = hipGableRoof(Le, De, ye, yr, Math.min(4.2, De * 0.24));
  const roofMat = new THREE.MeshStandardMaterial({ color: '#2e3d80', map: p.tex('tile', 1, 1), roughness: 0.45, metalness: 0.12, side: THREE.DoubleSide });
  const gableMat = new THREE.MeshStandardMaterial({ color: '#8f2a1f', roughness: 0.7, side: THREE.DoubleSide });
  const roofMesh = new THREE.Mesh(roof.geo, [roofMat, gableMat]);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  group.add(roofMesh);

  // Sous-face sombre, faîtage et ornements de faîte
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(Le - 0.2, 0.12, De - 0.2), new THREE.MeshStandardMaterial({ color: '#21544d', roughness: 0.8 }));
  soffit.position.y = ye - 0.02;
  group.add(soffit);
  const ridgeGeos = [new THREE.BoxGeometry(roof.rx * 2 + 0.6, 0.8, 0.7).translate(0, yr + 0.25, 0)];
  for (const s of [1, -1]) {
    ridgeGeos.push(new THREE.BoxGeometry(0.7, 1.7, 0.6).translate(s * (roof.rx + 0.1), yr + 0.9, 0));
    ridgeGeos.push(new THREE.BoxGeometry(0.6, 0.5, 1.0).translate(s * (roof.rx - 0.15), yr + 1.6, 0.15));
  }
  const ridge = new THREE.Mesh(mergeGeometries(ridgeGeos), p.navy);
  ridge.castShadow = true;
  group.add(ridge);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(Le + 0.1, 0.35, De + 0.1), p.navy);
  rim.position.y = ye + 0.05;
  group.add(rim);

  return group;
}
