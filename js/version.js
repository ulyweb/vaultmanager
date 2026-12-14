/* Application version, data-format versions and changelog (shown in Settings → About). */

export const APP_VERSION = '0.52.0';
export const APP_NAME = 'VaultManager';
export const REPO_URL = 'https://github.com/ulyweb/vaultmanager';

export const FORMATS = [
  ['Vault record', 'v1 — AES-256-GCM, wrapped master key'],
  ['QR / backup payload', 'v2 — QR Seal v2 compatible (PBKDF2-SHA256 → AES-256-GCM)'],
  ['Encrypted backup file', 'VMX1 (.vmvault) — items + optional attachments'],
  ['Whole-profile backup', 'VMP1 (.vmprofile) — items, attachments, settings, audit trail'],
  ['Sync bundle', 'VMS1 (.vmsync / gist / Beam) — items, tombstones, optional attachments'],
  ['Beam pairing code', 'BEAM1 — compressed WebRTC offer / answer, DTLS peer to peer'],
  ['Passkey wrap', 'WebAuthn PRF → HKDF-SHA256 → AES-256-GCM, bound to credential id'],
  ['Encrypted photo / file', 'VMF1 (.vmenc) — PBKDF2-SHA256 → AES-256-GCM, name and type inside'],
  ['Attachments at rest', 'AES-256-GCM per file, bound to vault + file id'],
  ['Snapshot (on this device)', 'AES-256-GCM under the vault data key, bound to vault + snapshot id; files shared by exact version'],
];

export const CHANGELOG = [
  { v: '0.52.0', date: '2026-12-14', notes: [
    'Snapshots: restore points of the whole vault kept on this device — every item (with the trash and each item’s history), attached files, settings and look, the audit trail, and the profile name and picture. Settings → General → Snapshots',
    'Roll back in one step: same profile, same master password, nothing to import. What you had is saved first as “Before a roll back”, so a roll back can be undone',
    'Taken automatically once a day and right before an import, a sync, emptying the trash or deleting something forever; or press “Take a snapshot now” and give it a name. Kept: 7 days, then 4 weekly, the last 5 safety ones, and up to 20 of your own',
    'Encrypted with the vault’s own key, so they keep working after a password change. Unchanged attached files are shared between snapshots instead of copied',
    '“Save as file” turns any snapshot into a normal .vmprofile backup. A reminder shows when the last backup file was made, because a snapshot is lost with the device',
  ] },
  { v: '0.51.0', date: '2026-12-06', notes: [
    '＋ New now opens the “Choose a category” wall: all 29 categories at once as 3D tiles on a gently curved wall, grouped by section. It replaces the 3D carousel, which showed one card at a time',
    'Type to find: “card” leaves Payment, Voter, Library and Picture ID card; Enter creates the first match. When no name matches it looks at the fields (“cvv” finds Payment card)',
    'Pointing at a tile (or moving to it with the arrow keys) lifts it toward you and shows the fields that kind of item holds; one click creates it',
    'The wall is the default; List is still one click away at the top of the window and is remembered on this device. Settings → Dock & menu bar → “Choose a category” window shows the choice and has a Reset back to the wall',
  ] },
  { v: '0.50.0', date: '2026-11-30', notes: [
    'The 3D card space is now real 3D: where your browser can, the cards behind the sign-in, create and Home screens are drawn with three.js (WebGL): thick, rounded, glossy cards with their 3D icons, lit by your accent colour, leaning with the pointer. Card thickness, 3D tilt and card float apply to them as before.',
    'three.js runs in a separate Web Worker that cannot see the page or your vault; it gets only the card pictures (category names and icons) and the look settings. It is downloaded only when you switch the 3D card space on, holds still for “reduce motion”, and stops on the item pages.',
    'Where WebGL is not available in a worker (for example Safari today, or the offline single file), the lighter CSS card space is used exactly as before.',
  ] },
  { v: '0.49.0', date: '2026-11-23', notes: [
    'Categories in the side bar: one click opens the list, or, when the category has no items yet, starts a new item of that kind (no more empty “No items here yet.” page). A double-click always starts a new item of that kind. Hover a category to see this.',
  ] },
  { v: '0.48.0', date: '2026-11-22', notes: [
    'Create a new profile from a QR backup right on the first screen: “Import a profile backup” now has “Scan QR backup” (camera) and “QR images / screenshots”. Scan the codes in any order; it shows which ones are still missing, and “Start over” clears a scan begun with the wrong backup’s codes.',
    'The codes are read on this device and only rebuild the encrypted backup; opening it still needs the backup password. A QR code that is not part of a VaultManager backup is refused with an explanation.',
    'A QR backup holds every item, but not attached files or photos, settings or the look; the dialog says so. For everything, use a .vmprofile file.',
  ] },
  { v: '0.47.0', date: '2026-11-22', notes: [
    'New for every category: “Master password re-prompt”, under “Additional options” when you create or edit an item (like Bitwarden). The item then shows only its name and category, in the list, in search and in the Trash, until you type your master password again; seeing, copying, editing and its code in the Home one-time-codes widget all wait for it. It stays shown for 5 minutes or until the vault locks, and “Hide now” hides it at once.',
    'Wrong master passwords at the re-prompt make you wait longer each time, and both right and wrong answers are written to the audit trail (never the password).',
    'The setting travels with Bitwarden CSV and JSON imports, the Bitwarden CSV export, backups, sync and Seal as QR. A device still on an older version cannot switch it off by syncing.',
    'It is a confirmation step, not extra encryption: Settings → About → FAQ explains what it protects against and when to use a secondary passcode instead.',
    'New defaults for new profiles and devices: the 3D card space is off (turn it on in the 3D effects panel or Settings → Effects), with card thickness 5 px, 3D tilt 1° and card float 6; “Reset” in the 3D effects panel goes back to these.',
    'New item opens the category list; the 3D carousel is one click away and is remembered once you choose it.',
    'Dark is the default theme (the create screen still offers Auto and Light), and icons are Large by default. Profiles you already have keep their own settings.',
    'Fixed: in Firefox the built-in photo wallpapers (NASA and city photos) did not load. Choosing 3D or List in the category picker now moves the keyboard to it (in Safari the arrow keys did nothing until you clicked).',
  ] },
  { v: '0.46.0', date: '2026-11-22', notes: [
    'The 2FA field on a login has “Scan QR with camera” and “QR from image / screenshot”. Point the camera at the site’s 2FA setup QR, or choose a screenshot of it, and the secret is filled in; an empty title and username are filled from the QR too. The picture is read on this device only.',
    'A QR that is not a 2FA setup code, a counter-based (HOTP) code or a Google Authenticator export is refused with a plain explanation.',
    'The 2FA field explains the trade-off of keeping 2FA in the same vault as the password, and Settings → About → FAQ has a new entry on what the 2FA codes can and cannot do.',
    '“Export whole profile” now keeps a profile photo, so importing the backup brings it back.',
    'Seal as QR on a contact says the photo is not included, and the QR no longer carries a reference to it.',
    'The New, Lock and Help buttons no longer slide through other positions when the clock is moved.',
  ] },
  { v: '0.45.0', date: '2026-11-20', notes: [
    'New tool on Import & export: “Encrypt a photo or file”. Pick any picture or file (up to 100 MB), choose a password, and save one encrypted .vmenc file (AES-256-GCM, password stretched 600,000 times; the file name is encrypted too). Open it again on the same page, in any copy of VaultManager including the offline file, to see the picture and save the original back.',
    'Before saving, the tool checks that the file opens again with your password. A wrong password or a changed file is refused. There is no password reset, and your original photo is not changed or deleted.',
  ] },
  { v: '0.44.0', date: '2026-11-20', notes: [
    'Contacts: a Photo (choose or take one; shrunk to 512 px and stored encrypted; shown as the contact’s picture in the list and on the contact), and new fields Nickname, Department, Home phone, Other email, Anniversary and Work address (Phone is now Work phone, Address is now Home address). Imports and exports carry them, and .vcf files import and export photos.',
    'Fixed Outlook imports from Exchange / Microsoft 365: the internal Exchange address (“/o=ExchangeLabs/…”) is no longer stored as the email. The real address is taken from the display name or another email column, and the internal one is kept in Notes. Contacts already imported that way get a “Fix them” button on the Contacts page.',
    'New login: pick a popular site (Google, iCloud, Microsoft, Facebook, GitHub, Amazon, Netflix and about 80 more) to fill in its sign-in address; an empty title takes the site’s name.',
    'Cancel in a new item now goes back to “Choose a category” instead of closing everything. A saved item is shown even when the page you were on would not list it.',
  ] },
  { v: '0.43.0', date: '2026-11-20', notes: [
    'Secure notes now have structured fields: Title, Content (up to 50,000 characters, with a counter), Category, Tags, Creation date and Last modified (set automatically and shown on the note), Expiration date, Attachments and Access permissions. Category is one of five fixed choices: Homelab and Network Architecture, Crypto and Asset Vault, Project Specs, Personal Identification, Vaultwarden Backups. The Secure notes page has a filter for each category.',
    'Validation: a title is required, the category and access must be one of the listed choices (anything else is dropped on import), and the expiration date must be a real date that is not before the day the note was created. Notes with an expiration date appear in Vault health → Expiring soon.',
    'Access permissions (Private, Family, Trusted contacts, Emergency / heirs) are a label for your records, private by default. Notes marked Family, Trusted contacts or Emergency / heirs are listed by name in the Family guide. The label does not lock anything; use the item passcode for real protection.',
  ] },
  { v: '0.42.0', date: '2026-11-20', notes: [
    'Contacts can now be imported and exported. On the Contacts page (and on Import & export) a panel says plainly what it can and cannot do. Import vCard (.vcf) files from Outlook, Google Contacts, iCloud / Apple Contacts, Android and most phones, and Google or Outlook CSV files, with a preview and duplicate skipping. Export all contacts, or one, as .vcf, Google CSV or Outlook CSV. It works offline and never uploads anything.',
    'What it cannot do, stated on the page: no live sync or sign-in with Outlook, Google or iCloud; photos, groups and custom fields are not imported; only one phone, mobile, email and address are kept per contact (extras go into Notes); exported files are not encrypted; importing never changes existing contacts.',
  ] },
  { v: '0.41.0', date: '2026-11-19', notes: [
    'Pick-lists in the item editor. Fields where you used to type a name now offer a list with an “Other…” box for anything that is not on it: Bank (major US and international banks and credit unions), Crypto wallet / exchange (hardware and software wallets and the big exchanges), Blockchain / network, Insurance provider and Car insurer, Health plan, Phone carrier, Internet provider, Airline / hotel / travel program, Server host and Technical service, Membership, Voter state, Pharmacy, Product brand, Store and Lens brand. What you already saved keeps working: a name that is not on a list shows under Other…',
    '“How secure is this?” is removed from the system menu; it lives in Settings → About → FAQ.',
  ] },
  { v: '0.40.0', date: '2026-11-19', notes: [
    'New default layout for new profiles: the side bar shows only the Everyday categories (Logins, Secure notes, Cards) and, under Tools, only Vault health, Import & export, Task manager and Settings; the date and time in the top bar are large and in the middle. Everything else (the other categories, Generator, QR tools, Family recovery, Beam sync) is still one click away from Settings → Dock & menu bar → Show everything, and the Family recovery widget stays on Home. Settings → Dock & menu bar has a new “Use the recommended layout” button, and Settings → Menu bar has a new Clock size choice.',
  ] },
  { v: '0.39.0', date: '2026-11-19', notes: [
    'New: Family recovery (left menu, and a Home widget). Make sure the people you trust can open the vault if you cannot help them. A printable Family guide (who to call, where the USB drive and paper copies are, the steps, your crypto items by name, never a secret). Split a password with Shamir sharing: for example 2 of 3 shares, so no single person or place can open it but any two together can, with a QR code and printable card for every share. Combine shares by typing or scanning them, with typing mistakes and mismatched sets caught. A restore drill with a checklist and a reminder (every 1, 3, 6 or 12 months) so you know recovery really works.',
    'Crypto wallet items gain Instructions for my family, Where the hardware wallet / seed backup is kept, Wallet app to open it with and Who can help.',
  ] },
  { v: '0.38.2', date: '2026-11-18', notes: [
    'The “How secure is this? The honest answer” link is gone from the sign-in and create screens. The explanation now lives in Settings → About → FAQ (together with short answers on where your data is stored, forgetting the master password, offline / air-gapped use, phones, what leaves your device, and the audit), and is still in the system menu and the guided tour.',
  ] },
  { v: '0.38.1', date: '2026-11-18', notes: [
    'The “How secure is this, honestly?” text now says plainly that browser extensions can read an unlocked vault, so we recommend turning off all extensions while you use it, and that the tool was built for offline, air-gapped use (the single offline file on a USB drive, on a computer with no internet) as the most secure way to run it. The same wording is in the guided tour and on the 3D tour page.',
  ] },
  { v: '0.38.0', date: '2026-11-17', notes: [
    'Security hardening: secret fields (master password, backup, QR and sync passwords, item secrets) now show dots but are not password-type inputs, so a browser’s password manager no longer offers to save them outside the vault (Show / Hide still works; browsers that cannot mask text keep real password fields). New master passwords need an estimated 60 bits instead of 50. Phones and tablets now lock the moment the app is hidden by default (computers keep the 5-minute timer; both adjustable in Settings → Security).',
    'Added an MIT licence, and vendor/README.md with the source and SHA-256 of the two QR libraries (a unit test fails if they change).',
  ] },
  { v: '0.37.0', date: '2026-11-17', notes: [
    'New: “How secure is this? The honest answer”. A plain-language explanation of what protects your data (standard AES-256 done by the browser’s own crypto engine, a slowed-down master password, no server or account, public source, tests on every change), how a browser app compares with a native one, what nobody can promise (no independent audit yet, malware on your device, a weak master password, no password reset) and four ways to check it yourself. It is on the sign-in and create screens, in the system menu, in the guided tour and on the 3D tour page.',
  ] },
  { v: '0.36.3', date: '2026-11-16', notes: [
    'Fixed the flat green-blue block that covered the screen while you typed a password (for example when exporting a profile) and went away as you kept typing. Cause: the 3D card space and the password strength bar both used a style class called “s3”, so when a password reached “Good” the strength bar stretched across the whole screen. The card space now has its own class name.',
    'Also: nothing behind an open dialog blurs or moves any more (no backdrop blur, floating widgets, bobbing icons or aurora animation), and the aurora is plain soft gradients instead of a heavy 80 px blur filter.',
  ] },
  { v: '0.36.2', date: '2026-11-16', notes: [
    '3D live animated is now the default icon style for new profiles and for “Reset appearance”. Profiles that already picked an icon style keep their choice (Settings → Appearance → Icons → Icon style).',
  ] },
  { v: '0.36.1', date: '2026-11-16', notes: [
    'Fixed the 3D live animated icons looking off-centre and cropped: each picture is now shown whole and centred in its box (it was zoomed, which cut off the tops and sides and pushed icons up and to the left), inline icons in tabs and buttons sit on the text line, the New button shows the 3D plus without a glass tile behind it, and the phone bottom bar icons no longer overlap their labels. The bobbing is now a small up-and-down only. New 3D menu icon for More.',
  ] },
  { v: '0.36.0', date: '2026-11-16', notes: [
    '3D live animated icons everywhere: with the “3D live animated” icon style, the side-bar, tool, dock, system-menu, Settings-tab, button and widget icons are now real 3D objects too (a house for Home, a trash bin, a heart with a pulse for Vault health, a lightning bolt for the Generator, a QR code, a compass for the tour, a gear, a padlock, a clock and about 50 more), not only the category icons. They bob gently and straighten and lift when you point at them.',
    'The icon pictures are 256 px, bundled with the app (about 700 KB) and embedded in the single-file offline copy.',
  ] },
  { v: '0.35.1', date: '2026-11-16', notes: [
    'Real 3D icons: every one of the 29 categories now has its own 3D object (a key for Logins, a credit card, a notepad, a safe, a bank, a gold coin for crypto, a passport, a car, a siren and more), modelled and rendered with three.js in glossy plastic. They are the objects on the “Choose a category” carousel cards, floating and turning, and they are what the category icons show when the icon style is “3D live animated” (they bob, and straighten and lift when you hover them).',
    'The pictures are bundled with the app (about 370 KB) and also travel inside the single-file offline copy. The renderer is in tools/render-icons3d.mjs if you want to change a model or a colour.',
  ] },
  { v: '0.35.0', date: '2026-11-16', notes: [
    'New icon style “3D live animated” (Settings → Appearance → Icons): glossy tiles with a thick solid edge that slowly turn in 3D; hover one and it straightens and lifts. Works for the category, side-bar, dock and menu icons.',
    'Item avatars set to “Category icon” now show just the icon, in your chosen icon style (no coloured box around it). Pair it with 3D live animated for animated icon avatars.',
    'Hover tooltips: hover or keyboard-focus an icon, button or field to see its name and hint (for example “Crypto wallet”, “Username / email — …”). Settings → Appearance → Icons → Hover tooltips turns them off.',
    'Ten new desktop-style wallpapers drawn by the app (Aubergine glow, Teal tide, Sunset mesh, Mint mesh, Rose gold, Indigo night, Silk ribbons, Pastel waves, Sunrise dunes, Deep waves). They work offline. You can still use any picture of your own, such as your desktop wallpaper, under “Your own picture”.',
  ] },
  { v: '0.34.1', date: '2026-11-15', notes: [
    'Custom favorite names: give a favorite your own name (Work, Family, Trip…) in the item editor (“Favorite name”, with your earlier names suggested) or leave it as plain Favorites. The Favorites page shows your names as filter chips (All · Work · Family), the item’s star button shows its name, and the names are kept in backups, sync and locked items.',
  ] },
  { v: '0.34.0', date: '2026-11-15', notes: [
    'New category: Social network (29 categories now). One card for YouTube, Facebook, X, Instagram, TikTok, LinkedIn and more (pick the platform): handle, channel or page name and ID, profile link, sign-in email and phone, password with the generator, two-factor method, backup codes, API key, when the account was created.',
    'Crypto wallets now stamp the date and time they were added to your vault automatically (your local time; you can edit it), and have fields for when the wallet was created, when the seed phrase was backed up and the last balance check. Social accounts get the same automatic “added” stamp. The new date-and-time field type is available to any category.',
  ] },
  { v: '0.33.2', date: '2026-11-15', notes: [
    'Every generated password now has about 100+ bits of entropy: the backup-password generators (export, whole-profile backup, QR seal), the sync passphrase suggestion and the lightning button on every password pair make 10 random words (about 103 bits) instead of 4–6 words (about 41–62 bits). The Generator page and the editor “Passphrase” button also default to 10 words (the slider now goes up to 16).',
  ] },
  { v: '0.33.1', date: '2026-11-15', notes: [
    'Fix: a flat block of colour could cover most of the screen for a moment, for example while typing a password in a dialog. Cause: the 3D card space’s “swell” pushed a card almost onto the camera so it filled the screen, and the cards’ thick edges (extra 3D layers) could be drawn over their own faces in some browsers. The swell is now a short, safe push; no card can get close to the camera on any screen size; each floating card is a single layer with a solid edge drawn toward the middle of the screen; and the cards rest behind Home while a dialog is open.',
    'Lighter on the graphics card: panels no longer blur the moving cards behind them (they use a near-solid fill while the card space shows), the cards are positioned once per frame instead of by stacked CSS animations, and there are about a hundred fewer 3D layers.',
  ] },
  { v: '0.33.0', date: '2026-11-15', notes: [
    'Thick cards and windows: the floating cards in the 3D card space are now real slabs, a face with layered depth behind it that shows as an edge when they turn, and the sign-in, create-profile and import windows and the Home widgets have a solid edge that shifts as they lean toward your pointer. Dialogs get the edge too.',
    'Adjust it yourself: Settings → Effects has Card thickness (0–28 px, 0 makes everything flat), 3D tilt (0–12°) and a new Card float (0–10: windows and widgets drift gently, and hold still under your pointer or while you type), next to the 3D card space switch. The sign-in and create screens have a “3D effects” button in the corner with the same controls, so you can tune it before you are signed in. What you set comes with you when you unlock or create the profile.',
  ] },
  { v: '0.32.0', date: '2026-11-15', notes: [
    'The sign-in, create-profile, add-a-profile and import screens, and the Home page, now sit in a 3D card space: item cards (Login, Payment card, Wi-Fi, Crypto wallet, Passport…) flow around you on their own orbits at different depths and speeds, always turning to face you, drifting past the sides, away behind the cards you use and swooping in close again. They show only category names and blurred placeholder bars, never anything from your vault.',
    'The cards you use fly in from depth, lean toward the pointer with a moving sheen, and the whole space swells toward you for a moment while a key is being derived (unlocking, creating a profile, opening or restoring a backup). The import dialog leans toward the pointer too, with the cards visible behind it.',
    'It is all plain CSS 3D, so nothing extra is loaded and it works in the offline copy. Turn it off with Settings → Effects → “3D card space”. With animations off, or “reduce motion” on your device, the cards hold still and nothing flies in.',
  ] },
  { v: '0.31.0', date: '2026-11-15', notes: [
    'New item: the “Choose a category” step is now a 3D carousel. All 28 categories are cards on a ring that flows around you: they pop out of the centre one after another, drift in a slow wave, the card in front grows and tilts toward your pointer, and the ones behind turn back to face you. Drag, swipe, scroll or use the arrow keys to spin it; click the front card (or press Enter) to create that kind of item. Group chips jump to Everyday, Money, Health and so on, and the caption shows the fields each category holds.',
    'A 3D / List switch at the top keeps the plain grouped list one tap away, and your choice is remembered on this device. With animations off in Settings, or “reduce motion” on your device, the list is shown first and the carousel (if you pick it) holds still instead of drifting. It is plain CSS 3D, so nothing extra is loaded and it works in the offline copy.',
  ] },
  { v: '0.30.0', date: '2026-11-15', notes: [
    'New: a 3D tour of VaultManager at experience/ (link on the sign-in screen: “Take the 3D tour”). The whole page is one live 3D scene: a pocket vault you can drag to spin, that opens into seven labelled parts, repaints in five colours, and whose screen runs a small playable game (Z to jump, X to slide; the 3D buttons work too).',
    'Scrolling moves the camera and the clock from dawn to night through nine chapters (profiles, welcome and tour, items, inside, system menu and settings, tools, play, night watch), and each new chapter sets off a powder burst behind the vault. “Chart a new item” gathers a particle cloud into the icon of each of the 28 item categories. The passphrase button there runs the app’s real generator.',
    'The tour is a separate page: the vault app itself is unchanged, still loads nothing from outside, and the tour is not part of the offline copy or the native apps. three.js is bundled locally (MIT). Photos, powder stills and the music loop were made with Higgsfield; sound is off until you turn it on, and motion is reduced when your device asks for that.',
  ] },
  { v: '0.29.2', date: '2026-11-15', notes: [
    'Import a profile: the second step is now centred — the profile name, the picture and its Letter / Emoji / Photo buttons, the “use the backup password” choice, the confirmation box and the Create profile button all sit on the centre line, on desktop and phone.',
  ] },
  { v: '0.29.1', date: '2026-11-15', notes: [
    'Stronger “Suggest a passphrase”: it now makes 10 random words (about 103 bits of entropy, rated Excellent) instead of 6 (about 62 bits). This applies to the master password when you create a profile, import a profile backup, or change your master password.',
  ] },
  { v: '0.29.0', date: '2026-11-15', notes: [
    'Create-profile screen: a new Appearance choice (Auto, Dark or Light). The screen switches the moment you pick, and the new profile keeps the choice (you can change it later in Settings).',
    'The Letter, Emoji and Photo buttons are livelier: they show which kind is chosen, lift and wiggle their icon under the pointer, the picture bounces when it changes, a soft colour ring turns around it, and the emoji tiles pop in one after another. The Create button flows with colour, shines every few seconds, lifts on hover and shows a moving stripe while the key is being derived.',
    'All of this follows Settings → Look → Animations and “reduce motion” on your device: with animations off, the screen is calm and static.',
  ] },
  { v: '0.28.1', date: '2026-11-14', notes: [
    'Deleting an item now asks for confirmation first (“Move to trash?”). Cancel keeps the item; confirming moves it to the trash, where it can be restored for the number of days set in Settings (or until you empty the trash).',
  ] },
  { v: '0.28.0', date: '2026-11-14', notes: [
    'Importing a profile backup: a new optional box “Use the backup password as this profile’s master password” (off by default). The backup file never contains your master password, so it cannot be copied over by itself, but the backup password you just typed can be reused. If it is too short or too easy to guess for a master password, you are told and can choose a new one instead.',
  ] },
  { v: '0.27.0', date: '2026-11-14', notes: [
    'Crypto wallet: the recovery seed phrase is now entered in numbered boxes, one per word (12, 15, 18, 21 or 24 words, or your own count). Every word is hidden and has its own show / hide button, plus Show all and Clear. Paste a whole phrase into any box and it spreads over the boxes. In the detail view each word is a numbered tile that stays hidden until you tap it.',
    'Passcode of their own: the recovery seed phrase and the extra passphrase (25th word) can each be locked with a separate passcode (“Lock with its own passcode” in the editor). A locked value is encrypted again (PBKDF2 600,000 rounds, AES-256-GCM), stays hidden even when the vault and the item are open, opens for 10 minutes after you enter the passcode, and never leaves a readable copy in the version history. It stays locked through sync, backups and QR codes. If you forget that passcode nobody can recover the value.',
  ] },
  { v: '0.26.0', date: '2026-11-14', notes: [
    'Every item now has a Title and an optional Description. The old “Name” box is now called Title, and the new Description (a short summary of what the item is for) sits under it. It shows in the item list, the detail view, search, Seal as QR, backups and sync, and — like the other details — is hidden while an item is locked with a secondary passcode.',
    'Custom fields can be put in any order: each one has Move up / Move down buttons in the editor, and the order is kept in the detail view, QR codes, backups and sync.',
    'Items with a secondary passcode now have an “Unlock & seal as QR” button while they are locked. Before, the Seal as QR button only appeared after you unlocked the item, so it looked as if locked items could not be sealed. The QR uses its own QR password and never contains the item passcode; an optional “Use the item passcode as the QR password” box seals it with the passcode instead.',
  ] },
  { v: '0.25.1', date: '2026-11-13', notes: [
    'Sign-in screen: the profile picture, name, “Use recovery key instead” link and the feature badges are now centred on the card (the picture sits above the name).',
  ] },
  { v: '0.25.0', date: '2026-11-11', notes: [
    'Browser compatibility: the full test suite now runs on Chromium (Chrome, Edge, Brave, Helium), Firefox and WebKit (Safari). Safari fixes: the blurred save bar and system menu and the select-all / no-select rules now carry the -webkit- prefixes. Beam no longer drops a connection when Firefox reports a failed ICE state before the other device has joined.',
    'A browser that is too old (no WebCrypto, IndexedDB, modules, structuredClone or CSS color-mix) now shows a clear “update your browser” message listing what is missing, instead of a blank page. The README lists browser support and what cannot be tested automatically.',
  ] },
  { v: '0.24.0', date: '2026-11-10', notes: [
    'You can now change your profile picture after creating the profile: Settings → General → Profile picture (letter, emoji or photo). The name there also updates the letter picture live. Clicking your profile at the top of the system menu opens it.',
  ] },
  { v: '0.23.1', date: '2026-11-10', notes: [
    'The offline copy now carries its version: the download link and button name it, the file is saved as VaultManager-offline_v<version>.html, and when you run it the sign-in screen, the system menu (About) and Settings say “offline copy” with the version.',
    'Explained browser storage: the limit is set by the browser, not by VaultManager, and nothing in a web page can raise it; keep an exported profile as a backup.',
  ] },
  { v: '0.23.0', date: '2026-11-10', notes: [
    'Share one item together with its attached files: Seal as QR now has “Save item + files as encrypted file” (a QR is too small for files). The recipient restores it under Import & export → Restore from backup. The dialog explains why files cannot be inside the QR itself.',
  ] },
  { v: '0.22.0', date: '2026-11-10', notes: [
    'Device & browser security check (Tools → Task manager → Security check): live detection of traces left by browser extensions in this page (injected elements and scripts, known password managers / writing assistants, replaced browser functions), a warning bar if something is clearly tampering, and plain recommendations. Browsers do not let websites list extensions, so it reports what a page can honestly see.',
    'Settings → Security now shows what is protected: everything is encrypted; only each profile’s name and picture (and harmless appearance choices) are visible on the sign-in screen.',
    'The guided tour and Help explain both.',
  ] },
  { v: '0.21.0', date: '2026-11-10', notes: [
    'Security review of all scripts (see SECURITY.md). Fixed: a crafted backup could weaken settings (auto-lock, reveal logging, generator); imported file names are cleaned; PBKDF2 limit for untrusted payloads lowered to 5,000,000; the app refuses to be framed.',
    'The unlock screen is centred, like ulyOS.',
    'Auto-hide now also works for the side bar (slides to the left edge), not only the dock.',
    'Time & date can sit on the left, middle or right of the top bar.',
    'The New button is a live icon tile with a glow ring, shine and spinning plus — not a plain “+ New”.',
  ] },
  { v: '0.20.1', date: '2026-11-10', notes: [
    'The system menu (and the phone menu) now show the current profile’s picture and name at the top; clicking it opens the profile settings.',
  ] },
  { v: '0.20.0', date: '2026-11-10', notes: [
    'System menu (click the VaultManager logo, like ulyOS): About, Keyboard shortcuts (F1), Guided tour, Settings, Task manager, Lock screen, Purge memory now, Switch profile, Contact admin and Restart. Purge memory now, Switch profile and Restart are also in the phone menu.',
    'Fixed the “QR tools sends me back to Home” glitch: after an inactivity lock you now land on the page you were on (not Home), and a click on a menu item while the unlock screen is still showing is no longer swallowed.',
    'Fixed missing icon on Undo changes.',
  ] },
  { v: '0.19.0', date: '2026-11-10', notes: [
    'The version number is shown on the create-profile and locked sign-in screens.',
    'Every file the app saves now carries the date and time in its name (…-2026-11-10_14-32-05.vmprofile / .png / .vmvault / .vmsync / .csv / .json / .txt).',
    'Wherever you seal something into a QR (Seal as QR on an item, Seal text, Backup to QR) you get the Base64 payload text with Copy and Save as .txt; Open QR has a Paste payload text button. Purge memory sits next to all of them.',
  ] },
  { v: '0.18.0', date: '2026-11-10', notes: [
    'Open QR now shows the WHOLE item as a full card (every field, notes, custom fields, tags) before you add it — before, only name, type, username and website were listed, which looked like “just the name” for items such as Crypto wallets.',
    'Seal as QR checks itself: it reads the QR back, lists exactly what is inside (and that attached files are not), and has a “Preview what a scan restores” button. Explanations added to the dialog.',
    'Backup to QR explains what is backed up, what is not and how to restore, and verifies the codes would restore every item. Open QR has a short restore guide.',
    'Mouse cursor settings like ulyOS: style (classic, dot, crosshair, neon, ring, solid, target, system), size, colour and a trailing ring (Settings → Effects).',
  ] },
  { v: '0.17.0', date: '2026-11-10', notes: [
    'Contact Admin now works like ulyOS: a form that sends your message through the same relay to the administrator (sign-in screen, Help, menu, Settings → About). Never includes passwords or vault data.',
    'The administrator is emailed when a profile is created or restored — with an on-screen disclosure and an optional contact-email field (not sent from localhost or the offline copy).',
    'Fixed: the sign-in card and the top-bar icons were not centred.',
  ] },
  { v: '0.16.0', date: '2026-11-09', notes: [
    'Side bar, dock and menu icons are now real app-style icon tiles (glossy, coloured, bigger), like the ulyOS desktop. Top-bar icons are larger too.',
    'First login: Home page, and in Categories only “Everyday” is expanded (the other groups open with one click).',
    'Export whole profile: the backup password is hidden, typed twice (or generated), with show / copy buttons. Seal-as-QR works the same way.',
    'Home widgets can be pinned to the top and resized freely: drag the corner grip or use the arrow keys; double-click resets.',
  ] },
  { v: '0.15.0', date: '2026-11-09', notes: [
    'Import & export explained: a “Which one do I need?” guide on Tools → Import & export and in Settings → General. Whole profile (.vmprofile) = profile + passwords + attachments + settings; Database backup (.vmvault) = passwords only. Whole-profile buttons now also live on the Tools page. Also in the guided tour and Help tips.',
    'QR tools: passwords are hidden and must be typed twice (with show / copy / generate), also for the QR backup and the Tools backup file. New Purge memory button wipes fields, QR codes, opened locked items and the clipboard.',
    'Task manager (Tools): processes, memory, frame rate, storage and device details, live.',
    'Hide tools and categories from the side bar, dock and menu: Settings → Dock & menu bar → Show or hide.',
    'Contact admin: set an administrator address (js/config.js or per device in Settings → About); it appears on the sign-in screen and, at profile creation, offers to email the admin the profile name (opens your mail app — never sends passwords).',
  ] },
  { v: '0.14.0', date: '2026-11-09', notes: [
    'The item passcode lock now covers attached files: file contents are sealed under a random key kept inside the passcode seal, and their names and types are hidden until you unlock the item.',
    'Items locked with 0.13 get their existing files sealed the next time you open them.',
    'The audit trail no longer remembers file names of locked items. Verified on desktop, iPhone, iPad and the single-file offline build.',
  ] },
  { v: '0.13.0', date: '2026-11-09', notes: [
    'Secondary passcode lock for any item (offered for Bank, Crypto wallet, Emergency, Secure notes and every other category): its details are encrypted again with a passcode of its own, so they stay hidden even after the vault is unlocked.',
    'Add it when creating an item, or later with “Add passcode lock”. Opened items lock again after 10 minutes or when the vault locks; wrong passcodes are throttled.',
    'Locked items never keep readable copies in history or revisions, and a sync from another device cannot bring the secrets back in the clear.',
  ] },
  { v: '0.12.0', date: '2026-11-09', notes: [
    'Every password and secret now shows its length and entropy: in QR tools, Seal-as-QR, backups and in the detail view of Bank, Crypto wallet, Emergency and Secure notes.',
    'Seal a single secret (for example a wallet’s recovery seed phrase) as its own encrypted QR with the new QR button on the field; the whole item can still be sealed too.',
    'Appearance: real NASA / public-domain photos, “Cities & lights” (Earth at night), drawn landscapes, colour gradients, your own image from this computer, or from a web address.',
    'Appearance now says that changes are saved automatically to this profile, with Undo changes and Save now.',
  ] },
  { v: '0.11.0', date: '2026-11-09', notes: [
    'Profiles: several people on one device, each with a completely separate vault, master password and picture — pick who is signing in, like ulyOS.',
    'Import a whole-profile backup (.vmprofile) right on the first screen: items, attachments, settings and audit trail come back in one step.',
    'Export whole profile… in Settings; your sync token and passkeys are deliberately left out.',
    'Download VaultManager-offline.html — one file for a USB stick, from Settings and from the sign-in screen (installing the web app is not the same thing).',
    'The colourful, animated icon style is back: duotone glyphs on vivid tiles, each with its own colour and motion (respects reduced-motion).',
  ] },
  { v: '0.10.0', date: '2026-11-09', notes: [
    'Offline apps for PC and mobile: the installable web app keeps working with no internet (tested with the network cut), a single-file copy (VaultManager-offline.html) runs straight from disk, and a Tauri project builds native Windows, macOS, Linux, Android and iOS apps from the same code.',
    'Update prompt for the installed app, a “Running as” line in About, and a native Save-as dialog for exports when running inside the native app.',
    'Native apps are set up but have not been compiled or run yet — see docs/OFFLINE-APPS.md for what is verified.',
  ] },
  { v: '0.9.0', date: '2026-11-09', notes: [
    'Tablets (700–1023 px, e.g. iPad portrait) get a persistent side menu with grouped categories and single-pane drill-down; landscape tablets and PCs get the two-pane layout; phones keep the bottom bar.',
    'App-style look on phones and tablets: large titles, inset grouped lists with disclosure chevrons, a native-style navigation bar (‹ back · Edit) on item screens, grouped field cards, bottom sheets with a grab handle you can swipe down, slide transitions, haptic taps (Android) and no tap-highlight or text-selection on controls.',
    'Installable app: PNG icons (including a maskable Android icon and the iPhone home-screen icon), standalone display, status-bar styling, an Install button and offline-status panel in Settings → General.',
    'Fixed: widgets could overflow the page on tablet widths; long generated passwords now wrap.',
  ] },
  { v: '0.8.0', date: '2026-11-09', notes: [
    'Built for phones as well as PCs: a bottom navigation bar with a centre “New” button, a More sheet that reaches every category and tool, a two-row top bar with a full-width search, bottom-sheet dialogs, scrolling settings tabs, 44-pixel touch targets and safe-area support for notched phones.',
    'One icon set everywhere: every icon is now a built-in SVG drawn identically on Windows, iPhone, Android and Mac (emoji looked different on every device). Category icons are coloured tiles that follow Settings → Appearance → Icon style.',
    'Compact welcome screen and docked tour card on small screens; toasts no longer pile up.',
    'Tested on iPhone SE, iPhone 13, Pixel 7 and iPad Mini profiles: no horizontal overflow on any screen, and the icon artwork is byte-identical to the desktop.',
  ] },
  { v: '0.7.0', date: '2026-11-09', notes: [
    '15 new categories: Contact, Phone / SIM, Technical account, Crypto wallet, Emergency numbers, Lens prescription, Membership, Internet settings, Prescription / medication, Serial number, Voter card, Picture / photo ID card, Library card, Health numbers and Car / vehicle — 28 in total.',
    'Categories are now grouped by purpose (Everyday, Accounts & access, Home & devices, Money, IDs & documents, Health, Travel & vehicles, People & emergency) in the side bar, the New picker and the Categories dialog; groups fold away.',
    'More things that expire are tracked in Vault health: car registration, insurance and service, prescriptions, lens prescriptions, memberships, library and photo-ID cards, internet contracts and warranties.',
  ] },
  { v: '0.6.0', date: '2026-11-09', notes: [
    'Welcome splash (hero, feature cards, Enter / Take the tour / Make it yours) after your first unlock, or every unlock if you switch it on.',
    'Guided spotlight tour of the real screens — works with the side bar or the dock and walks you through Home, search, categories, generator, health, QR, Beam, sync, look & feel, security, audit and lock.',
    'Help (?) button and dock item: replay the tour or welcome screen, keyboard shortcuts. Replay also from Settings → General and About.',
    'Home is now the default start page.',
    'Optional display name for greetings.',
  ] },
  { v: '0.5.0', date: '2026-11-09', notes: [
    'Conflict handling: sync now merges field by field. Edits to different fields of one item are both kept; if the same field was edited on two devices the newest wins and the other value is saved under “Needs review” (side-by-side, keep or use the other). Resolutions sync too.',
    'Appearance, Effects, Dock & menu bar and Widgets settings (modelled on ulyOS): accent colours, 12 offline wallpapers, icon styles and sizes, density, corner radius, UI size, window animation styles, animation speed, boot animation, aurora, 3D tilt, glow, CRT scanlines, glass blur and panel fill.',
    'Dock navigation (with magnify, labels, auto-hide) and a configurable menu-bar clock.',
    'Home dashboard with widgets: clock, vault health, live one-time codes, expiring soon, favorites, recent, quick generator, categories, sync status, needs review, security tip.',
    'Fixed: saving from the item editor could overwrite per-field sync timestamps.',
  ] },
  { v: '0.4.0', date: '2026-11-09', notes: [
    'New categories: Apps / software, Wi-Fi / network, Computer account, Shopping, Insurance, Locker / combination, Travel, ID / identity, Bank account and Server / API key — each with its own fields.',
    'Custom fields (label, value, optional secret) on every item, in every category.',
    'Wi-Fi QR for guests, and “expiring soon / expired” checks for passports, licences, policies and renewals in Vault health.',
    'Attachments: Add images / documents / take a photo straight from the item view, in every category.',
    'Beam sync: pair two devices by QR or code and merge both vaults peer to peer (the ulyOS Beam engine) — no cloud, no account, verified by a shared 6-digit number.',
  ] },
  { v: '0.3.0', date: '2026-11-09', notes: [
    'Passkey unlock: fingerprint, face, Windows Hello, phone or security key (WebAuthn PRF). Per device; the master password always remains as the fallback.',
    'Passkeys are added and removed in Settings → Security (re-confirming the master password) and recorded in the audit trail.',
  ] },
  { v: '0.2.0', date: '2026-11-09', notes: [
    'Encrypted sync: export / import a .vmsync file, or sync through a secret GitHub gist (your token and sync passphrase stay in the encrypted vault).',
    'Attachments on logins, secure notes and cards: images (with preview) and documents, encrypted per file.',
    'Settings reorganised into General, Security, Sync, Audit trail and About.',
    'Audit trail: an encrypted log of security-relevant events (sign-ins, edits, exports, sync). It never contains passwords or other secrets.',
    'Version history for every item, with one-click restore.',
    'Backups can include attachments.',
  ] },
  { v: '0.1.0', date: '2026-11-09', notes: [
    'First release: encrypted vault, generator, TOTP, vault health, QR sealing and paper backup, import / export, recovery key, offline PWA.',
  ] },
];
