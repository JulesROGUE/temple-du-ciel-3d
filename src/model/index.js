// Assemble le Temple du Ciel : terrasse, salle et cour.
import * as THREE from 'three';
import { buildTerrace } from './terrace.js';
import { buildHall } from './hall.js';
import { buildCourtyard } from './courtyard.js';

export function buildTemple() {
  const group = new THREE.Group();
  group.name = 'temple-du-ciel';
  group.add(buildTerrace());
  group.add(buildHall());
  group.add(buildCourtyard());
  return group;
}
