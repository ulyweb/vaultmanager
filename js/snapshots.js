/* Snapshots: restore points of the WHOLE vault, kept on this device and rolled back in place.

   A snapshot is a frozen copy of the vault database (every item including the trash and each item's history, settings
   and look, the audit trail, deletions) plus the attached files and the profile name and picture. It is not a backup:
   it lives in this browser's IndexedDB next to the vault, so it is lost with the device or the browser data.

   Storage (all ciphertext, all keys start with "<vault id>:snap"; attachment keys are "<vault id>:<24 hex>"):
     <id>:snap:index          the list of snapshots           Session.sealSnap('index', …)
     <id>:snap:<snapshot id>  one snapshot's database copy    Session.sealSnap(<snapshot id>, …)
     <id>:snapf:<att>:<iv>    an attached file, kept as the very same {iv, ct} record the vault stored. A record's IV is
                              random per sealing, so <att>:<iv> names one exact version of a file and unchanged files are
                              shared by every snapshot that holds them instead of being copied again.
   Everything is encrypted under the vault's data key, the same key as the vault, so snapshots keep working after the master
   password changes, and rolling back never touches how the vault is unlocked (password, recovery key, passkeys).
   DOM-free so it can be unit-tested in Node. */

import { uid } from './util.js';
import { APP_VERSION } from './version.js';

export const SNAP_FORMAT = 'VaultManager-snapshot';
/* how many of each kind are kept: daily = the newest 7 days plus the newest snapshot of each of 4 earlier weeks;
   safety = the last few taken right before an import, a sync, emptying the trash, deleting forever or a roll back */
export const SNAP_KEEP = { daily: 7, weekly: 4, safety: 5, manual: 20 };
export const SNAP_REASONS = {
  import: 'Before an import', sync: 'Before a sync', trash: 'Before emptying the trash', delete: 'Before deleting forever', rollback: 'Before a roll back',
};
const te = new TextEncoder(), td = new TextDecoder();
const SNAP_ID = /^[0-9a-f]{24}$/, ATT_ID = /^[0-9a-f]{24}$/, IV_TAG = /^[0-9a-f]{24}$/;
const hex = (u8) => Array.from(u8, (x) => x.toString(16).padStart(2, '0')).join('');
const dayKey = (t) => { const d = new Date(t); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
const weekKey = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };   // the Monday that starts its week

/* true for the keys that belong to snapshots (so the vault's own clean-up of unused attachments leaves them alone) */
export const isSnapKey = (vaultId, key) => typeof key === 'string' && key.startsWith(vaultId + ':snap');

/* What a snapshot copies. The sync settings are left out: they hold the sync token and passphrase, and a roll back keeps
   the current ones so sync carries on working. */
function capture(d) {
  const { sync, ...settings } = d.settings || {};   // eslint-disable-line no-unused-vars
  return JSON.stringify({ v: d.v, created: d.created, items: d.items, settings, audit: d.audit, tombstones: d.tombstones });
}
/* the part that decides "has anything changed since the last snapshot" (the audit trail changes on every copy/reveal) */
async function fingerprint(d) {
  const { sync, ...settings } = d.settings || {};   // eslint-disable-line no-unused-vars
  const bytes = te.encode(JSON.stringify([d.items, d.tombstones, settings]));
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)));
}

/* Which snapshots stay. Manual ones stay until the person deletes them (taking more than SNAP_KEEP.manual is refused). */
export function pruneList(list) {
  const keep = new Set();
  const by = (k) => list.filter((e) => e.kind === k).sort((a, b) => b.at - a.at);
  for (const e of by('manual')) keep.add(e.id);
  for (const e of by('safety').slice(0, SNAP_KEEP.safety)) keep.add(e.id);
  const daily = by('daily'), weeks = new Set();
  daily.slice(0, SNAP_KEEP.daily).forEach((e) => { keep.add(e.id); weeks.add(weekKey(e.at)); });
  let extra = 0;   // then the newest snapshot of each of the next SNAP_KEEP.weekly weeks that the 7 days do not already cover
  for (const e of daily.slice(SNAP_KEEP.daily)) {
    if (extra >= SNAP_KEEP.weekly) break;
    const w = weekKey(e.at); if (weeks.has(w)) continue;
    weeks.add(w); keep.add(e.id); extra++;
  }
  return list.filter((e) => keep.has(e.id)).sort((a, b) => b.at - a.at);
}

export class Snapshots {
  constructor(store) {
    this.store = store; this.chain = Promise.resolve(); this.lastError = null;
    this.profileInfo = null;   // set by the app: () => ({ name, avatar }) of the current profile
  }

  get _s() { const s = this.store.session; if (!s) throw new Error('The vault is locked.'); return s; }
  get kept() { return this.store.blobs.kind !== 'memory'; }   // false: this browser keeps nothing between visits (private window)
  _k(s, name) { return s.id + ':snap:' + name; }
  _fk(s, ref) { return s.id + ':snapf:' + ref; }
  /* one snapshot operation at a time (they all read and rewrite the index) */
  _run(fn) { const p = this.chain.then(fn); this.chain = p.catch(() => {}); return p; }

  async _readIndex(s, { tolerant = false } = {}) {
    const rec = await this.store.blobs.get(this._k(s, 'index'));
    if (!rec) return [];
    try {
      const j = JSON.parse(td.decode(await s.openSnap('index', rec)));
      return (Array.isArray(j.list) ? j.list : []).filter((e) => e && SNAP_ID.test(e.id) && Number.isFinite(e.at));
    } catch {
      if (tolerant) return [];   // a damaged or swapped index is replaced; the clean-up below removes what it pointed to
      throw new Error('The list of snapshots on this device is damaged or was changed.');
    }
  }
  async _writeIndex(s, list) { await this.store.blobs.put(this._k(s, 'index'), await s.sealSnap('index', te.encode(JSON.stringify({ v: 1, list })))); }

  /* drop snapshot records and files that no snapshot in `list` uses (left over from pruning or an interrupted write) */
  async _gc(s, list) {
    const ids = new Set(list.map((e) => e.id)), refs = new Set(list.flatMap((e) => e.refs || []));
    const rp = s.id + ':snap:', fp = s.id + ':snapf:';
    for (const k of await this.store.blobs.keys()) {
      if (k.startsWith(rp)) { const n = k.slice(rp.length); if (n !== 'index' && !ids.has(n)) await this.store.blobs.del(k); }
      else if (k.startsWith(fp) && !refs.has(k.slice(fp.length))) await this.store.blobs.del(k);
    }
  }

  async list() { return this._run(async () => (await this._readIndex(this._s)).map(({ refs, fp, ...e }) => ({ ...e }))); }   // eslint-disable-line no-unused-vars

  /* Take a snapshot. kind: 'manual' | 'daily' | 'safety'. The vault is copied right now, before this returns its promise,
     so a safety snapshot taken just before a change holds the state before it. Returns the new entry — or, for the automatic
     kinds when nothing changed since the newest snapshot, that snapshot marked { reused: true } instead of a duplicate. */
  take(kind, { reason = '', label = '' } = {}) {
    let s, json, fpP, profile = null;
    try { s = this._s; json = capture(this.store.data); fpP = fingerprint(this.store.data); } catch (e) { return Promise.reject(e); }
    try { profile = this.profileInfo ? this.profileInfo() : null; } catch { profile = null; }
    const why = String(reason).slice(0, 20), name = String(label).replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60);
    const items = this.store.data.items.filter((i) => !i.deleted).length, trash = this.store.data.items.length - items;
    const atts = this.store.data.items.flatMap((i) => (i.attachments || []).map((a) => a.id)).filter((id) => ATT_ID.test(id));
    return this._run(async () => {
      const fp = await fpP;
      let list = await this._readIndex(s, { tolerant: true });
      if (kind !== 'manual' && list.length && list[0].fp === fp && list[0].at > Date.now() - 864e5 * 7) { const { refs, fp: _f, ...same } = list[0]; return { ...same, reused: true }; }   // eslint-disable-line no-unused-vars
      if (kind === 'manual' && list.filter((e) => e.kind === 'manual').length >= SNAP_KEEP.manual) throw new Error(`You already keep ${SNAP_KEEP.manual} snapshots you took yourself. Delete one first.`);
      const id = uid(), at = Date.now(), files = {}, have = new Set(await this.store.blobs.keys());
      let missing = 0;
      for (const a of atts) {
        const rec = await this.store.blobs.get(this.store._bk(a));
        if (!rec || !rec.iv || rec.iv.length !== 12) { missing++; continue; }
        const ref = a + ':' + hex(rec.iv), key = this._fk(s, ref);
        if (!have.has(key)) { await this.store.blobs.put(key, rec); have.add(key); }
        files[a] = hex(rec.iv);
      }
      const head = JSON.stringify({ format: SNAP_FORMAT, v: 1, app: APP_VERSION, at, kind, reason: why, label: name, profile, files });
      const rec = await s.sealSnap(id, te.encode(head.slice(0, -1) + ',"data":' + json + '}'));
      await this.store.blobs.put(this._k(s, id), rec);
      const entry = { id, at, kind, reason: why, label: name, items, trash, files: Object.keys(files).length, missing, bytes: rec.ct.length, app: APP_VERSION, fp, refs: Object.entries(files).map(([a, iv]) => a + ':' + iv) };
      list = pruneList([entry, ...list]);
      await this._writeIndex(s, list);
      await this._gc(s, list);
      const { refs, fp: _f, ...shown } = entry;   // eslint-disable-line no-unused-vars
      return shown;
    });
  }

  /* The automatic snapshots: once a day (called after every unlock) — skipped when switched off in Settings. */
  async daily() {
    if (this.store.settings.snapAuto === false) return null;
    const s = this._s, today = dayKey(Date.now());
    const list = await this._run(() => this._readIndex(s, { tolerant: true }));
    if (list.some((e) => e.kind === 'daily' && dayKey(e.at) === today)) return null;
    return this.take('daily');
  }

  /* Decrypt one snapshot and fetch its files. Throws, changing nothing, if anything is missing, damaged or swapped. */
  async _open(s, id) {
    if (!SNAP_ID.test(String(id))) throw new Error('Unknown snapshot.');
    const rec = await this.store.blobs.get(this._k(s, id));
    if (!rec) throw new Error('This snapshot is no longer on this device.');
    let snap;
    try { snap = JSON.parse(td.decode(await s.openSnap(id, rec))); } catch { throw new Error('This snapshot is damaged or was changed, so it cannot be used. Nothing was changed.'); }
    if (!snap || snap.format !== SNAP_FORMAT || !snap.data || !Array.isArray(snap.data.items)) throw new Error('This snapshot is not in a format this version understands. Nothing was changed.');
    const files = new Map();
    for (const [a, iv] of Object.entries(snap.files || {})) {
      if (!ATT_ID.test(a) || !IV_TAG.test(String(iv))) continue;
      const f = await this.store.blobs.get(this._fk(s, a + ':' + iv));
      if (f) files.set(a, f);
    }
    return { snap, files };
  }
  /* read-only: the snapshot's database copy and its files ({attId: {iv, ct}}, still encrypted) — used by "Save as backup file" */
  open(id) { const s = this._s; return this._run(() => this._open(s, id)); }

  /* Roll the vault back to snapshot `id`, in place: same profile, same master password. The current state is saved as a
     safety snapshot first, so the roll back can itself be undone. Returns { at, items, files, missing, profile, undo }. */
  async restore(id) {
    const s = this._s;
    const { snap, files } = await this.open(id);   // 1. decrypt and check it first: a bad snapshot changes nothing
    let before;                                     // 2. save what is there now (or find the snapshot that already equals it)
    try { before = await this.take('safety', { reason: 'rollback' }); } catch (e) { throw new Error('Could not save the current state first, so nothing was rolled back. ' + e.message); }
    return this._run(async () => {                  // 3. put the files back, then the database
      if (this.store.session !== s) throw new Error('The vault was locked. Nothing was rolled back.');
      let missing = 0;
      for (const it of snap.data.items) for (const a of it.attachments || []) if (!files.has(a.id)) missing++;
      for (const [a, rec] of files) await this.store.blobs.put(this.store._bk(a), rec);
      this.store._replaceData(snap.data);
      this.store.log('data', `Rolled back to the snapshot from ${new Date(snap.at).toISOString().replace('T', ' ').slice(0, 16)} UTC (${this.store.active().length} items)`, 'warn');
      await this.store.save();
      await this.store._gcBlobs();
      const prof = snap.profile && typeof snap.profile === 'object' ? { name: snap.profile.name, avatar: snap.profile.avatar } : null;
      return { at: snap.at, items: this.store.active().length, files: files.size, missing, profile: prof, undo: before ? before.id : null };
    });
  }

  remove(id) {
    let s; try { s = this._s; } catch (e) { return Promise.reject(e); }
    return this._run(async () => {
      const list = (await this._readIndex(s, { tolerant: true })).filter((e) => e.id !== id);
      await this._writeIndex(s, list);
      await this._gc(s, list);
    });
  }
}
