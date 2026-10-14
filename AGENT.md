# AGENT.md — Guidelines for AI Agents

Welcome to **Portofolio** (Nasrul Maulana's personal portfolio application). This file serves as the definitive operational guide for any AI agent working on this codebase.

---

## 1. Core Principles & Philosophy

- **Lazy Senior Developer Ethos**: The best code is code never written. Prefer stdlib, native CSS, and existing components over adding code or libraries.
- **Do Not Guess — Read First**: Always inspect files using tools before editing. Never assume file structure or dependencies.
- **Zero Regressions**: Maintain History API routing (`/work`, `/work/aurasecret`, `/work/video/au-1`, etc.), seed-only portfolio state, and responsive layout parity across all viewports.
- **Terse CLI Style**: Keep responses direct, direct, brief. State the thing, the action, the reason, then the next step.

---

## 2. Project Architecture & Map

```
/data/data/com.termux/files/home/Projects/Portofolio/
├── src/
│   ├── components/
│   │   ├── common/         # ArrowLink, BackLink, CaseNarrative, EmptyState, NotFoundView, PageCta, SocialLink, WlAddBar, WlMedia, WlToolbar
│   │   ├── detail/         # CaseDetail, CaseDetailCanvas, CaseVideoPlayer, ProjectDetail, ServiceDetail, JournalDetail
│   │   ├── editing/        # Buttons (Btn/Chip), CapList, EditFields, FoldCTA
│   │   ├── home/           # Hero, HeroImg, Intro, Projects, Services, About, Journal
│   │   ├── layout/         # Navbar, MobileMenu, Footer, FooterFader, IntroTyped, LanguageToggle, Preloader, PageCurtain
│   │   └── pages/          # PageHeader, ProjectList, ProjectContent, CategoryFeed, CaseModuleCard, ProjectShowcase, ShowcasePlayer, ProjectFlagships, ServicesPage, JournalPage, AboutPage, ContactPage
│   ├── data/
│   │   ├── portfolio.ts    # Types, DEFAULT_PORTFOLIO, seedPortfolioData(), driveEmbedUrl(), uid()
│   │   ├── seed.ts         # SEED_PROJECTS (5 projects; aura-secret berisi 140 nested works au-1..au-140)
│   │   ├── images.ts       # Fallback images (IMG map)
│   │   └── themes.ts       # workTema() — category/theme helpers for CategoryFeed
│   ├── hooks/
│   │   ├── useRouting.ts       # History API router: parsePath & buildPath
│   │   ├── useNavigation.ts  # Page curtain animation orchestration
│   │   ├── useMenu.ts        # Mobile menu open/close state
│   │   ├── usePlParallax.ts  # Project list parallax effect
│   │   ├── usePreloader.ts   # App initialization animation
│   │   ├── useTypewriter.ts  # Vanilla typewriter helper (Typed.js replacement)
│   │   ├── useMediaProbe.ts  # Media orientation probe hook
│   │   ├── usePageCopy.ts    # Page copy helper
│   │   ├── useSeo.ts        # document.title + canonical + OG + JSON-LD per route (SEO P0)
│   │   ├── useScrollRaf.ts   # Scroll rAF helper
│   │   └── useScrollReveal.ts# Scroll reveal trigger for .rfade elements
│   ├── i18n/
│   │   ├── LanguageContext.tsx # Language state provider (default: 'id', persisted to localStorage)
│   │   ├── translations.ts     # Translation dictionary (EN & ID)
│   │   └── types.ts            # i18n TypeScript types
│   ├── store/
│   │   └── PortfolioContext.tsx# State provider + usePortfolio() hook, all CRUD mutations
│   ├── styles/
│   │   ├── tokens.css, base.css, views.css, portfolio.css, page.css, case-player.css
│   ├── utils/
│   │   ├── events.ts          # preventNav(fn), handleCardKey(fn) — shared event helpers
│   │   ├── contact.ts        # isHttpUrl(), waLink() — contact URL helpers
│   │   ├── media.ts          # isLocalVideo(), getOrientation(), isStandardRatio()
│   │   ├── projectCategories.ts # projectCategories list
│   │   └── scroll.ts         # scroll helpers
│   └── types.ts            # ViewName & NavView definitions
├── public/                 # Static assets, thumbs (thumbs/*.webp), videos (videos/*.mp4), assets/ (png/jpg/svg)
├── DOCS.md                 # System health, audit report, TODO list, refactoring rules
└── AGENT.md                # This operational guide
```

---

## 3. Key Technical Conventions

### 3.1 Routing (`useRouting.ts`)
- Single-page application using History API routing (`history.pushState`). No `react-router`, no hash (`#`).
- Canonical paths:
  - `/` → Home
  - `/work` → Project list (`ProjectList.tsx`)
  - `/work/:projectId[/:category]` → Project content (`ProjectContent.tsx`)
  - `/work/video/:workId` → Individual video detail (`ProjectDetail.tsx` → `CaseDetail.tsx`)
  - `/services`, `/service/:id`, `/about`, `/journal`, `/article/:id`, `/contact`
- Backward-compatibility aliases preserved in `parsePath`: `/project/:id` and `/case/:id`. **Do not remove these aliases.**
- Legacy hash links (e.g. `/#/work`) auto-redirect to clean paths (`/work`) on init via `history.replaceState`.
- Cloudflare Pages SPA fallback: `public/_redirects` → `/* /index.html 200`.

### 3.2 State Management (`PortfolioContext.tsx`)
- All portfolio data flows from `usePortfolio()` — exported directly from `PortfolioContext.tsx` (no separate `usePortfolio.ts` hook).
- State is seeded synchronously via `seedPortfolioData()` (returns `{ ...DEFAULT_PORTFOLIO, projects: SEED_PROJECTS }`). No localStorage persistence, no load/save/merge functions — edits reset on reload.
- When adding actions or updating models, update both `portfolio.ts` types/`DEFAULT_PORTFOLIO` and the `PortfolioStore` interface to prevent schema drift.

### 3.3 Custom Media Player (`CaseVideoPlayer.tsx`)
- Fully custom video player used in `CaseDetailCanvas.tsx` and `CategoryFeed.tsx`.
- Keyboard shortcuts: `Space`/`K` (play/pause), `Left`/`Right` (seek ±5s), `M` (mute). **Tidak ada `F`/fullscreen** — CSS `.is-fs` (`case-player.css:160-161,184-187`) + guard `usePlParallax.ts:22` masih tersisa sebagai sisa fitur yang belum diimplementasikan.
- Auto-hide controls hanya untuk perangkat ber-hover (`@media (hover: hover)`, `case-player.css:339-345`); di touch (`@media (pointer: coarse)`, `:353-359`) HUD tetap bisa disentuh.
- Responsive portrait (9:16), landscape (16:9), and square (1:1) handling defined in `case-player.css` via `src/utils/media.ts` probe (`getOrientation` & `isStandardRatio`).
- Non-standard / square videos use letterbox (`fit="contain"`) to prevent crop.

### 3.4 SEO Surface (`src/lib/seo-head.ts` + `useSeo.ts` + `tools/`)
- Canonical host is the apex **`https://nsrl.web.id`** (no `www`). `www` is redirected to apex by a Cloudflare **Single Redirect** rule (`http.host eq "www.nsrl.web.id"` → `concat("https://nsrl.web.id", http.request.uri.path)`, 301, preserve query string). Set up in the dashboard: Zone → Rules → Overview → Create rule → Redirect Rule. API tokens cannot reach the Zone Rulesets phase.
- `src/lib/seo-head.ts` owns the **payload**: `buildHead(route, content, opts)` returns title, description, canonical, OG/Twitter, `robots` and the JSON-LD graph. It is pure on purpose — `useSeo.ts` applies it to the live document, `tools/prerender.mjs` writes it into static HTML, `tools/generate_sitemaps.mjs` takes its URL list from the same module. **Never duplicate that logic**; three copies is how 236 canonicals start disagreeing with the sitemap.
- Routes resolve paths with the same shape as `buildPath()` in `useRouting.ts` — keep them in sync or canonical will point at a dead URL.
- **No `hreflang`**: the site serves one URL per page with a client-side ID/EN toggle, so language alternates would be invalid. `og:locale` + `documentElement.lang` follow the toggle instead.
- Sitemaps are generated, never hand-edited: `npm run seo` (also runs automatically as `prebuild`). Output: `public/sitemap.xml` (236 URLs) + `public/video-sitemap.xml` (185 `<video:video>`).
- Build scripts read app data through esbuild (`tools/load-seed.mjs`, `tools/seo-node.mjs`) — do not parse `seed.ts` or `portfolio.ts` with regex.
- `data/video-durations.json` (ffprobe cache) and `data/thumb-manifest.json` are committed build inputs. Regenerate only when media changes: `npm run durations`, `npm run thumbs`.
- `video:thumbnail_loc` must be `.jpg`/`.png` — Google rejects `.webp`. Display thumbs stay `.webp`; `tools/thumbnails.mjs` writes `.jpg` copies to `public/thumbs-jpg/` and pulls poster frames from the mp4 for works that ship no thumbnail.
- **Renaming a work `category` also requires renaming the keys of `CAMPAIGN_DESCS` and `CATEGORY_SHOWCASE` in `src/data/seed.ts`** — those maps are keyed by the category string, and a missed key silently drops the category showcase copy.
- **Never add `public/_redirects` with a `/* … 200` catch-all.** Without a root `404.html` Pages assumes SPA mode and answers every unknown path with `index.html` + 200 (soft-404). With the prerenderer in place, a catch-all would undo it. Unroutable paths become the `notfound` view; the URL is never rewritten to `/`.
- Prerendered routes are `<path>.html` (Pages serves `/about` from `about.html` with no redirect; a folder `index.html` would bounce to a trailing slash). Percent-encoded names get both spellings written — Pages is not documented to decode before matching.
- Run `npm run seo:check` after any SEO/data change: it asserts canonical/OG are absolute, sitemap URL parity with the app's routes, that every referenced thumbnail and video ships in `dist/`, that every route has a prerendered file with a matching canonical and JSON-LD, and that `404.html` is present and `noindex`.
- **`wrangler pages dev` does not run on Termux** (workerd aborts on tcmalloc OOM). Verify route/status behaviour with a small static server that mimics Pages' documented lookup order.

### 3.5 Styling Rules
- **Do not introduce Tailwind or CSS-in-JS.** All styling is vanilla CSS.
- Check existing selector names before writing new CSS:
  - `.is-thumb`, `.thumb-ratio`, `.inthumb-cap`, `.inthumb-title` → project card overlay style
  - `.wl-grid`, `.wl-card`, `.wl-media`, `.wl-body`, `.wl-title` → work list card style
  - `.cp-block-v`, `.cp-block-h`, `.cp-block-s`, `.cp-player`, `.cp-card` → case player layout
- Respect existing breakpoints: `1280px`, `1024px`, `767px`, `479px`.

---

## 4. Verification Workflow for Agents

Before completing any task, ALWAYS run:

1. **Type checking & production build**:
   ```bash
   npm run build
   ```
   Must pass with 0 errors (`tsc && vite build`).

2. **Check for dead imports & unused code**:
   Ensure `noUnusedLocals` and `noUnusedParameters` pass without warnings.

3. **Verify routing integrity**:
   If modifying routing, test path parse & build logic for: `/`, `/work`, `/work/aurasecret`, `/work/aurasecret/Talking%20Head`, `/work/video/1`, `/services`, `/about`, `/journal`, `/contact`. Also test legacy hash redirect: `/#/work` → `/work`.

4. **Verify data model integrity**:
   Ensure modifications to `PortfolioData` correctly seed via `seedPortfolioData()` and that `SEED_PROJECTS` shape matches the `PortfolioProject` interface.

5. **Verify SEO surface** (required after touching `seed.ts`, `src/lib/seo-head.ts`, `useSeo.ts`, `index.html`, or media):
   ```bash
   npm run build && npm run seo:check
   ```
   `npm run build` runs `tsc`, `vite build`, then `postbuild` → `tools/prerender.mjs` (236 route files + `404.html`). Must report all checks passing. There is no browser in this environment, so this static contract check is the substitute for visual verification.

6. **Verify route → status mapping** (required after touching routing, the prerenderer, or `_redirects`):
   Serve `dist/` with a static server that mimics Pages' documented lookup order, then confirm a known deep link answers `200`, an unknown path answers `404` (not `200`), and every `<loc>` in `sitemap.xml` answers `200`.

---

## 5. Maintenance Checklist & Refactoring Tasks

Refer to `DOCS.md` (§15 & §16) for the complete audit log, refactoring rules, and priority TODO checklist:

- **Phase 1**: High priority dead code & `seed.ts` bundle optimization
- **Phase 2**: TSX deduplication (`handleCardKey`, `preventNav`, `<WlMedia>`, `<NotFoundView>`)
- **Phase 3**: CSS deduplication (`.img-fill`, `.abs-fill`, `.line-clamp-2`, split `page.css`)
- **Phase 4**: Bug fixes, i18n missing keys, and accessibility improvements

When picking up a refactoring task from `DOCS.md`, mark its status in `DOCS.md` under §16 (`[x]`) upon completion and verification.
