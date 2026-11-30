# Review notes

## Measurements

Local production build, Lighthouse, 2026-11-30, Apple M1 laptop. Not measured on a deployed preview.

| Page | Device | Perf | A11y | Best pr. | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.7 to 0.8 s | 0 |
| `/` | mobile, simulated throttling, 3 runs | 90, 93, 90 | 100 | 100 | 100 | **3.2 to 3.6 s** | 0 |
| `/` | mobile, applied throttling, 3 runs | 98 | | | | 2.1 s | 0 |
| `/blogs` and article | both | 100 | 100 | 100 | 100 | 0.2 to 0.9 s | 0 |

The 2.5 s mobile LCP target is met under applied throttling and **missed** under Lighthouse's default simulation. First measurement was 78 and 5.4 s. Fixes: hero image preload priority, AVIF, second hero capture deferred, fonts subset, GSAP deferred.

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
- The hero shows the real terminal UI, including its own colors. It is louder than the page around it.
- No section entrance animation.

## Open items

- Blog articles are unchanged and still use em dashes and older positioning.
- `scripts/generate-updates.mjs` can draft commands that do not exist; the previous feed had several. Review bot PRs against the CLI.
- `.impeccable/design.json` still describes the old system.
- The mailto link was removed; contact goes through GitHub Discussions.
- Touch dragging is tested in Chromium only. No screen reader or physical device was used.
- Large-screen layouts past 1440 px are tested for overflow only.
