// Moteur de la scène : renderer, caméra, OrbitControls, rendu à la demande,
// transitions courtes entre points de vue, ambiance jour / nuit et visite guidée optionnelle.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createSky } from './sky.js';
import { createLights, SUN_DIR, MOON_DIR } from './lights.js';
import { createGround } from './ground.js';
import { applyGlow, clearGlow, resetPalette } from './palette.js';
import { buildTemple } from '../model/index.js';
import { VIEWPOINTS } from '../viewpoints.js';

const MIN_CAMERA_Y = 1.2;
const TRANSITION_MS = 1200;

export function createViewer(container, { view = VIEWPOINTS[0], night = false, onTourChange } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // scène statique : ombres recalculées seulement si la lumière change
  renderer.domElement.className = 'scene-canvas';
  container.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(view.fov, renderer.domElement.width / renderer.domElement.height, 0.5, 4000);

  const sky = createSky(scene);
  const lights = createLights(scene);
  createGround(scene);
  scene.add(buildTemple());
  scene.fog = new THREE.Fog('#cfdde8', 280, 1300);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.minDistance = 12;
  controls.maxDistance = 520;
  controls.maxPolarAngle = Math.PI * 0.5 + 0.32; // on peut lever les yeux depuis la cour…
  controls.screenSpacePanning = true;
  controls.zoomSpeed = 0.9;

  let frameRequested = false;
  function render() {
    renderer.render(scene, camera);
  }
  function requestRender() {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(() => {
      frameRequested = false;
      render();
    });
  }

  function clampCamera() {
    // …mais jamais sous le sol, et la cible reste dans le parc
    const t = controls.target;
    t.x = THREE.MathUtils.clamp(t.x, -220, 220);
    t.z = THREE.MathUtils.clamp(t.z, -220, 320);
    t.y = THREE.MathUtils.clamp(t.y, 0, 45);
    if (camera.position.y < MIN_CAMERA_Y) camera.position.y = MIN_CAMERA_Y;
  }

  controls.addEventListener('change', () => {
    clampCamera();
    requestRender();
  });
  controls.addEventListener('start', () => {
    cancelTransition();
    if (touring) setTour(false);
  });

  function applyView(v) {
    camera.position.set(...v.position);
    controls.target.set(...v.target);
    camera.fov = v.fov;
    camera.updateProjectionMatrix();
    controls.update();
  }

  // Transition courte (1,2 s) qui s'arrête seule
  let transition = 0;
  function cancelTransition() {
    if (transition) cancelAnimationFrame(transition);
    transition = 0;
  }
  function flyTo(v) {
    cancelTransition();
    if (touring) setTour(false);
    const p0 = camera.position.clone();
    const t0 = controls.target.clone();
    const f0 = camera.fov;
    const p1 = new THREE.Vector3(...v.position);
    const t1 = new THREE.Vector3(...v.target);
    const start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / TRANSITION_MS);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      camera.position.lerpVectors(p0, p1, e);
      controls.target.lerpVectors(t0, t1, e);
      camera.fov = f0 + (v.fov - f0) * e;
      camera.updateProjectionMatrix();
      controls.update(); // déclenche 'change' → une image
      transition = k < 1 ? requestAnimationFrame(step) : 0;
    };
    transition = requestAnimationFrame(step);
  }

  // Visite guidée : rotation lente autour de la salle (désactivée par défaut)
  let touring = false;
  let tourFrame = 0;
  let last = 0;
  function tourStep(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const off = camera.position.clone().sub(controls.target);
    off.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.12);
    camera.position.copy(controls.target).add(off);
    camera.lookAt(controls.target);
    render();
    tourFrame = requestAnimationFrame(tourStep);
  }
  function setTour(on) {
    if (on === touring) return;
    touring = on;
    if (on) {
      cancelTransition();
      last = performance.now();
      tourFrame = requestAnimationFrame(tourStep);
    } else {
      cancelAnimationFrame(tourFrame);
      tourFrame = 0;
      controls.update();
    }
    if (onTourChange) onTourChange(on);
  }

  let isNight = night;
  function setNight(n) {
    isNight = n;
    const fog = sky.setMood(n, SUN_DIR, MOON_DIR);
    scene.fog.color.set(fog);
    lights.setMood(n);
    applyGlow(n);
    renderer.toneMappingExposure = n ? 1.15 : 1.0;
    renderer.shadowMap.needsUpdate = true;
    requestRender();
  }

  function resize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    requestRender();
  }
  window.addEventListener('resize', resize);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(container);

  // Première image complète, rendue tout de suite
  applyView(view);
  const fog = sky.setMood(isNight, SUN_DIR, MOON_DIR);
  scene.fog.color.set(fog);
  lights.setMood(isNight);
  applyGlow(isNight);
  renderer.toneMappingExposure = isNight ? 1.15 : 1.0;
  renderer.shadowMap.needsUpdate = true;
  render();

  return {
    flyTo,
    setNight,
    setTour,
    get touring() {
      return touring;
    },
    get night() {
      return isNight;
    },
    render,
    dispose() {
      cancelTransition();
      cancelAnimationFrame(tourFrame);
      window.removeEventListener('resize', resize);
      if (ro) ro.disconnect();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      clearGlow();
      resetPalette();
    },
  };
}
