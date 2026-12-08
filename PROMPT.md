# Build Prompt — Syed Ahsan Ali Portfolio (Next.js 16 · Three.js · Light Theme)

> Paste this into any AI coding tool (Cursor, Claude, v0, Bolt, Lovable…) to recreate or extend this portfolio.

---

## Role & goal

You are a senior creative front-end engineer. Build a **production-ready, light-themed, futuristic personal portfolio** for **SYED AHSAN ALI** — Senior Software Engineer | Frontend Architect | Full-Stack & AI Solutions Lead, 10 years of experience, Lahore, Pakistan.
It must feel premium and memorable (award-site quality 3D and motion) **and** be fully **ATS- and SEO-friendly**. Use **only** the facts listed below — never invent companies, metrics, links or testimonials.

## Tech stack (use these exact majors)

- **Next.js 16** (App Router, TypeScript, Turbopack, `src/` dir) + **React 19**
- **Tailwind CSS v4** (`@import "tailwindcss"` + `@theme` tokens; no `tailwind.config.js` needed)
- **three** + **@react-three/fiber v9** + **@react-three/drei v10** + **@react-three/postprocessing v3**
- **GSAP 3 + ScrollTrigger** for scroll choreography, **Lenis** for smooth scrolling
- **next/font/google**: _Space Grotesk_ (headings) + _Inter_ (body)
- Prettier (+ `prettier-plugin-tailwindcss`), ESLint (`eslint-config-next`)
- Deploy target: **Vercel**. `npm run build` must pass with zero errors and no peer-dependency conflicts.

Next.js 16 notes: `ssr: false` in `next/dynamic` is only allowed inside a **Client Component** — create a `"use client"` module that exports the dynamic 3D scenes. If `cacheComponents` is enabled, avoid `new Date()` in server components (use a static date from the data file).

## Visual direction — LIGHT ONLY (no dark mode, ever)

- Background: pearl/off-white `#F8FAFC → #FFFFFF`, plus a subtle fading grid (56 px cells).
- Accents: electric blue `#3B82F6`, cyan `#06B6D4`, violet `#8B5CF6`; iridescent gradient text for key words.
- Text: dark slate `#0F172A` (primary) and `#475569` (secondary) — WCAG AA contrast.
- Glassmorphism cards: white @ 60–70 % opacity, `backdrop-blur`, 1 px white border, soft blue/violet coloured shadows.
- Lots of whitespace, rounded-3xl corners, thin glowing outlines. Futuristic but clean and airy — never murky.

## Three.js & motion (the "wow" layer)

1. **Intro loader (< 2.5 s, once per session):** thousands of pastel particles fly in from a scattered cloud and assemble into the name "SYED AHSAN ALI" (sample the text from an off-screen 2D canvas, interpolate start→target in a vertex shader with per-particle stagger). Pure-CSS fallback fade so the page is never blocked.
2. **Hero:** an **iridescent glass torus-knot** (`MeshTransmissionMaterial`: transmission 1, chromatic aberration, iridescence, temporal distortion) lit by an in-scene `<Environment>` made of `Lightformer`s (no HDR downloads), orbited by small iridescent pearls, inside a twinkling **pastel particle field** (custom point-sprite shader). **Mouse parallax** tilts the scene; a **scroll morph** shrinks, lifts, spins and distorts the knot as you leave the hero. Subtle high-threshold **Bloom** (desktop only).
3. **Flowing light background:** a fixed full-screen fragment shader (domain-warped fbm noise) producing soft pastel "silk" on white; its palette **eases to a new colour set per section**.
4. **Skills globe:** ~30 skill labels on a Fibonacci sphere around a glowing wireframe core; **drag to rotate** (OrbitControls, no zoom/pan), auto-rotate when idle, far-side labels fade, **hover highlights** a label — and the matching HTML skill chips light up too (shared state, both directions). Labels drawn on 2D canvases → crisp textures, no font downloads. Touch devices: no drag so the page scrolls.
5. **Experience timeline:** a vertical glowing gradient **beam that draws itself with scroll** (ScrollTrigger scrub) with a comet head; each role's node lights up as the beam passes; cards alternate left/right on desktop.
6. **Projects:** 3D **tilt cards** (perspective rotateX/Y following the pointer, inner content lifted with translateZ) with a **holographic sheen** that tracks the cursor.
7. **Micro-interactions:** magnetic CTA buttons (GSAP quickTo + elastic return), soft iridescent **cursor trail** (2D canvas, desktop only), scroll-reveal (fade + blur + rise), **animated stat counters**: 10+ years · 25+ engineers led · <10 min bot deployment · 7 featured projects.

**Performance rules:** lazy-mount canvases near the viewport, pause render loops off-screen (`frameloop="never"`), cap DPR at 2, lighter scenes on mobile (fewer particles, cheaper glass, no bloom), honour `prefers-reduced-motion` with static fallbacks, mutate uniforms through the material ref inside `useFrame` (not the props object), aim for 60 fps and Lighthouse 90+.

## ATS & SEO (critical)

- All content is **semantic HTML text in the DOM** (never only inside WebGL): exactly one `<h1>` (the name), `<section>`s with `<h2>`s — Summary, Skills, Experience, Projects, Education, Contact — and lists for skills/bullets.
- `/resume` route: single-column, plain-text, printable resume generated from the same data.
- **Download Resume (PDF)** button (`/public/Syed-Ahsan-Ali-Resume.pdf`).
- Metadata API (title template, description, keywords, canonical), Open Graph + Twitter card, generated `opengraph-image`, **JSON-LD Person** schema, `sitemap.ts`, `robots.ts`, `NEXT_PUBLIC_SITE_URL` for absolute URLs.
- Accessibility: skip link, visible focus rings, keyboard-navigable navbar and menu, `aria-current` on the active link, `aria-hidden` on decorative canvases, alt text.

## Architecture & code quality

- **One typed data file** `src/data/resume.ts` (interfaces with JSDoc: Profile, Stat, SkillGroup, Role, Project, Education) holds every piece of content.
- Folders: `app/`, `components/{layout,sections,ui,three}`, `components/three/shaders/`, `lib/`, `data/`.
- Every file starts with a short header comment; Three.js scenes, shaders and animation code have section comments explaining each part and **which values to tweak** (speed, size, colours, DPR); JSDoc on exported components and types. Prettier-formatted.
- Sticky glass navbar with active-section highlight (IntersectionObserver) and smooth scrolling; mobile menu.
- Contact: glass form (client-side `mailto:` — no backend), **Copy email** (with screen-reader feedback) and **LinkedIn** buttons, floating glass ornaments.
- README with setup, scripts, structure and Vercel deploy steps.

---

## Content (use exactly)

### Hero

- **Name:** Syed Ahsan Ali
- **Title:** Senior Software Engineer | Frontend Architect | Full-Stack & AI Solutions Lead
- **Tagline:** "10 years building and scaling modern web applications, from frontend architecture to AI-powered platforms."
- **CTAs:** View Projects · Download Resume · Contact Me

### Summary

Frontend / Web Development Lead with 10 years of experience building and scaling modern web applications. Proven expertise in frontend architecture, component-driven design, and performance optimization across complex systems. Strong background in leading cross-functional teams, setting coding standards, and driving best practices for UI/UX, accessibility, and maintainability. Hands-on with modern JavaScript frameworks and tooling, while actively mentoring developers and ensuring timely, high-quality delivery. Seeking a leadership role where technical depth and execution excellence drive business impact.

### Skills

- **Frontend & Architecture:** Frontend Architecture & Technical Leadership, Web Application Design & Scalability, JavaScript (ES6+), TypeScript, React.js, Redux, AngularJS, Vue.js, PWA
- **Backend & APIs:** Node.js, Express.js, Electron.js, MERN, MEAN, API Design/Development/Integration, REST APIs, WebSockets, Python, Flask
- **AI & Conversational Systems:** OpenAI LLMs, RAG-based chatbot architecture (LangGraph-inspired), NER/NLP, AI-to-human handoff, live call/chat transcription
- **Data & Search:** PostgreSQL, MongoDB, MySQL, Elasticsearch, Firebase
- **Cloud & DevOps:** AWS (EC2, ECS, Lambda, S3, CloudFront, RDS, SNS, API Gateway), Docker, NGINX, GitHub Actions CI/CD, Microservices
- **Project & Delivery:** Agile/Scrum, Sprint Planning/Estimation/Road-mapping, Cross-Functional Team Leadership, Stakeholder Communication & Requirement Analysis, Code Reviews/Mentorship/QA, Release Management & Production Readiness

### Experience

- **Senarios — Senior Project Manager / Technical Lead** (June 2024 – Present): AI ride-booking platform (single-prompt, multi-leg, return journeys, dynamic stops; Python, NER, OpenAI); modular LangGraph-inspired RAG chatbot architecture; owned architecture across frontend/backend/AI incl. microservices, auth and RBAC; AWS (EC2, ECS, Lambda, S3, CloudFront, RDS, SNS, API Gateway); GitHub Actions CI/CD with testing and rollback; conversational AI with AI-to-human handoff and live transcription; led cross-functional teams; defined standards; primary stakeholder contact.
- **Mettlesol — Co-Founder & Project Manager** (Feb 2021 – June 2024): co-founded and scaled a technology services company; end-to-end web & mobile delivery; built and led teams of 25+ engineers, designers, QA and department heads; processes, standards and release cycles; cloud adoption and DevOps; company operations; pre-sales and solutioning.
- **Virtual Force — Senior Full-Stack Developer** (May 2020 – Feb 2021): dynamic form builders with conditional logic; real-time data-visualisation dashboards; multi-tenant RBAC; revision history and audit tracking; frontend & API performance.
- **Tkxel — Full-Stack Developer** (Apr 2019 – May 2020): cron-based data ingestion services; reusable React components; API integration; stability and performance improvements.
- **ITBoost — Frontend Developer / Team Lead** (May 2017 – Apr 2019): re-architected legacy apps with Vue.js and React; interactive maps, PWA, offline-first; led the frontend team and standards.
- **ConsultechSol — IT Intern** (Aug 2016 – Mar 2017): React UI modules; analytics dashboards; API integration.

### Featured projects

1. **PITB Call Center Transformation Platform** — Solution Architect & Full-Stack Lead; government call-center modernisation; microservices for agent management, call handling, QA evaluation, reporting, real-time call state. _React.js, Node.js, Express.js, PostgreSQL, REST APIs, WebSockets, Docker, NGINX._
2. **ITCurves Ride Booking Platform** — AI single-instruction bookings, multi-leg trips, dynamic stops via NLP. _Python, OpenAI LLM, NER, Flask, React.js, Node.js, AWS Lambda, RDS, S3, CloudFront._
3. **FlexAgents RAG Bot Platform** — rapid domain-specific chatbots, AI-to-human handoff, surveys, real-time reporting; **bot deployment under 10 minutes**. _Node.js, React.js, Express.js, PostgreSQL, AWS (EBS, SNS, Lambda), Docker, Microservices._
4. **SalesKik CRM & Automation Platform** — lead management, agent performance, campaign reporting, real-time dashboards, automated workflows. _React.js, Node.js, Express.js, MongoDB, PostgreSQL, AWS._
5. **ITBoost Web Platform** — legacy modernisation with Vue.js & React; interactive maps, PWA, offline support. _Vue.js, React.js, JavaScript, Node.js, Express.js, MySQL._
6. **Aptree Learning Management System** (https://aptreelearning.com) — course management, virtual classrooms, online assessments. _React.js, Redux, REST APIs, Firebase, AWS._
7. **CyGov** (https://cygov.co) — government platform with dashboards, dynamic forms and reporting. _React.js, Node.js, Express.js, PostgreSQL, MongoDB, AWS._

### Education

Bachelor of Computer Science — Punjab University College of Information Technology (PUCIT), 2013 – 2017

### Contact

- Email: syedahsanali995@gmail.com
- LinkedIn: https://www.linkedin.com/in/syed-ahsan-ali-60644513a/
- Location: Lahore, Pakistan
- (Do **not** publish the phone number.)

## Definition of done

- `npm run build` and `npm run lint` pass; Prettier-formatted.
- Light theme everywhere; 3D scenes render smoothly on desktop and degrade gracefully on mobile / reduced motion.
- All resume text is selectable HTML; `/resume`, `sitemap.xml`, `robots.txt`, OG image and JSON-LD all work.
