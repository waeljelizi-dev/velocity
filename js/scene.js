import * as THREE from '../vendor/three.module.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

export const MODEL_URL = 'assets/models/shoe.glb'; // replace this file to swap the model
export const S = { rot: .5, cx: -.8, tx: -.8, ty: 0, cy: .2, cz: 3.4, ex: 0 }; // scroll-driven state

export function createScene(canvas, pad, onPct, onFail) {
  let r;
  try { r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return null; }
  const mob = matchMedia('(max-width:800px)').matches;
  r.setPixelRatio(Math.min(devicePixelRatio, mob ? 1.5 : 2));
  r.shadowMap.enabled = !mob; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1,50);
  scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 5, 4); key.castShadow = !mob;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  const rim = new THREE.PointLight(0xff5a1f, 50, 14); rim.position.set(-3, 1, -2);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.ShadowMaterial({ opacity: .5 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  const holder = new THREE.Group(); scene.add(key, rim, floor, holder);

  const ctl = new OrbitControls(cam, pad);
  Object.assign(ctl, { enableDamping: true, enablePan: false, minDistance: 1.4, maxDistance: 6, enabled: false });
  let viewer = false, parts = [], k = 1, mx = 0, my = 0, onFrame = null;
  const U = { upper: { value: new THREE.Color() }, sole: { value: new THREE.Color() }, laces: { value: new THREE.Color() }, minY: { value: 0 }, h: { value: 1 }, cut: { value: .14 } }, v = new THREE.Vector3();

  const api = {
    ready: false,
    setColor(role, hex) {
      if (role === 'accent') { rim.color.set(hex); return; }
      U[role]?.value.set(hex);
    },
    viewer(on) {
      viewer = on; ctl.enabled = on;
      if (on) { cam.position.set(S.cx, S.cy, S.cz); ctl.target.set(0, 0, 0); }
    },
    fly(c, t) {
      const g = window.gsap;
      g.to(cam.position, { x: c[0], y: c[1], z: c[2], duration: 1.1, ease: 'power3.inOut' });
      g.to(ctl.target, { x: t[0], y: t[1], z: t[2], duration: 1.1, ease: 'power3.inOut' });
    },
    resetCam() { api.fly([2.2, .8, 3.2], [0, 0, 0]); },
    project(a) { v.set(...a); holder.localToWorld(v); v.project(cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, ok: v.z < 1 }; },
    onFrame(f) { onFrame = f; },
  };

  function tint(m) { // recolor the baked texture by zone: sole = low height; laces = dark/unsaturated texels; upper = rest
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying float vY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = position.y;');
      sh.fragmentShader = 'varying float vY;uniform vec3 upper,sole,laces;uniform float minY,h,cut;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec3 c = diffuseColor.rgb; float mx = max(c.r, max(c.g, c.b)), sat = (mx - min(c.r, min(c.g, c.b))) / (mx + 1e-3), l = dot(c, vec3(.3, .59, .11));
      float so = 1. - smoothstep(cut - .02, cut + .02, (vY - minY) / h), la = (1. - so) * (1. - smoothstep(.12, .3, sat));
      diffuseColor.rgb = so * sole * (l * 1.15 + .05) + la * laces * (l * 2.2 + .05) + (1. - so) * (1. - la) * upper * (l * 1.9);`);
    };
  }
  function setup(model) {
    let m0; model.traverse(o => { if (o.isMesh && !m0) m0 = o; });
    const g = m0.geometry; g.computeBoundingBox(); U.minY.value = g.boundingBox.min.y; U.h.value = g.boundingBox.max.y - g.boundingBox.min.y;
    m0.material = m0.material.clone(); tint(m0.material);
    if (g.index) { // split into sole / upper meshes so the exploded view is real geometry
      const p = g.attributes.position, ix = g.index.array, a = [], b = [];
      for (let i = 0; i < ix.length; i += 3) { const y = (p.getY(ix[i]) + p.getY(ix[i + 1]) + p.getY(ix[i + 2])) / 3; ((y - U.minY.value) / U.h.value < U.cut.value ? a : b).push(ix[i], ix[i + 1], ix[i + 2]); }
      const mk = idx => { const gg = g.clone(); gg.setIndex(idx); const m = new THREE.Mesh(gg, m0.material); m.position.copy(m0.position); m.quaternion.copy(m0.quaternion); m.scale.copy(m0.scale); return m; };
      const par = m0.parent, ms = [mk(a), mk(b)]; par.remove(m0); par.add(...ms); ms[0].userData.dir = new THREE.Vector3(0, -1, 0); ms[1].userData.dir = new THREE.Vector3(0, .8, 0);
    } else m0.userData.dir = new THREE.Vector3();
    const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3());
    k = 2 / Math.max(size.x, size.y, size.z); model.scale.setScalar(k);
    box.setFromObject(model); model.position.sub(box.getCenter(new THREE.Vector3()));
    floor.position.y = -(size.y * k) / 2 - .05; holder.add(model);
    model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.base = o.position.clone(); o.userData.dir ||= new THREE.Vector3(); parts.push(o); } });
    api.ready = true; api.parts = parts;
  }
  new GLTFLoader().load(MODEL_URL, g => setup(g.scene), e => onPct?.(e.loaded / (e.total || 7.8e6)), () => {
    // Labeled fallback so the app still works if the GLB is missing.
    const m = new THREE.Group();
    [[0, -.25, 0, 2, .2, .7], [0, 0, 0, 1.6, .45, .6], [.2, .3, 0, .6, .15, .5]].forEach(([x, y, z, w, h, d]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: 0x888888 })); b.position.set(x, y, z); m.add(b); });
    setup(m); onFail?.();
  });

  function size() { const w = innerWidth, h = innerHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.fov = 35 + Math.max(0, 1 - w / h) * 30; cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

  const t0 = performance.now();
  (function loop() {
    requestAnimationFrame(loop);
    const t = (performance.now() - t0) / 1000;
    if (viewer) ctl.update();
    else { cam.position.set(S.cx + mx * .3, S.cy - my * .2, S.cz); cam.lookAt(S.tx, S.ty, 0); }
    holder.rotation.y = S.rot; holder.position.y = Math.sin(t * 1.2) * .04;
    for (const p of parts) p.position.copy(p.userData.base).addScaledVector(p.userData.dir, S.ex * .9 / k);
    r.render(scene, cam); if (viewer && onFrame) onFrame();
  })();
  return api;
}
