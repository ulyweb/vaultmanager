/* The 3D card space drawn with three.js (WebGL), inside this dedicated Web Worker.

   Why a worker: three.js is a large third-party library. Here it runs in its own thread with an OffscreenCanvas, and it has
   NO access to the page (no DOM, no vault, no keys, no storage of the app's window). The page sends it only harmless
   numbers and finished pictures: the canvas, the card faces (category names and icons, the same ones the CSS card space
   shows), the screen size and the look settings (accent colour, card thickness, 3D tilt, card float, light or dark).
   It answers only "ready", "error" or how many frames it has drawn. It never loads anything itself: no fetch, no images, no network.

   What it draws: sixteen thick, rounded, glossy cards, each on its own circular orbit around the middle of the screen
   (the same spread as js/space3d.js), always turned a little toward you so their side walls show, swaying and bobbing.
   The pointer leans the whole space a little. "Reduce motion" gets one still picture. */
import * as T from '../vendor/three.bundle.min.js';

/* three.js would log its own warnings and errors (e.g. "Error creating WebGL context" where a worker has no WebGL); this worker
   reports a failure to the page as an "error" message instead, and the page quietly keeps the CSS cards */
if (typeof T.setConsoleFunction === 'function') T.setConsoleFunction(() => {});

const RAD = Math.PI / 180, PX = 100;   // 100 CSS pixels at the orbit plane = 1 unit, so the spread matches the CSS card space
/* orbit radius, height, start angle (deg), tilt, period (s), size — identical to js/space3d.js */
const SPREAD = [
  [560, -150, 0, 6, 96, 1], [700, 120, 52, -8, 118, 1.1], [480, 200, 104, 10, 84, 0.9], [760, -40, 156, -5, 132, 1.15], [520, -230, 208, 8, 104, 0.95], [640, 60, 260, -10, 90, 1],
  [430, 250, 312, 5, 112, 0.85], [820, 220, 24, -6, 140, 1.2], [600, -260, 78, 9, 100, 0.9], [540, 150, 130, -7, 126, 1], [720, -190, 182, 7, 94, 1.1], [460, 20, 234, -9, 108, 0.85],
  [660, 270, 286, 6, 122, 1], [780, -90, 338, -4, 88, 1.15], [500, -60, 40, 8, 114, 0.9], [610, 190, 200, -6, 98, 1],
];
const CAM_Z = 11.5;   // like the CSS perspective of 1150px
const CARD_W = 1.72, CARD_H = 1.06;

let renderer, scene, camera, keyLight, accentLight, sideMat;
let cards = [], W = 1, H = 1, look = {}, reduced = false, running = false, t0 = 0, last = 0, raf = 0;
let px = 0, py = 0, lx = 0, ly = 0, surgeUntil = 0, frames = 0, told = 0;

const nextFrame = (fn) => (self.requestAnimationFrame ? self.requestAnimationFrame(fn) : setTimeout(() => fn(performance.now()), 33));
const cancelFrame = (id) => (self.cancelAnimationFrame ? self.cancelAnimationFrame(id) : clearTimeout(id));

function rounded(w, h, r) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
/* the card body: a rounded slab; its depth follows Settings → Card thickness (0 = a thin plate) */
function slabGeometry(thick) {
  const depth = 0.015 + thick * 0.011, bevel = Math.min(0.03, depth / 3);
  const g = new T.ExtrudeGeometry(rounded(CARD_W - 2 * bevel, CARD_H - 2 * bevel, 0.12), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -depth / 2 - bevel);   // the slab now spans from -depth/2 - 2*bevel (back) to +depth/2 (front)
  g.userData.front = depth / 2;
  return g;
}

function init(m) {
  W = m.w; H = m.h; look = m.look || {}; reduced = !!m.reduced;
  renderer = new T.WebGLRenderer({ canvas: m.canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(m.dpr || 1, 1.5));   // capped: the scenery never needs more, and it saves the battery
  renderer.setSize(W, H, false);
  renderer.outputColorSpace = T.SRGBColorSpace;
  m.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); running = false; self.postMessage({ type: 'error', message: 'WebGL context lost' }); });
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(50, W / H, 0.1, 60);
  scene.add(new T.HemisphereLight(0xffffff, 0x223344, 1.1));
  keyLight = new T.DirectionalLight(0xffffff, 1.6); keyLight.position.set(-3, 5, 8); scene.add(keyLight);
  accentLight = new T.PointLight(0xffffff, 18, 30, 1.6); accentLight.position.set(0, -2, 6); scene.add(accentLight);
  sideMat = new T.MeshPhysicalMaterial({ color: 0x1b2533, roughness: 0.35, metalness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.25 });
  const body = slabGeometry(look.thick ?? 5), faceGeo = new T.PlaneGeometry(CARD_W - 0.02, CARD_H - 0.02); bodyThick = look.thick ?? 5;
  cards = m.faces.map((bmp, i) => {
    const [r, y, ang, rz, dur, size] = SPREAD[i % SPREAD.length];
    const tex = new T.CanvasTexture(bmp); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const face = new T.Mesh(faceGeo, new T.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 }));
    const slab = new T.Mesh(body, sideMat);
    const g = new T.Group(); g.add(slab, face); g.scale.setScalar(size); scene.add(g);
    return { g, slab, face, r: r / PX, y: y / PX, ang, rz: rz * RAD, dur, rx: (i % 3 - 1) * 11 * RAD, ph: i * 0.9 };
  });
  applyLook();
  resize(m);
  t0 = performance.now();
  draw(0);   // the first frame proves WebGL works here; only then does the page switch from the CSS cards
  self.postMessage({ type: 'ready' }); report(true);
}

let bodyThick = null;
function applyLook() {
  const accent = new T.Color(look.accent || '#2fe6d0');
  accentLight.color.copy(accent);
  sideMat.color.copy(new T.Color(look.theme === 'light' ? 0xd9e2ec : 0x1b2533).lerp(accent, 0.22));
  const thick = look.thick ?? 5;
  if (thick === bodyThick) return;   // the slab is rebuilt only when Card thickness really changes
  bodyThick = thick;
  const body = slabGeometry(thick), old = cards[0] && cards[0].slab.geometry;
  for (const c of cards) { c.slab.geometry = body; c.face.position.z = body.userData.front + 0.003; }   // the face picture sits just in front of the slab
  if (old && old !== body) old.dispose();
}
/* the time to draw at when not animating: reduce motion always shows the same still picture */
const stillT = () => (reduced ? 0 : (performance.now() - t0) / 1000);

function resize(m) {
  W = Math.max(1, m.w); H = Math.max(1, m.h);
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  camera.fov = 2 * Math.atan((H / PX) / (2 * CAM_Z)) / RAD;   // 100 px = 1 unit at the orbit plane, like the CSS version
  camera.updateProjectionMatrix();
}

function draw(t) {
  const k = W <= 700 ? 0.55 : 0.9;   // narrow screens: smaller orbits, so no card comes near the camera
  const float = (look.float ?? 6) / 6, tilt = look.tilt ?? 1;
  for (const c of cards) {
    const th = (c.ang + (t * 360) / c.dur) * RAD, r = c.r * k;
    const x = Math.sin(th) * r, z = Math.cos(th) * r, bob = Math.sin(t / 1.1 + c.ph) * 0.12 * float, sway = Math.sin(t / 1.7 + c.ph) * 3.2 * RAD;
    c.g.position.set(x, -(c.y + bob), z);
    /* turned a little toward the camera, so the thick side wall facing the middle of the screen shows (like the CSS edge) */
    c.g.rotation.set(c.rx + sway, Math.atan2(-x, CAM_Z - z) * 0.55, c.rz);
  }
  /* the pointer leans the whole space; 3D tilt sets how much */
  lx += (px - lx) * 0.06; ly += (py - ly) * 0.06;
  const lean = 0.25 + tilt / 8, push = performance.now() < surgeUntil ? 0.7 : 0;
  camera.position.set(lx * lean, -ly * lean * 0.6 + 0.42 * (H / PX) * 0.16, CAM_Z - push);
  camera.lookAt(0, 0.42 * (H / PX) * 0.16, 0);
  renderer.render(scene, camera);
  frames++;
}
/* how many frames have been drawn (a plain number, at most once a second): lets the page and its tests see that the scene runs, or holds still */
function report(force) { const now = performance.now(); if (force || now - told > 1000) { told = now; self.postMessage({ type: 'frames', n: frames }); } }

function loop(now) {
  raf = 0;
  if (!running) return;
  if (now - last >= 24) { last = now; draw((now - t0) / 1000); report(false); }   // about 40 frames a second is plenty for drifting cards
  raf = nextFrame(loop);
}
function setRunning(on) {
  running = on && !reduced;
  if (running && !raf) { last = 0; raf = nextFrame(loop); }
  if (!running && raf) { cancelFrame(raf); raf = 0; }
  if (on && reduced) { draw(0); report(true); }   // reduce motion: one still picture
}

self.onmessage = (e) => {
  const m = e.data || {};
  try {
    if (m.type === 'init') init(m);
    else if (!renderer) return;
    else if (m.type === 'resize') { resize(m); if (!running) draw(stillT()); }
    else if (m.type === 'look') { look = { ...look, ...m.look }; applyLook(); if (!running) draw(stillT()); }
    else if (m.type === 'run') { reduced = !!m.reduced; setRunning(!!m.on); }
    else if (m.type === 'pointer') { px = Math.max(-1, Math.min(1, +m.x || 0)); py = Math.max(-1, Math.min(1, +m.y || 0)); }
    else if (m.type === 'surge') surgeUntil = performance.now() + 900;
    else if (m.type === 'faces') {   // light / dark switched: new pictures for the card faces
      m.faces.forEach((bmp, i) => { const c = cards[i]; if (!c) return; const old = c.face.material.map; const tex = new T.CanvasTexture(bmp); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; c.face.material.map = tex; c.face.material.needsUpdate = true; if (old) old.dispose(); });
      if (!running) draw(stillT());
    }
  } catch (err) {
    self.postMessage({ type: 'error', message: String((err && err.message) || err).slice(0, 200) });
  }
};
