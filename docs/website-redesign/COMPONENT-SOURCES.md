# Component and library sources

| Item | Use | License |
| --- | --- | --- |
| React Bits `RubberSegment` (David Haz, 2026) | Product frame and comparison switches. Adapted: site tokens, assistive-technology clicks, framer-motion import | MIT + Commons Clause |
| Radix UI | Tabs and dialogs | MIT |
| lucide-react | The only icon family | ISC |
| GSAP with ScrollTrigger | Scroll effects, loaded after the page | GSAP standard license (no charge) |
| Lenis 1.3.29 | Smooth scrolling, on the GSAP ticker | MIT |
| React Bits `SpotlightCard`, `Magnet`, `TiltedCard`, `ScrollReveal`, `ScrollVelocity` | Ideas only. Rewritten as shared CSS variables and data attributes; no source copied | MIT + Commons Clause |
| framer-motion | `RubberSegment` and the navigation hover | MIT |
| Geist Sans and Mono | Self-hosted, subset | OFL 1.1 (`src/app/fonts/Geist-OFL.txt`) |
| Playwright, @axe-core/playwright | Development only | Apache-2.0, MPL-2.0 |

React Bits reviewed and not used: CardNav, Stepper, AnimatedContent, AnimatedList, Carousel, CountUp, LineSidebar. Each adds chrome without clarifying content.

Not used: Vanta.js (last release 2022, needs three.js at over 120 KB, and its effects are stock backgrounds; the hero draws recorded data instead), Barba (conflicts with the Next.js router), MUI (a second styling system for no component needed here).

Skills read and applied: Impeccable, Taste (`design-taste-frontend`), Emil (`emil-design-eng`), and the official GSAP skills at `aed9cfd3`.
## Logos (`public/images/logos`)

| Files | Source |
| --- | --- |
| pytorch, tensorflow, weightsandbiases, mlflow | simple-icons 16.39.0 (CC0) |
| vllm, omlx | @lobehub/icons-static-svg 1.107.0 (MIT) |
| opentelemetry, prometheus | cncf/artwork |
| jax | jax-ml/jax, `images/jax_logo.svg` |
| mlx | ml-explore/mlx, `mlx_logo_dark.png`, background removed |

These licenses cover the files, not the trademarks. The marks name what Stormlog works with and do not imply endorsement. CUDA, ROCm, Apple Silicon and OpenAI-compatible are plain text, because NVIDIA, AMD, Apple and OpenAI restrict their logos. The footer carries a trademark line. Still to check before launch: TensorFlow (its third-party logo generator requires pre-approval), PyTorch, vLLM, Prometheus, OpenTelemetry, MLflow, JAX, MLX, oMLX and W&B. MLX-LM and MLX-Audio have no mark of their own and appear as text in the workflow section.

Reference sites: refero, unsection, navbar.gallery, 60fps and 404s gave pattern ideas. motionsites.ai and bentogrids.com render in the browser and returned no readable content.

The Magic and codebase-memory MCP servers failed to connect and were not used.

## Cookie consent

`vanilla-cookieconsent` 3.3.0 (MIT, self-hosted, no account). Setup: `src/components/layout/cookie-consent.tsx`; storage rules: `src/lib/consent.ts`. The choice is kept in local storage, so the site sets no cookies. One optional category, Preferences, gates the release dot and the contributor cache. The library hides itself from automated browsers.

To add analytics: add a category, load the script only after consent, raise the library's `revision` so visitors are asked again, and update `legal/cookies.md` and `legal/privacy.md`. `e2e/site.spec.ts` fails if the site stores anything the Cookie Policy does not list.
