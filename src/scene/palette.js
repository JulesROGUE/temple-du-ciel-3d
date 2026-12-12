// Matériaux partagés et gestion de l'éclairage de nuit (émissifs chauds).
import * as THREE from 'three';
import {
  toTexture,
  tileCanvas,
  friezeCanvas,
  bracketCanvas,
  soffitCanvas,
  marbleCanvas,
  slabCanvas,
  pavingCanvas,
  pathCanvas,
  rampCanvas,
  bayCanvases,
} from './textures.js';

const glowEntries = [];

// Enregistre un matériau qui s'allume la nuit (fenêtres, lanternes, frises éclairées)
export function registerGlow(material, { color = '#ffb35c', night = 1, day = 0 } = {}) {
  material.emissive = new THREE.Color(color);
  material.emissiveIntensity = day;
  glowEntries.push({ material, night, day });
  return material;
}

export function applyGlow(isNight) {
  for (const e of glowEntries) e.material.emissiveIntensity = isNight ? e.night : e.day;
}

export function clearGlow() {
  glowEntries.length = 0;
}

let cache = null;

export function getPalette() {
  if (cache) return cache;
  const tile = tileCanvas();
  const frieze = friezeCanvas();
  const bracket = bracketCanvas();
  const soffit = soffitCanvas();
  const marble = marbleCanvas();
  const slab = slabCanvas();
  const paving = pavingCanvas();
  const path = pathCanvas();
  const ramp = rampCanvas();
  const [bay, bayGlow] = bayCanvases(false);
  const [bayOpen, bayOpenGlow] = bayCanvases(true);

  const p = {
    canvases: { tile, frieze, bracket, soffit, marble, slab, paving, path, ramp, bay, bayGlow, bayOpen, bayOpenGlow },
    tex: (name, rx = 1, ry = 1, srgb = true) => toTexture(p.canvases[name], rx, ry, srgb),
    red: new THREE.MeshStandardMaterial({ color: '#a32a1e', roughness: 0.7 }),
    redDark: new THREE.MeshStandardMaterial({ color: '#7e2117', roughness: 0.75 }),
    navy: new THREE.MeshStandardMaterial({ color: '#1b2244', roughness: 0.5, metalness: 0.1 }),
    rimRed: new THREE.MeshStandardMaterial({ color: '#b6452b', roughness: 0.6 }),
    gold: new THREE.MeshStandardMaterial({ color: '#e0b03c', roughness: 0.32, metalness: 0.55, emissive: '#3a2600', emissiveIntensity: 0.6 }),
    marble: new THREE.MeshStandardMaterial({ color: '#f1ece2', roughness: 0.8 }),
    stone: new THREE.MeshStandardMaterial({ color: '#cfc9bd', roughness: 0.85 }),
    wallRed: new THREE.MeshStandardMaterial({ color: '#9b2e22', roughness: 0.85 }),
    coping: new THREE.MeshStandardMaterial({ color: '#2c4a6e', roughness: 0.5, metalness: 0.1 }),
    trunk: new THREE.MeshStandardMaterial({ color: '#5a4636', roughness: 0.95 }),
    leaves: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, flatShading: true }),
  };
  p.leaves.color.set('#ffffff');
  cache = p;
  return p;
}

export function resetPalette() {
  cache = null;
}
