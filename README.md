# Syed Ahsan Ali — Portfolio

A light-themed, futuristic portfolio for **Syed Ahsan Ali**, Senior Software Engineer | Frontend Architect | Full-Stack & AI Solutions Lead.

Built with **Next.js 16** (App Router, Turbopack), **React 19**, **TypeScript**, **Tailwind CSS v4**, **three.js** via **@react-three/fiber 9 / drei / postprocessing**, **GSAP ScrollTrigger** and **Lenis**.

---

## Quick start

Requirements: **Node.js 20.9+** (22 LTS recommended) and npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script                 | What it does                                      |
| ---------------------- | ------------------------------------------------- |
| `npm run dev`          | Dev server with Turbopack + hot reload            |
| `npm run build`        | Production build (static pages)                   |
| `npm start`            | Serve the production build (after `build`)        |
| `npm run lint`         | ESLint (Next.js config)                           |
| `npm run format`       | Prettier (+ Tailwind class sorting) on everything |
| `npm run format:check` | Verify formatting without writing                 |

## Editing content

**All resume content lives in one typed file: [`src/data/resume.ts`](src/data/resume.ts).**
Profile, summary, stats, skill groups, sphere labels, experience, projects and education are all there; the home page, `/resume`, JSON-LD, metadata and sitemap update automatically.

- Downloadable PDF: `public/Syed-Ahsan-Ali-Resume.pdf` (replace the file to update it; the phone number was removed for public use).
- Brand colours: `src/app/globals.css` (`@theme` block) and `src/components/three/palette.ts`.

## Project structure

```
src/
├─ app/                      # Routes (App Router)
│  ├─ layout.tsx             # Fonts, SEO metadata, JSON-LD, global motion layers
│  ├─ page.tsx               # Home: loader, navbar, sections
│  ├─ resume/page.tsx        # Plain-text, ATS-friendly resume
│  ├─ globals.css            # Tailwind v4 + light design system
│  ├─ sitemap.ts · robots.ts · opengraph-image.tsx · icon.svg
├─ components/
│  ├─ layout/                # Navbar, Footer, IntroLoader, SmoothScroll, CursorTrail, BackgroundLayer
│  ├─ sections/              # Hero, Summary, Highlights (bento), TechMarquee, Skills, Experience, Projects, Education, Contact
│  ├─ ui/                    # MagneticButton, TiltCard, Counter, SectionHeading
│  └─ three/                 # WebGL scenes (client-only, lazy-loaded)
│     ├─ index.tsx           # next/dynamic(ssr:false) entry points
│     ├─ AtomScene.tsx       # Atom: glass nucleus, electron orbits, comet trails, pulse waves
│     ├─ SkillsSphere.tsx    # Draggable 3D skills globe
│     ├─ FlowBackground.tsx  # Full-page flowing pastel shader
│     ├─ LoaderParticles.tsx # Particles assembling the name
│     ├─ shaders/            # GLSL source (commented)
│     └─ palette.ts · random.ts
├─ data/resume.ts            # ← single source of truth for content
└─ lib/                      # site config, hooks, gsap/lenis helpers, JSON-LD, section store
```

## The 3D & motion layer

| Effect                | File                                              | Notes                                                                                                                                                                                     |
| --------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Intro loader          | `three/LoaderParticles.tsx`                       | Particles condense into a nucleus → energy burst → form the name while electron orbits spin up                                                                                            |
| Hero atom             | `three/AtomScene.tsx` + `shaders/atom.ts`         | Glass nucleon cluster, energy-field halo (fresnel/plasma), 4 tilted electron orbits with light streaks & comet trails, hover/click pulse waves, mouse parallax, cursor-proximity speed-up |
| Scroll story          | `layout/AtomScrollSync.tsx` + `lib/atomState.ts`  | GSAP ScrollTrigger → orbits expand, nucleus splits & recombines, atom fades before Projects (desktop; fixed background layer)                                                             |
| Bloom                 | `three/AtomScene.tsx`                             | Soft, high-threshold bloom tuned for a light background, desktop only                                                                                                                     |
| Flowing background    | `three/FlowBackground.tsx`                        | Domain-warped fbm shader; palette shifts per section                                                                                                                                      |
| Skills globe          | `three/SkillsSphere.tsx`                          | Drag to rotate, hover to highlight (linked with the HTML chips)                                                                                                                           |
| Experience timeline   | `sections/Experience.tsx`                         | Scroll-scrubbed glowing beam; nodes light up                                                                                                                                              |
| Project cards         | `ui/TiltCard.tsx` + `.holo` CSS                   | 3D tilt + holographic sheen following the cursor                                                                                                                                          |
| Magnetic CTAs, cursor | `ui/MagneticButton.tsx`, `layout/CursorTrail.tsx` | Desktop only                                                                                                                                                                              |

**Performance & accessibility:** every canvas is `next/dynamic` with `ssr:false`, DPR is capped at 2, scenes pause when off-screen, phones get lighter scenes (fewer particles, no bloom, no drag), and `prefers-reduced-motion` swaps all WebGL/animation for static fallbacks. All text is real semantic HTML (one `<h1>`, `<section>`s, lists) so ATS parsers and search engines read everything.

## Deploying to Vercel

1. Push this folder to a Git repository (GitHub/GitLab/Bitbucket).
2. On [vercel.com/new](https://vercel.com/new) import the repo — framework **Next.js** is auto-detected; no build settings to change.
3. In **Settings → Environment Variables** add `NEXT_PUBLIC_SITE_URL` = your final URL (e.g. `https://your-domain.com`). It's used for canonical URLs, Open Graph, `sitemap.xml` and `robots.txt`.
4. Deploy. (Or from the CLI: `npm i -g vercel && vercel --prod`.)

## SEO / ATS checklist

- Metadata, Open Graph & Twitter cards (`layout.tsx`, generated `opengraph-image`)
- JSON-LD `Person` schema (`lib/jsonld.ts`)
- `sitemap.xml` and `robots.txt`
- `/resume` — single-column plain-text resume, printable
- Download PDF button in hero and on `/resume`
# ashenporfolio
