// La salle ronde : socle, mur de 12 travées, tambours peints, trois toits coniques de tuiles bleues,
// col bleu et fleuron doré, plaque au sud.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HALL, HALL_BASE, PLINTH_H, TERRACE } from './dimensions.js';
import { getPalette, registerGlow } from '../scene/palette.js';
import { toTexture, hallDoorCanvases, plaqueCanvas } from '../scene/textures.js';

const SEG = 96;

function mesh(geo, mat, { cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}

// Bande cylindrique ouverte entre y0 et y1
function band(r, y0, y1, mat, rTop = r) {
  const g = new THREE.CylinderGeometry(rTop, r, y1 - y0, SEG, 1, true);
  g.translate(0, (y0 + y1) / 2, 0);
  return mesh(g, mat);
}

// Profil concave d'un toit chinois : plat près de la rive, raide vers le haut
function roofProfile(tipR, tipY, topR, topY, steps = 14) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = tipR + (topR - tipR) * t;
    const y = tipY + (topY - tipY) * Math.pow(t, 1.45);
    pts.push(new THREE.Vector2(r, y));
  }
  return pts;
}

function buildRoof(group, spec, innerR, innerY, p, slopeCourses) {
  const { tipR, tipY, topR, topY, rows } = spec;
  // Dessus en tuiles bleues
  const tileTex = p.tex('tile', rows, slopeCourses);
  const roofMat = new THREE.MeshStandardMaterial({
    color: '#2f4088',
    map: tileTex,
    roughness: 0.42,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });
  registerGlow(roofMat, { color: '#33478f', night: 0.16, day: 0 });
  const top = new THREE.LatheGeometry(roofProfile(tipR, tipY, topR, topY), SEG);
  group.add(mesh(top, roofMat));
  // Rive sombre et filet rouge
  group.add(band(tipR, tipY - 0.5, tipY, p.navy));
  group.add(band(tipR - 0.12, tipY - 0.66, tipY - 0.5, p.rimRed));
  // Sous-face : chevrons peints (de l'intérieur vers la rive)
  const sofTex = p.tex('soffit', Math.round(rows * 0.9), 1);
  const sofMat = new THREE.MeshStandardMaterial({ map: sofTex, roughness: 0.8, side: THREE.DoubleSide });
  registerGlow(sofMat, { color: '#ffffff', night: 0.25, day: 0 });
  sofMat.emissiveMap = sofTex;
  const sof = new THREE.LatheGeometry(
    [new THREE.Vector2(innerR, innerY), new THREE.Vector2(tipR - 0.12, tipY - 0.66)],
    SEG,
  );
  group.add(mesh(sof, sofMat, { cast: false }));
}

function drum(group, d, p, friezeRepeat, bracketRepeat) {
  const fTex = p.tex('frieze', friezeRepeat, 1);
  const fMat = new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.65 });
  fMat.emissiveMap = fTex;
  registerGlow(fMat, { color: '#ffffff', night: 0.45, day: 0.04 });
  const bTex = p.tex('bracket', bracketRepeat, 1);
  const bMat = new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.7 });
  bMat.emissiveMap = bTex;
  registerGlow(bMat, { color: '#ffffff', night: 0.35, day: 0 });
  group.add(band(d.r + 0.18, d.ringY, d.paintY, p.navy));
  group.add(band(d.r, d.paintY, d.bracketY, fMat));
  group.add(band(d.r + 0.08, d.bracketY, d.topY + 0.05, bMat));
}

export function buildHall() {
  const p = getPalette();
  const hall = new THREE.Group();
  hall.name = 'salle';
  const g = new THREE.Group(); // coordonnées relatives au pied du mur
  g.position.y = HALL_BASE;
  hall.add(g);

  // Socle de marbre et marche
  const plinth = new THREE.CylinderGeometry(HALL.plinthR, HALL.plinthR + 0.2, PLINTH_H, SEG);
  plinth.translate(0, TERRACE.height + PLINTH_H / 2, 0);
  hall.add(mesh(plinth, p.marble));
  const step = new THREE.CylinderGeometry(HALL.plinthR + 0.9, HALL.plinthR + 1.0, 0.3, SEG);
  step.translate(0, TERRACE.height + 0.15, 0);
  hall.add(mesh(step, p.marble));

  // Mur de portes à treillis (12 travées, portes ouvertes aux quatre points cardinaux)
  const [doorC, doorE] = hallDoorCanvases(HALL.bays, [0, 3, 6, 9]);
  const doorTex = toTexture(doorC);
  const doorGlow = toTexture(doorE);
  const doorMat = new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.7, emissiveMap: doorGlow });
  registerGlow(doorMat, { color: '#ffd9a8', night: 1.05, day: 0 });
  g.add(band(HALL.wallR, 0, HALL.doorTop, doorMat));
  // intérieur sombre (si l'on regarde au ras des portes)
  const inner = new THREE.CylinderGeometry(HALL.wallR - 0.4, HALL.wallR - 0.4, HALL.friezeTop, 32, 1, true);
  inner.translate(0, HALL.friezeTop / 2, 0);
  g.add(mesh(inner, new THREE.MeshBasicMaterial({ color: '#140906', side: THREE.BackSide }), { cast: false }));

  // 12 colonnes rouges entre les travées
  const cols = [];
  for (let i = 0; i < HALL.bays; i++) {
    const a = ((i + 0.5) / HALL.bays) * Math.PI * 2;
    const c = new THREE.CylinderGeometry(HALL.columnR, HALL.columnR, HALL.doorTop, 14);
    c.translate(Math.sin(a) * (HALL.wallR + 0.12), HALL.doorTop / 2, Math.cos(a) * (HALL.wallR + 0.12));
    cols.push(c);
  }
  g.add(mesh(mergeGeometries(cols), p.red));

  // Frise peinte au-dessus des portes puis consoles sous le toit inférieur
  const circ = 2 * Math.PI * HALL.wallR;
  const fTex = p.tex('frieze', Math.round(circ / 4.2), 1);
  const fMat = new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.65 });
  fMat.emissiveMap = fTex;
  registerGlow(fMat, { color: '#ffffff', night: 0.5, day: 0.04 });
  const fMid = HALL.doorTop + (HALL.friezeTop - HALL.doorTop) * 0.62;
  g.add(band(HALL.wallR + 0.02, HALL.doorTop, fMid, fMat));
  const bTex = p.tex('bracket', Math.round(circ / 1.25), 1);
  const bMat = new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.7 });
  bMat.emissiveMap = bTex;
  registerGlow(bMat, { color: '#ffffff', night: 0.35, day: 0 });
  g.add(band(HALL.wallR + 0.1, fMid, HALL.friezeTop + 0.12, bMat));

  // Toit inférieur, tambour médian, toit médian, tambour supérieur, toit supérieur
  buildRoof(g, HALL.lower, HALL.wallR + 0.2, HALL.friezeTop + 0.1, p, 18);
  drum(g, HALL.midDrum, p, Math.round((2 * Math.PI * HALL.midDrum.r) / 4.2), Math.round((2 * Math.PI * HALL.midDrum.r) / 1.25));
  buildRoof(g, HALL.middle, HALL.midDrum.r + 0.1, HALL.midDrum.topY, p, 20);
  drum(g, HALL.upDrum, p, Math.round((2 * Math.PI * HALL.upDrum.r) / 4.2), Math.round((2 * Math.PI * HALL.upDrum.r) / 1.25));
  buildRoof(g, HALL.top, HALL.upDrum.r + 0.1, HALL.upDrum.topY, p, 26);

  // Col bleu vernissé sous le fleuron
  const neckPts = [
    [1.62, HALL.top.topY - 0.3],
    [1.5, HALL.top.topY + 0.2],
    [1.32, HALL.top.topY + 0.9],
    [1.42, HALL.top.topY + 1.1],
    [1.38, HALL.top.topY + 1.35],
    [1.18, HALL.neckTop - 0.2],
    [1.05, HALL.neckTop],
    [0.01, HALL.neckTop],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  g.add(mesh(new THREE.LatheGeometry(neckPts, 40), p.navy));

  // Fleuron doré (vase + boule)
  const f0 = HALL.neckTop;
  const finPts = [
    [0.01, f0],
    [0.9, f0],
    [0.92, f0 + 0.16],
    [0.5, f0 + 0.36],
    [0.62, f0 + 0.6],
    [0.45, f0 + 0.82],
    [0.36, f0 + 0.95],
    [0.72, f0 + 1.18],
    [0.95, f0 + 1.55],
    [1.0, f0 + 1.9],
    [0.93, f0 + 2.25],
    [0.72, f0 + 2.55],
    [0.38, f0 + 2.76],
    [0.01, HALL.height],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  g.add(mesh(new THREE.LatheGeometry(finPts, 40), p.gold));

  // Plaque bleue à cadre doré, au sud sous le toit supérieur, légèrement inclinée
  const pl = HALL.plaque;
  const plaqueTex = toTexture(plaqueCanvas());
  const plaqueMat = new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.5, metalness: 0.1 });
  plaqueMat.emissiveMap = plaqueTex;
  registerGlow(plaqueMat, { color: '#ffffff', night: 0.6, day: 0.05 });
  const plaque = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(pl.width, pl.height, 0.3), [
    p.gold,
    p.gold,
    p.gold,
    p.gold,
    plaqueMat,
    p.gold,
  ]);
  board.castShadow = true;
  plaque.add(board);
  const arm = new THREE.BoxGeometry(0.25, 0.25, 1.4);
  arm.translate(0, pl.height * 0.3, -0.7);
  plaque.add(mesh(arm, p.redDark));
  plaque.position.set(0, pl.y, pl.r);
  plaque.rotation.x = 0.12;
  g.add(plaque);

  return hall;
}
