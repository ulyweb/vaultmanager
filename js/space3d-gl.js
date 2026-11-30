/* WebGL (three.js) version of the 3D card space, on top of the CSS one in js/space3d.js.

   It is only an upgrade: the CSS card space stays the default and the fallback. The WebGL scene is started the first time the
   3D card space is switched on AND on screen, and only if the browser can draw WebGL in a Web Worker (OffscreenCanvas).
   Until the worker has drawn its first frame the CSS cards keep moving; if anything fails (no worker, no WebGL, the GPU
   gives up), the canvas is removed and the CSS cards simply carry on. Nothing is loaded for people who leave 3D off.

   Isolation: three.js runs in js/space3d-worker.js, which cannot see the page or the vault. This file sends it only the
   canvas, pictures of the card faces (category names and 3D icons, never anything from the vault), the screen size and the
   look settings (accent, thickness, tilt, float, theme). The worker answers only "ready", "error" or a frame count (shown as data-gl-frames). */

import { h } from './dom.js';

/* the faces: the same categories as the CSS cards (name, 3D icon picture, hue) */
const FACES = [
  ['Login', 'login', 172], ['Payment card', 'card', 262], ['Secure note', 'note', 38], ['Wi-Fi', 'network', 200], ['Crypto wallet', 'crypto', 30],
  ['Bank account', 'bank', 150], ['ID / identity', 'identity', 330], ['Passport', 'travel', 210], ['Server / API key', 'server', 280], ['Insurance', 'insurance', 120],
  ['Car', 'car', 355], ['Locker code', 'locker', 55], ['Contact', 'contact', 300], ['Health', 'healthcard', 0], ['Membership', 'membership', 240], ['Recovery key', 'lock', 175],
];

/* can this browser hand a canvas to a worker? (no WebGL probe here: whether WebGL works INSIDE a worker differs from the page — Safari
   has it on the page but not in workers — so the worker itself finds out and answers "ready" or "error") */
export function glSupported() {
  try {
    if (typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function' || !HTMLCanvasElement.prototype.transferControlToOffscreen) return false;
    return location.protocol !== 'file:';   // the offline single file: workers cannot load from file://
  } catch { return false; }
}

const loadImage = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

/* one card face: a rounded, tinted panel with the 3D icon, the category name and three blurred placeholder bars (like the CSS card) */
async function drawFace([name, icon, hue], theme) {
  const w = 512, h = 316, r = 40, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const light = theme === 'light';
  const path = () => { x.beginPath(); x.moveTo(r, 0); x.arcTo(w, 0, w, h, r); x.arcTo(w, h, 0, h, r); x.arcTo(0, h, 0, 0, r); x.arcTo(0, 0, w, 0, r); x.closePath(); };
  const g = x.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, `hsl(${hue} 70% ${light ? 92 : 22}%)`); g.addColorStop(1, `hsl(${(hue + 40) % 360} 60% ${light ? 84 : 12}%)`);
  path(); x.fillStyle = g; x.fill();
  x.lineWidth = 4; x.strokeStyle = `hsla(${hue} 90% ${light ? 45 : 70}% / .55)`; x.stroke();
  const img = await loadImage('icons3d/' + icon + '.webp');
  if (img) x.drawImage(img, 30, 30, 108, 108);
  x.fillStyle = light ? '#0b1220' : '#eef6ff'; x.font = '700 40px system-ui, -apple-system, "Segoe UI", sans-serif'; x.textBaseline = 'middle';
  x.fillText(name.length > 15 ? name.slice(0, 14) + '…' : name, 158, 84);
  x.fillStyle = light ? 'rgba(11,18,32,.16)' : 'rgba(238,246,255,.18)';
  for (const [y, bw] of [[178, 360], [222, 270], [266, 200]]) { x.beginPath(); if (x.roundRect) x.roundRect(36, y, bw, 22, 11); else x.rect(36, y, bw, 22); x.fill(); }
  return createImageBitmap(c, { imageOrientation: 'flipY' });   // WebGL does not flip ImageBitmaps itself, so they arrive upright
}

/* Starts the WebGL scene inside `root` (the #space3d element). Returns a controller, or null when WebGL in a worker is not possible.
   onState('ready' | 'error') tells js/space3d.js when to hand over from (or back to) the CSS cards. */
export async function startGlSpace(root, { look, reduced, onState }) {
  if (!glSupported()) return null;
  let worker;
  try { worker = new Worker(new URL('./space3d-worker.js', import.meta.url), { type: 'module', name: 'space3d' }); } catch { return null; }
  const canvas = h('canvas', { class: 's3-gl', 'aria-hidden': 'true' });
  root.append(canvas);
  let dead = false;
  const fail = () => { if (dead) return; dead = true; try { worker.terminate(); } catch { /* already gone */ } canvas.remove(); onState('error'); };
  worker.onerror = fail; worker.onmessageerror = fail;
  worker.onmessage = (e) => { const m = e.data || {}; if (m.type === 'ready') onState('ready'); else if (m.type === 'error') fail(); else if (m.type === 'frames' && Number.isFinite(m.n)) root.dataset.glFrames = String(m.n | 0); };
  let theme = look().theme, lastLook = JSON.stringify(look());
  try {
    const faces = await Promise.all(FACES.map((f) => drawFace(f, theme)));
    const off = canvas.transferControlToOffscreen();
    worker.postMessage({ type: 'init', canvas: off, faces, w: innerWidth, h: innerHeight, dpr: devicePixelRatio || 1, look: look(), reduced: reduced() }, [off, ...faces]);
  } catch { fail(); return null; }
  return {
    get dead() { return dead; },
    resize() { if (!dead) worker.postMessage({ type: 'resize', w: innerWidth, h: innerHeight }); },
    run(on) { if (!dead) worker.postMessage({ type: 'run', on: !!on, reduced: reduced() }); },
    pointer(x, y) { if (!dead) worker.postMessage({ type: 'pointer', x, y }); },
    async look() {
      if (dead) return;
      const now = look(), key = JSON.stringify(now);
      if (key === lastLook) return;   // the page's style changes often; the worker hears only real changes of the five look values
      lastLook = key; worker.postMessage({ type: 'look', look: now });
      if (now.theme !== theme) {   // light / dark switched: the card faces are drawn for the theme, so redraw them
        theme = now.theme;
        try { const faces = await Promise.all(FACES.map((f) => drawFace(f, theme))); if (!dead) worker.postMessage({ type: 'faces', faces }, faces); } catch { /* keep the old faces */ }
      }
    },
    surge() { if (!dead) worker.postMessage({ type: 'surge' }); },
  };
}
