# Third-party dependencies

Notices are also embedded in index.html. Upstream software and models retain their respective terms. This is an initial dependency inventory, not legal advice or a certification of redistribution compliance.

| Dependency | License noted by upstream/package | Source |
|---|---|---|
| pdf-lib 1.17.1 | MIT | https://github.com/Hopding/pdf-lib |
| fflate 0.8.2 | MIT | https://github.com/101arrowz/fflate |
| PDF.js 5.6.205 | Apache-2.0 | https://github.com/mozilla/pdf.js |
| Tesseract.js and English OCR model | Apache-2.0 and accompanying notices | https://github.com/naptha/tesseract.js ; https://github.com/tesseract-ocr/tessdata |
| QR Code Generator | MIT | https://www.nayuki.io/page/qr-code-generator-library |
| jsQR | Apache-2.0 | https://github.com/cozmo/jsQR |
| JsBarcode | MIT | https://github.com/lindell/JsBarcode |
| ZXing JS | Apache-2.0 and accompanying notices | https://github.com/zxing-js/library |
| MediaPipe Selfie Segmentation | Apache-2.0 | https://github.com/google-ai-edge/mediapipe |
| qpdf-wasm | See included Apache-2.0 notice | https://github.com/jsscheller/qpdf-wasm |
| gifenc 1.0.3 | MIT | https://github.com/mattdesl/gifenc |
| Whisper WASM runtime / whisper.cpp / English tiny model | MIT | https://github.com/mybigday/whisper.node ; https://github.com/ggml-org/whisper.cpp ; https://huggingface.co/ggerganov/whisper.cpp |
| @ffmpeg/core 0.12.10 | GPL-2.0-or-later (package metadata); direct upstream download only | https://github.com/ffmpegwasm/ffmpeg.wasm/tree/v0.12.10 ; https://ffmpeg.org/legal.html |
| libheif-js 1.23.7 | LGPL-3.0 (package metadata); direct upstream download only | https://github.com/catdad-experiments/libheif-js ; https://github.com/strukturag/libheif |

The public web app fetches the following exact pinned files from the upstream npm CDN during offline setup and verifies SHA-256 before using them. These binaries are not stored in the repository.
- https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.js
  SHA-256: `b266ab5b952555881dd6310663986994a182acb2b7ff25cf10a25f7a37ac2b21`
- https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.wasm
  SHA-256: `9f57947a5bd530d8f00c5b3f2cb2a3492faa7e5d823315342d6a8656d0a6b7b7`
- https://cdn.jsdelivr.net/npm/libheif-js@1.23.7/libheif-wasm/libheif-bundle.mjs
  SHA-256: `14edb3c35672a4d535e53ec0335863d83f206fe7ed32ce10fdd73c397ab5fec0`
