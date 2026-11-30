# Website redesign, first pass

Branch `feat/stormlog-website-redesign-v2`, from `dev`. Not merged, not deployed.

- [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md): tokens, type, layout, motion
- [CONTENT-SOURCES.md](CONTENT-SOURCES.md): where every claim and number comes from
- [COMPONENT-SOURCES.md](COMPONENT-SOURCES.md): libraries and licenses
- [REVIEW-NOTES.md](REVIEW-NOTES.md): measurements, critique findings, open items
- `screenshots/`: review captures, regenerated with `node e2e/screenshots.mjs`
- `captures/`: scripts behind the two recorded runs

## Preview

```bash
npm ci
npm run build && npx next start -p 3100     # http://localhost:3100
node e2e/screenshots.mjs                    # against port 3100
```

## Tests

```bash
npx playwright install      # once
npm run test:e2e            # builds, serves on 3200, Chromium + Firefox + WebKit
npm run lint && npm run typecheck && npm run test:release-history && npm run validate-updates
```

## What was kept

Section anchors (`#overview`, `#features`, `#tui`, `#inference`, `#workflow`, `#whats-new`, `#open-source`), all `/blogs` URLs, the PyPI version fetch, the reviewed release feed and history, the GitHub contributors fetch, the before/after slider, TUI tabs, copy buttons, and the article table of contents and reading progress.
