// Ciel en dégradé (jour / nuit), étoiles, soleil et lune.
import * as THREE from 'three';
import { rng } from './textures.js';

export const MOODS = {
  day: { top: '#3f7fcf', mid: '#8fbbe6', horizon: '#dbe7ef', fog: '#cfdde8' },
  night: { top: '#040a1d', mid: '#0f1a3a', horizon: '#3a3550', fog: '#1b1d33' },
};

export function createSky(scene) {
  const uniforms = {
    top: { value: new THREE.Color(MOODS.day.top) },
    mid: { value: new THREE.Color(MOODS.day.mid) },
    horizon: { value: new THREE.Color(MOODS.day.horizon) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top; uniform vec3 mid; uniform vec3 horizon;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, -1.0, 1.0);
        vec3 c = h < 0.0 ? horizon : mix(horizon, mid, smoothstep(0.0, 0.18, h));
        c = mix(c, top, smoothstep(0.15, 0.75, h));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), mat);
  dome.renderOrder = -1;
  dome.frustumCulled = false;
  scene.add(dome);

  // Étoiles (visibles la nuit)
  const r = rng(42);
  const pts = [];
  for (let i = 0; i < 900; i++) {
    const u = r() * Math.PI * 2;
    const v = 0.06 + Math.pow(r(), 0.7) * 0.94;
    const y = v;
    const k = Math.sqrt(1 - y * y);
    pts.push(Math.cos(u) * k * 1400, y * 1400, Math.sin(u) * k * 1400);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#dfe6ff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 }));
  stars.frustumCulled = false;
  scene.add(stars);

  const sun = new THREE.Mesh(new THREE.CircleGeometry(38, 32), new THREE.MeshBasicMaterial({ color: '#fff4d6', fog: false }));
  const moon = new THREE.Mesh(new THREE.CircleGeometry(26, 32), new THREE.MeshBasicMaterial({ color: '#f3efdc', fog: false }));
  scene.add(sun, moon);

  function place(mesh, dir) {
    mesh.position.copy(dir).normalize().multiplyScalar(1300);
    mesh.lookAt(0, 0, 0);
  }

  return {
    setMood(night, sunDir, moonDir) {
      const m = night ? MOODS.night : MOODS.day;
      uniforms.top.value.set(m.top);
      uniforms.mid.value.set(m.mid);
      uniforms.horizon.value.set(m.horizon);
      stars.visible = night;
      sun.visible = !night;
      moon.visible = night;
      place(sun, sunDir);
      place(moon, moonDir);
      return m.fog;
    },
  };
}
