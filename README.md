# Watermark Automation

Batch-watermark product photos with your company logo — entirely in your browser. Upload a logo and a batch of product photos, adjust the position/scale/opacity, and download every watermarked photo as a zip. No server, no upload, no sign-up.

[![CI](https://github.com/OWNER/REPO/actions/workflows/ci.yml/badge.svg)](https://github.com/OWNER/REPO/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> Replace `OWNER/REPO` above with your actual GitHub path once this is pushed, so the CI badge resolves.

## Features

- **Batch processing** — one logo, any number of product photos, one pass.
- **Adjustable watermark** — 9-position anchor grid, padding, scale (relative to each photo, so it looks consistent across different photo resolutions), and opacity.
- **Live preview** — see the first photo watermarked with your current settings before processing the whole batch.
- **Per-item error handling** — a corrupt or unsupported file in the batch is reported inline; it doesn't abort the rest of the batch.
- **Download individually or as a zip** — `Download all as ZIP` bundles every completed result.
- **100% client-side** — photos and your logo never leave your device. There is no backend and nothing is uploaded anywhere.

## Privacy

This app has no server component. Every step — decoding, compositing, zipping, downloading — happens in your browser using the Canvas API. Nothing about your logo or photos is transmitted anywhere, which also means it's free to host as a static site and works offline once loaded.

## Quick start

Requires [Node.js](https://nodejs.org/) 20+.

```bash
npm install
npm run dev
```

Open the printed local URL, upload a logo and some product photos, adjust the watermark settings, and click **Process all**.

## Usage

1. **Upload a logo** — PNG with a transparent background gives the cleanest result, but JPEG/WebP also work.
2. **Upload product photos** — drag-and-drop or click to browse; add as many as you want in one batch.
3. **Adjust watermark settings** — pick a corner/edge/center anchor, set padding, scale (as a % of each photo's shorter dimension), and opacity. The live preview updates as you adjust.
4. **Process all** — runs every queued photo through the same settings, showing per-item progress and status.
5. **Download** — grab individual results from the gallery, or click **Download all as ZIP** for the whole batch.

## Supported formats & limitations

- **Supported input/output**: JPEG, PNG, WebP.
- **Not supported**: HEIC/HEIF. Browser support for decoding HEIC via `<canvas>` is inconsistent (native in Safari, not in Chrome/Firefox), so these are rejected with a clear error rather than silently mishandled — convert them to JPEG/PNG first.
- **JPEG output is a full re-encode**: compositing via canvas re-compresses the entire photo, not just the watermark region. JPEG quality is exposed as a setting (default ~92%); PNG output is preserved as PNG so this doesn't apply there.
- **Large batches / large photos**: everything happens in one browser tab's memory. Very large photos (e.g. 40–50MP originals) or very large batches (100+ photos at once) can be slow or hit memory limits depending on your device — for best results, keep batches to a reasonable size for your machine.
- **EXIF orientation** is respected (photos from phones/cameras won't end up rotated), via `createImageBitmap`'s `imageOrientation: 'from-image'`.

## Development

```bash
npm run dev            # start the dev server
npm run build           # type-check + production build
npm run preview         # serve the production build locally

npm run lint             # oxlint
npm run typecheck        # tsc --build (no emit)
npm run format            # prettier --write
npm run format:check      # prettier --check

npm run test              # unit/component tests (Vitest)
npm run test:watch        # unit/component tests, watch mode
npm run test:coverage     # unit/component tests with coverage
npm run test:e2e          # Playwright end-to-end smoke test (real browser, real canvas)
```

### Architecture

```
src/
├── lib/                  # framework-free logic, unit-tested with Vitest
│   ├── image/             # File -> ImageBitmap decoding, output format/filename resolution
│   ├── watermark/          # pure position/scale/opacity math + thin canvas rendering
│   ├── batch/               # sequential batch orchestration, filename collision handling
│   └── zip/                  # JSZip packaging + browser download
├── hooks/                # React state glue around src/lib (settings persistence, batch state machine)
├── components/           # UI
└── App.tsx               # wires everything together
```

Watermark placement math (`src/lib/watermark/anchorPosition.ts`) and most of the batch/format logic are pure functions with no DOM dependency, so they're covered directly by fast unit tests. The actual `<canvas>` drawing (`renderWatermarkedImage.ts`) is deliberately kept thin — real decisions live upstream — and is exercised both by mocked-canvas unit tests and by the one Playwright end-to-end test that runs against a real browser, since canvas mocking can't verify actual pixel output.

### Testing strategy

- **Unit tests** (`*.test.ts(x)`, colocated with source): Vitest + jsdom. Canvas is mocked via [`vitest-canvas-mock`](https://github.com/wobsoriano/vitest-canvas-mock) so component/rendering logic can be tested without a real browser.
- **E2E test** (`e2e/watermark-flow.spec.ts`): Playwright, one real-browser scenario — upload a logo and photos, process the batch, download the zip, and verify the zip actually contains the expected watermarked entries.

## Deployment

This is a static site (no backend) — the production build in `dist/` can be hosted anywhere that serves static files.

- **GitHub Pages**: a deploy workflow is included at `.github/workflows/deploy.yml`, triggered manually (`workflow_dispatch`) by default. To use it: enable Pages in your repo (Settings → Pages → Source: GitHub Actions), then run the workflow from the Actions tab. If your repo isn't served from the domain root, set `base` in `vite.config.ts` accordingly.
- **Netlify / Vercel**: connect the repo — both auto-detect a Vite app with zero extra configuration (build command `npm run build`, output directory `dist`).
- **Anywhere else**: `npm run build` then serve the `dist/` folder with any static file server.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE)
