# Component and library sources

| Item | Use | License |
| --- | --- | --- |
| React Bits `RubberSegment` (David Haz, 2026) | Hero, comparison and workflow switches. Adapted: site tokens, assistive-technology clicks, framer-motion import | MIT + Commons Clause |
| Radix UI | Tabs and dialogs | MIT |
| lucide-react | The only icon family | ISC |
| GSAP, @gsap/react | Workflow trace, loaded on demand | GSAP standard license (no charge) |
| framer-motion | Dependency of `RubberSegment` | MIT |
| Geist Sans and Mono | Self-hosted, subset | OFL 1.1 (`src/app/fonts/Geist-OFL.txt`) |
| Playwright, @axe-core/playwright | Development only | Apache-2.0, MPL-2.0 |

React Bits reviewed and not used: CardNav, Stepper, AnimatedContent, AnimatedList, Carousel, SpotlightCard, CountUp, LineSidebar. Each adds motion or chrome without clarifying content.

Not used: Lenis (native scrolling keeps nested code scrolling and hash links reliable), Barba (conflicts with the Next.js router), MUI (a second styling system for no component needed here).

Skills read and applied: Impeccable, Taste (`design-taste-frontend`), Emil (`emil-design-eng`), and the official GSAP skills at `aed9cfd3`.
The Magic and codebase-memory MCP servers failed to connect and were not used.
