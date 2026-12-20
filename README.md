# Stormlog website

> Landing page and blog for Stormlog, an open-source memory and performance profiling toolkit for ML training and inference

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwindcss)](https://tailwindcss.com)

<p align="center">
  <img src="public/images/tui-monitoring-current.png" alt="Stormlog terminal UI, Monitoring tab" width="800" />
</p>

---

## Overview

This repository hosts the landing page and blog for [Stormlog](https://github.com/Silas-Asamoah/stormlog). The profiler itself lives in that repository. Design and content decisions for the current site are in [`docs/website-redesign/`](docs/website-redesign/README.md).

**Quick links**

- [Stormlog (main project)](https://github.com/Silas-Asamoah/stormlog)
- [Documentation](https://stormlog.readthedocs.io/en/latest/index.html)
- [PyPI package](https://pypi.org/project/stormlog/)

---

## What's on the landing page

Sections are composed in `src/app/page.tsx`: hero, compatibility, training, before and after, inference, diagnosis, run comparison, terminal UI, workflow, quickstart, integrations, releases, open source, and a closing call to action. The blog is at `/blogs`.

---

## Tech stack

| Category | Technologies |
| -------- | ------------ |
| Framework | Next.js 16, React 19, TypeScript 5 |
| Styling | Tailwind CSS 4, class-variance-authority, clsx, tailwind-merge |
| UI | Radix UI (tabs, dialog), lucide-react, one React Bits component |
| Motion | Lenis, GSAP ScrollTrigger, WebGL2 (hero), Framer Motion (segmented control, nav) |
| Type | Geist Sans and Geist Mono, self-hosted |
| Tests | Playwright, axe-core |

---

## Project structure

```
stormlog-landing/
├── articles/          # Blog posts (markdown)
├── docs/website-redesign/
├── e2e/               # Playwright tests and the screenshot script
├── src/
│   ├── app/           # Next.js App Router
│   ├── components/    # Sections, charts, layout, UI primitives
│   ├── data/          # Navigation, captures, releases, people, screenshots
│   ├── hooks/
│   └── lib/
└── public/images/     # Upstream product screenshots
```

---

## Getting started

**Prerequisites:** Node.js 20.9 or later

1. Clone the repository:

   ```bash
   git clone https://github.com/Silas-Asamoah/stormlog-landing.git
   cd stormlog-landing
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

**Scripts**

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start development server |
| `npm run build` | Build for production     |
| `npm run start` | Start production server  |
| `npm run lint`  | Run ESLint               |
| `npm run typecheck` | Run TypeScript check |
| `npm run test:e2e` | Build and run Playwright (first run: `npx playwright install`) |

---

## Deployment

Vercel's Git integration handles all deployments:

- A push to `main` deploys to production.
- Every other branch and pull request gets a preview deployment.
- [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `lint`, `typecheck`, and `build` on every push and pull request.
- The `main` ruleset requires the `Lint, Typecheck & Build` and `Promote dev only` checks, so nothing reaches production without passing CI.

### One-time Vercel setup

1. Create or import the project in [Vercel](https://vercel.com/new) and connect this GitHub repo.
2. Keep `main` as your production branch in Vercel.
3. For the homepage newsletter form, add these environment variables (Production and Preview):

   | Variable | Value |
   | --- | --- |
   | `MAILERLITE_API_KEY` | A MailerLite API token (MailerLite → Integrations → API) |
   | `MAILERLITE_GROUP_ID` | The ID of the "Newsletter: website" group |

   Without them, `POST /api/subscribe` answers 503 and the form shows a "try again later" message. Joining the group starts the "Welcome series" automation in MailerLite, once per subscriber.

---

## Links

- [Stormlog (main project)](https://github.com/Silas-Asamoah/stormlog)
- [Documentation](https://stormlog.readthedocs.io/en/latest/index.html)
- [PyPI package](https://pypi.org/project/stormlog/)
- [Issues](https://github.com/Silas-Asamoah/stormlog/issues)
- [Contributing](https://github.com/Silas-Asamoah/stormlog/blob/main/CONTRIBUTING.md)

---

## Maintainers

- **Prince Agyei Tuffour** — [@nanaagyei](https://github.com/nanaagyei)
- **Silas Asamoah** — [@Silas-Asamoah](https://github.com/Silas-Asamoah)
- **Derrick Dwamena** — [@dwamenad](https://github.com/dwamenad)
