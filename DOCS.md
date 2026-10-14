# Portofolio — Dokumentasi Project

> Terakhir diperbarui: Sep 2026  
> Stack: React 19 · TypeScript 5 · Vite 6 · CSS vanilla · History API routing custom

---

## 1. Overview

Portfolio pribadi Nasrul (@nsrl.maulana) — SPA tanpa router library dan tanpa backend. Data portfolio hanya in-memory (dari seed), hilang setiap reload; satu-satunya yang persisten adalah `localStorage['nsrl.lang']` (pilihan bahasa) dan `sessionStorage['nasrul-intro-seen']` (intro sudah pernah dibuka).

```
npm run dev      # dev server → http://localhost:5173
npm run build    # tsc && vite build → dist/
npm run preview  # preview dist
```

---

## 2. Pages & Routes

| View | Path | DOM id | Komponen utama |
|---|---|---|---|
| `home` | `/` | `view-home` | Hero, HeroImg, Intro, Projects, Services, About, Journal |
| `work` | `/work` | `view-work` | `ProjectList` |
| `project` | `/work/:projectId[/:category]` | `view-project` | `ProjectContent` |
| `case` | `/work/video/:workId` | `view-case` | `ProjectDetail` → `CaseDetail` |
| `services` | `/services` | `view-services` | `ServicesPage` |
| `service` | `/service/:serviceId` | `view-service` | `ServiceDetail` → `CaseDetail` |
| `about` | `/about` | `view-about` | `AboutPage` |
| `journal` | `/journal` | `view-journal` | `JournalPage` |
| `article` | `/article/:articleId` | `view-article` | `JournalDetail` → `CaseDetail` |
| `contact` | `/contact` | `view-contact` | `ContactPage` |

### Alias lama (backward-compat)
| Path lama | Resolve ke |
|---|---|
| `/project/:id[/:cat]` | `project` view |
| `/case/:id` | `case` view |
| `/#/...` (hash lama) | auto-redirect ke clean path via `history.replaceState` |

---

## 3. Alur Data

```
src/data/seed.ts
  SEED_PROJECTS (4 PortfolioProject, 210 works total: aura-secret 140 nested au-1..au-140, logo-animasi 20, motion-graphic 26, personal-account 24)
       │
       ▼
seedPortfolioData()
  → { ...DEFAULT_PORTFOLIO, projects: SEED_PROJECTS }
       │
       ▼
PortfolioProvider  (src/store/PortfolioContext.tsx)
  useState(seedPortfolioData())
       │
       ▼
usePortfolio()  →  dikonsumsi semua komponen halaman
```

> Catatan: portfolio data is seed-only, every edit is lost on reload. Data curated lengkap ada di `data/curated_portfolio.json` (140 video + tanggal_post + mapping) dan `data/video_dates.json`; generator: `scripts/generate_curated.py`.

**Storage keys:**
- `localStorage['nsrl.lang']` — bahasa aktif (`en` | `id`)
- `sessionStorage['nasrul-intro-seen']` — penanda intro sudah pernah dibuka

---

## 4. Data Model

```ts
interface PortfolioWork {
  id: string;
  category: string;        // "Talking Head" | "Winning Content" | "Produk" | "Editing"
  title: string;           // caption TikTok
  description: string;     // full caption TikTok (unik per video)
  process: string;         // "" default — diisi manual via Edit
  type: 'video' | 'image';
  year?: string;           // "2026"
  thumb?: string;          // "/thumbs/{id}.webp"
  src?: string;            // "/videos/{id}.mp4"
  url?: string;            // TikTok URL asli
}

interface PortfolioProject {
  id: string;              // "aurasecret" | "motion" | "logo" | "broll" | "akunporto"
  title: string;
  subtitle?: string;
  category: string;
  description: string;
  process?: string;
  type: 'video' | 'image';
  year?: string;
  thumb?: string;
  src?: string;
  placeholder?: boolean;   // true = "aset masih disusun"
  works: PortfolioWork[];  // nested — TIDAK sama dengan data.works
  categories: string[];
}

interface PortfolioService {
  id: string;
  title: string;
  description: string;
  process: string;
  type: 'video' | 'image';
  thumb?: string;
  src?: string;
}

interface PortfolioArticle {
  id: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  body: string;
  cover?: string;
}

interface PortfolioData {
  works: PortfolioWork[];       // flat works — KOSONG di seed, diisi manual
  projects: PortfolioProject[]; // koleksi project (berisi works nested)
  services: PortfolioService[];
  articles: PortfolioArticle[];
  home: HomeCopy;
  copy: Copy;                   // 13 sub-key: hero, heroImg, intro, nav,
}                               //   footer, pages, work, servicesPage,
                                //   journalPage, aboutPage, contactPage,
                                //   case, preloader
```

**Catatan penting:** `data.works` (flat) selalu kosong dari seed. 139 video Aura Secret tersimpan di `data.projects[0].works` (nested dalam project `aurasecret`). `ProjectDetail` membaca keduanya via `allWorks = [...data.works, ...data.projects.flatMap(p => p.works)]`.

---

## 5. Store Actions

Semua dari `usePortfolio()` — `src/store/PortfolioContext.tsx`.

| Action | Efek |
|---|---|
| `setEditing(bool)` | Toggle mode edit |
| `updateHome(section, patch)` | Patch `data.home[section]` |
| `setHomeServicesList(list)` | Replace `data.home.services.list` |
| `updateCopy(section, patch)` | Patch `data.copy[section]` |
| `addProject()` | Tambah blank project (placeholder: true) |
| `updateProject(id, patch)` | Update project by id |
| `removeProject(id)` | Hapus project |
| `addProjectWork(projectId, patch?)` | Tambah work nested ke dalam project |
| `updateProjectWork(projectId, workId, patch)` | Update work nested |
| `removeProjectWork(projectId, workId)` | Hapus work nested |
| `addService()` | Tambah blank service |
| `updateService(id, patch)` | Update service |
| `removeService(id)` | Hapus service |
| `addArticle()` | Tambah blank article |
| `updateArticle(id, patch)` | Update article |
| `removeArticle(id)` | Hapus article |
| `driveEmbed(src)` | Konversi Google Drive ID ke embed URL |

---

## 6. Komponen

### `src/components/detail/`

| File | Fungsi |
|---|---|
| `CaseDetail.tsx` | Template detail shared (work/service/article). Props: `found`, `back`, `kicker`, `title`, `media`, `desc`, `body`, `paragraphs`, `processLabel`, `nextLabel`, dll. Section "Kesulitan/Kontribusi" hanya muncul jika `body` atau `paragraphs` ada. |
| `CaseDetailCanvas.tsx` | Block media: video custom player / iframe / image + kartu hitam (deskripsi + link TikTok). Mode ditentukan otomatis dari `src` extension. |
| `CaseVideoPlayer.tsx` | Full custom HTML5 player: veil, big-play button, progress bar, mute, fullscreen, keyboard (spasi/k ±5s m f), auto-hide controls 2600ms. |
| `ProjectDetail.tsx` | Detail satu work/video. Membaca dari `allWorks` (flat + nested). |
| `ServiceDetail.tsx` | Detail layanan. Menggunakan `CaseDetail`. |
| `JournalDetail.tsx` | Detail artikel. Menggunakan `CaseDetail`. |

### `src/components/editing/`

| File | Fungsi |
|---|---|
| `Buttons.tsx` | `Btn` (ghost/filled/danger/primary) + `Chip` (filter toggle) |
| `CapList.tsx` | Editable capabilities list (marquee scroll di home/services) |
| `EditFields.tsx` | `Field`, `ListField`, `CopyGroup`, `PageHeaderEdit` |
| `FoldCTA.tsx` | Hover-reveal arrow CTA. Click pertama: buka foldout. Click kedua: navigasi. |

### `src/components/home/`

Semua hanya render pada `currentView === 'home'`.

| File | Fungsi |
|---|---|
| `Hero.tsx` | Hero section — judul, tagline, link approach/services |
| `HeroImg.tsx` | Featured project: gambar besar + overlay kartu hitam (kategori, judul, excerpt, FoldCTA) |
| `Intro.tsx` | Intro statement dengan Typed.js rotating words |
| `Projects.tsx` | Grid preview 3 project featured (bukan aurasecret, bukan akunporto) |
| `Services.tsx` | Section "What I do" + CapList capabilities |
| `About.tsx` | Section about dengan image reveal |
| `Journal.tsx` | Preview 3 artikel terbaru |

### `src/components/layout/`

| File | Fungsi |
|---|---|
| `Navbar.tsx` | Fixed navbar: logo, nav links, language toggle, Say Hi |
| `MobileMenu.tsx` | Full-screen menu overlay |
| `Footer.tsx` | Footer: slide-fader, social links, menu |
| `FooterFader.tsx` | Side-effect: rotasi `.fade-slide.is-active` tiap 3s (return null) |
| `IntroTyped.tsx` | Side-effect: init Typed.js pada `.typed2` (return null) |
| `LanguageToggle.tsx` | Tombol EN/ID |
| `Preloader.tsx` | Render DOM preloader (#preGrey, #preBlack, #preTitle) |
| `PageCurtain.tsx` | Render DOM curtain (#pageCurtain, #curtainBlack) untuk transisi halaman |

### `src/components/pages/`

| File | Fungsi |
|---|---|
| `PageHeader.tsx` | Header shared: back link + label h6 + title h1 |
| `ProjectList.tsx` | `#/work` — grid thumbnail semua project (`.wl-grid` + `.is-thumb`) |
| `ProjectContent.tsx` | `#/work/:id` — 3 state: placeholder / kategori grid / work grid per kategori |
| `ServicesPage.tsx` | `#/services` — daftar layanan + capabilities |
| `JournalPage.tsx` | `#/journal` — daftar artikel + filter + load more |
| `AboutPage.tsx` | `#/about` |
| `ContactPage.tsx` | `#/contact` |

---

## 7. CSS Architecture

Import order: `tokens → base → views → portfolio → page → case-player`

| File | Ukuran | Fungsi utama | Key classes |
|---|---|---|---|
| `tokens.css` | 67 baris | Design tokens, teks utilities | `--r-*`, `--w-a*`, `--sp-cta` |
| `base.css` | 309 baris | CSS vars, reset, typography, buttons, scroll reveal | `--black`, `--white`, `--grey`, `--ink`, `--pink`, `--grot`, `--circ`, `.button-background`, `.arrowlink`, `.rfade`, `.rfade.in` |
| `views.css` | 271 baris | Layout halaman: services, about, journal, contact, upnext CTA | `.page-view`, `.page-head`, `.upnext-card`, `.page-cta` |
| `portfolio.css` | 745 baris | Edit UI + work list + project grid | `.wl-*` (grid, card, media, fields, input), `.btn-*`, `.pd-process`, `.pl-row-*` |
| `page.css` | 1845 baris | Semua branded public-facing: preloader, curtain, navbar, hero, projects, about, journal, case, footer + 6 blok media query | `.heroimg-*`, `.is-thumb`, `.thumb-ratio`, `.inthumb-*`, `.projects-wrap`, `.case-view`, `.case-black`, `.view-active`, dll |
| `case-player.css` | 785 baris | Layout media player: portrait 9:16 + landscape 16:9, player controls | `.cp-block-v`, `.cp-block-h`, `.cp-block-s`, `.cp-player`, `.cp-card`, `.shade`, `.play`, `.hud`, `.hud-btn`, `.bar`, `.bar-fill` |

---

## 8. i18n

- **Bahasa:** `en` dan `id` (Indonesian)
- **Default:** `id`, persisted ke `localStorage['nsrl.lang']`
- **Hook:** `useLang()` → `{ lang, setLang, t: Translations }`

**Top-level keys di `Translations`:**
`nav` · `hero` · `heroImg` · `intro` · `projects` · `pillars` · `services` · `about` · `journal` · `case` · `portfolio` · `work` · `servicesPage` · `aboutPage` · `journalPage` · `contactPage` · `footer` · `preloader` · `flagship` · `projectsData` · `journalArticles`

Key penting:
- `t.projects.viewProject` — label tombol FoldCTA di project list/grid
- `t.case.contribution` — "Kesulitan / Kontribusi saya" (id) / "Challenges / My contribution" (en)
- `t.case.viewOriginal` — label link TikTok di kartu hitam player
- `t.portfolio.*` — semua label UI editing (70+ sub-key)

---

## 9. Routing Detail

File: `src/hooks/useRouting.ts`

### parsePath — semua pola valid

| Path | View | State |
|---|---|---|
| `/` atau kosong | `home` | — |
| `/work` | `work` | — |
| `/work/:projectId` | `project` | `activeProject` |
| `/work/:projectId/:category` | `project` | `activeProject` + `projectCategory` |
| `/work/video/:workId` | `case` | `activeWork` |
| `/project/:id[/:cat]` | `project` | alias backward-compat |
| `/case/:id` | `case` | alias backward-compat |
| `/services` | `services` | — |
| `/service/:id` | `service` | `activeService` |
| `/about` | `about` | — |
| `/journal` | `journal` | — |
| `/article/:id` | `article` | `activeArticle` |
| `/contact` | `contact` | — |
| `/#/...` (hash lama) | — | auto-redirect ke clean path via `history.replaceState` |
| lainnya | null → `home` | fallback |

### buildPath — output aktual

| View | Output |
|---|---|
| `home` | `/` |
| `work` | `/work` |
| `project` | `/work/:projectId[/:category]` |
| `case` | `/work/video/:workId` |
| `services` | `/services` |
| `service` | `/service/:serviceId` |
| `about` | `/about` |
| `journal` | `/journal` |
| `article` | `/article/:articleId` |
| `contact` | `/contact` |

> Catatan: `parsePath` menerima dua bentuk (`/work/...` dan `/project/...`), jadi link lama tetap jalan. Id video flat lama (`/work/video/1`) di-alias ke nested (`au-1`) di `ProjectDetail.tsx`. Legacy hash links (`/#/work`) di-redirect ke clean path (`/work`) saat init.

**Cloudflare Pages SPA fallback:** `public/_redirects` → `/* /index.html 200` supaya semua path di-serve ke `index.html`.

**Navigasi:** `go(route)` → `history.pushState` + curtain transition (~2050ms). `goBack()` → `history.back()`.

---

## 10. OpenCode Config

File: `~/.config/opencode/opencode.json`

| Item | Nilai |
|---|---|
| Config location | `~/.config/opencode/opencode.json` |
| Default model | `9router/gc/gemini-3.1-flash-lite-preview` |
| Provider utama | `9router` — local proxy `http://localhost:20128/v1` |
| Provider lain | `tokenrouter`, `deepinfra`, `groq` |
| MCP aktif | `playwright` (stdio, proot ubuntu), `supabase` (remote), `cloudflare` (remote) |
| MCP nonaktif | `stitch` (disabled) |
| Sub-agents | `explorer`, `manager`, `software-engineer`, `ui-ux-designer`, `user-agent` |
| Skills | `find-skills` (`~/.agents/skills/find-skills/SKILL.md`) |

---

## 11. API Keys & Secrets

> Tidak ada file `.env` di direktori project. Semua key di config OpenCode level user.

| Key | Lokasi | Tipe |
|---|---|---|
| `9router` apiKey | `opencode.json` baris 8 | Local proxy key (bukan cloud) |
| `TOKENROUTER_API_KEY` | `{env:TOKENROUTER_API_KEY}` di opencode.json | Env var |
| `DEEPINFRA_API_KEY` | `{env:DEEPINFRA_API_KEY}` di opencode.json | Env var |
| `GROQ_API_KEY` | `{env:GROQ_API_KEY}` di opencode.json | Env var |
| Cloudflare bearer token | `opencode.json` baris ~1398 | Hardcoded di config |

**Dalam source project (bukan secret, tapi hardcoded):**
- `ContactPage.tsx:25` — fallback email: `lionelnetzyr@gmail.com`
- `ContactPage.tsx:26` — fallback phone: `+62 858-1547-0110`
- `ContactPage.tsx:85` — WhatsApp URL hardcoded
- `ContactPage.tsx:96` — Instagram URL hardcoded

---

## 12. Dead Code

| File/Symbol | Status | Keterangan |
|---|---|---|
| `PortfolioData.works` | **Dihapus (2026-09-27)** | Field type mati: diinisialisasi `[]` di `DEFAULT_PORTFOLIO`, tidak pernah dibaca/diubah. Nested `PortfolioProject.works` tetap. |
| 11 className tanpa rule CSS | **Dihapus (2026-09-27)** | `view`, `blog-feed`, `reels-feed`, `reel-case`, `footer-edit`, `t-cur`, `t-dur`, `is-started`, `is-muted`, `is-leaving` + selector `body.is-loading` (tidak pernah di-set kode). |
| `PageHeader.tsx` prop `containerClass` | **Dihapus** | Sudah dibersihkan. |
| `src/data/images.ts` — `IMG['project-4']`, `IMG.logoAnimasi` | **Dihapus** | Tidak dirujuk komponen manapun. |
| `isTransitioning` di `useNavigation` | **Dihapus** | State + return field dibuang; logika transisi tidak berubah. |

---

## 13. Bug & Issues Diketahui

| # | Lokasi | Masalah | Solusi |
|---|---|---|---|
| 1 | ~~`reset()` / persistensi localStorage~~ | **Selesai (dihapus):** tidak ada lagi `reset`, `load/save/mergePortfolio`, atau autosave. State selalu dari seed. | — |
| 2 | `ContactPage.tsx` / `Footer.tsx` | ~~Link hardcoded & `href="#"` mati~~ **Selesai:** URL di `footer.urls.*` (edit via panel Footer), WhatsApp diturunkan dari telepon, tanpa URL tampil sebagai teks. | Isi URL Behance/LinkedIn via edit UI |
| 3 | `CaseDetail.tsx:90` | Section "Kesulitan/Kontribusi" (`showProcess`) hanya muncul jika `body` atau `paragraphs` ada. Semua seed work punya `process: ""` → section tidak pernah muncul sampai diisi manual. | Behavior sudah by design — user isi via Edit |
| 4 | ~~`CaseVideoPlayer.tsx:262,289,297`~~ | **Selesai:** semua `aria-label` sudah i18n — `t.case.playPause`, `t.case.playVideo`, `t.case.muteToggle`, `t.case.fullscreenToggle`; baris 201 memakai `aria-label={title}`. | — |
| 5 | ~~`LanguageContext.tsx:16,26`~~ | **Selesai:** bahasa persisten — baris 16 baca `localStorage['nsrl.lang']`, baris 26 tulis. Default tetap `id` saat belum pernah diset. | — |
| 6 | ~~`JournalPage.tsx:112,113`~~ | **Selesai:** label field sudah tepat — baris 112 `t.portfolio.loadMoreLabel` untuk field `loadMore`, baris 113 `t.portfolio.ctaTitleLabel` untuk field `ctaTitle`. | — |
| 7 | ~~`useNavigation.ts:23-27`~~ | **Selesai:** tidak ada non-null assertion — `document.getElementById(...)` di-cast `as HTMLElement | null` + guard `if (!curtain || !curtainBlack)`. | — |
| 8 | ~~`CategoryCard` di `ProjectContent.tsx:169-200`~~ | **Selesai:** tidak ada tag hardcoded — label pakai `t.portfolio.categoriesLabel` (baris 186) dan `t.portfolio.projectVideosLabel` (baris 191, 200). | — |
| 9 | ~~`Projects.tsx:30-32`~~ | **Selesai:** `heroId` diambil dari `data.copy.heroImg.workId` dengan fallback `data.projects[0]?.id`, bukan id literal. | — |

---

## 14. Accessibility Issues

| Lokasi | Masalah |
|---|---|
| `ContactPage.tsx:74-76` | ~~Behance & LinkedIn `href="#"` + `preventDefault`~~ Resolved: link tanpa URL dirender sebagai teks, bukan `<a href="#">` — `SocialLink.tsx:5-9` merender `<a href>` native (focusable) atau `<span>` bila URL kosong. |
| `ProjectList.tsx`, `Projects.tsx:108,122` | Kartu `.is-thumb` sudah focusable sebagai `<a>`; `href="#"` tetap tidak deskriptif bagi screen reader. |
| `IntroTyped.tsx` | `.typed2` element tidak punya `aria-live` region untuk screen reader |

---

## 15. Refactoring Rules & Standards

1. **Stdlib & Native First**: Utamakan native CSS, HTML5, dan JS stdlib. Jangan tambah dependency baru jika bisa diselesaikan dalam <20 baris kode.
2. **Zero Breaking Changes**: Semua refactoring tidak boleh mengubah UI/UX, routing hash, atau alur data tersimpan di localStorage.
3. **No Unused Code**: Hapus komponen/util yang mati setelah refactoring (misal `WorkList.tsx`). Jangan tinggalkan file mati "untuk nanti".
4. **DRY TSX**:
   - Gunakan utility class CSS untuk inline-style berulang.
   - Extract helper function untuk event handler identik (`onKeyDown` Enter/Space, `onClick` preventDefault).
   - Gunakan komponen shared untuk JSX block yang identik 2+ tempat (misal `NotFoundView`, `WlMedia`).
5. **DRY CSS**:
   - Gunakan CSS variable / utility class untuk deklarasi 3+ property berulang (`object-fit: cover`, `line-clamp`, `inset: 0`).
   - Group selector identik daripada menulis ulang property set yang sama persis.
6. **Type Safety**: Jaga `tsc` 0 errors. Gunakan `strict` mode tanpa `any` liar.
7. **Single Source of Truth**:
   - Data kontak (email, phone, social) harus dari `data.copy.footer` atau i18n, tidak boleh hardcoded.
   - Text label UI harus dari i18n (`t.*`), tidak boleh hardcoded string bahasa Indonesia di TSX.

---

## 16. TODO Task Refactoring

### Phase 1: High Priority / Dead Code & Cleanup
- [x] Hapus `src/components/pages/WorkList.tsx` (dead code, 211 baris)
- [x] Hapus prop `containerClass` yang tidak terpakai di `PageHeader.tsx`
- [ ] Pindahkan `seed.ts` (2599 baris) dari bundle JS ke `public/seed.json` + lazy fetch
- [x] Hapus token/class mati di `src/styles/tokens.css` (`--radius-*`, `--reveal-ease`, `.t-muted`, `.t-pink`, `.t-ink`, `--w-a12`, `--w-a55`, `--fs-hero-tab`, `--fs-hero-mob`)
- [x] Hapus `reset()` + seluruh persistensi localStorage portfolio (`load/save/mergePortfolio` sudah tidak ada; state selalu dari seed)

### Phase 2: TSX Duplication & Refactoring
- [x] Buat helper `handleCardKey(onOpen)` untuk menggantikan 6 pasang `onKeyDown` Enter/Space di `ProjectContent`, `ProjectList`, `JournalPage`, `ServicesPage`
- [x] Buat helper `preventNav(fn)` untuk menggantikan 30+ pasang `onClick={(e) => { e.preventDefault(); fn(); }}`
- [x] Buat komponen `<WlMedia thumb={...} title={...} type={...} />` untuk blok media identik di `ProjectList` & `ServicesPage` (varian `pl-row-media`/placeholder di `ProjectContent` sengaja dibiarkan karena markup beda)
- [x] Buat komponen `<NotFoundView back={back} onBack={onBack} />` untuk menyatukan halaman 404/not-found di `CaseDetail.tsx` & `ProjectContent.tsx`
- [x] Gabung panggilan ganda `usePortfolio()` dalam satu file pada `ProjectList`, `ServicesPage`, `JournalPage`, `ProjectContent` (props ke kartu)
- [x] Ganti `typed.js` dependency (~10KB) dengan vanilla typewriter helper (~20 baris) di `IntroTyped.tsx` & `usePreloader.ts`

### Phase 3: CSS Deduplication & Restructuring
- [x] Buat utility class `.img-fill` di `tokens.css` untuk menggantikan 7 deklarasi `width:100%; height:100%; object-fit:cover`
- [x] Buat utility class `.abs-fill` di `tokens.css` untuk menggantikan 8 deklarasi `position:absolute; inset:0` *(dihapus lagi karena tidak pernah dipakai — CSS mati)*
- [x] Buat utility class `.line-clamp-2` di `tokens.css` untuk `.wl-desc` & `.j-excerpt` *(dihapus lagi karena tidak pernah dipakai — komponen memakai deklarasi penuh)*
- [x] Gabungkan selector identik `.upnext-label` & `.services-pillar .upnext-label` di `views.css`
- [x] Hapus `.about-page-add .upnext-card` yang 100% duplikat dari `.upnext-card` di `views.css`
- [x] Gabungkan selector `.case-img img` & `.case-img2 img` di `page.css`
- [x] Ganti inline styles berulang di TSX dengan CSS classes:
  - `.wl-row` untuk `{ display:'flex', gap:'1rem', flexWrap:'wrap', width:'100%' }` (4×: About, Journal×2, Services — karena `Pillars.tsx` sudah dihapus)
  - `.wl-pair-input` untuk `{ flex:1, minWidth:'40%' }` (10× input → `wl-input wl-pair-input`)
  - `.auto-grid` untuk grid auto-fit edit panel di `Footer.tsx` (3×)
- [x] Tokenisasi CSS: radius (`--r-sm/md/lg/pill/full`), white-on-dark opacity (`--w-a05..a90`, 27 pemakaian), fluid type/spacing duplikat (`--fs-hero-tab`, `--fs-hero-mob`, `--sp-cta`)
- [x] Hapus dead CSS: `.services-pillars*`, `.journal-page-list`, `.case-img2*`, `.typed-cursor` (+`@keyframes blinkc`), `.pd-media--fit` — 14 selector
- [x] Rapikan skala breakpoint: portfolio.css `720px` → `767px` (selaras AGENT.md), gabung blok media duplikat, tambah legend skala per-file
- [ ] Pecah `page.css` (1845 baris) menjadi 5 file terpisah: `navbar.css`, `footer.css`, `case.css`, `home-sections.css`, `preloader.css`

### Phase 4: Bug Fixes & i18n / Accessibility
- [x] Simpan bahasa aktif (`lang`) ke `localStorage['nsrl.lang']` agar tidak reset ke `'id'` saat refresh
- [x] Pindahkan data kontak hardcoded ke store: `footer.urls.{instagram,behance,linkedin}` + link WhatsApp diturunkan dari `footer.phone`; Behance/LinkedIn tanpa URL tampil sebagai teks (bukan link mati); URL bisa diisi via panel edit Footer
- [x] Internasionalkan `aria-label` di `CaseVideoPlayer.tsx` (ubah string hardcoded Indonesia ke `t.case.*`)
- [x] Perbaiki label duplikat `ctaTitleLabel` pada field `loadMore` di `JournalPage.tsx:133`
- [x] Perbaiki non-null assertion di `useNavigation.ts:14`

### Phase 5: Pembersihan fitur & dead code
- [x] Hapus tombol Copy/Import JSON dari `EditBar.tsx` (full stack: handler, state `copied`/`importResult`, `copyJson`/`importJson`/`copied` dari `PortfolioContext.tsx`, 5 key i18n `copyJson/copied/import/importOk/importFail` di EN & ID). Single backup-path yang tersisa: `reset()` + autosave localStorage.
- [x] Hapus `src/components/home/Pillars.tsx` (komponen home "My Approach / Join-us" — dead, tidak pernah di-render). Data `data.home.pillars.{title,body,joinTitle,joinBody}` **tetap dipakai** oleh kartu `.about-page-add` di `AboutPage.tsx`.
- [x] Buang `PillarsCopy.readMore` (hanya dipakai komponen yang dihapus) dari type, default data, migrasi `portfolio.ts`, dan key i18n `t.pillars.readMore` (EN & ID).
- [x] Hapus dead CSS di `page.css`: `.is-home__additional`, `.bg-wwd-grey`, `.add-card*` termasuk bloknya di media query 1024px & 767px.

### Phase 6: Audit efisiensi Sep 2026
- [x] Hapus `SEED_WORKS` flat (duplikat 140 entri) — sisakan nested `au-1..au-140`; alias angka→`au-` di `ProjectDetail.tsx` untuk link lama
- [x] Hapus sistem report/bug-note full stack (`reports.ts`, `ReportNote`, 16 pemakaian, i18n, CSS, key localStorage dibersihkan saat start)
- [x] Hapus i18n keys mati (±20: `portfolio.edit/done/reset/add/empty`, `case.nextProject/prevProject/tag*`, `case*Label`, `aboutPage.join*`, `projectsData.project-4`, dll)
- [x] Hapus CSS mati (`.editbar*`, `.pl-group-*`, `.next-proj*`, `.case-excerpt`, `.footer-copy/legal`)
- [x] Hapus 4 store action flat-works, `ProjectsCopy.placeholderCards`, prop `onClick` FoldCTA, `IMG project-4/logoAnimasi`, `isTransitioning`
- [x] Hapus 54 file orphan (53 thumbs lama + `60--GajianSale.mp4` duplikat)
- [x] Model 4 kolom per video + list: Daily Konten (26) · Promo Konten (71) · Edukasi incl. Testimoni (22) · Clipping (21); kategori performa, campaign (11), jenis; judul pendek; badge di kartu/detail
- [x] Unifikasi `joinBody` ke `t.pillars.joinBody`; wiring `handleCardKey`/`preventNav` lanjutan

### Phase 7: History API Routing & Canvas Video Fix (Sep 2026)
- [x] Migrasi dari hash routing (`#/work`) ke History API routing (`/work`) via `src/hooks/useRouting.ts`
- [x] Tambah `public/_redirects` untuk Cloudflare Pages SPA fallback (`/* /index.html 200`)
- [x] Kompresi video `videos/aura-secret/11.mp4` dari 27MB ke 14MB (sesuai limit 25MB Cloudflare Pages)
- [x] Seed data 4 services di `src/data/seed.ts` + kelengkapan deskripsi/tahun di 73 works project lain
- [x] Fix canvas video non-standard (1:1 square, 4:3, 5:4, ultrawide) di `src/utils/media.ts` via probe 3-orientasi (`portrait`, `landscape`, `square`), layout `.cp-block-s` & `.article-s`, serta letterbox `fit="contain"` mencegah video terpotong

### Phase 8: Adversarial UX Review (Okt 2026)
Laporan lengkap + 10 ticket: `UX-REVIEW.md` (persona "Bu Tuti", rant, filter pragmatism RED/YELLOW/WHITE/GREEN).
Metode: audit kode + HTTP check — tanpa browser tool, jadi **tanpa screenshot**.

- [x] **T1** Share link tanpa preview: meta `og:*`/`twitter:*` di `index.html` + hook `src/hooks/useSeo.ts` (`document.title` per route, brand diambil dari `<title>` index.html; hook ini kemudian diperluas jadi pemilik seluruh permukaan SEO — lihat §20)
- [x] **T2** Tombol hubungi tak terlihat: CTA navbar tidak lagi di-hide ≤1024px (`page.css` blok 1024, padding diperkecil); `ProjectContent` dapat prop `onNavContact` + render `<PageCta>` setelah feed. `/work` sudah punya `.pl-cta` (`ProjectList.tsx:153-166`) — tidak diubah
- [ ] **T3** Halaman kategori render semua video: `ProjectContent.tsx:117` melewati `limit` saat `projectCategory` aktif (Promo Konten = 72 video). Tombol "Muat lagi" sudah ada di `:198-202`
- [ ] **T4** `LanguageToggle` = `<span>`/`<b>` tanpa `role`/`tabIndex`/keyboard (`LanguageToggle.tsx:7-15`, 3 instance, 13px)
- [ ] **T5** Tidak ada `:focus-visible` untuk nav/button/field; `portfolio.css:258` `outline: none` pada input edit
- [ ] **T6** Mobile menu tidak mengunci fokus (tanpa `inert`/`aria-modal`/focus trap; `#menuBar` z-index 320 di atas overlay 300)
- [ ] **T7** Skala teks minimum 10px (`base.css:132`, `page.css:980`) dan label edit 7.2px (`portfolio.css:236`)
- [ ] **T8** Teks hasil edit hilang saat refresh + `?edit=1` dibuang router (`useRouting.ts:185,208`) — **butuh keputusan produk** (persistensi vs peringatan)
- [ ] **T9** Klik pertama `FoldCTA` tidak bereaksi (`FoldCTA.tsx:49-56` capture `preventDefault`)
- [ ] **T10** Embed TikTok/Drive gagal → layar kosong, tanpa fallback (`CategoryFeed.tsx:54-61`)

Temuan yang **ditolak** setelah verifikasi kode (jangan diubah jadi tiket): `html lang` sudah sinkron
(`LanguageContext.tsx:24,31`), scrub/seek mobile sudah ada & touch-safe (`case-player.css:339-359`),
anchor `#about`/`#services` home-only memang by design (`App.tsx:151`).

---

## 17. Flagship / Studi Kasus

### 17.1 Apa yang dirender
`ProjectFlagships` (src/components/pages/ProjectFlagships.tsx) di-mount di
dalam halaman proyek (ProjectContent.tsx), bukan di home. Setiap flagship work
dirender sebagai `CaseModuleCard` dengan label `t.flagship.label`, judul work,
blok Problem/Goal/Solution/Result dari `CaseNarrative`, dan kicker
`formatWorkKicker(work)`. `CaseNarrative` juga masih dipakai di setiap kartu reel
CategoryFeed.tsx:115.

Lama: `FlagshipSection` (src/components/common/FlagshipSection.tsx) pernah
di-mount di home di App.tsx antara <Projects> dan <Services>. Komponen itu
dihapus saat flagship dipindah ke halaman proyek.

### 17.2 Syarat tampil
isFlagship(w) di src/data/portfolio.ts mensyaratkan keempat field
problem, goal, solution, result terisi. Sebagian terisi = tidak tampil.

### 17.3 Status saat ini (diverifikasi 2026-09-28)
0 dari works punya satu pun dari keempat field, jadi ProjectFlagships selalu
return null dan CaseNarrative selalu return null. Jalur render flagship sudah
diverifikasi manual (semuai field diisi sementara di seed au-1, lalu
dikembalikan): 1 section `.project-flagships` berisi 1 `.pcm` dengan label
"studi kasus", judul work, 4 baris narrative, dan kicker
"Edukasi · Talking Head · Winning Content · 2025-08-28". Komponen, gate
isFlagship, dan 7 key i18n (t.flagship.* serta t.case.problem/goal/solution/result)
sengaja dipertahankan sebagai fitur yang belum diisi datanya.

### 17.4 Kenapa tidak bisa diisi dari UI
1. Panel edit work di ProjectContent.tsx:40-50 hanya membuka lima field —
   title, category, thumb, src, url (baris 41-45) plus tombol Remove —
   tidak ada field problem/goal/solution/result.
2. State portfolio tidak persisten, apa pun yang diketik di ?edit=1 hilang
   saat reload.

### 17.5 Cara mengaktifkan (manual, di src/data/seed.ts)
1. 140 works aura-secret adalah object literal eksplisit
   (id: "au-1" .. "au-140", baris 96-2476). Tambahkan keempat field string
   pada object yang dipilih; section langsung muncul tanpa ubah kode lain.
2. Works yang dibuat lewat buildVideoWorks / buildImageWorks
   (seed.ts:26-32, memanggil buildWorks di baris 12-24) TIDAK bisa
   membawa keempat field: builder hanya menghasilkan
   id/category/title/description/process/type/year/src/thumb. Untuk memakai
   work dari logo-animasi, motion-graphic, atau personal-account, perlu
   lebih dulu menambah keempat field ke argumen meta buildWorks
   (saat ini { year?, description? }) atau mengubah work itu menjadi
   object literal.
3. Isi minimal 3 works agar section layak tampil di halaman proyek.
Label keempat baris diambil dari t.case.problem/goal/solution/result
(translations.ts:120-123 EN, 443-446 ID).

---

## 18. Case Module Card (pola studionaam /projects/<slug>/)

### 18.1 Komponen
`src/components/pages/CaseModuleCard.tsx` — satu kartu modul case study.
Anatomi mengikuti studionaam: kicker + garis horizontal full-width → dua kolom
(judul kiri, paragraf kanan) → media full-bleed → tombol panah bulat.

```tsx
<CaseModuleCard
  label="Kategori"          // h6 uppercase muted di atas garis
  title="Daily Konten"      // kolom kiri (30vw)
  body={<p>…</p>}          // kolom kanan (30vw)
  meta="27 video"           // baris kecil muted di bawah body
  thumb="/thumbs/…"         // media 16:9 full-bleed
  cta="Lihat proyek"        // aria-label tombol panah bulat
  index={0}                // untuk data-delay rfade
  onOpen={() => …}         // seluruh kartu adalah <a>
/>
```

### 18.2 CSS
Prefix `pcm-*` di `src/styles/portfolio.css` (blok terakhir file). Token yang
dipakai: `--ink`, `--muted`, `--line`, `--grey`, `--paper`, `--r-full`,
`--outCubic`. `.pcm-title`/`.pcm-body` = `30vw` masing-masing; di ≤1024px
keduanya jadi `100%` dan `.pcm-split` jadi kolom.

Hover: garis hairline berubah `--line` → `--ink`, disc tombol panah
`scale(0)` → `scale(1)`, chevron berubah ke `--paper`, media `scale(1.03)`.

### 18.3 Dipakai di
1. ProjectContent.tsx — blok kategori (menggantikan kartu `.pl-row` lama yang
   overlap hitam). Kartu lama masih dipakai ProjectList.tsx untuk halaman
   /work dan WorkCard untuk mode edit; jangan dihapus.
2. ProjectFlagships.tsx — blok flagship (§17).

Interaksi: seluruh `.pcm` adalah link (satu target klik), sesuai keputusan
user. Label kategori diambil dari `projectCategories(project)`, deskripsi dari
`CAMPAIGN_DESCS[c]`, jumlah dari `countFor(c)`, gambar dari `thumbFor(c)`.

---

## 19. Project Showcase (Show Best Work per kategori)

### 19.1 Komponen
- `src/components/pages/ProjectShowcase.tsx` — satu blok per kategori.
- `src/components/pages/ShowcasePlayer.tsx` — player featured besar 9:16.

Keduanya sengaja berbeda dari `CaseVideoPlayer`: player showcase tidak punya
HUD, seek bar, maupun curtain scroll. Cuma `<video>` + play circle + caption
di samping. Blok hanya muncul kalau kategori punya entri di
`CATEGORY_SHOWCASE`, jadi project lain tidak terpengaruh.

### 19.2 Anatomi blok (mengikuti modul studionaam)
Struktur yang diukur dari DOM `studionaam.com/projects/noorderhoofd/`:
hero → intro 2 kolom → modul → next project → footer CTA. Polanya satu,
`h6 kicker → h3 heading → prosa → media`.

Blok showcase kita:
1. `h6.psc-kicker` — nama kategori (12px, `#7c7c7c`, uppercase)
2. `psc-rule` — hairline full-width
3. `h3.psc-title` — `CATEGORY_SHOWCASE[c].heading`
4. `psc-intro` — deskripsi singkat kategori
5. `ShowcasePlayer` — player 9:16 besar + caption (jenis / judul / views)
6. `psc-result` — deskripsi hasil
7. `psc-cta` — ArrowLink "Lihat lainnya · <kategori>"

### 19.3 Intro halaman proyek (`.pd-intro`)
Meniru `.font-intro` studionaam: satu kolom prosa rata kiri, tanpa label.
Nilai diukur dari referensi @1440px: gutter `10vw`, lebar prosa `42.5vw`/
`612px`, `font-size: clamp(1.6rem, 1.53vw, 2rem)` (20px), `line-height: 1.5`
(30px), `letter-spacing: -0.1px`, `color: rgba(39, 39, 39, .5)`.
Label "Deskripsi" yang lama sudah dihapus. Kolom kanan (daftar "Services")
 versi daftar kategori yang sempat dicoba sudah dibuang juga — pemanggilnya
 menolak. Di bawah 1024px prosa jadi full-width.

### 19.4 Data video: satu video terbaik per kategori
`bestOf()` memilih work dengan `views` tertinggi di kategori itu (fallback ke
work pertama). au-65 (Branding) dan au-1 (Daily Konten) adalah contoh yang
dipakai user saat brief. Untuk memaksa video tertentu sementara, ubah
`bestOf()` atau seed `views`-nya.

### 19.5 Copy per kategori
`CATEGORY_SHOWCASE` di `src/data/seed.ts:43-67` —
`Record<string, { heading, intro, result }>`, diisi teks contoh dari user, diedit
manual. Kategori tanpa entri melewati blok (filter di ProjectShowcase).

### 19.6 Tombol
`ArrowLink` dengan `extraClass="btn-a"` — underline + panah `icn-right`,
identik CTA hero home. Label `${t.work.viewOthers} · <kategori>`. Navigasi
memakai `onSelectCategory(kategori)` → route `/work/<project>/<kategori>`.

### 19.7 Posisi di halaman
`ProjectContent.tsx` urutan: `PageHeader` → `.pd-intro` → `ProjectShowcase` →
`ProjectFlagships` → `WlAddBar`. Kartu kategori `.pcm` (§18) sudah DIHAPUS dari
halaman proyek karena duplikat showcase — navigasi kategori sekarang hanya
lewat tombol `psc-cta`. `.pcm` masih dipakai `CaseModuleCard` di
`ProjectFlagships`, jadi komponennya belum dihapus. Company desc (`companyDesc`)
hanya tampil di root proyek (`!projectCategory`) — tidak ikut ke feed kategori.

---

## 20. SEO (P0 — selesai)

Target: `https://nsrl.web.id` (host apex, tanpa `www`). Kata kunci utama yang
dikejar: intent buyer (`jasa edit video tiktok`, `jasa konten harian`, `jasa
clipping video`, `video promo diskon`, `broll produk`, `jasa edit testimoni`,
`jasa explainer video`) + nama sendiri (`nasrul maulana`, `lizier`,
`lizier motion`, `lionel netzyr`). `video editor` sengaja tidak dikejar
sendiri — sangat kompetitif.

### 20.1 File baru
| File | Fungsi |
|---|---|
| `public/robots.txt` | allow all + 2 baris `Sitemap:` absolut |
| `tools/load-seed.mjs` | baca `src/data/seed.ts` via bundling esbuild → dipakai semua skrip build |
| `tools/generate_sitemaps.mjs` | tulis `public/sitemap.xml` + `public/video-sitemap.xml` |
| `tools/thumbnails.mjs` | `.webp` → `.jpg` (wajib untuk `video:thumbnail_loc`) + poster frame dari mp4 untuk work tanpa thumbnail |
| `tools/video-durations.mjs` | cache durasi mp4 dari ffprobe → `data/video-durations.json` |
| `tools/verify-seo.mjs` | 36 pemeriksaan kontrak statis (dijalankan `npm run seo:check`) |
| `tools/seo-node.mjs` | muat `src/lib/seo-head.ts` + `seedPortfolioData()` ke Node (entry di-bundle esbuild) |
| `tools/prerender.mjs` | tulis 1 file HTML per route + `404.html` (dijalankan `postbuild`) |
| `src/data/video-durations.json` | cache 185 durasi (detik) |
| `src/data/thumb-manifest.json` | peta `project/work` → path `.jpg` (213 work) |

Npm script: `seo` (juga jalan sebagai `prebuild`), `seo:check`, `thumbs`,
`durations`.

### 20.2 Output
- `public/sitemap.xml` — **236 URL**: 1 home, `/work`, 5 layanan, 3 statis,
  4 project, 9 kategori, 213 halaman video. Semua `lastmod` dari `date` work.
- `public/video-sitemap.xml` — **185 `<video:video>`**. 28 work gambar
  (`ld-*`) tidak ikut karena bukan video; mereka dapat `ImageObject` di JSON-LD.
- Thumbnail: 168 hasil konversi `.webp`→`.jpg` + 45 poster frame dari mp4
  (`public/thumbs-jpg/`, 19 MB). Thumbnail tampilan tetap `.webp`.

### 20.3 JSON-LD (`useSeo.ts`, satu `<script id="nsrl-jsonld">` per route)
`Person` (nama, `alternateName` termasuk ejaan typo + Lizier/Lizier Motion/
lionel netzyr, `jobTitle`, `sameAs` ke TikTok `@lionel_netzyr`, `@lizier_`,
`lizier.pages.dev`, `areaServed`, `knowsAbout`), `WebSite`, `WebPage`,
`BreadcrumbList`, plus per route: `CollectionPage`+`ItemList` (project &
kategori), `VideoObject` (halaman video), `ImageObject` (work gambar),
`Service`, `AboutPage`, `ContactPage`.

Penting: URL `/work/video/<id>` tidak membawa id project, jadi `VideoObject`
menentukan project pemilik lewat `works.some(...)` — tanpa itu, halaman yang
dibuka langsung dari sitemap kehilangan structured data.

### 20.4 Copy yang diubah
- `index.html`: title → `Nasrul Maulana — Video Editor TikTok, Reels & Konten
  Harian`; description baru; `og:url`, `twitter:url`, `og:locale`, `og:image:alt`,
  `<link rel="canonical">`, `meta robots` (index, follow, max-image-preview:large,
  max-video-preview:-1).
- 4 `SEED_SERVICES`: judul → `Jasa Edit Video TikTok & Reels`, `Jasa Motion
  Graphic & Explainer Video`, `Color Grading & Sound Design`, `Produksi &
  Strategi Konten Harian`; deskripsi disesuaikan.
- 4 kategori work (dipakai sebagai segmen URL + kunci map `CAMPAIGN_DESCS` dan
  `CATEGORY_SHOWCASE`):
  - `Daily Konten` → `Konten Harian: Edukasi & Testimoni` (campaign: Edukasi, Branding, Testimoni)
  - `Promo Konten` → `Video Promo & Diskon` (Diskon Akhir Bulan, 10.10, 11.11, Ambyar, Weekly Sale)
  - `Branding` → `B-Roll Produk & Branding` (ternyata isinya B-Roll Produk, rata-rata 1,24 juta views — kata "B-Roll" sebelumnya tidak ada sama sekali di situs)
  - `Clipping` → `Clipping Video Viral` (rata-rata 587 ribu views)
- `project "aura-secret"` → judulnya tetap `Aura Secret` (draft SEO pernah
  proposes `Studi Kasus Aura Secret — 140 konten TikTok untuk brand parfum` dan
  **ditolak**: nama project apa adanya, jangan dibuat panjang).
- `view_count` di video sitemap memakai `views` asli (tertinggi 1.545.131).

### 20.5 Yang belum dikerjakan
- ~~Soft-404~~ → selesai di P1 (lihat §21).
- ~~`www → apex` redirect~~ → selesai 2026-10-04: **Single Redirects**
  (`http_request_dynamic_redirect`, `http.host eq "www.nsrl.web.id"` →
  `concat("https://nsrl.web.id", http.request.uri.path)`, 301, preserve query
  string). Token API tidak punya izin Zone Rulesets, jadi dibuat lewat dashboard.
- P2: R2/CDN + cache video 1 tahun. P3: YouTube channel, Google Business
  Profile, backlink.

### 20.6 Verifikasi
```bash
npm run build && npm run seo:check
curl -sI https://nsrl.web.id/robots.txt        # harus text/plain, bukan HTML
curl -sI https://nsrl.web.id/sitemap.xml       # 236 <url>
curl -sI https://nsrl.web.id/video-sitemap.xml # 185 <video:video>
```
Lalu submit kedua sitemap di Google Search Console.

## 21. Prerender + 404 asli (P1 — selesai)

### 21.1 Kenapa perlu
Cloudflare Pages menganggap proyek sebagai SPA **kalau tidak ada
`404.html` di root**, lalu answering *path apa pun* dengan `index.html` dan
status **200**. Itu pola soft-404: satu halaman asli bisa terindeks jadi ribuan
URL sampah. `public/_redirects` yang berisi `/* /index.html 200` melakukan hal
sama dari sisi lain — sekarang file itu **dihapus**.

### 21.2 Cara kerja
| Piece | Peran |
|---|---|
| `src/lib/seo-head.ts` | payload SEO per route (**pure**, tanpa DOM/React): title, description, canonical, OG, robots, JSON-LD, `notFound` |
| `src/hooks/useSeo.ts` | jadi tipis: memanggil `buildHead()` lalu menulis hasilnya ke `document` |
| `tools/seo-node.mjs` | mem-bundle `seo-head.ts` + `seedPortfolioData()` ke Node lewat esbuild (stdin entry) |
| `tools/prerender.mjs` | `postbuild`: tulis 1 HTML per route dari shell `dist/index.html` + `404.html` |
| `tools/generate_sitemaps.mjs` | memakai `listSeoRoutes()` yang sama → sitemap dan file tidak mungkin berbeda |
| `useRouting.ts` | path tak dikenal → route `notfound` (URL **tidak** ditulis ulang ke `/`) |
| `ViewName` | tambah `'notfound'` |

Prinsip: `buildHead()` hanya ada satu implementasi. Kalau head diprerender
disalin terpisah dari yang dipakai browser, 236 canonical akan pelan-pelan
berbeda dengan sitemap.

### 21.3 Bentuk file
- `dist/<path>.html` — Pages menyajikan `/about` dari `about.html` **tanpa
  redirect**. Folder `index.html` akan di-redirect ke trailing slash, jadi tidak
  dipakai.
- Nama yang perlu percent-encoding (kategori seperti `B-Roll Produk & Branding`)
  ditulis **dua kali**: bentuk encoded `%20` dan bentuk decoded. Pages tidak
  terdokumentasi men-decoded sebelum pencocokan, jadi keduanya ditulis agar
  aman.
- `dist/404.html` — `noindex, follow`, canonical menunjuk `/404.html`, dan SPA
  yang boot di dalamnya menampilkan `NotFoundView` (kode `404` + pesan).
- `dist/index.html` — kepala home + blok `<noscript>` (h1, deskripsi, link).

### 21.4 Routing 404 di sisi klien
`parsePath()` mengembalikan `null` → `applyState({ view: 'notfound' })`.
Sebelumnya fallback ke `home` dan URL ditulis ulang ke `/` — itulah yang
membuat Google melihat 200 untuk halaman yang tidak ada. Route yang *ada* tapi
subjeknya hilang (id project/work/kategori tidak dikenal) tetap tampil
`NotFoundView` di dalam komponen, dan `buildHead()` menandai `noindex`.

### 21.5 Verifikasi
```bash
npm run build          # tsc + vite build + postbuild prerender
npm run seo:check      # 36 pemeriksaan
```
`seo:check --dist` 추가로 memastikan: setiap route punya file HTML, canonical
file cocok dengan path-nya, tiap file punya JSON-LD, route nyata tetap
indexable, `404.html` ada dan `noindex`, tidak ada `_redirects`, dan
`og:image:width` hanya muncul pada gambar hero.

Uji status (server lokal yang meniru aturan Pages, `wrangler pages dev` tidak
jalan di Termux karena workerd butuh virtual address space besar):
```
/                                   200
/work/video/au-1                    200
/work/aura-secret/B-Roll%20Produk%20%26%20Branding   200
/zzz-ngawur-999                     404
/work/aura-secret/Kategori%20Ngawur 404
```
Semua 236 URL di sitemap diuji 200. Setelah deploy, cek juga
`curl -sI https://nsrl.web.id/zzz-ngawur-999` → harus `404`.
