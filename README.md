# VaultManager

A **zero-knowledge, end-to-end encrypted password manager** that runs entirely in your browser — vanilla HTML, CSS and JavaScript, no framework, no build step, no server, no account.

It shares its core engine and look with [ulyOS](https://github.com/ulyweb/ulyOS) (wrapped master key, PBKDF2 → AES-256-GCM, the *dashboard-telemetry* design from QR Seal / System Vault / TrustVault) and takes feature inspiration from [KeePassXC](https://keepassxc.org/) and [Bitwarden](https://github.com/bitwarden).

## What it does
- **13 categories**: logins, secure notes, payment cards, **apps / software licences, Wi-Fi / network, computer accounts, shopping, insurance, locker combinations, travel, ID / identity, bank accounts, servers / API keys** — each with purpose-built fields — plus **custom fields** (optionally secret) on any item. Wi-Fi items make a guest-join QR; dated items (passports, licences, policies, renewals) feed an *expiring soon* report.
- **Encrypted vault**: tags, favourites, search, password history and a trash (retention configurable).
- **Attachments**: add images (with preview, or snap a photo on a phone) and documents to any login, note or card. Each file is encrypted separately (AES-256-GCM, 10 MB each) and kept in IndexedDB — never in readable form.
- **Beam sync (from ulyOS)**: pair two devices by QR or code and merge both vaults directly over an end-to-end encrypted WebRTC link — no cloud, no account, verified by a shared 6-digit number.
- **Encrypted sync**: merge your vault between devices with a `.vmsync` file (works anywhere, no account) or automatically through a *secret GitHub gist*. Only ciphertext leaves the device; the passphrase and token never leave the encrypted vault. Newest edit per item wins, deletions propagate.
- **Version history**: every edit keeps the previous version (last 10) with one-click restore, plus previous passwords.
- **Audit trail**: an encrypted log of sign-ins, failed attempts, edits, copy / reveal / download, exports and sync — never the secret values.
- **Settings area**: General, Security, Sync, Audit trail and About (version, changelog, data formats, storage use, licences).
- **Strong, unique passwords for every account**: cryptographically random password / passphrase (EFF wordlist) / PIN generator with entropy readout, plus a strength checker.
- **QR sealing**: seal any item or text into a password-protected QR code (AES-256-GCM, PBKDF2 600,000 rounds), scan it back with the camera or an image. The payload is **byte-compatible with QR Seal v2** from ulyOS.
- **Paper backup**: your whole vault as a set of QR codes (printable), restorable by scanning them in any order.
- **TOTP**: one-time codes (RFC 6238; SHA-1/256/512; 6–8 digits) from a base32 secret or `otpauth://` link.
- **Vault health**: weak, reused, old and `http://` passwords — computed locally; nothing is looked up online.
- **Import / export**: Bitwarden (JSON, CSV), KeePassXC / KeePass CSV, 1Password / LastPass / Chrome / Edge / Firefox CSV; encrypted `.vmvault` backups; plaintext CSV (with a re-authentication and warnings).
- **Passkey unlock**: fingerprint, face, Windows Hello, a phone or a security key (WebAuthn PRF) wraps the vault key; per device, master password stays as fallback.
- **Recovery key** (optional, printable "Emergency Kit"), auto-lock, clipboard auto-clear, escalating delay after wrong passwords, light/dark theme, installable offline PWA.

## The 3D tour
`experience/` is a scroll-driven 3D landing page for the project (three.js, bundled locally in `experience/vendor/`, no CDN). The whole page is one live scene: a pocket vault you can drag to spin, pull apart into seven labelled parts, repaint, and play a small 1-bit game on. Scrolling moves the camera and the clock; every chapter sets off a powder burst. It is a tour only — the app is unchanged and the tour is not shipped in the offline copy or the native apps. Add `?shot=N` (0–8) to pin a chapter for screenshots, plus `&stage=light`, `&flavour=0..4` or `&cat=0..27`.

Media in `experience/media/` (the design board, three photos, three powder stills and the music loop) was generated with Higgsfield. Everything that moves is code.

## Offline apps (PC and mobile)
Install it as an app (works with no internet), keep a single `VaultManager-offline.html` file, or build native installers for Windows, macOS, Linux, Android and iOS from the same code. See **[docs/OFFLINE-APPS.md](docs/OFFLINE-APPS.md)** — including exactly what is tested and what still needs a first run on real devices.

```bash
npm run build:offline     # offline/VaultManager-offline.html — one self-contained file
npm run build:web         # dist/web — the static app (host it anywhere / wrapped by the native apps)
```

## Run it
```bash
npm run serve        # python3 -m http.server 8080
```
Open <http://localhost:8080> in Chrome, Edge, Brave, Helium, Firefox or Safari. Use `localhost` or HTTPS — browsers disable WebCrypto on plain-HTTP origins. Host it anywhere static (GitHub Pages, a NAS, a USB stick with a local server).

## Browser support
The same end-to-end test suite (`npm run test:e2e`) runs on **all three browser engines** in CI. Set `VM_BROWSER=firefox` or `VM_BROWSER=webkit` to run it on one locally.

| Browser | Engine | How it is covered |
| --- | --- | --- |
| Google Chrome, Microsoft Edge, Brave, Helium | Chromium | tested on Chromium (they share the engine; Brave and Helium add privacy features on top) |
| Mozilla Firefox | Gecko | tested on Firefox |
| Apple Safari (Mac, iPhone, iPad) | WebKit | tested on WebKit (the engine Safari uses) |

Minimum versions are set by the web features the app uses (CSS `color-mix()` and `:has()`, `structuredClone`, WebCrypto, IndexedDB): Chrome / Edge / Brave 111+, Firefox 121+, Safari 16.4+. Older browsers show a plain "please update your browser" message instead of a blank page.

Things that depend on the browser or device, and are not covered by the automated tests:
- **Passkey unlock** needs the WebAuthn PRF extension (Chrome / Edge / Brave 116+, Safari 18+; Firefox depends on the system and the authenticator). The app checks this and says so if it is missing. The automated test uses Chromium's virtual authenticator only.
- **Beam** (device-to-device sync) was tested between Chromium and between Firefox pages. It could not be run between WebKit pages in the test machine, so check Safari to Safari on a real network.
- **Offline mode** was tested on Chromium only; check the installed app or offline file on Safari by hand.
- **Safari clears website data** after about a week without a visit unless the site is added to the Home Screen (iPhone / iPad) or the browser is set to keep it. Keep an exported profile as a backup.
- **Brave and Helium** may block or alter some browser features (for example camera access on a site, or fingerprinting-related APIs). If camera scanning does not start, allow the camera for the site in the browser's settings.

## How the encryption works
```
master password ──PBKDF2-SHA256, 600k rounds, random salt──▶ KEK ─┐
recovery key (optional, 256-bit) ──HKDF-SHA256──────────────▶ KEK ─┤ AES-256-GCM unwrap
                                                                    ▼
                                random 256-bit master key M ──HKDF──▶ data key ──AES-256-GCM (fresh 96-bit IV per write)──▶ vault
```
- `M` is stored only *wrapped*. Changing the password re-wraps `M`; the data is not re-encrypted.
- Every ciphertext is authenticated (GCM) and bound to its purpose and vault via additional data, so tampering is detected rather than decrypted into garbage.
- QR / backup payload: `[2][iterations u32][salt 16][iv 12][AES-GCM ciphertext‖tag]`, base64, header authenticated. See `js/crypto.js`.
- No third-party crypto: only the browser's WebCrypto. Third-party code is limited to the QR encoder/decoder in `vendor/`.
- **Self-test**: Settings → *Run crypto self-test* checks your browser against published PBKDF2, HOTP and TOTP vectors and exercises tamper detection.

See [SECURITY.md](SECURITY.md) for the threat model and, importantly, what VaultManager does **not** protect against.

## Sync in two minutes
0. **Beam** (nothing uploaded): *Beam sync* in the sidebar → Start on one device, Join on the other, scan / paste the two codes, check the 6-digit numbers match, done.
1. **Settings → Sync → 1**: save a sync passphrase (5+ random words; the same on every device — write it down).
2. **File**: *Export sync file* on device A, *Import sync file* on device B. Repeat in either direction whenever you like; imports merge.
3. **Gist (automatic)**: create a GitHub token with only the `gist` permission, paste it, press *Sync now* — device A creates a secret gist and shows its ID. On device B enter the same passphrase, a token and that ID. Syncs on unlock, every 10 minutes and shortly after changes.

## Project layout
| Path | Purpose |
|---|---|
| `index.html`, `css/`, `js/app.js` | shell, lock screen, navigation, auto-lock |
| `js/gate-fx.js` | the "3D effects" button and panel on the sign-in / create screens (thickness, tilt, float, 3D switch) |
| `js/space3d.js` | the 3D card space behind the sign-in, create, import and Home screens (CSS 3D orbits, no library) |
| `js/snapshots.js` | snapshots: encrypted restore points of the whole vault kept on this device, roll back in place, keep rules |
| `js/catwall.js` | the "Choose a category" wall in the New item picker: every category at once as 3D tiles, with type-to-find (CSS 3D, no library) |
| `js/views.js`, `js/tools.js`, `js/settings.js` | vault list / detail / editor / attachments; generator, health, QR, import-export; tabbed settings (sync, audit, about) |
| `js/icons.js` | the built-in SVG icon set (one look on every device) |
| `js/tour.js` | welcome splash, spotlight guided tour, help dialog |
| `js/look.js`, `js/settings-look.js`, `js/widgets.js`, `js/landscapes.js` | look & feel settings, Home widgets, offline wallpaper scenes (ported from ulyOS) |
| `js/templates.js`, `js/beam.js` | category definitions (data-driven), Wi-Fi QR / expiry helpers; Beam peer-to-peer sync (the only file allowed to use WebRTC) |
| `js/sync.js`, `js/passkey.js`, `js/blobs.js`, `js/version.js` | encrypted sync (file + gist), WebAuthn passkey glue, attachment storage, version & changelog |
| `js/crypto.js` | key hierarchy, vault record, QR Seal v2 payloads, recovery key |
| `js/vault.js` | store, items, import / export, health (DOM-free, unit-tested) |
| `js/generator.js`, `strength.js`, `totp.js`, `qr.js` | generator, strength estimate, TOTP, QR + multi-QR chunking |
| `vendor/` | `qrcode.js` (MIT, QR encoder) and `jsQR.js` (Apache-2.0, QR decoder) from ulyOS (checksums and notes in `vendor/README.md`) |
| `experience/` | the 3D tour: `index.html`, `site.css`, `js/main.js` (scroll, camera, clock, UI), `js/device.js` (the model), `js/game.js` (the screen and Key Runner), `js/fx.js` (bursts, debris, particle cloud), `vendor/three.bundle.min.js`, `media/` |
| `tests/`, `tools/lint.js` | unit tests, Playwright browser tests, static security lint |

## Tests
```bash
npm install
npx playwright install chromium
npm test        # lint + unit + browser end-to-end
```
The lint enforces the security posture: strict CSP whose `connect-src` may only be `'self'` and `https://api.github.com` (used solely by gist sync, in `js/sync.js` — the only file allowed to use network APIs), no inline scripts / styles / handlers, no `innerHTML`, no `eval`, no network APIs, a complete service-worker precache list, no committed secrets.

## Status
Version 0.10 — a complete tenth cut (this repo is the test bench for the stand-alone PC + mobile build — see [ROADMAP.md](ROADMAP.md)), **not yet independently audited**. Treat it accordingly and keep an encrypted backup. See [ROADMAP.md](ROADMAP.md).

## Licences
Code: MIT (see `LICENSE`). EFF short wordlist: CC BY 3.0 US. `vendor/qrcode.js`: MIT (Kazuhiko Arase). `vendor/jsQR.js`: Apache-2.0 (`vendor/LICENSE-jsqr.txt`). `experience/vendor/three.bundle.min.js`: three.js r187, MIT (`experience/vendor/LICENSE-three.txt`).

## Contact admin

Contact admin and the new-profile notice use the same Google Apps Script relay and administrator as ulyOS (`js/config.js`). They are the only things in the app that can send anything over the network (besides optional gist sync), and only when a person presses **Send** in Contact admin or creates / restores a profile — the profile screen shows a disclosure line and an optional contact-email field. A message never contains passwords, keys, items, files or settings. They are not available in the single-file offline copy and are not sent from `localhost`. Set `CONTACT_ENDPOINT` to `''` in `js/config.js` to remove them.
