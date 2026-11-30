# Design system

Tokens live in `src/app/globals.css`. Dark only.

| Role | Value |
| --- | --- |
| canvas, surface, elevated | `#090b0c`, `#111416`, `#1a1e21` |
| line, line-strong | `#23282c`, `#353c41` |
| ink, ink-2, ink-3 | `#f0f2f1`, `#a9b1b5`, `#8b9499` |
| brand | `#40c589`: data, focus and the mark only |
| warning, error | `#e5ae58`, `#e88080` |

- **Type.** Geist Sans at medium weight for headings with tight tracking, regular for text. Geist Mono only for commands, output, identifiers and axis labels. Both are subset to Latin, about 37 KB each.
- **Radii.** 4, 6, 8, 12, 16 px. No pills.
- **Layout.** One 1296 px shell. A full-width rule marks a topic change; sections that continue a topic have no rule. Headings stay left; columns are uneven.
- **Buttons.** Off-white primary, outlined secondary. Green is never a button.
- **Elevation.** Border plus surface step. No shadows on static content, no glow, no gradient.

## Motion

Content is never hidden before an animation; nothing animates on scroll. Motion answers an action: press feedback, tab cross-fade, dialog entry, segmented control, and the workflow trace (GSAP, loaded on first use). Under reduced motion, transitions are removed and the trace button is hidden. Transitions are set to `none` rather than a tiny duration, because a tiny duration on every element makes inherited `visibility` lag one nesting level per frame.

## Reference influence

Linear and Factory: surface ladder, restraint, product evidence as the visual. Raycast and Resend: code surfaces, control states. Cursor: uneven editorial columns. Material 3: token roles and state model only.
