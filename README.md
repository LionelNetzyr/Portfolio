# Portfolio

Personal portfolio site — React + Vite + TypeScript. Video portfolio for a
TikTok/Reels video editor & motion designer: home, work detail (editorial
layout), services, about, journal, and contact.

> Repository ini **kode saja**. Aset media (gambar/foto/video) tidak disertakan —
> `public/videos/`, `public/thumbs/`, `public/assets/` dan `dist/` di-*ignore*.

## Requirements

- Node.js 18+ (dites di Node 22)
- npm

## Setup

```bash
npm install
npm run dev        # dev server → http://localhost:5173
```

## Scripts

| Script | Fungsi |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | `tsc` + `vite build` → `dist/` (termasuk prerender) |
| `npm run preview` | Pratinjau hasil build |
| `npm run seo` | Regenerate `sitemap.xml` + `video-sitemap.xml` |
| `npm run seo:check` | Verifikasi SEO pada `dist/` |
| `npm run prerender` | Prerender route → HTML statis |
| `npm run thumbs` | Generate thumbnail |
| `npm run durations` | Generate durasi video |

## Struktur

```
src/
  components/      # UI (home, pages, detail, layout, common, editing)
  data/            # seed portfolio, themes, images, manifest
  hooks/           # routing, media probe, scroll reveal, seo, dsb
  i18n/            # copy ID/EN
  styles/          # tokens, base, page, portfolio, project-editorial, ...
  utils/           # media, events, categories, scroll
tools/             # skrip build: sitemap, prerender, verify-seo, thumbnails
functions/         # Cloudflare Pages middleware
public/            # file statis (fonts, robots.txt, _headers)
```

## Catatan

- Konten portfolio dimuat dari `src/data/seed.ts` (bisa diedit lewat UI editing).
- Layout editorial `/work/<id>` diatur di `src/components/pages/ProjectEditorial.tsx`
  dan `src/styles/project-editorial.css` (geometri per device dari kanvas mengacu
  breakpoint 479 / 767 / 1024 / 1280 / 1600).