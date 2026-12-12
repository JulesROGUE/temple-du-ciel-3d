// Dimensions du Temple du Ciel (Pékin) — salle des prières pour de bonnes moissons (Qinian Dian)
// et autel de la prière pour les grains (Qigu Tan, la terrasse de marbre à trois niveaux).
//
// 1 unité = 1 mètre. Repère : +Z = sud (entrée), +X = est, +Y = haut. Centre de la salle en (0, 0).
//
// Sources des chiffres :
//  - visitbeijing.com.cn, « 天坛公园：建筑独特 古迹众多 » : terrasse à 3 niveaux, hauteur 5,6 m,
//    diamètres 91 / 80 / 68 m ; salle haute de 38 m, diamètre 32,7 m ; 4 piliers centraux
//    de 19,2 m (diamètre 1,2 m) ; 28 grands piliers ; parc de 273 ha.
//  - Wikipédia (EN) « Temple of Heaven » : 4 + 12 + 12 piliers, construction en bois sans clou,
//    incendie dû à la foudre en 1889, chaussée « Vermilion Steps Bridge » de 360 m, UNESCO 1998.
//  - Wikipédia (FR) « Temple du Ciel » : construction en 1420, trois cercles de marbre.
//
// Proportions verticales et diamètres intermédiaires : mesurés sur les photos de Wikimedia Commons
// listées dans le README (vues de face, de trois-quarts et au téléobjectif). La hauteur totale de
// 38 m est comptée ici depuis la cour (terrasse 5,6 m + socle 0,8 m + salle 31,6 m), ce qui donne
// un toit inférieur de 33,4 m de diamètre, cohérent avec le chiffre de 32,7 m et avec le rapport
// hauteur / largeur relevé sur les photos (≈ 0,94).

export const TERRACE = {
  levels: 3,
  height: 5.6,
  radii: [45.5, 40, 34], // diamètres 91 / 80 / 68 m
  stairRun: 3.74, // 11 marches de 34 cm pour 1,87 m de dénivelé par niveau
  postSpacing: 2.0, // espacement des poteaux de balustrade relevé sur les photos
};

export const PLINTH_H = 0.8;
export const HALL_BASE = TERRACE.height + PLINTH_H; // pied du mur rouge
export const HALL_HEIGHT = 31.6; // pied du mur → sommet du fleuron doré (38 m depuis la cour)

const H = HALL_HEIGHT;

export const HALL = {
  height: H,
  plinthR: 15.8,
  wallR: 14.0, // 0,845 × rayon du toit inférieur
  columnR: 0.55,
  doorTop: 0.145 * H,
  friezeTop: 0.2 * H,
  // Toit inférieur : rayon au bord 16,7 m (Ø 33,4 m)
  lower: { tipR: 16.7, tipY: 0.178 * H, topR: 11.3, topY: 0.296 * H, rows: 260 },
  midDrum: { r: 11.36, ringY: 0.29 * H, paintY: 0.305 * H, bracketY: 0.36 * H, topY: 0.4 * H },
  middle: { tipR: 14.2, tipY: 0.389 * H, topR: 7.6, topY: 0.506 * H, rows: 220 },
  upDrum: { r: 7.65, ringY: 0.5 * H, paintY: 0.515 * H, bracketY: 0.57 * H, topY: 0.615 * H },
  top: { tipR: 10.5, tipY: 0.613 * H, topR: 1.45, topY: 0.848 * H, rows: 170 },
  neckTop: 0.91 * H,
  plaque: { width: 3.0, height: 3.7, r: 8.95, y: 0.541 * H },
  bays: 12,
};

export const COURT = { xMin: -84, xMax: 84, zMin: -60, zMax: 128, wallH: 3.8, wallT: 1.4 };
export const ANNEX = { length: 42, depth: 12.5, bays: 9, x: 62, z: 78, colH: 5.0, rise: 5.6 };
export const GATE = { length: 28, depth: 11, bays: 5, z: 128, colH: 5.6, rise: 6.0 };
export const BRIDGE = { width: 30, length: 300, zStart: 134 };

export const FACTS = [
  { value: '38 m', label: 'de hauteur' },
  { value: '28', label: 'piliers en bois (4 + 12 + 12)' },
  { value: '91 m', label: 'terrasse de marbre à 3 niveaux' },
  { value: '1998', label: 'patrimoine mondial UNESCO' },
];
