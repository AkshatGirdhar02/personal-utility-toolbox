# Personal Utility Toolbox

A privacy-first, installable web application for everyday PDF, image, file, QR/barcode, document and media utilities. The interface and most processing resources are hosted as static assets. No account, application backend or per-conversion API is required.

**Status:** early public beta; real-device iOS testing is pending. Do not rely on it for critical document conversion without checking the output.

## Use on a phone
Once GitHub Pages has been enabled, open the published HTTPS link in Chrome (Android) or Safari (iPhone). Install from the browser menu or use Share → Add to Home Screen. Launch the installed app while online, and wait for **Offline ready**. The first installation may download around 95 MB before HTTP compression. After setup, tools work locally on compatible devices. Browser storage may be evicted; if so reconnect and retry the setup.

## Privacy
Selected documents, photos, audio, videos, passwords and processing results are handled locally by the application. There is no application account or server-side conversion. Initial setup requests static files from this GitHub Pages site and the pinned FFmpeg and HEIC engine files from jsDelivr; the hosting providers may receive standard request metadata such as IP address. No selected files are sent to these providers. The app verifies SHA-256 checksums of downloaded media engines before using them. External links opened by the user are separate websites. Browser/OS storage behavior and user-selected save/share destinations remain under the user's control.

## Source layout
- `index.html`: application UI and tool handlers
- `manifest.webmanifest`: installable web app metadata
- `sw.js`: versioned service worker and offline caching
- `pwa.js`: installation and cache status
- `assets/`: locally hosted engine/model chunks, loaded on demand
- `icon-192.png`, `icon-512.png`: app icons
- `.nojekyll`: serves files without Jekyll processing
- `THIRD_PARTY.md`: notices and upstream URLs

## Local testing
Run `python -m http.server 8000` from the repository root and open http://localhost:8000/ in a supported browser. The first setup needs a network connection for the pinned upstream media engines. The static app must be served through HTTPS (or localhost), not opened as an HTML attachment.

## Known limitations
iOS and Android restrict filesystem operations, and heavy models/media can exceed phone memory. PDF-to-Word is best effort, not a guaranteed exact reconstruction. Offline cache persistence depends on the browser and available storage. Initial CDN availability is required for the three media assets. Camera and file access require browser permissions. A privacy and dependency review is not legal certification.

## Deployment
Repository Settings → Pages → Deploy from a branch → main → /(root) → Save. Wait for GitHub to report a published URL. Then test on real Android and iPhone devices, online first, and again in airplane mode.

## Licensing
Third-party libraries retain their respective licenses. See THIRD_PARTY.md and notices in index.html. FFmpeg and libheif binaries are deliberately not mirrored in this repository; the app downloads pinned upstream package files directly at initial setup. A final legal review is recommended before wider distribution; no blanket license is asserted for all code and dependencies.
