// Lumières : soleil (ombres), ciel (hémisphère) et projecteurs chauds pour la nuit.
import * as THREE from 'three';
import { HALL_BASE } from '../model/dimensions.js';

export const SUN_DIR = new THREE.Vector3(0.55, 0.78, 0.62);
export const MOON_DIR = new THREE.Vector3(-0.55, 0.62, 0.42);

export function createLights(scene) {
  const hemi = new THREE.HemisphereLight('#d6e8ff', '#a59780', 1.0);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff1dc', 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -125;
  sc.right = 125;
  sc.top = 125;
  sc.bottom = -125;
  sc.near = 10;
  sc.far = 600;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.06;
  sun.target.position.set(0, 0, 25);
  scene.add(sun, sun.target);

  // Projecteurs de nuit au pied de la salle (sans ombres)
  const spots = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const l = new THREE.PointLight('#ffbf73', 260, 75, 2);
    l.position.set(Math.sin(a) * 23, HALL_BASE + 0.6, Math.cos(a) * 23);
    l.visible = false;
    scene.add(l);
    spots.push(l);
  }
  const gateLight = new THREE.PointLight('#ffb062', 120, 60, 2);
  gateLight.position.set(0, 4, 112);
  gateLight.visible = false;
  scene.add(gateLight);
  spots.push(gateLight);

  return {
    setMood(night) {
      if (night) {
        hemi.color.set('#5a6aa0');
        hemi.groundColor.set('#2a2228');
        hemi.intensity = 0.55;
        sun.color.set('#9fb4ff');
        sun.intensity = 0.45;
        sun.position.copy(MOON_DIR).multiplyScalar(300).add(sun.target.position);
      } else {
        hemi.color.set('#d6e8ff');
        hemi.groundColor.set('#a59780');
        hemi.intensity = 1.0;
        sun.color.set('#fff1dc');
        sun.intensity = 2.6;
        sun.position.copy(SUN_DIR).multiplyScalar(300).add(sun.target.position);
      }
      for (const s of spots) s.visible = night;
    },
  };
}
