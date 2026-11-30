# Third-party code in `vendor/`

These three files are the only third-party code the app runs. None of them is ever used for encryption: all cryptography is
the browser's own WebCrypto. The QR files are used for QR codes only; three.js draws decorative 3D scenery and runs only
inside a Web Worker (`js/space3d-worker.js`), which has no access to the page or the vault. All were copied in unmodified;
check that yours match with `sha256sum vendor/*.js`.

| File | What it is | Licence | SHA-256 |
|---|---|---|---|
| `qrcode.js` | QR code encoder, "QR Code Generator for JavaScript" by Kazuhiko Arase (2009) | MIT (notice in the file header) | `79ec86f82856005b1c887905cfccfcfbec3821ca61c7fd5a952faa5f778f791c` |
| `jsQR.js` | QR code decoder, [jsQR](https://github.com/cozmo/jsQR) (webpack bundle, exposes `jsQR(data, width, height)`) | Apache-2.0 (`LICENSE-jsqr.txt`) | `bc40c8a15196236b2314db0856f72ca0b49980cd5413b8c852a7349f5fee0859` |
| `three.bundle.min.js` | [three.js](https://github.com/mrdoob/three.js) r187 (`REVISION = "187"`), one minified ES-module bundle. Used by the 3D card space (in a Web Worker), the 3D tour (`experience/`) and the build-time icon renderer (`tools/`). Not part of the offline single file. | MIT (`LICENSE-three.txt`) | `437dd7453ed49c4364c6849fbafeb2a555c9db51eb52b816ed8491253bb17f17` |

The QR files came from the ulyOS project this app grew out of and state no upstream version number; the checksums above
identify the exact bytes shipped. If you ever replace one, update the checksum here (the unit tests compare them).
