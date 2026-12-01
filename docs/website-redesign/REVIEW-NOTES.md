# Review notes

## Measurements

Local production build, Lighthouse, 2026-11-30, Apple M1 laptop. Not measured on a deployed preview.

Second pass, three runs each:

| Page | Device | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms |
| `/` | mobile, simulated throttling | 94 to 98 | 100 | 100 | 100 | 0.9 s | 0 | 150 to 280 ms |
| `/blogs` | mobile, simulated throttling | 100 | 100 | 100 | 100 | 0.8 s | 0 | 20 to 40 ms |
| article | mobile, simulated throttling | 100 | 100 | 100 | 100 | 0.9 s | 0 | 70 to 80 ms |
| `/blogs` and article | desktop | 100 | 100 | 100 | 100 | 0.7 s | 0 | 0 ms |

First pass, mobile: 90 to 93 with LCP 3.2 to 3.6 s. The largest early paint is now the headline, and the captures sit below the fold. An earlier homepage mobile run, right after the server started, scored 88 with 480 ms of blocking time. Blog desktop was measured before covers were hidden on phones, which does not change it.

Homepage words, rendered text in `main`: 1,558 to 899. Headings, paragraphs and list items only: 881 to 485.
The hero held 61 fps in GPU Chromium on an M1. Lighthouse does not measure scroll smoothness.

## Second pass findings, fixed

- Focusing a header control scrolled the page, because `scroll-padding-top` covers the sticky header. This predates the pass.
- A link clicked before Lenis loaded, or during a glide to another page, landed in the wrong place.
- SVG line drawing broke with `non-scaling-stroke`, which changes dash units.
- Landscape phones cropped the pinned hero: pinning is off under 620 px.
- Blog covers delayed mobile LCP to 3.3 s: hidden on phones.
- Reading progress used `offsetTop`, which broke inside a positioned wrapper.
- The tilted product frame overflowed at some widths, intermittently: its section clips.
- Dev served an old `globals.css` after restarts (Next 16.1 dev cache): the cache is off in `next.config.ts`.
- Mission words began at 0.22 opacity and failed contrast: 0.42.

## Polish pass

Findings from viewing every section at 1440, 820 and 390 px, all fixed:

- Hero copy stacked left over an empty right half: two columns, and the product capture moved up.
- Window title bars read as fake terminal chrome: cropped inline, whole image at full size.
- First training capture used an unusual `retain_graph=True` leak: rerun with a common validation-loss leak, so phases now explain the curve.
- Rules between every section flattened the page: kept only at topic changes.
- Headings broke after two words on wide screens: full width.
- Nav highlighted "TUI" at page top: the active section now clears.
- Inference scrubber stalled on keyboard steps between sparse arrivals: keys move by request.
- Definition list contained a paragraph (axe): moved out.
- Diagnosis panels overlapped for some frames under reduced motion: see DESIGN-SYSTEM, Motion.
- Slider captions crossed the split at tablet width: limited to half.
- A slider instruction was shown on phones, where the panels stack: removed.

## Deliberate choices to review

- On phones the before/after panels stack instead of using a slider; a 390 px split hides most of both.
- The hero shows an illustration; the real terminal UI follows it.
- Axe runs under reduced motion, on the settled page. Lighthouse checks contrast with motion on.

## Open items

- Blog articles still use older positioning. Em dashes were replaced; nothing else in them changed.
- `scripts/generate-updates.mjs` can draft commands that do not exist; the previous feed had several. Review bot PRs against the CLI.
- `.impeccable/design.json` still describes the old system.
- The mailto link was removed; contact goes through GitHub Discussions.
- Touch dragging is tested in Chromium only. No screen reader or physical device was used; axe, the accessibility tree, a full Tab pass, and iPhone, iPad and Pixel emulation were.
- Large screens past 1440 px: overflow tests, plus the open hero viewed at 1920. The page is longer (12,359 to 16,481 px at 1440), mostly the pinned hero and spacing.
- Weak GPU: tested with software WebGL only (worse than real hardware). Under 24 fps the hero stops its idle motion and follows scroll, where it still runs at 10 to 20 fps. A lost WebGL context shows the static mark.
