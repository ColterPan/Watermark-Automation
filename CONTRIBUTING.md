# Contributing

Thanks for considering a contribution.

## Getting started

```bash
npm install
npm run dev
```

## Before opening a PR

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e   # if you touched the upload/watermark/download flow
npm run build
```

All of these run in CI on every pull request; please make sure they pass locally first.

## Project structure

- `src/lib/` — framework-free logic (image decoding, watermark math, batch processing, zip packaging). Pure functions where possible, unit-tested with Vitest.
- `src/hooks/` — React state glue around `src/lib`.
- `src/components/` — UI.
- `e2e/` — a single Playwright smoke test covering the real end-to-end flow in a real browser (canvas mocking in unit tests can't verify actual pixel output).

## Code style

Formatting is enforced by Prettier (`npm run format`) and linting by [oxlint](https://oxc.rs/docs/guide/usage/linter.html) (`npm run lint`). Both run in CI.

## Reporting bugs / requesting features

Please use the issue templates — they ask for the context that's usually needed to reproduce a problem (browser, steps, expected vs. actual behavior).
