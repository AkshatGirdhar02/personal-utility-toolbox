# Personal Toolbox — developer and user technical manual
**Version 3.1.4 · 2 January 2027 · Developed by Akshat Girdhar**

Production: https://akshatgirdhar02.github.io/personal-utility-toolbox/

## 1. Product and architecture
Personal Toolbox is a local-first, installable progressive web application (PWA), written in plain HTML, CSS and JavaScript. It is deliberately not a native APK or iOS application; there is no account, server-side processing, database service, subscription or payment engine. The original single HTML utility evolved into a static multi-file app because iOS file previews and WhatsApp attachments could not reliably run/share the large standalone file. GitHub Pages provides HTTPS and static hosting. The public source is accessible even though the UI omits direct repository links.

```mermaid
flowchart TD
  U[User opens installed app or website] --> P[index.html UI]
  P --> N[Navigation and per-tool state]
  N --> E[Local JS / WASM / Canvas engines]
  E --> R[Preview or generated Blob]
  R --> D[Explicit download / share / supported handoff]
  P --> L[Local preferences, counts and presets]
  P --> C[Service worker Cache Storage]
  C --> A[Verified static resources]
  P -. explicit report / feedback .-> T[Tally]
  P -. version check .-> G[GitHub Pages]
```

**Data lifecycle:** Files selected by a user are read through File API, ArrayBuffer or browser object URLs, processed in RAM, and never sent to a conversion endpoint. Downloads save through the user's OS/browser. Optional workflow recovery is one file <=20 MB in IndexedDB for up to 24h; expiry is enforced at the next app open. Local storage holds preferences and counts, not file contents/passwords. Tally receives only deliberately submitted report fields/evidence. Remote engine download requests can disclose normal request metadata to the host (such as IP address); file bytes are not part of those requests. URLs deliberately opened via QR or cast can involve external sites. No app source or UI should imply that the browser cache is permanent.

## 2. Installation, updating and hosting
- Android: open production URL in Chrome, Install app or Add to Home screen from the browser menu, confirm, open from the launcher while online. Wait until Offline ready before disconnecting.
- iPhone: Safari → Share → Add to Home Screen → Open as Web App (where offered) → Add. Open from the home-screen icon, not the Safari tab. Wait until Offline ready. Apple/OS controls full-screen behavior, installation and permission prompts.
- Desktop: Chrome/Edge can install through address bar/menu when eligible. Safari/Firefox support varies. Folder modification specifically needs File System Access API and permission; other browsers can use read-only file selection and downloads.
- Offline-ready means app resources are cached, not that every OS capability works. Browser eviction, private mode, device storage and RAM may affect use. Issue reporting, linked content, remote media and updates still need connectivity.
- Updates: keep work downloaded, open App & updates, Check for updates; install the new shell when ready. Service worker stages resources; immutable verified chunks are reused rather than redownloaded. Do not remove existing asset hashes or change cache prefix casually.
- GitHub deployment: push an atomic commit to main; GitHub Pages serves it. Increment release-version.txt, APP_VERSION in pwa.js and preferences.js, cache VERSION and script query strings, release-summary.json, visible release metadata and changelog. Ensure sw.js FILES includes every new runtime asset and workflow archive includes it. The package Action publishes versioned ZIP on release-version.txt changes; download count is **archive events**, not unique installs or updates.
- Run locally: `python -m http.server 8000` in the repo root; visit http://localhost:8000. Localhost is a secure context. A file:// preview is not the same as an installed PWA. For realistic offline tests cache the fixed engines first, then disconnect/reload.

## 3. Source walkthrough
| File | Responsibility / key flow |
|---|---|
| index.html | Main shell, static tool sections, embedded libraries and inline tool logic; helper functions status, download, picker, mount4, readPdf4, img4, encode4, targetImage4, qpdf43, wcDocx. Inputs → validation → local engine → preview/status/download. |
| presentation.js | PPTX OOXML ZIP parsing, bounded extraction, relationship resolution (external relationships skipped), slide renderer, slide reordering and new presentation generation. |
| pwa.js | install availability, standalone detection, cache progress, manual update checks, service worker messaging. |
| sw.js | Cache Storage staging; URL list, immutable SHA-256 asset matching, pinned CDN fallback, navigation shell, activation and update/notification route events. |
| preferences.js / preferences.css | Theme, system preference, Tally report/feedback iframe loading, fallback browser links, online gating and contexts. |
| dashboard.js / dashboard.css | Tool catalog, favorites, search, category tabs and recent tools; dynamic counts and navigation. |
| experience.js / experience.css | History routes, tour, launch animation, responsive rails, toast, share links, layout. |
| personality.js | Device-local randomized alias, Assistant vocabulary/FAQ/intent scoring and multiple-clause parsing, synthetic lab exercises. No LLM. |
| workspace.js | Pins, home customization, avatar/theme unlocking, separate discovery visits and completion achievements, demo tracking, type-based recommendations. |
| workflow.js | Activity visit counts, preset allowlist, secure PDF workflows, next-step advice keyed to current utility and completion. |
| hub.js | Dedicated app sections, command search, Learning Lab catalog, custom workflows, compatible handoff, before/after, explicit recovery, local notification permission/delivery, privacy storage dashboard. |
| practice.js / practice-fixtures.js | 66 utility-specific interactive practice scenarios, generated sample inputs, local practice progress, PDF preview action, and separation from recognized real operations. |
| learning.js | Outcome signals and distinct successful tool milestones, guided per-utility tutorials, visited-versus-completed views, local recommendations, batch queue, elapsed-time estimates, accessibility settings. |
| resume.js | PDF/DOCX/TXT import, advisory checks and local conversational interface, exact edit previews and approvals, undo approved edits, clean editable DOCX output. |
| everyday.js / more-tools.js / device-tools.js | Small text, JSON, conversion, calculator, checksum, media/editor and device utilities. |
| tvcast.js | Browser media remote-playback/AirPlay picker when supported; explicit platform instructions for full-phone mirroring. |
| manifest.webmanifest / icon PNGs | PWA identity, scope, display mode, theme/icon metadata. |
| assets/ | Base64 encoded, chunked engine/model assets verified against hashes. |
| scripts/report-options.json / report-options.py | Form option snapshot and maintenance helper. Updating the live Tally form is a separate operation. |
| .github/workflows/ | Versioned archival ZIP action. |
| THIRD_PARTY.md | Exact dependency/license/source inventory, pinned media URL hashes. |
| sitemap.xml / google verification file | Search discovery and ownership verification. |

### 3.1 Navigation, tool registration and tutorial
Each tool has a unique section ID and a nav button with data-section. Existing handlers switch hidden sections; experience.js handles hash/deep link and back/forward. The catalog reads navigation/section definitions; when adding a tool register it before the scripts read the nav. Add one guide entry in personality.js with synonyms and accurate instructions, then a verifiable outcome signal in learning.js. Learning Lab renders all registered guide entries; a per-tool tutorial opens a dialog with steps, example, relevant controls, and open-tool action. Seven dedicated generated demonstrations exercise real sample data. Version 2.8 adds a practice challenge for every one of the 66 utilities and generated sample handoffs to supported file tools. Read-only instructions do not count as completed work.
### 3.2 Completion and privacy
Previous releases recorded opens as discoveries. 2.7 keeps prior visit history, stores distinct completed IDs in toolbox-workspace-v1 and operation counts/timing in toolbox-results-v1. Opening or failed validation must not increment the completion metric. Signals are allowlisted success outputs; some utilities are only recognized on a successful export or supported result event. Existing unlocked accents/avatars are grandfathered. Local sample demos and practice challenges remain separate; input loaded from a practice kit is excluded from recognized ordinary outcomes until the user selects a real file. No routine clear/reset button in My Activity; controls are centralized in Privacy & storage. Opting out stops tracking, not silently deletes historical data. Performance estimates measure elapsed interaction time, not CPU profiling. No files, text or passwords in these records.
### 3.3 Notifications
Only installed display modes can request notification permission, after explicit consent; a first-time accepted alias triggers the optional prompt. App & updates manages the setting. Milestone/available release events create local notice history and optionally use ServiceWorkerRegistration.showNotification. Notification click routes to activity, updates or learning. Learning reminder is deliberately limited to a tool left unused in the foreground for about two minutes, not recurring spam. A static PWA cannot initiate push while closed; true push requires Web Push subscription, VAPID and server-side dispatch/scheduler, private keys server-only, opt-out and endpoint cleanup. No backend has been provisioned, and OS delivery is not guaranteed.
### 3.4 Workflows and queue
Secure scanner/PDF flow: scan/crop → compress → encrypt via qpdf AES-256 → download only. Custom workflow: validate operation order, apply up to six PDF/image steps, encryption terminal, never persist password. File handoff passes an in-memory File via DataTransfer into a normal compatible tool input after confirmation. Encrypted results should end at review/download, not recommend undoing protection. Comparison renders first PDF page or image; it is not semantic equivalence. Recovery is explicit. Batch queue processes up to 20 PDF/image files (80 MB total) one at a time, reports each outcome, allows cancellation between files and saves successful files as ZIP. Existing editor-specific undo remains; no universal reversal of filesystem writes.
### 3.5 Résumé coach
Import text from PDF (PDF.js selectable text), DOCX (bounded ZIP, only document.xml) or TXT, or paste; optional job description. Checks for common headings/contact pattern/word count/long lines/possible quantified outcomes/weak starts. Token overlap is a simple literal vocabulary metric, not an actual ATS score or hiring outcome prediction. Suggestions never add unverified achievements, skills, or dates. Each change has an explicit before/after approval and revision guard; changes are in-memory; undo stores previous text, and export generates a clean editable DOCX using OOXML. It does not reproduce original layouts; image-only PDFs need OCR first.
### 3.6 Error handling and safe destructive actions
Validate data before processing; handle cancelled dialogs gracefully; show result/error rather than hiding a long job behind an empty frame. Duplicate finder groups by size then SHA-256, keeps at least one copy and requires selection/confirmation. Rename rules preview new names and collisions; folder applies use copy/verify/delete and require supported permission. PDF redaction rasterizes text removal rather than pretending white overlays truly delete content. Do not use protected/unowned content for removal. No automatic destructive action in tutorials.

## 4. Full utility catalog
The following entries are generated from the app’s actual registered Assistant knowledge, including limitations. The live app includes a step-by-step tutorial button for each.

### ▤ Résumé analyzer & enhancer (`resume`)
Import a PDF, DOCX or TXT, or paste resume text. Paste an optional job description, analyze, review the advisory checks, approve suggested text edits and export an editable DOCX. No real ATS ranking or AI model is used; never add skills or metrics you cannot verify.

Keyword routing: resume cv ats job description keyword enhance improve career.

### ▱ PDF splitter & merger (`pdf`)
Choose Extract pages for a page range like 1-3, 7, or Merge to combine PDFs in the order you choose. Download the new PDF; the originals remain unchanged.

Keyword routing: merge join combine split extract pages pdf range.

### ↓ PDF compressor (`pdfcompress`)
Choose a PDF and compression mode. Structural compression preserves content; raster compression may reduce quality, selectable text and links. Review the output size and download.

Keyword routing: compress shrink reduce pdf size smaller mb kb.

### ▤ PDF page organizer (`pdforganize`)
Select a PDF, choose pages to move, rotate, duplicate, remove or add blank pages, then save the new PDF. Preview changes before exporting.

Keyword routing: reorder rotate delete duplicate blank page sort pdf.

### ✎ PDF annotator (`pdfannotate`)
Open a PDF, select a page and annotation tool, then add text, highlights, shapes or marks. The text-removal option rasterizes the export, so original selectable text is lost. It is not a full editable PDF typesetting engine.

Keyword routing: edit annotate highlight add remove text draw signature pdf redact.

### ▱ Images to PDF (`imagespdf`)
Add images, arrange them in the desired order, choose page settings, and generate a PDF.

Keyword routing: image photo jpg jpeg png to pdf photos combine.

### ▧ PDF to images (`pdfimages`)
Select a PDF and choose image settings. Render its pages and save the image archive.

Keyword routing: pdf to image jpg jpeg png convert pages pictures.

### ↔ PDF to Word (`pdfword`)
Select your PDF and choose a conversion mode. Editable output reconstructs text and layout approximately; visual output preserves page appearance but is not fully editable. Review the generated Word file.

Keyword routing: pdf to word docx edit resume layout convert.

### ↔ Word to PDF (`wordpdf`)
Choose a supported DOCX file, select conversion settings and export a PDF. Complex fonts, embedded objects and pagination may differ from Word.

Keyword routing: word docx to pdf convert document.

### ▣ PDF password protector (`pdfprotect`)
Select a PDF, enter and confirm a password, then save the encrypted copy. Keep the password somewhere safe; Toolbox does not recover forgotten passwords.

Keyword routing: password protect lock encrypt pdf.

### ▣ PDF password remover (`pdfunlock`)
Choose a PDF you are authorized to unlock, enter its existing password, and download the unlocked copy. It does not bypass an unknown password.

Keyword routing: password remove unlock decrypt pdf known password.

### ◈ PDF watermark creator (`pdfwatermark`)
Choose the PDF, enter watermark text and adjust appearance/placement. Export a separate marked copy.

Keyword routing: add text watermark stamp pdf.

### ✎ PDF signer (`pdfsign`)
Open a PDF and use its signature annotation controls. Add a drawn or typed signature and save. This is a visible signature, not a certificate-based digital signature.

Keyword routing: sign signature pdf handwritten.

### # PDF page numbers (`pdfnumbers`)
Choose a PDF, set starting number and number position, and export the numbered copy.

Keyword routing: page numbers pagination numbered pdf.

### ▥ Document scanner (`scan`)
Capture or select a photo, adjust the orange crop handles and enhancement settings, add pages, then export a PDF. Camera support depends on the browser and permission.

Keyword routing: scan document camera crop receipt paper genius scan.

### Aa Text extractor (`extracttext`)
Choose an image or PDF and extract text. Scanned content uses OCR; accuracy depends on image quality and language support.

Keyword routing: ocr extract text image pdf scanned recognize copy.

### ▤ PowerPoint to PDF (`pptpdf`)
Choose a PPTX, convert its slides to PDF, then preview and save. Complex animations, effects and fonts may differ from PowerPoint.

Keyword routing: ppt pptx powerpoint slides to pdf convert.

### ▤ PowerPoint to Word (`pptword`)
Choose a PPTX and select editable text or visual output, then download a DOCX. A visual copy is less editable.

Keyword routing: ppt pptx powerpoint slides to word docx.

### ▤ PowerPoint to images (`pptimages`)
Choose a PPTX, render slide images, and save the ZIP archive.

Keyword routing: ppt pptx powerpoint slides to images png.

### ▤ PowerPoint text & notes extractor (`ppttext`)
Choose a PPTX to extract available slide text and notes into a text file.

Keyword routing: ppt pptx powerpoint text notes extract speaker.

### ▤ PowerPoint media extractor (`pptmedia`)
Select a PPTX and export its embedded media files in a ZIP.

Keyword routing: ppt pptx powerpoint media pictures extract embedded.

### ▤ PowerPoint slide organizer (`pptorganize`)
Select PPTX, reorder or remove slides, review the order, then export a new presentation.

Keyword routing: ppt pptx powerpoint reorder slides organize remove.

### ▤ Images to PowerPoint (`imagesppt`)
Select images and create a PPTX with images arranged as slides.

Keyword routing: image photos jpg png to ppt pptx powerpoint.

### ▤ PDF to PowerPoint (`pdfppt`)
Choose PDF and generate a presentation with rendered page images. The slide content is not individually editable.

Keyword routing: pdf to ppt pptx powerpoint slides convert.

### ▧ Batch image resizer (`image`)
Add photos, set maximum width and height and choose output format. Resize while maintaining aspect ratio and download results.

Keyword routing: resize image photo dimensions pixels width height batch.

### ↓ Image compressor (`imgcompress`)
Choose an image and set a target file size. Generate the closest feasible result and check the actual size; tiny targets may require lower dimensions or quality.

Keyword routing: compress image photo jpg jpeg size target kb mb reduce smaller.

### ↔ Image format converter (`imgconvert`)
Choose images and desired output format, convert locally, then download results. JPEG has no transparency.

Keyword routing: convert image photo png jpeg jpg webp format.

### ▣ Passport photo maker (`passport`)
Choose a photo, set the required dimensions and adjust its crop/appearance. Check the issuing authority's requirements before submitting.

Keyword routing: passport photo id size white background print.

### ◉ Background remover (`background`)
Choose a photo and try automatic foreground segmentation or refine manually, then select transparent or a solid colour background. Review edges and save the result; segmentation can miss hair or complex edges.

Keyword routing: remove change background white transparent photo portrait person.

### ▤ Screenshot stitcher (`stitch`)
Select screenshots or photos, arrange them and choose stitching settings. Review the combined result and export.

Keyword routing: stitch screenshot concatenate long scrolling images.

### ◉ Image colour picker (`colors`)
Choose a photo and tap a pixel to read its colour values. Use the preview to select the exact region.

Keyword routing: color colour picker hex rgb image palette.

### ↔ HEIC to JPG (`heic`)
Choose HEIC/HEIF files and convert to JPEG. Initial offline setup includes the required decoder.

Keyword routing: heic heif iphone to jpg jpeg convert.

### ▧ GIF creator (`gif`)
Select images, arrange frames and set animation timing, then create and download a GIF.

Keyword routing: animated gif frames images create.

### ◈ Watermark remover (`watermark`)
Use only images you own or have permission to modify. Select the marked area and apply the repair option; detailed backgrounds may not reconstruct perfectly.

Keyword routing: remove watermark image erase repair object.

### ■ Photo redaction (`photoredact`)
Select an image and mark regions to redact. Review the flattened output before sharing, especially any remaining sensitive pixels or metadata.

Keyword routing: redact blur black sensitive photo face number private.

### ▦ Image collage maker (`collage`)
Add photos, choose grid and output size, then generate and save a combined image.

Keyword routing: collage combine photos grid layout.

### ◇ Photo metadata cleaner (`metaclean`)
Select a supported photo and create a re-encoded copy without its original EXIF/GPS metadata. Inspect the result before sharing.

Keyword routing: remove exif metadata gps location image privacy.

### ▦ QR code creator (`qr`)
Select QR content type, enter the data, generate and save the code. Avoid putting secrets or private information in public codes.

Keyword routing: generate create qr link wifi vcard contact text.

### ▣ QR code scanner (`qrscan`)
Upload a QR image or use the camera when available, review the decoded content, then choose a safe action. For UPI, verify the recipient in your payment app; Toolbox cannot process or guarantee payments. If a payment link fails, scan the original code directly in the payment app.

Keyword routing: scan read decode qr image camera payment upi gpay phonepe.

### ▥ Barcode generator & scanner (`barcode`)
Choose generation or scanning, select the supported type or input image, and preview the result.

Keyword routing: generate scan barcode code128 ean product.

### ▶ Video converter (`video43`)
Choose a video and supported output format, then convert and save. Large videos require time and memory; keep Toolbox open.

Keyword routing: convert video mp4 webm format media.

### ✂ Audio trimmer (`audiotrim`)
Choose audio, set start and end positions, preview and export a WAV clip.

Keyword routing: trim audio cut sound clip wav.

### ♫ Audio converter (`audio43`)
Choose an audio or supported media file, select the output format, and convert locally.

Keyword routing: convert audio mp3 wav format sound.

### Aa Offline speech to text (`speech43`)
Select a supported audio file and run offline transcription. Review and correct the output; language, accents and noise affect accuracy.

Keyword routing: speech to text transcribe audio offline voice transcript.

### ▤ Subtitle generator (`subtitle43`)
Select supported media and generate subtitles locally. Check recognition accuracy and timing before exporting.

Keyword routing: generate subtitles srt video captions transcript.

### ▣ File encryption & decryption (`crypto43`)
Choose encryption or decryption, select the file and enter the password. Keep encrypted files and their passwords safe; no password recovery is provided.

Keyword routing: encrypt decrypt file secure password aes.

### ▤ ZIP creator & extractor (`zip43`)
Choose Create or Extract, select files or an archive, and save the result. Review filenames and contents before using them.

Keyword routing: zip unzip archive compress extract files.

### ▣ Password generator (`password43`)
Select password length and character options, generate and copy. Keep passwords in a trusted password manager.

Keyword routing: generate secure random password strong.

### ▤ Duplicate & disk analyzer (`disk`)
Select a folder or files. Scan for exact byte duplicates and largest files; choose what to remove, keeping at least one copy. Deletion requires supported folder access and confirmation.

Keyword routing: duplicate find disk analyze largest files space delete.

### Aa Batch renamer (`rename`)
Select files or a folder, add rules, then review the old and new names. Resolve collisions before applying. Direct folder changes require supported browser access.

Keyword routing: batch rename file filename regex numbering.

### Aa Text toolkit (`texttools`)
Paste text and choose the transformation or counting action you need; copy the result.

Keyword routing: text toolkit word count uppercase lowercase clean case.

### ↔ Unit converter (`unitconvert`)
Choose a measurement category and source/target units, enter the value and read the conversion.

Keyword routing: convert unit distance temperature kg lb cm inches measurement.

### ▦ Date calculator (`datecalc`)
Choose the dates or date operation, enter the required values and calculate.

Keyword routing: date difference days age add subtract calendar.

### { } JSON formatter (`jsonformat`)
Paste JSON, then format, validate or minify. It stays on the device.

Keyword routing: json formatter pretty validate minify.

### % Percentage & GST calculator (`percentcalc`)
Enter amounts and percentage or GST values for the desired calculation.

Keyword routing: percentage discount gst tax calculate increase decrease.

### ÷ Bill splitter (`billsplit`)
Enter total, tip and number of people to calculate shares.

Keyword routing: split bill tip expenses friends.

### ▤ CSV & JSON converter (`csvjson`)
Choose conversion direction, paste or load data, and convert. Check the result against your expected columns.

Keyword routing: csv to json json to csv table convert.

### # File checksum verifier (`checksum`)
Choose a file to calculate its hash; compare with a trusted expected value. Matching hashes indicate matching bytes, not whether a file is safe.

Keyword routing: checksum sha256 hash verify integrity file.

### ◷ Timestamp converter (`timestamp`)
Enter a timestamp or date/time and convert; verify time zone and seconds versus milliseconds.

Keyword routing: unix epoch timestamp date time convert.

### ♫ Speaker water eject tone (`speakertone`)
The tool plays a short speaker test tone only. It cannot verify or remove moisture from charging ports. Stop if uncomfortable; avoid high volume and follow the device manufacturer's drying guidance.

Keyword routing: speaker water eject sound water moisture phone.

### ▣ Screen pixel tester (`screentest`)
Start a full-screen solid-colour test and cycle colours to inspect pixels. It cannot repair a display.

Keyword routing: screen dead pixel display colour test.

### ⊙ Touchscreen tester (`touchtest`)
Start the touch tester and trace around the grid with your fingers. It reports touches, not hardware repair.

Keyword routing: touchscreen multitouch touch test coverage.

### ≠ Text comparison (`textdiff`)
Paste the two text versions and compare; review highlighted additions and removals.

Keyword routing: compare text difference lines changes.

### ◷ Focus timer (`focustimer`)
Choose a preset or custom minutes, start, pause or reset. Browser background restrictions may affect notifications.

Keyword routing: focus timer pomodoro work break countdown.

### ▣ TV cast & screen mirroring (`tvcast`)
For full-phone mirroring, connect phone and compatible TV to the same Wi-Fi, then use Android Cast/Smart View or iPhone Control Centre → Screen Mirroring. For individual audio/video, open this tool and try the browser’s native remote-media picker. Not every browser, TV or local file supports it.

Keyword routing: cast phone tv television airplay chromecast smart view screen mirror mirroring wireless display.

### ⚄ Random picker & number generator (`randompick`)
Choose numbers, names or coin flip, set options, then generate a random result. It is for everyday selections, not security-critical randomness.

Keyword routing: random number picker names coin flip choose lottery.

## 5. Dependencies and integrity
See [THIRD_PARTY.md](../THIRD_PARTY.md) for dependency versions, upstream URLs and notices. PDF-lib builds and edits PDF; PDF.js renders and extracts; fflate ZIP/OOXML; Tesseract OCR; MediaPipe segmentation; qpdf real encryption; QR Code Generator + jsQR; JsBarcode + ZXing; gifenc; Whisper WASM English model; FFmpeg and libheif pinned external engines. Browser Canvas/Web Crypto/Web Audio/File API/Media APIs provide native local processing. No cloud AI, tracking or payment integration is present. Initial acquisition may be approximately 95 MB; cache reuse and hash verification reduce update downloads. Third-party notices must remain.

### 5.1 Universal practice and search (2.8.0)
- All 66 registered utilities have a visible Learn / Practice entry at the top of their utility page, a specific scenario, selectable answers, corrective feedback, an explanation and a link to the actual tool. Seven dedicated executable lab demos remain available.
- Where supported, users can explicitly load generated sample data into the real utility and run its actual controls. Confirm before replacing current selection. Folder tools require extracting a generated ZIP into a disposable folder; device-dependent tasks (casting, speaker, screen and touch) use safe guided rehearsals, not fake execution. No actual payment, device permission or destructive operation occurs automatically. A challenge completion is not a successful real conversion.
- Samples are fictional. Inline fixtures are generated locally: PPTX, HEIC, MP4, speech WAV plus canvas images, PDFs, QR, barcodes, text/CSV, ZIP and DOCX generated by the app. Password practice uses a known fictional password and qpdf AES-256. No new runtime CDN or model dependency.
- Search uses shared NFKD Unicode normalization, removes combining accents, normalizes punctuation and case, and supports résumé / resume / CV / ATS routing. Home, drawer, lab and assistant must use the same normalization.
- PDF merge/page number sample outputs can be previewed inside Toolbox with PDF.js before explicit download. Android may offer an OS-selected handler such as Notes after download; the browser/OS owns that choice, not this app. No auto-open or Notes recommendation.
- Reinstalling a PWA may retain origin data in the browser (alias, activity, settings, cache); it is not identity recognition from a server. Privacy & storage explains this, and provides a deliberate local-data reset. Clearing all site data via browser settings may also remove offline resources and require a new setup. Practice progress follows local tracking preference, and can be removed with local-data cleanup.

## 6. Regression checklist and test approach
Test a clean web context and installed standalone simulation; 320/390/768 px widths; light/dark and reduced motion; all menu routes, back and deep link; no horizontally clipped controls. Test offline after full cache; invalid inputs/cancellations; PDF page count/order, rendered images, ZIP member integrity, image dimensions/size, known-password and wrong-password cases; text output; preview/handoff; safe deletion/rename with disposable mock handles; free-form assistant multi-intent; tutorial navigation; completion only after result; résumé approval, undo, Word ZIP content; notification permission denied/opt-out. Use synthetic files, not personal resumes. Real hardware tests (iOS/Android installed launches, camera, cast, payment app, system notification) must be done separately. Never claim test of a capability based only on a mocked browser API.

## 7. Current limitations / future work
- Not an actual native app store download; no code secrecy on public Pages, no exact PWA install count without added analytics.
- PDF↔Office and PPT rendering are approximate; proprietary layouts, fonts, complex shapes/objects may vary. Verify final output. Image-only PDFs need OCR.
- No full browser-based system screen casting guarantee; use phone OS and compatible TV.
- UPI QR reads exact content; native payment app controls recipient verification, payment amount, restrictions and bank decisions. Do not modify signed URLs, claim payment success or bypass payment limits.
- Background segmentation and OCR quality vary; perfect hair/object extraction or invisible text recognition not guaranteed.
- No full offline generative chat model; résumé and general assistant are rule-based. No employment score or guarantee.
- No closed-app push server; actual permission/display and timing depend on OS restrictions.
- Performance counts only instrumented successes, not every action; actual operation timings and test coverage need continuous improvement. Universal undo cannot undo external writes, downloads, sent reports or payments.
- Private data must never be in GitHub docs, fixtures, bug reports or logs.

## 8. Screenshots
The following are synthetic local browser screenshots, not personal user files; use the latest code to reproduce them.

| Home | Learning Lab |
|---|---|
| ![Home](screenshots/toolbox280-home.png) | ![Learning Lab](screenshots/toolbox280-learning.png) |

| Résumé coach | Activity and achievements |
|---|---|
| ![Résumé coach](screenshots/toolbox270-resume.png) | ![Activity](screenshots/toolbox270-activity.png) |

| Interactive practice | In-app PDF preview |
|---|---|
| ![Practice](screenshots/toolbox280-practice.png) | ![PDF preview](screenshots/toolbox280-preview.png) |

## 9. Release test results
2.7.0 local Chromium test runs with pinned assets mirrored for controlled offline tests: original four utilities (directory handles mocked for folder writes), 11 PDF/image/barcode operations, seven synthetic demos, 66 tutorial entries and guided navigation, valid/invalid completion tracking, protection final-step assistant advice, PDF and image custom workflow generation, comparison, handoff, recovery restore/delete, résumé PDF/DOCX import, literal overlap analysis, approval/undo and actual DOCX XML verification, sequential batch and ZIP members, multiple viewport sizes and no uncaught errors. OS-level system push was not verified and closed-app backend does not exist. Real phone tests still required.

**2.8.0:** Chromium regression validated all 66 guide and practice entries and utility routes, incorrect/correct practice responses and local progress, accent/case/CV/ATS search on drawer and Home, actual two-page sample PDF preview, generated password-protected fixture, real PDF compressor sample handoff without incrementing real-use counts, original four utilities, 11 additional PDF/image/barcode results, and offline operation without uncaught errors. This is not an exhaustive engine or physical-phone regression; device-specific open-with chooser, uninstall behavior and casting require real devices.


## 3.0.0 — Store, task discovery and release checks

### Store and navigation
`store.js` derives 66 records from the existing navigation and guides rather than duplicating tool implementations. It renders the store, categories/search, detail dialogs, two screenshots per tool (a WebP sprite, captured in the app at mobile dimensions), add/remove controls, local ratings and review text, and optional menu pins. `store.css` defines emerald surfaces and a consistent SVG icon system. The drawer retains core destinations and selected shortcuts; search reaches all tools, including unadded ones. Existing favorites/shortcuts are migrated into the initial collection without deleting user settings; default starter choices apply only if no collection exists. Removing a listing never removes utilities, offline engines, favorites, or files. No public ratings service exists; stars and reviews are private, not aggregate or verified public reviews.

![Utility Store](screenshots/toolbox300-store.png)

![Utility detail](screenshots/toolbox300-detail.png)

![My utilities](screenshots/toolbox300-my.png)

### Storage, handoff and preview
`toolbox-store-v1` stores added and menu arrays; `toolbox-review-v1` stores private rating/review records; `toolbox-font-v1`, `toolbox-preview-v1` and existing access preferences control text size, preview and motion. Full local reset clears local settings; deleting a PWA alone may not remove the browser origin's site data. Smart action center filters file types, routes to a matching tool and, when a compatible input exists, asks before assigning a FileList via DataTransfer; unsupported cases use manual selection. No upload. The result preview intercepts shared Blob save paths and renders PDF pages, raster images, text, playable media or ZIP member listings. It does not execute HTML, decrypt protected PDFs or promise previews of every format; save remains available. Preview resources are released on close. Tool-specific previews and download-only outputs are preserved. The first-run tour generates a real QR sample without counting it as regular use.

### Learning, workflow, activity and accessibility
Store detail and learning guides/challenges include Add to My utilities. The assistant routes learning-specific questions directly to Learning Lab; `experience.js` uses curated task relationships rather than arbitrary category fallback. Screen and touchscreen testers point to one another. Workflows show ordered connected operations, allowing supported image or PDF transformations, with protection terminal. This is not an arbitrary DAG or cloud automation service. Home quick picks use local completed-result counts only when tracking enabled. First real recognized task triggers an animated toast; practice progress is separate. Accessibility includes text size, contrast and reduced motion; no animation when reduced motion is enabled. No new analytics, account or external review backend.

### Quality checks
`scripts/release-check.cjs` is the critical Playwright browser smoke test, including all 66 routes/guides, narrow drawer layout, store add/rating/pins, CV search, real file transfer, exact Learning Lab intents, correct screen recommendation, QR onboarding, text/PDF preview and offline reload. Run `npm install --no-save --ignore-scripts playwright@1.57.0`, `npx playwright install chromium`, then `node scripts/release-check.cjs` from repo root. GitHub Actions runs these plus source/version checks before publishing the ZIP. For protection of branch-based Pages, configure required status checks/branch protection or switch Pages to a gated Actions deployment; the connector cannot change these settings. Device-specific camera, casting, payment and OS dialogs still require physical-device acceptance testing.

Release infrastructure: pin Ubuntu 24.04 for Playwright 1.57 compatibility. The initial GitHub job correctly withheld the archive when the newer Ubuntu 26.04 runner could not install the browser. Local test and public Pages UI verification succeeded independently.

## 3.1.0 — Trust, discovery and product quality (2 January 2027)
The Store is still a catalog of 66 real local utilities, not independently installed apps. Four curated collections (students, professionals, developers, creators) open a list of individually selectable entries. Suggestions are ranked using explicitly added categories and recognized usage, only while the relevant local tracking preference is enabled; they never mutate the collection. Comparison shows each tool's actual description and guide. Each listing has a dated release note documenting catalog improvements rather than falsely claiming a processing engine revision. Workflow recipes load four tested compatible sequences (number/optimize/protect PDF, rotate/number PDF, resize/compress JPEG, resize/PNG) into the existing visual builder; they require user input and execution. Protection remains last.

### Collection migration and onboarding
`toolbox-store-v2` holds explicit `added`, `menu`, `pending`, and `previousMenu` arrays. A fresh browser starts empty; 3.0 seeded defaults and previously selected items cannot reliably be distinguished, so 3.0 entries become unchecked migration suggestions instead. Confirming chosen items preserves only their prior menu pins; dismissal leaves the collection empty. Favorites, existing home shortcuts and files are separate. Menu pin is disabled until an item is explicitly added. No open, guide, demo or suggestion silently adds a tool. The launch uses an opaque fixed background; a first-run data attribute hides the app beneath until the alias is accepted or skipped. Existing user alias and motion choices remain. Android PWA notifications now include a transparent white suitcase badge and the app icon using URLs resolved against the service-worker scope; OS/browser ultimately chooses status-bar presentation. Notifications remain opt-in, installed-app only, with original open-route behavior.

### Shared reviews — actual submissions, manual moderation
Each utility links to the public Tally review form (https://tally.so/r/GeLGWj) with its title preselected. It requests a rating, optional text and explicit consent, plus CAPTCHA. No alias, identity, uploaded file or activity data is sent from Toolbox. This is a separate online service. No existing private review is migrated or published; no synthetic ratings are shown. The static `community-reviews.json` is initially empty; the Store displays a count and average only from approved ratings. It fetches the shared file with an online refresh and an offline last-cached fallback. A moderator must review Tally submissions for consent, spam, personal information, unsafe content and duplicates before publishing. Do not export or commit raw Tally submissions or contact data. Prepare a PRIVATE JSON array of selected records with utility ID, stars (integer 1–5), text (optional), ISO date, approved=true, consent=true. Run `python scripts/moderate-reviews.py /private/approved.json` from the repo root, check the sanitized diff, and publish only `community-reviews.json`. The script checks allowed IDs, bounds, duplicate exact entries and obvious links/contact information; human review remains essential. To honor a removal request, remove the matching approved entry and republish the snapshot. Tally does not authenticate one user per device; do not advertise verified purchase ratings, immediate publication, or guaranteed unique users. Review moderation is not a server or automatic approval system.

### Screenshot gallery and Assistant coverage
Each utility now has three real 488 × 1055 mobile screenshots (main screen, tutorial, practice). Eleven WebP sheets each contain six rows of three captures; the listing positions the correct region using CSS. Horizontal scroll and tap-to-enlarge provide legibility; galleries are fetched on demand, then cached, so they do not add to mandatory first-install offline setup. A never-opened gallery needs an online connection. Store UI and guides remain available offline. Assistant normalizes accents, routes direct sections, gathers multiple intents rather than returning at the first section, and handles common shared-object requests. It remains deterministic bounded help, not an LLM; no claim of all possible linguistic permutations.

![3.1 Store capture](screenshots/toolbox310-store.png)

### Release testing
Run `node scripts/release-check.cjs` and `node scripts/product-check.cjs` with Playwright Chromium after installing the pinned browser dependency. The new product check covers a fresh first launch, opaque welcome, no silent additions, explicitly selected migration, all 66 exact tool intents, 396 ordered two-section combinations, all 66 listing contracts, three screenshots per listing, high-resolution gallery availability, curated bundle selection, side-by-side comparisons, recipe loading, three responsive widths, and notification icon configuration. Package publishing is gated on both suites; GitHub Pages itself is still branch-based and cannot be made a fully gated deployment without changing repository settings. Actual iOS/Android status-bar behavior, camera, UPI and casting require separate physical device tests. Browser checks cannot prove every use case.

### Voice Assistant and public release boundary
User confirmed the public GitHub repository is intentional. The app must not provide a source repository, GitHub release, or ZIP archive navigation link; downloadable archive count is informational, shown in About only and not an install count. The release ZIP can exist on GitHub for archival hosting, but the app itself offers no link to it. 
The Assistant microphone uses getUserMedia and MediaRecorder after a user tap. Recording is limited to 25 seconds; selected recordings must be nonempty, at most 8 MB and at most 30 seconds of decoded audio. Audio is passed to the same English-only, local Whisper tiny.en pipeline as Offline speech to text (no cloud speech-recognition service). The local model is cached during offline preparation. Review/edit the transcript in the composer, explicitly send, and see the interpreted question with a voice-origin label followed by the same deterministic recommendation system as typed input. No chat/audio history is persisted. Cancel, close, visibility changes and page exit stop capture, release tracks, invalidate stale results and abort the transcription worker when possible; model assets already loading may finish fetching, but cancelled results cannot appear. Normal utility transcription is unchanged. Denied or unsupported microphone access offers typed input and audio file selection. Accuracy varies with accents, silence and noise; manual review is essential.
An Assistant answer can be copied with an explicit action; unavailable clipboard access is reported without claiming success. The CI gate includes scripts/voice-check.cjs with the synthetic English test question scripts/voice-question.wav, exercising real file recognition, simulated microphone recording using Chromium's fake media device, denial, cancel, review, explicit send, copy-control presence and clear. Physical microphones, device codecs and iOS PWA behavior still need on-device acceptance tests. This is not a general-purpose AI assistant.


### 3.1.0 final production refinements
- Search metadata uses the product name, 66 utilities, canonical URL, web application schema and Open Graph site name; Google chooses its displayed title/snippet and recrawls asynchronously.
- All visible developer credits link directly to the verified LinkedIn profile with safe new-tab attributes. Assistant developer questions route to About.
- Stable manifest id, scope and start URL retained. Standalone launch or accepted install persists a same-origin browser marker; installation prompts are suppressed, with explicit restore after uninstall. This is not cross-browser/OS installation enumeration, and cannot control Google external buttons.
- Search strips common request filler words and reuses catalog aliases across Store and dashboard.
- SHA-256 verifier accepts a raw hash (any case), a single GNU sha256sum line or BSD-style SHA256 (filename) = digest; rejects invalid input and compares actual bytes.

## 10. Operations runbook — v3.1.1

### 10.1 Release lifecycle: from code to a user's phone

The production URL is the GitHub Pages project site above. The GitHub repository is public; app links do not lead to the repository or ZIP. Files are delivered directly by Pages, rather than a compiled server application. The source of truth is main, not the local test mirror. The package workflow and Pages deployment are different jobs; a successful package does not itself establish the live site is updated. The current branch-based Pages setup can deploy independently of tests, so always run tests before merging or pushing; for future stricter production gating, require passing PR checks in branch protection or migrate Pages to an Actions deployment after quality checks.

1. Pull latest main, create a feature branch, make changes, and use only synthetic fixtures. Do not change manifest id/scope/start_url when incrementing a version.
2. Update release-version.txt, release-summary.json (short user-facing title), visible title/version and release notes in index.html, versioned script references in index.html and sw.js, sw.js VERSION and FILES, store.js release metadata, Tally APP_VERSION/VERSION in preferences.js, README, CHANGELOG, these two docs and sitemap lastmod if content changed. Keep asset hashes and immutable external versions unless assets truly changed. Update tests asserting the version.
3. Check all scripts with node --check. From repository root install playwright using npm install --no-save --ignore-scripts playwright@1.57.0; npx playwright install --with-deps chromium. Run node scripts/release-check.cjs, node scripts/product-check.cjs, node scripts/voice-check.cjs, node scripts/install-check.cjs and node scripts/interaction-check.cjs. A test mirror that replaces CDN URLs with identical pinned bytes tests caching logic but cannot establish public CDN connectivity.
4. Review the diff, confirm no private documents, real user samples, moderation exports or secrets are in Git, and commit. Prefer a pull request to main; review the quality job, then merge. If permitted to push directly, only do so after the same checks pass locally. Never force-push main. Do not commit node_modules or local test mirrors.
5. In GitHub → Actions, examine the Pages build/deployment run and Publish downloadable Toolbox package. The package workflow uses checkout, Node syntax/version checks, Playwright and a separate publish job dependent on quality. It archives selected static files, uses the built-in GitHub token, publishes tag v3.1.1 and Toolbox-3.1.1.zip. Existing tags are not overwritten; a new correction requires a new version. Releases are archive/download events, not install counts.
6. In Settings → Pages verify the deployment source and the published URL. In an independent browser session open the website, inspect document.title and release-version.txt, and compare the live commit/version. Check manifest identity, favicon, sitemap, and service worker response. A green GitHub workflow alone is not a production smoke test.
7. On an existing installed app, open App & updates → Check for updates. The browser downloads the candidate service worker and stages caches. The SW verifies pinned bytes, reuses matching assets and leaves old caches available until activation. Wait for the ready message; save unsaved work before selecting Apply update. skipWaiting/activation/controller change reloads the app. Check new version and Offline ready; turn airplane mode on and reload; run a small QR or text task. Do not clear origin data merely to update.
8. Test fresh browser profile, existing app profile, dark/light, small screens and a physical Android/iPhone where possible. Test installed-only notifications with Send a test alert. Inspect expanded panel logo vs OS-controlled status bar. If release has a critical defect, revert via a new commit and new version (e.g. 3.1.2), preserve app identity and storage schema, re-run tests and verify live. Do not republish an old tag.

Flow: feature branch → local automated checks → PR checks → main → Pages deployment → live HTTP smoke test → installed SW update → explicit apply → offline smoke test. Parallel archive route: main → package quality job → ZIP/tag. Neither a Google re-index nor Tally form edit is automatically triggered by this flow.

### 10.2 Google indexing and Search Console

Google stores a crawled version, not the handset's current copy. The title is set by index.html title tag, heading, canonical and metadata; Google may generate a title link from several sources and may rewrite a snippet from body text. The favicon and site name are also separate. The desired title is Personal Utility Toolbox — 66 Free PDF, Image & File Tools. Developer attribution is inside app. Google can continue showing the old 58-tool snippet until a new crawl. GitHub Pages is a subdirectory project; Google site name is generally domain/subdomain level, so project-specific site name is not guaranteed without a dedicated domain.

- Open https://search.google.com/search-console/ using the owner account.
- Select the URL-prefix property https://akshatgirdhar02.github.io/personal-utility-toolbox/ (or a verified parent URL-prefix that covers it). If not verified, use the HTML file method: googleed4e4cf386ee7799.html is the existing public ownership token; keep it available. Do not publish account credentials.
- In Sitemaps, submit https://akshatgirdhar02.github.io/personal-utility-toolbox/sitemap.xml (or sitemap.xml relative to selected prefix). Check success and last read. The canonical sitemap URL is the app's production path, not GitHub repository URL. lastmod should represent real content changes.
- In URL Inspection enter the exact canonical production URL with trailing slash. Review indexed status, last crawl, user-declared and Google-selected canonical; open Test live URL. Confirm live page returns 200 and isn't blocked, and check rendered HTML title if available. Request indexing once following successful live test.
- Wait days to weeks, not a fixed instant; requesting repeatedly does not accelerate crawling. Google alone controls when and how it updates search results. Monitor URL Inspection last crawl and Search results performance; site: queries are not complete indexing reports. No ranking guarantees. Stale title is not solved by clearing browser cache or reinstalling PWA. If live result still old, investigate Pages version, canonical or deployment; if live new but indexed old, wait.
- Official guidance: https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl ; https://developers.google.com/search/docs/appearance/title-link ; https://developers.google.com/search/docs/appearance/snippet ; https://developers.google.com/search/docs/appearance/site-names

### 10.3 Tally: report, feedback and community review

Tally forms: report GeLalz (https://tally.so/r/GeLalz), feedback e5LGvl (https://tally.so/r/e5LGvl), review GeLGWj (https://tally.so/r/GeLGWj). These are public submission URLs, not owner credentials. Reports and feedback are voluntary, online and external. Tally handles submissions; it does not handle any PDF/image processing. preferences.js constructs embedded and external URLs, passes tool/version in report and version in feedback, waits for user action, handles loading/timeout/offline, accepts postMessage only from tally.so and matching iframe, and has fallback link. store.js offers review submission. No API secret in the app.

Owner workflow: Sign into https://tally.so/ using your own account. Open the relevant form, edit the fields/design if needed, ensure hidden fields names match tool/version (and the review's expected form fields), and publish. Use Submissions to inspect messages and evidence, filter by version/tool, categorize severity, reproduce with synthetic files, and remove personal details from any issue. Enable owner's submission notifications in the Tally form settings if desired; these emails are not Toolbox system notifications. Never commit raw submissions or links to private evidence. Inspect current form/data retention and available features in your account before changing settings; optional paid functionality is not required by this app.

When adding/renaming a utility, run python scripts/report-options.py and compare its output with scripts/report-options.json; update the report form dropdown manually and publish, then test an intentional submission or preview without private data. The script prints choices; it does not edit Tally. Version changes must update preferences.js metadata. For reviews, obtain consent and manually approve anonymized utility/rating/text/date records; prepare private JSON outside Git and run python scripts/moderate-reviews.py /private/approved.json. The script validates allowlisted IDs, stars 1–5, date, length, rejects some likely personal details/links and deduplicates exact entries; moderation still requires human judgment. Inspect community-reviews.json, commit/publish only approved snapshot; never publish raw export. Store computes genuine shared ratings from this snapshot; no fake stars, no live review backend. Withdrawal requires removing the review from the next snapshot (public Git history may retain older content). 

### 10.4 Install and notification diagnosis

Manifest id/start_url/scope remain ./ (stable project path). The new self-reference related_applications enables navigator.getInstalledRelatedApps() where supported. pwa.js checks at startup/pageshow/focus, waits up to two seconds, recognizes only the canonical app, and hides the install affordance on a positive result. It also checks standalone display, appinstalled and the local observation flag. Unsupported or rejected detection isn't proof of absence. Chrome, Samsung Internet, separate browser profiles, iOS and manual launcher shortcuts can have independent state. App JavaScript cannot enumerate or delete launcher icons or guarantee duplicate prevention for browser-menu installs outside the app. Preserve one installed app and remove only the redundant shortcut after verifying both; avoid clearing storage or uninstalling the only working app as local progress may be lost. Android Settings → Apps can distinguish a real installed WebAPK from a simple launcher shortcut.

hub.js checks installed mode and opt-in, uses serviceWorker registration.showNotification with full icon-192.png and 96px transparent monochrome notification-badge.png, both refreshed with v3.1.1 URLs; sw.js caches those URLs and handles notification click route. App & updates → enable system alerts → Send a test alert; expand Android notification to inspect full icon and check target on tap. A browser/OS may still substitute a bell or its own small icon. PWA APIs cannot force an Android native status bar icon; a native app with its own notification drawable is an architectural option, not a current guarantee. The test alert and update notices require app running/observing events with permission; no remote push service. Official API references: https://web.dev/get-installed-related-apps/ and https://developer.mozilla.org/en-US/docs/Web/API/Notification/badge.

### 10.5 Additional file map and maintenance

The source walkthrough in section 3 covers all active feature files. Remaining files are infrastructure or generated assets:
- .nojekyll: Pages serves static content without Jekyll transforms.
- release-version.txt: plain version for remote update detection and package filename; release-summary.json: concise version/title consumed by update alerts.
- README.md: public repository orientation; CHANGELOG.md: historical change log; THIRD_PARTY.md: dependency and license inventory; docs/PROJECT_CONTEXT.md: decisions and constraints; docs/DEVELOPER_GUIDE.md: technical and operational manual.
- community-reviews.json: public sanitized reviews snapshot, never raw data.
- gallery/preview-0.webp through preview-10.webp: full-resolution vertical sheets of 3 screenshots per utility, displayed by store.js crop offsets; docs/screenshots/*.png: historical interface captures, not runtime dependencies. store-previews.webp: legacy preview sheet, not current UI gallery.
- icon-192.png and icon-512.png: install icons, notification-badge.png: transparent monochrome status badge. googleed4e4cf386ee7799.html: Search Console ownership; sitemap.xml: crawler URL.
- scripts/release-check.cjs: offline/app shell/result regression; product-check.cjs: 66 store listings, assistant matrix, gallery and user-choice migration; voice-check.cjs and voice-question.wav: actual synthetic voice recognition fixture; install-check.cjs: metadata, attribution, previous-install guard and actual checksum; interaction-check.cjs: touch, hover, focus, related app detection. report-options.py and JSON: form dropdown snapshot; moderate-reviews.py: validated public review export. .github/workflows/publish-package.yml: archive CI.
- assets/pdfModuleData and pdfWorkerData: PDF.js module/rendering worker. ocrCoreData, ocrWasmData, ocrWorkerData, ocrLangData chunks: Tesseract OCR engine, WASM, worker and language models. asset43-gifJS: GIF encoder; asset43-qpdfJS and qpdfWASM: QPDF engine for PDF encryption; asset43-whIndex, whJS, whWASM and whModel parts: offline Whisper inference runtime and model. bgAsset-selfie_segmentation files: MediaPipe graph, TFLite models, WASM loader and binaries (SIMD and fallback). Numbered base64 text chunks are combined in index.html, decoded and passed to engines; do not hand-edit them. sw.js stores hashes for verification. Detailed versions and licenses in THIRD_PARTY.md.

## 11. Community review approval and notification hotfix (2 January 2027)

Review management is a content-only operation; the application remains version 3.1.1 and no PWA reinstall or release ZIP is required. Tally form GeLGWj now has free owner self-email notifications enabled, read back as on; the form creator receives the default Tally email for future completed submissions. Earlier submissions remain in the form dashboard; enabling alerts does not resend previous emails. Report and feedback forms already had owner alerts on. Email delivery itself must be verified with a fresh genuine submission; check spam and the Tally account email.

**Owner workflow (no backend or API token required):**
1. Open https://tally.so/forms/GeLGWj/submissions in your signed-in Tally account or choose the Community Review form in the dashboard and open Submissions. Check that the submission is complete, is for a real utility, and explicitly consents to anonymous publication. Reject spam, duplicate ratings from one person for the same utility, abuse, private information and unverified claims. No raw data should leave Tally.
2. Open https://github.com/AkshatGirdhar02/personal-utility-toolbox/actions/workflows/community-review.yml. Select Run workflow on main. Choose approve, enter the exact utility title or ID, rating, submission date (YYYY-MM-DD), and optional sanitized public review text. Choose community or developer (for your own reviews), tick the consent/moderation confirmation, then Run workflow. GitHub Actions inputs and logs may be public: never enter a Tally submission ID, email, identity, file, or unapproved raw review. Keep any private mapping from Tally submission to public review ID outside Git.
3. The workflow serializes moderation runs, checks the existing snapshot, validates the entry against the 66-tool catalog, updates only community-reviews.json, validates again, commits to main with no force push, explicitly requests a Pages build (a GITHUB_TOKEN push alone does not trigger branch-based Pages), and compares the live public JSON to the committed snapshot before reporting success. No new Toolbox ZIP is needed. If the explicit Pages API request fails or the deployment is delayed, the snapshot is still committed; use the same workflow's rebuild option or the repository Pages settings/current deployment to request a new build. Confirm live JSON before claiming visibility. If permission is denied, an owner can make a normal GitHub web-editor commit on main to trigger the existing Pages job. Do not add a paid service or expose a token to the app.
4. Reopen the listing online. The service worker fetches community-reviews.json network-first and keeps the last successful snapshot offline. Data-only changes do not require updating the installed app; CDN/Pages deployment can take a few minutes. The store shows approved ratings only.
5. To remove a published entry, find its public id in community-reviews.json, run the same workflow with remove, public id and confirmation. The live entry is removed after redeployment, but Git history/caches may retain older public content. Exact same content/date duplicates are blocked; moderation still requires human judgment across submissions because no identity is collected. A disclosed developer review is capped at one per utility.
6. Emergency fallback: after moderation, use the repository editor on community-reviews.json (or ask the assistant to publish approved entries) and do a normal main commit; check the deployed JSON. Never upload raw exports.

This patch publishes one disclosed developer review for PDF splitter & merger, taken from the user's two consented 5-star submissions; the text-bearing submission is used and the repeated same-person rating is not counted twice. It is not an independent customer testimonial. Public entry ID is generated from the public utility, rating, text, date, not Tally IDs. No personal or submission identifier is public. The earlier bulk moderator script remains an offline legacy full-snapshot generator; do not use it to append, since it would overwrite current entries. Prefer scripts/approve-community-review.py (incremental and removable) and scripts/check-community-reviews.py (schema, consent-path validation, duplicate/rejection/removal and owner disclosure checks). The GitHub workflow has no public submit endpoint; only maintainers can initiate approval.

## 3.1.2 — community review approval failure and recovery (2 January 2027)

The first manually dispatched run failed in the validation step before committing or requesting a Pages deployment: action approve was selected by default, utility and submission date were blank, while consent confirmation was true. Error: "Select the exact utility title or ID from Toolbox." No review was lost or overwritten. The public JSON was independently found to contain one disclosed five-star developer review for PDF splitter & merger. Two ratings submitted by the same owner are not independent community ratings.

**Owner operation:** Tally Dashboard > Community Review (GeLGWj) > Submissions > completed entry with explicit publication consent. New completed submissions should trigger Tally's enabled owner self-email setting; old submission emails are not resent. Inspect for private data and duplicates. In GitHub Actions > Approve or remove a community review > Run workflow > main, select **approve** (the default is now **rebuild**, which never creates a review). Choose the exact utility from the 66-title dropdown; provide 1–5 stars, optional sanitized anonymous text, submission date YYYY-MM-DD and kind (developer for your own/test rating). Check confirmed, then run. Do not use Re-run jobs on the old failed run: its inputs and original workflow are unchanged. The workflow rejects missing utility/date, validates the snapshot, writes only approved public fields, pushes to main and compares the public JSON byte-for-byte. If already equal, no redundant Pages build is requested; otherwise it requests one and polls. A successful validation is not yet evidence of live publication until this comparison passes.

**User operation:** Store > utility details > Community ratings & reviews > Refresh reviews, while online. Release 3.1.2 adds a refresh button and explicit source text. The service worker requests the latest feed with a cache-busting query and no-store, caches only a valid schema under one canonical key, and labels offline cached data; unavailable data is not represented as zero reviews. A content-only approval does not require a new app release or reinstall. The UI labels developer reviews separately. For a failed Pages build after commit, select rebuild with confirmation only, or check Pages deployment settings. To remove, select remove, supply the public review ID and confirm; Git history can retain earlier public data. Never provide raw Tally exports or personal identifiers in workflow inputs/logs. No server, paid subscription, webhook, public API key or automatic approval is introduced.

**Files:** .github/workflows/community-review.yml handles confirmation, exact utility selection and deployment; scripts/approve-community-review.py validates and updates entries; scripts/check-community-reviews.py tests catalog, duplicates, unsafe text, missing inputs, removal and disclosure; community-reviews.json is the approved public snapshot; store.js renders and refreshes; sw.js handles network-first reads with a last-good cache. Release metadata and script cache keys move to 3.1.2. Check the live feed at https://akshatgirdhar02.github.io/personal-utility-toolbox/community-reviews.json. Physical-device and Tally email delivery checks remain distinct from browser and unit tests.

## 3.1.3 follow-up: online website freshness (2 January 2027)
The website was showing an older build because sw.js used a cache-first navigation policy for both ordinary browser tabs and installed PWA windows. The active worker now tries the actual online HTML request first, bypassing the browser HTTP cache, with an eight-second timeout. It falls back to the last fully prepared versioned shell on offline/network failure; it never writes new HTML alone over that shell. All mutable local JavaScript and CSS references have release query keys so a new page will not mix old cached modules with new code. Immutable verified engine assets remain reusable. pwa.js hides manual install-update banners in ordinary browser display mode; opening or refreshing online loads the current server version. Installed app mode retains the explicit, save-first update control. A fresh installed-app launch online may also receive the new HTML, since navigation requests cannot reliably identify display mode at service-worker level. No active page is force-reloaded. The old 3.1.2 worker cannot be changed retroactively; existing clients may need one last update or close all Toolbox tabs/windows once to activate 3.1.3; after adoption, fresh online navigation is automatic. CDN propagation and offline conditions can still delay the latest server version. The browser regression checks fresh online HTML for the same URL and fallback to the complete cached offline shell; no user data is cleared.


### 3.1.4 — Public homepage visibility and Search Console
Search Console showed 9 of 24 resources unavailable in a crawled 3.1.2 snapshot. The four visible reported URLs and current page resources returned HTTP 200 when checked. This does not establish why Google reported the errors. The site also hid the homepage behind first-launch onboarding on fresh web visits. The website now exposes a descriptive homepage immediately; only installed display modes automatically animate and offer an alias. Manual profile selection remains available; no existing local data is deleted. Tests distinguish a clean website, simulated installed app and disabled JavaScript. After deployment, inspect the canonical URL in Search Console, run Test Live URL, inspect screenshot/resources, then request indexing once. Old crawled results may remain until Google revisits.
