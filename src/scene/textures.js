// Textures générées en code (CanvasTexture) : aucune image téléchargée.
import * as THREE from 'three';

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

export function toTexture(canvas, rx = 1, ry = 1, srgb = true) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}

// Générateur pseudo-aléatoire déterministe (mêmes images à chaque lancement)
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.lineTo(x + w - r, y);
  g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r);
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r);
  g.quadraticCurveTo(x, y, x + r, y);
  g.closePath();
}

// Tuiles vernissées : rangées de tuiles canal (niveaux de gris, teintées par la couleur du matériau)
export function tileCanvas() {
  const [c, g] = makeCanvas(32, 64);
  const grd = g.createLinearGradient(0, 0, 32, 0);
  grd.addColorStop(0, '#4a4f60');
  grd.addColorStop(0.2, '#9aa0b5');
  grd.addColorStop(0.5, '#ffffff');
  grd.addColorStop(0.8, '#9aa0b5');
  grd.addColorStop(1, '#4a4f60');
  g.fillStyle = grd;
  g.fillRect(0, 0, 32, 64);
  g.fillStyle = 'rgba(15,18,35,0.35)';
  g.fillRect(0, 58, 32, 6);
  return c;
}

// Frise peinte des tambours (hexi caihua) : panneaux bleus et verts cernés d'or, médaillons
export function friezeCanvas() {
  const [c, g] = makeCanvas(512, 128);
  g.fillStyle = '#1d3a6a';
  g.fillRect(0, 0, 512, 128);
  g.fillStyle = '#a3322a';
  g.fillRect(0, 0, 512, 7);
  g.fillRect(0, 121, 512, 7);
  g.fillStyle = '#d0aa4c';
  g.fillRect(0, 7, 512, 5);
  g.fillRect(0, 116, 512, 5);
  const panels = [
    { x: 8, col: '#2f6cb6', alt: '#2e927e' },
    { x: 264, col: '#2e927e', alt: '#2f6cb6' },
  ];
  for (const p of panels) {
    g.fillStyle = '#dcb655';
    roundRect(g, p.x, 18, 240, 92, 12);
    g.fill();
    g.fillStyle = p.col;
    roundRect(g, p.x + 6, 24, 228, 80, 9);
    g.fill();
    g.fillStyle = '#e6c25c';
    g.beginPath();
    g.ellipse(p.x + 120, 64, 56, 28, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = p.alt;
    g.beginPath();
    g.ellipse(p.x + 120, 64, 47, 21, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#f3d77f';
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(p.x + 84, 72);
    g.bezierCurveTo(p.x + 102, 42, p.x + 126, 92, p.x + 156, 56);
    g.stroke();
    for (const dx of [30, 210]) {
      g.fillStyle = 'rgba(245,240,226,0.9)';
      g.beginPath();
      g.arc(p.x + dx, 64, 14, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#c99a3c';
      g.beginPath();
      g.arc(p.x + dx, 64, 7, 0, Math.PI * 2);
      g.fill();
    }
  }
  return c;
}

// Consoles (dougong) sous les avant-toits : blocs bleus et verts soulignés d'or sur fond sombre
export function bracketCanvas() {
  const [c, g] = makeCanvas(128, 128);
  g.fillStyle = '#122e2a';
  g.fillRect(0, 0, 128, 128);
  const teal = '#2f8a7a';
  const blue = '#2c5ea2';
  const parts = [
    [50, 98, 28, 24, teal],
    [28, 82, 72, 14, blue],
    [52, 66, 24, 16, teal],
    [16, 50, 96, 14, teal],
    [54, 36, 20, 14, blue],
    [6, 20, 116, 14, blue],
  ];
  g.lineWidth = 2;
  g.strokeStyle = '#d6b04c';
  for (const [x, y, w, h, col] of parts) {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
    g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }
  g.fillStyle = '#1f5b52';
  g.fillRect(0, 0, 128, 18);
  g.fillStyle = '#d6b04c';
  g.fillRect(0, 16, 128, 3);
  g.fillStyle = '#b83a2c';
  g.fillRect(0, 124, 128, 4);
  return c;
}

// Sous-face des avant-toits : chevrons alternés turquoise et bleu, bout doré côté rive (haut du canvas)
export function soffitCanvas() {
  const [c, g] = makeCanvas(32, 64);
  g.fillStyle = '#2c7c72';
  g.fillRect(0, 0, 16, 64);
  g.fillStyle = '#2a4f97';
  g.fillRect(16, 0, 16, 64);
  g.fillStyle = 'rgba(214,176,76,0.9)';
  g.fillRect(15, 0, 2, 64);
  g.fillStyle = '#e0bb55';
  g.beginPath();
  g.arc(8, 7, 5, 0, Math.PI * 2);
  g.arc(24, 7, 5, 0, Math.PI * 2);
  g.fill();
  return c;
}

// Une travée de portes à treillis (4 vantaux) : rouge et or. open = vantaux centraux ouverts.
function drawBay(g, x0, w, h, open, glow) {
  const leaf = w / 4;
  if (!glow) {
    g.fillStyle = '#7a1e16';
    g.fillRect(x0, 0, w, h);
    // imposte
    g.fillStyle = '#9b2a1d';
    g.fillRect(x0, 0, w, h * 0.09);
    g.strokeStyle = '#c99a42';
    g.lineWidth = 2;
    for (let i = 0; i < 8; i++) g.strokeRect(x0 + i * (w / 8) + 3, 4, w / 8 - 6, h * 0.09 - 8);
  } else {
    g.fillStyle = '#000';
    g.fillRect(x0, 0, w, h);
  }
  for (let i = 0; i < 4; i++) {
    const lx = x0 + i * leaf;
    const isOpen = open && (i === 1 || i === 2);
    const top = h * 0.1;
    if (isOpen) {
      g.fillStyle = glow ? '#ffb45e' : '#1a0d08';
      g.fillRect(lx + 2, top, leaf - 4, h - top - 2);
      continue;
    }
    if (glow) {
      g.fillStyle = 'rgba(255,150,60,0.7)';
      g.fillRect(lx + 8, top + 8, leaf - 16, h * 0.5);
      continue;
    }
    g.fillStyle = '#a8301f';
    g.fillRect(lx + 2, top, leaf - 4, h - top - 2);
    // treillis
    const lt = top + 7;
    const lh = h * 0.5;
    g.fillStyle = '#4e120c';
    g.fillRect(lx + 8, lt, leaf - 16, lh);
    g.save();
    g.beginPath();
    g.rect(lx + 8, lt, leaf - 16, lh);
    g.clip();
    g.strokeStyle = '#d29a45';
    g.lineWidth = 2;
    for (let d = -lh; d < leaf + lh; d += 9) {
      g.beginPath();
      g.moveTo(lx + d, lt);
      g.lineTo(lx + d + lh, lt + lh);
      g.moveTo(lx + d + lh, lt);
      g.lineTo(lx + d, lt + lh);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = '#e0b354';
    g.lineWidth = 3;
    g.strokeRect(lx + 8, lt, leaf - 16, lh);
    // panneau bas
    const pt = lt + lh + 10;
    g.strokeRect(lx + 10, pt, leaf - 20, h - pt - 12);
    g.fillStyle = '#d9a94a';
    g.beginPath();
    g.ellipse(lx + leaf / 2, pt + (h - pt - 12) / 2, leaf * 0.22, (h - pt - 12) * 0.28, 0, 0, Math.PI * 2);
    g.fill();
  }
}

// Mur circulaire complet : 12 travées, la travée 0 centrée au sud (u = 0)
export function hallDoorCanvases(bays, openBays) {
  const bw = 256;
  const h = 256;
  const W = bw * bays;
  const [c, g] = makeCanvas(W, h);
  const [e, ge] = makeCanvas(W, h);
  for (let i = 0; i < bays; i++) {
    const open = openBays.includes(i);
    const x0 = i * bw - bw / 2;
    drawBay(g, x0, bw, h, open, false);
    drawBay(ge, x0, bw, h, open, true);
    if (i === 0) {
      drawBay(g, x0 + W, bw, h, open, false);
      drawBay(ge, x0 + W, bw, h, open, true);
    }
  }
  return [c, e];
}

export function bayCanvases(open = false) {
  const [c, g] = makeCanvas(256, 256);
  const [e, ge] = makeCanvas(256, 256);
  drawBay(g, 0, 256, 256, open, false);
  drawBay(ge, 0, 256, 256, open, true);
  return [c, e];
}

// Marbre blanc : panneaux discrets
export function marbleCanvas(seed = 3) {
  const r = rng(seed);
  const [c, g] = makeCanvas(256, 64);
  g.fillStyle = '#ece7db';
  g.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 500; i++) {
    const v = 215 + Math.floor(r() * 30);
    g.fillStyle = `rgba(${v},${v - 4},${v - 12},0.35)`;
    g.fillRect(r() * 256, r() * 64, 2 + r() * 5, 1 + r() * 3);
  }
  g.strokeStyle = 'rgba(150,145,130,0.55)';
  g.lineWidth = 2;
  g.strokeRect(6, 8, 244, 48);
  g.fillStyle = 'rgba(120,115,100,0.35)';
  g.fillRect(0, 60, 256, 4);
  return c;
}

// Dallage clair (sols de la terrasse)
export function slabCanvas(base = '#dcd6c8', line = 'rgba(140,132,118,0.5)', seed = 7) {
  const r = rng(seed);
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const v = Math.floor((r() - 0.5) * 18);
      g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) / 120})`;
      g.fillRect(x * 64, y * 64, 64, 64);
    }
  }
  g.strokeStyle = line;
  g.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    g.beginPath();
    g.moveTo(i * 64, 0);
    g.lineTo(i * 64, 256);
    g.moveTo(0, i * 64);
    g.lineTo(256, i * 64);
    g.stroke();
  }
  return c;
}

// Pavés gris de la cour (appareil en briques posées en rangs décalés)
export function pavingCanvas(seed = 11) {
  const r = rng(seed);
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = '#8f8d87';
  g.fillRect(0, 0, 256, 256);
  const bw = 32;
  const bh = 16;
  for (let y = 0; y < 256 / bh; y++) {
    const off = (y % 2) * (bw / 2);
    for (let x = -1; x < 256 / bw + 1; x++) {
      const v = 128 + Math.floor((r() - 0.5) * 26);
      g.fillStyle = `rgb(${v + 14},${v + 12},${v + 8})`;
      g.fillRect(x * bw + off + 1, y * bh + 1, bw - 2, bh - 2);
    }
  }
  return c;
}

// Chaussée centrale en pierre plus claire
export function pathCanvas() {
  return slabCanvas('#c9c3b5', 'rgba(110,104,92,0.45)', 21);
}

// Rampe sculptée (dragons et nuages stylisés en relief)
export function rampCanvas() {
  const [c, g] = makeCanvas(128, 256);
  g.fillStyle = '#ddd7ca';
  g.fillRect(0, 0, 128, 256);
  g.strokeStyle = 'rgba(120,112,98,0.8)';
  g.lineWidth = 3;
  g.strokeRect(6, 6, 116, 244);
  g.lineWidth = 4;
  g.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    const y = 30 + k * 60;
    g.beginPath();
    g.moveTo(24, y + 10);
    g.bezierCurveTo(44, y - 16, 84, y + 36, 104, y + 4);
    g.stroke();
    g.beginPath();
    g.arc(40, y + 30, 8, 0, Math.PI * 1.5);
    g.arc(86, y + 32, 8, Math.PI, Math.PI * 2.4);
    g.stroke();
  }
  return c;
}

// Plaque du sud : fond bleu, cadre doré, trois caractères stylisés (tracés, pas de police)
export function plaqueCanvas() {
  const [c, g] = makeCanvas(240, 300);
  g.fillStyle = '#c99b36';
  g.fillRect(0, 0, 240, 300);
  g.fillStyle = '#e8c35a';
  g.fillRect(10, 10, 220, 280);
  g.fillStyle = '#16348c';
  g.fillRect(28, 28, 184, 244);
  g.strokeStyle = '#e3bd55';
  g.lineWidth = 3;
  g.strokeRect(36, 36, 168, 228);
  g.strokeStyle = '#f2d27a';
  g.lineWidth = 7;
  g.lineCap = 'round';
  const glyphs = [
    [[-22, -18, 22, -18], [0, -26, 0, 24], [-20, 4, 20, 4], [-16, 22, -4, 10], [16, 22, 6, 10]],
    [[-22, -20, 20, -20], [-16, -2, 18, -2], [0, -28, 0, 26], [-22, 16, 22, 16]],
    [[-22, -22, -22, 24], [-22, -22, 20, -22], [20, -22, 20, 0], [-8, -6, 14, 18], [14, -6, -8, 20]],
  ];
  glyphs.forEach((strokes, k) => {
    const cx = 120;
    const cy = 82 + k * 68;
    for (const [x1, y1, x2, y2] of strokes) {
      g.beginPath();
      g.moveTo(cx + x1, cy + y1);
      g.lineTo(cx + x2, cy + y2);
      g.stroke();
    }
  });
  return c;
}

// Dessus de la chaussée Danbi : trois voies, celle du centre en pierre claire
export function bridgeCanvas() {
  const [c, g] = makeCanvas(256, 64);
  g.fillStyle = '#8f8c85';
  g.fillRect(0, 0, 256, 64);
  g.fillStyle = 'rgba(70,66,60,0.25)';
  for (let y = 0; y < 64; y += 8) g.fillRect(0, y, 256, 1);
  g.fillStyle = '#cdc6b6';
  g.fillRect(100, 0, 56, 64);
  g.fillStyle = 'rgba(110,104,92,0.45)';
  for (let y = 0; y < 64; y += 16) g.fillRect(100, y, 56, 2);
  g.fillStyle = '#6f6b64';
  g.fillRect(0, 0, 6, 64);
  g.fillRect(250, 0, 6, 64);
  return c;
}
