/* The "Choose a category" wall: every category at once, as 3D tiles on a gently curved wall, grouped by section, with type-to-find.
   Nothing spins and nothing has to be waited for: the whole choice is in view, the tile under the pointer (or with the keyboard focus)
   lifts toward you and the panel below shows what that kind of item holds. Typing narrows the wall ("card" leaves the four card kinds), Enter in
   the search box creates the first match. Pure CSS 3D (no WebGL, no library, nothing to load), so it works in every browser and in the
   offline single file. The tiles are ordinary buttons: Tab reaches the wall, the arrow keys move between tiles, Enter creates.
   With "reduce motion" or animations off the wall simply appears, without the rise-in and the lean toward the pointer. */

import { h, clear } from './dom.js';
import { has3d, icon3dUrl } from './icons3d.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* How the ＋ New window shows the categories, remembered on this device: the 3D wall (the default) or the plain list.
   Only "list" is stored; choosing the wall or Reset forgets the choice, so the device follows the default again.
   (Older versions stored "3d" for the carousel; that now simply means the wall.) */
const PICKER_KEY = 'vaultmanager.picker';
export const pickerMode = () => { try { return localStorage.getItem(PICKER_KEY) === 'list' ? 'list' : 'wall'; } catch { return 'wall'; } };
export const setPickerMode = (m) => { try { if (m === 'list') localStorage.setItem(PICKER_KEY, 'list'); else localStorage.removeItem(PICKER_KEY); } catch { /* private window: just not remembered */ } };
const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

/* cards: [{ key, label, icon, group, fields: [labels], count }], groups: [[name, [keys]]], onPick(key); lead: an element shown before the search box (the 3D / List switch) */
export function categoryWall({ cards, groups, onPick, still = false, start = '', lead = null }) {
  const byKey = new Map(cards.map((c) => [c.key, c]));
  const hueOf = (key) => groups.findIndex(([, keys]) => keys.includes(key)) * 47 + 160;
  let lit = null;   // the card the detail panel shows

  const find = h('input', { type: 'search', class: 'inp cw-find', placeholder: 'Type to find a category, or click a tile below…', 'aria-label': 'Find a category. Enter creates the first match; the down arrow moves to the tiles, where the arrow keys move between tiles and Enter creates.', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'go' });
  const count = h('small', { class: 'cw-count', 'aria-live': 'polite' });
  const tiles = new Map();
  cards.forEach((c, i) => {
    const b = h('button', { type: 'button', class: 'cw-tile', 'data-key': c.key, 'aria-label': `${c.label}, ${c.group}, ${c.count} field${c.count === 1 ? '' : 's'}`, on: {
      click: () => onPick(c.key),
      pointerenter: () => show(c.key), focus: () => show(c.key),
    } }, h('span', { class: 'cw-face' }, has3d(c.key) ? h('img', { class: 'cw-obj', src: icon3dUrl(c.key), alt: '', draggable: 'false', decoding: 'async' }) : h('span', { class: 'cw-ico' }, h('span', { class: 'icn', text: c.icon })), h('b', { text: c.label })));
    b.style.setProperty('--hue', String(hueOf(c.key)));
    b.style.setProperty('--i', String(i));
    tiles.set(c.key, b);
  });
  const sections = groups.map(([g, keys]) => h('section', { class: 'cw-group', 'aria-label': g }, h('p', { class: 'cw-glbl', text: g }), h('div', { class: 'cw-row' }, keys.filter((k) => tiles.has(k)).map((k) => tiles.get(k)))));
  const wall = h('div', { class: 'cw-wall' }, sections);
  const stage = h('div', { class: 'cw-stage' }, wall);
  const empty = h('p', { class: 'cw-empty', hidden: true, text: 'No category matches that. Try another word, or clear the search.' });
  const name = h('b', { class: 'cw-name' }), meta = h('small', { class: 'cw-meta' }), chips = h('div', { class: 'cw-fields' });
  const detail = h('div', { class: 'cw-detail' }, name, meta, chips);   // not a live region: it changes on every hover, and each tile's own label already says the name, group and field count
  const el = h('div', { class: 'cw' + (still ? ' still' : '') }, h('div', { class: 'cw-top' }, lead, find, count), stage, empty, detail);

  /* the panel under the wall: what the pointed-at (or focused) category holds */
  function show(key) {
    const c = byKey.get(key); if (!c || lit === key) return; lit = key;
    name.textContent = c.label; meta.textContent = `${c.group} · ${c.count} field${c.count === 1 ? '' : 's'}`;
    clear(chips).append(...c.fields.slice(0, 4).map((f) => h('span', { text: f })), c.fields.length > 4 ? h('span', { text: '+ ' + (c.fields.length - 4) + ' more' }) : null);
    for (const [k, b] of tiles) b.classList.toggle('on', k === key);
  }
  const visibleTiles = () => [...tiles.values()].filter((b) => !b.hidden);

  /* type to find: by name or group first ("card" leaves Payment, Voter, Library and Picture ID card); only when no name matches, by what the category holds ("cvv" finds Payment card,
     since almost every category has a password field, searching the fields first would keep half the wall) */
  const filter = () => {
    const q = norm(find.value.trim());
    const hit = (list) => (c) => list(c).some((s) => norm(s).includes(q));
    let match = cards.filter(hit((c) => [c.label, c.group]));
    if (!match.length) match = cards.filter(hit((c) => c.fields));
    const keep = new Set((q ? match : cards).map((c) => c.key));
    let n = 0;
    for (const c of cards) { const ok = keep.has(c.key); tiles.get(c.key).hidden = !ok; if (ok) n++; }
    sections.forEach((s) => { s.hidden = !s.querySelector('.cw-tile:not([hidden])'); });
    empty.hidden = n > 0; stage.hidden = n === 0;
    count.textContent = q ? `${n} of ${cards.length}` : `${cards.length} categories`;
    const first = visibleTiles()[0];
    if (first && (q || !lit)) { lit = null; show(first.dataset.key); }
    curve();
  };
  find.addEventListener('input', filter);
  find.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); const t = visibleTiles()[0]; if (t) onPick(t.dataset.key); }
    else if (e.key === 'ArrowDown') { const t = visibleTiles().find((b) => b.dataset.key === lit) || visibleTiles()[0]; if (t) { e.preventDefault(); t.focus(); } }
  });

  /* arrow keys between tiles: left / right in reading order, up / down to the nearest tile in the row above or below */
  wall.addEventListener('keydown', (e) => {
    const cur = e.target.closest && e.target.closest('.cw-tile'); if (!cur) return;
    const vis = visibleTiles(), i = vis.indexOf(cur); let to = null;
    if (e.key === 'ArrowRight') to = vis[Math.min(vis.length - 1, i + 1)];
    else if (e.key === 'ArrowLeft') to = vis[Math.max(0, i - 1)];
    else if (e.key === 'Home') to = vis[0];
    else if (e.key === 'End') to = vis[vis.length - 1];
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, down = e.key === 'ArrowDown';
      let best = Infinity;
      for (const b of vis) {
        const q = b.getBoundingClientRect(), dy = (q.top + q.height / 2) - cy;
        if (down ? dy < r.height / 2 : dy > -r.height / 2) continue;
        const d = Math.abs(dy) * 3 + Math.abs(q.left + q.width / 2 - cx); if (d < best) { best = d; to = b; }
      }
      if (!to && !down) { e.preventDefault(); find.focus(); return; }   // up from the top row: back to the search box
    } else return;
    e.preventDefault(); if (to) to.focus();
  });

  /* the curve: each tile turns toward the middle and comes a little closer the further out it sits, like the inside of a wide drum */
  let curveRaf = 0;
  function curve() {
    if (curveRaf) return;
    curveRaf = requestAnimationFrame(() => {
      curveRaf = 0;
      const sr = stage.getBoundingClientRect(); if (!sr.width) return;
      const mid = sr.left + sr.width / 2, half = Math.max(160, sr.width / 2);
      for (const b of tiles.values()) {
        if (b.hidden) continue;
        const r = b.getBoundingClientRect(), u = clamp((r.left + r.width / 2 - mid) / half, -1, 1);
        b.style.setProperty('--ry', (-u * 18).toFixed(2) + 'deg');
        b.style.setProperty('--tz', (u * u * 30).toFixed(1) + 'px');
      }
    });
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(curve) : null;
  if (ro) ro.observe(stage); else window.addEventListener('resize', curve);

  /* the whole wall leans a little toward the pointer (cheap: two custom properties on one element) */
  let leanRaf = 0, lx = 0, ly = 0;
  if (!still) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect(); lx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1); ly = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
      if (!leanRaf) leanRaf = requestAnimationFrame(() => { leanRaf = 0; wall.style.setProperty('--lx', lx.toFixed(3)); wall.style.setProperty('--ly', ly.toFixed(3)); });
    });
    stage.addEventListener('pointerleave', () => { wall.style.setProperty('--lx', '0'); wall.style.setProperty('--ly', '0'); });
  }

  filter();
  if (start && tiles.has(start)) { lit = null; show(start); }
  /* fit: the whole wall should be in view without scrolling, so on a shorter screen the tiles get lower and their objects smaller until the
     window's content fits; only where even the smallest size does not fit (a phone) does the window scroll, as the list does */
  const SIZES = [86, 80, 74, 68, 62];
  function fit() {
    const sc = scroller(); if (!sc || !el.isConnected || stage.hidden) return;
    let chosen = 0;
    for (const th of SIZES) {
      el.style.setProperty('--th', th + 'px'); el.classList.toggle('compact', th < 80);
      if (sc.scrollHeight <= sc.clientHeight + 1) { chosen = th; break; }
    }
    if (!chosen) { el.style.setProperty('--th', '74px'); el.classList.add('compact'); }   // too short even at the smallest size (a phone): the whole window scrolls, like the list; never a scroll box inside a scroll box, where a tile could slide under the Cancel bar
    el.dataset.fit = chosen ? String(chosen) : 'scroll';   // for the tests: the size that fitted, or "scroll"
    curve();
  }
  const scroller = () => { for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowY; if (o === 'auto' || o === 'scroll') return p; } return null; };
  /* sized before the window's first frame (the window is added to the page in the same task), so nothing jumps under a quick tap */
  let fitRaf = 0;
  const fitWhenShown = () => { fitRaf = 0; if (el.isConnected) fit(); else fitRaf = requestAnimationFrame(fitWhenShown); };
  queueMicrotask(fitWhenShown);
  const onResize = () => fit();
  window.addEventListener('resize', onResize);

  /* what the window focuses when it opens: the search box with a mouse (typing narrows at once), the lit tile on a touch screen (no keyboard popping up) */
  const fine = typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches;
  (fine ? find : (tiles.get(lit) || find)).setAttribute('autofocus', '');

  return {
    el, stage,
    focus() { (fine ? find : (tiles.get(lit) || visibleTiles()[0] || find)).focus({ preventScroll: true }); },   // phones: no keyboard popping up
    destroy() { if (ro) ro.disconnect(); else window.removeEventListener('resize', curve); window.removeEventListener('resize', onResize); cancelAnimationFrame(curveRaf); cancelAnimationFrame(leanRaf); cancelAnimationFrame(fitRaf); },
    get lit() { return lit; },
  };
}
