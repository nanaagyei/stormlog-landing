# Design system

Tokens live in `src/app/globals.css`. Dark only.

| Role | Value |
| --- | --- |
| canvas, surface, elevated | `#07090a`, `#111416`, `#1a1e21` |
| line, line-strong | `#23282c`, `#353c41` |
| ink, ink-2, ink-3 | `#f0f2f1`, `#a9b1b5`, `#8b9499` |
| brand | `#40c589`: data, focus and the mark only |
| warning, error | `#e5ae58`, `#e88080` |

- **Type.** Geist Sans at medium weight for headings with tight tracking, regular for text. Geist Mono only for commands, output, identifiers and axis labels. Both are subset to Latin, about 37 KB each.
- **Radii.** 4, 6, 8, 12, 16 px. No pills.
- **Layout.** One 1296 px shell. Space separates sections. Headings stay left; columns are uneven; capability cards form an uneven bento.
- **Buttons.** Off-white primary, outlined secondary. Green is never a button.
- **Elevation.** Border plus surface step. Product frames carry one soft shadow. Green light appears behind the hero, three sections, the artifact mark and the closing call, and nowhere else.

## Motion

Markup declares an effect with a data attribute; `src/components/motion/effects.tsx` runs it. The chunk loads after the page.

| Attribute | Effect |
| --- | --- |
| `data-rise`, `data-fade` | Heading words rise, blocks fade up, once |
| `data-words` | Mission words brighten with scroll |
| `data-lay`, `data-tilt` | Frame tips flat with scroll; leans toward the pointer. Keep on separate elements |
| `data-spot`, `data-magnetic` | Light follows the pointer; button leans to it |
| `data-parallax` | Moves against the scroll |
| `data-draw`, `data-turn`, `data-progress` | Lines draw, rings turn, page progress |

- **Hero and charts** read scroll through `useScrollProgress`. Both charts play the run as they scroll in. Once a reader moves the playhead or divider, scrolling no longer does.
- **The stack** (`src/components/art/strata-renderer.ts`) is the product mark built from memory blocks, in WebGL2 without a 3D library. Heights follow the two recorded runs. It is art, not a chart.
- **The word** (`bar-word.tsx`) draws the footer name, the 404, the blog heading and the release number. No idle loop.

Rules: content is complete in server HTML. Anything already on screen when the chunk arrives stays still. Under reduced motion there is no Lenis, no pinning and no scrubbing, and the stack is one still frame. Without WebGL the mark is shown. Only the hero and the logo carousel move on their own, and each has a pause control (WCAG 2.2.2). The carousel also stops under the pointer, and becomes a wrapped list under reduced motion. Dimmed mission words keep 3:1. Viewports under 620 px high are not pinned. There is no native `scroll-behavior: smooth`, because `ScrollTrigger.refresh` cancels a native glide.

## Reference influence

Linear and Factory: surface ladder, restraint, product evidence as the visual. Raycast and Resend: code surfaces, control states. Cursor: uneven editorial columns. Material 3: token roles and state model only.
