# Personal Utility Toolbox

Version 3.1.4 · 66 utilities. A privacy-first, installable web application for everyday PDF, image, file, QR/barcode, document and media utilities. The interface and most processing resources are hosted as static assets. No account, application backend or per-conversion API is required.

**Status:** early public beta; real-device iOS testing is pending. Do not rely on it for critical document conversion without checking the output.

## Detailed documentation
- [Developer and user guide](docs/DEVELOPER_GUIDE.md)
- [Project context and handover](docs/PROJECT_CONTEXT.md)

## Use on a phone
Once GitHub Pages has been enabled, open the published HTTPS link in Chrome (Android) or Safari (iPhone). Install from the browser menu or use Share → Add to Home Screen. Launch the installed app while online, and wait for **Offline ready**. The first installation may download around 95 MB before HTTP compression. After setup, tools work locally on compatible devices. Browser storage may be evicted; if so reconnect and retry the setup.

## Developer
Developed by Akshat Girdhar. Light, Night and System themes are selected in Appearance & about and saved on the device.

## Issue reporting
The Report an issue page embeds the published Tally form on request with a network connection. Reports are separate from local tools. Tally receives the selected tool, app version and anything voluntarily submitted, including optional evidence. No email address or private API key is included in Toolbox. Never include sensitive files or passwords. The owner receives notifications through Tally; reports can be managed in the Tally dashboard.

## Install app button
The install button is always available in the browser view, including the home and settings pages. Where Chrome supplies a native installation prompt it is opened directly; otherwise an in-app guide explains how to install using the browser menu (or Safari's Share → Add to Home Screen). An installed standalone window shows an installed status instead. Browser installation and offline cache readiness are independent; iOS requires manual confirmation and cannot be forced by the website.

## Home and release packages
Browse categories, search, favorites and recent tools. The mobile quick-navigation bar works offline. A tool-specific link carries only its tool ID, not any input or output. The issue form shows loading, slow-connection recovery, and confirmed submission status. No Tally paid customization is enabled.

Settings → About displays the public release archive download count when online; this is not a count of PWA installs. No install tracking is added. Release and repository links are not shown in the app. The public GitHub Pages code remains publicly accessible. Use the Pages link to install on phones.

## Privacy
Selected documents, photos, audio, videos, passwords and processing results are handled locally by the application. There is no application account or server-side conversion. Initial setup requests static files from this GitHub Pages site and the pinned FFmpeg and HEIC engine files from jsDelivr or unpkg as a checksum-verified fallback; the hosting providers may receive standard request metadata such as IP address. No selected files are sent to these providers. The app verifies SHA-256 checksums of downloaded media engines before using them. External links opened by the user are separate websites. Browser/OS storage behavior and user-selected save/share destinations remain under the user's control.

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
iOS and Android restrict filesystem operations, and heavy models/media can exceed phone memory. PDF-to-Word is best effort, not a guaranteed exact reconstruction. Offline cache persistence depends on the browser and available storage. Initial availability of at least one supported CDN is required for the three media assets. Camera and file access require browser permissions. A privacy and dependency review is not legal certification.

## Deployment
Repository Settings → Pages → Deploy from a branch → main → /(root) → Save. Wait for GitHub to report a published URL. Then test on real Android and iPhone devices, online first, and again in airplane mode.

## Licensing
Third-party libraries retain their respective licenses. See THIRD_PARTY.md and notices in index.html. FFmpeg and libheif binaries are deliberately not mirrored in this repository; the app downloads pinned upstream package files directly at initial setup. A final legal review is recommended before wider distribution; no blanket license is asserted for all code and dependencies.

## Presentation utilities (v1.1)
PowerPoint (.pptx) to PDF, editable Word text/notes or slide images, PPTX to PNG/JPEG ZIP, text and speaker notes extraction, embedded media extraction, slide organizer, images to PPTX, PDF to PPTX. Visual PPTX rendering is best-effort: common text, shapes, images and backgrounds are supported; charts, SmartArt, tables, complex effects, custom fonts, animations and advanced layouts may differ or be omitted. PDF-to-PPTX and image-to-PPTX create picture-based slides. Legacy .ppt and .pptm are not supported. Slide organizer changes visible slide order; unused content may remain in the package and must not be considered securely redacted.

## App updates
Publish a new commit to main. GitHub Pages publishes automatically once configured. Increment the application version/service-worker cache key and add versioned resource paths (or update expected content hashes) for new resources. Existing installed users receive an update when they reconnect and the browser checks for a new service worker. The first transition from the old app may require closing all Toolbox windows and reopening. From v1.1, use Check for updates and Apply update after saving work. New files cache in the background; unchanged hashed assets can be reused. The existing app remains usable during download. Updates are not delivered while offline.

### Enable private reporting with Tally
1. Create a free account at https://tally.so and create a form named "Toolbox — Report an issue".
2. Add a required tool-name field, required issue description (long answer), optional reproduction steps and optional image upload (PNG/JPG/WebP; up to 10 MB per file). Add a required confirmation that sensitive information has been removed. Do not ask for personal details unless necessary.
3. Optionally create hidden fields named `tool` and `version` to capture the app context supplied by the embedded form. Keep a visible tool selection as a fallback.
4. In form Settings, enable Self email notifications. Confirm the notification inbox is yours, and publish the form. Responders must not be required to sign in. Test a synthetic report and screenshot in a private browser.
5. Copy only the public form ID from the published URL (`https://tally.so/r/FORM_ID`). Set `FORM_ID` in preferences.js, bump the service-worker version and deploy. No email or secret should be committed. Test the embed, full-browser fallback and received email. The free plan is subject to Tally's fair-use policy; screenshots are hosted by Tally, not Toolbox. Control retention and review reports via Tally's dashboard.

### Synchronize reporting options when adding utilities
The Tally dropdown is an independently hosted form, not a live reference to the HTML menu. At each release that changes tools, run `python scripts/report-options.py` to generate the desired option list directly from the navigation, compare it with the published form, update the existing Tally dropdown options using the form editor or authorized connector, and publish it. Keep the first general and last other choices. Do not add an API token to client-side code. The last verified option snapshot is `scripts/report-options.json`.

## Version 1.4 dashboard and everyday tools
Home includes searchable cards, a category filter, device-local favorites/recent names, app sharing, home navigation and utility-specific report shortcuts. Text toolkit, unit converter, date calculator and JSON formatter run entirely in the browser with no network or processing APIs. JSON formatting preserves literal numbers and duplicate keys; it validates syntax without reserializing parsed values. Date differences count calendar days (not elapsed clock hours). The embedded Tally form is branded, has no placeholder cover, and can be reopened for a new report.


### Version 1.6.0
Five lightweight offline tools: percentage/GST calculation, bill splitting, CSV/JSON conversion, SHA-256 file checksums and Unix timestamp conversion. No added third-party dependencies or models.

Update checks read the small release-version file first. The service worker stores hash-verified immutable models and engines separately from versioned app files. The first migration from 1.5.2 may take time to validate and copy previously cached assets; subsequent updates reuse them. Offline readiness and version availability are independent.

Public statistics have been removed from the app. Repository owners can use GitHub Insights > Traffic for repository views and clones; public release asset download counts are available via GitHub's release API and are not PWA installation counts. The app does not track installs.

Search discovery: the canonical page and sitemap are ready for Google Search Console submission; indexing and ranking are not guaranteed.

### Version 1.7.0

- On iPhone, use Share → Add to Home Screen → Open as Web App, then launch from the home screen. Safari cannot reliably determine whether the separate home screen app is installed. Hide install prompts manually if necessary.
- UPI QR codes offer the system chooser and explicit payment-app shortcuts. Installed app support varies; copy the UPI ID or save the QR for manual payment. Always verify the recipient and amount in your payment app.
- High-contrast orange scanner crop handles; PDF page numbering, local photo metadata cleaning, line-by-line text comparison and a bounded experimental speaker tone (not a charging-port moisture remedy).

### Version 1.8.0

- UPI scanner preserves the original payment URI and original photo when provided, validates ambiguous fields, avoids app-specific rewriting of signed links, and explains native QR scanning and bank-side rejection. Toolbox cannot verify payment status or bypass bank restrictions.
- Compact dashboard, recent shortcuts, searchable hamburger with keyword matching and a keyboard shortcut, clear-search and no-results actions, and improved touch controls.

### Version 1.9.0

- Dedicated platform installation guide with steps for Android Chrome, iPhone Safari, Open as Web App, offline verification, updates and troubleshooting.
- Add local image collage, audio trimmer (browser-decoded WAV export), visual screen pixel check and touchscreen pointer-grid test.
- Improve category icon accents and show failing offline resource names; continue caching other resources after a failed download.

### Version 2.0.0 (1 January 2027)

New home discovery collections, related tools, animated brand launch with motion preferences, release date in drawer and settings, plus a local focus timer and random picker.

### Version 2.1.0 (1 January 2027)

A 2.4-second optional launch animation; guided, skippable onboarding, daily tool discovery, separate feedback form, and transparent on-demand ZIP metrics. No unique-install tracking or backend.

### Version 2.2.0 (1 January 2027)

Optional device-local alias with an animated reveal, a cached rule-based assistant covering the entire utility catalogue, and the menu metadata relocated to the top. No account, analytics, network chat, or model download. Aliases are randomly generated, not globally reserved.

### Version 2.3.0 (2 January 2027)

Customizable workspace, avatars and accents, optional local discovery milestones, metadata-only file suggestions, and a learning lab with generated sample results. No analytics or additional media engines.

TV cast uses the browser-native Remote Playback or AirPlay picker when supported; full-device mirroring uses system controls. No universal TV discovery or screen capture from the PWA.

### Version 2.4.0 (2 January 2027)

Distinct installed-app and web launch animations, skippable and motion-aware; contextual sample demonstrations, surprise discovery and milestone celebrations. No additional model or library downloads.

### Version 2.5.0 (2 January 2027)

Smart workflows create compact, optionally searchable scanned PDFs and encrypt them with qpdf AES-256. Existing PDFs can be compressed and protected in one action. Settings presets store only approved numeric or enumerated values. Local activity tracks utility opens, unique demonstrations, and successful secure workflows independently of discovery milestones.

### Version 2.6.0
Dedicated workspace sections, seven interactive exercises and 65 guides, custom PDF/image recipes, explicit result handoff, first-page/thumbnail comparison and opt-in local 24-hour recovery. Installed-app local notifications are permission-gated; true server push is not included.

### Version 2.8.0
All 66 tools now offer contextual practice challenges, with generated example inputs for supported tools and seven existing executable demonstrations. Shared accent-insensitive search, in-app PDF sample preview, clearer PWA storage explanations, and updated [developer guide](docs/DEVELOPER_GUIDE.md) and [project context](docs/PROJECT_CONTEXT.md).


### Version 3.0.0 — Utility Store
Browse every utility via Store, add what you need to My utilities, and optionally pin it in the hamburger. Adding/removing changes your personal list, not the installed engines. Details show real UI previews, learning actions and device-local reviews. All tools remain available through search and Learning Lab. Smart action center can transfer matching files with confirmation; previews are optional. See the [technical guide](docs/DEVELOPER_GUIDE.md) and [handover](docs/PROJECT_CONTEXT.md).

### Version 3.1.0 — Discovery and trust
Curated collections, recipe library, side-by-side comparison, smart local discovery, 198 genuine zoomable screenshots, explicit collection consent and migration, anonymous moderated community ratings, stronger Assistant routing, notification badge and opaque onboarding. Review submission is optional and online; ratings are shared only after manual approval. All regular utility processing remains local. See both technical and collaboration guides under docs/.

The Assistant also supports private English voice questions via the existing on-device speech engine. Record or choose a short audio file, review and edit the transcription, then send it. The app provides no direct links to the source repository or release ZIP.


### 3.1.0 final production refinements
- Search metadata uses the product name, 66 utilities, canonical URL, web application schema and Open Graph site name; Google chooses its displayed title/snippet and recrawls asynchronously.
- All visible developer credits link directly to the verified LinkedIn profile with safe new-tab attributes. Assistant developer questions route to About.
- Stable manifest id, scope and start URL retained. Standalone launch or accepted install persists a same-origin browser marker; installation prompts are suppressed, with explicit restore after uninstall. This is not cross-browser/OS installation enumeration, and cannot control Google external buttons.
- Search strips common request filler words and reuses catalog aliases across Store and dashboard.
- SHA-256 verifier accepts a raw hash (any case), a single GNU sha256sum line or BSD-style SHA256 (filename) = digest; rejects invalid input and compares actual bytes.


### 3.1.4 — Public homepage visibility and Search Console
Search Console showed 9 of 24 resources unavailable in a crawled 3.1.2 snapshot. The four visible reported URLs and current page resources returned HTTP 200 when checked. This does not establish why Google reported the errors. The site also hid the homepage behind first-launch onboarding on fresh web visits. The website now exposes a descriptive homepage immediately; only installed display modes automatically animate and offer an alias. Manual profile selection remains available; no existing local data is deleted. Tests distinguish a clean website, simulated installed app and disabled JavaScript. After deployment, inspect the canonical URL in Search Console, run Test Live URL, inspect screenshot/resources, then request indexing once. Old crawled results may remain until Google revisits.
