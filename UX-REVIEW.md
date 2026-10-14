# UX-REVIEW — Adversarial UX Test (Portofolio)

Tanggal: 2026-10-02 · Target: `http://localhost:5173/` · Metode: audit kode + HTTP check.

> **Batasan:** tidak ada browser tool di sesi ini dan `chromium-browser` di Termux hanya stub
> (`requires the chromium snap`), sehingga **tidak ada screenshot**. Semua temuan di bawah
> diverifikasi dari kode (`file:line`) dan HTTP check (vite 200, `/assets/profile.webp` 200,
> font CDN 200). Klaim yang tidak bisa dibuktikan kode **tidak** masuk ticket.

---

## 1. Persona

**Bu Tuti Handayani, 54** — admin marketing "Mawar Sportif" (brand kaos & sporty lokal, 3 orang).
Tools-nya hanya WhatsApp + Facebook. HP Android lama (RAM 3GB), kuota data 40GB/bulan.

- **Tugas tunggal:** dari link yang dikirim teman → lihat bukti kerja → hubungi editor untuk promo 30 detik.
- **Berhenti kalau:** teks kecil abu-abu, ikon tanpa arti, link di WhatsApp tidak ada preview,
  HP panas/nyelep, atau diminta "daftar dulu".
- **Cara bicara:** pendek, menghakimi, banyak *"tsk"* dan *"ya sudahlah"*.

Click countugas inti: buka link → hamburger → Work → project → kategori → swipe → video → "Hubungi"
= **±7 tap**. Aturan pragmatism: >5 tap = RED.

---

## 2. Rant (in character)

**"Bu Tuti's Review of Portofolio Nasrul"**

Overall: **Maybe.** Saya sampai chat dia, tapi capek.

**THE GOOD (grudging):**
- Ada videonya, dan kelihatan seperti editor beneran. Itu intinya.
- Tombol WhatsApp di footer memang ada. Saya bertahan karena itu.

**THE UGLY (showstopper):**
1. "Kak, link-nya di WhatsApp itu polos banget. Judul doang, nggak ada gambar, nggak ada cuplikan.
   Kayak orang dagang=share jualan kosong. Saya screenshot buat internal, tapi kalau
   share ke group client langsung kelihatan se advertisement random."
2. "Nggak ada tombol 'Hubungi' yang kelihatan. Di HP, tombol pink di navbar ilang. Saya harus scroll
   ke footer atau buka menu — which is it?! Saya mau lihat satu video, jangan suruh saya cari-cari tombol."

**THE BAD:**
3. "Masuk 'Promo Konten' = HP saya panas. 72 video langsung nyala. 4G mati, HP ngehang, saya tutup browser."
4. "'en / id' kecil sekali dan bukan tombol. Saya pakai keyboard sekali — ngapain, pencet Tab — langsung
   ke mana-mana. Saya cuma pake HP jadi ya sudah, tapi 10px itu... 10px buat apa, buat zoom."
5. "Semua tulisan kecil warna abu-abu. Judul kecil-kecil, metadata video kecil, nomornya. Saya 54,
   mata saya bukan 54 anymore."
6. "Klik pertama di 'lihat lebih banyak' = nggak terjadi. Saya klik, cursor berubah? nggak. Klik lagi
   baru masuk. Ini quê? broken."
7. "Pas buka menu di HP, fokusnya kabur. Saya tekan Tab, focus went somewhere I couldn't see."
8. "Setiap halaman judulnya sama. Saya 5 halaman, tab-nya sama aja. Saya jadi kehilangan orientasi."

**SPECIFIC:**
1. `/` — "Preloadernya kayak nunggu lift. Saya mau kerja, bukan nonton animasi." (1× per sesi)
2. `/work` — "Klik project, masuk, klik 'Promo Konten'... di mana tombol WA? Saya harus tahu koordinat footer."
3. `/work/aura-secret/Promo Konten` — "72 video sekaligus? HP saya bukan server."
4. `/work/aura-secret/Promo Konten` — "Kontrol video nutup videonya terus tiap swipe."
5. `/` — "Bahasa di navbar mini, tapi 13px dan nggak kelihatan jelas."
6. Menu mobile — "Nggak tau saya lagi di halaman apa."
7. `/work/video/au-1` — "Yang ini bagus! Pink button-nya jelas. Jadi kenapa nggak ada di halaman-halaman sebelumnya?"
8. Share — "Kirim ke group boss: link doang. Nggak ada preview. Malu."

**VERDICT:** *"Karya-nya bagus, tapi bikin saya capek cari cara hubungi dia — dan kalau saya share, kelihatan se advertisement random."*

---

## 3. Pragmatism Filter

| # | Keluhan | Warna | Bukti |
|---|---|---|---|
| 1 | Link share tanpa preview | **RED** | `index.html:6-11` hanya `<title>`+`description`; tidak ada `og:*`/`twitter:*`; tidak ada `document.title` di `src/` |
| 2 | Tombol hubungi hilang di halaman dalam (≤1024px) | **RED** | `src/styles/page.css` blok 1024px: `.menu-right .button-background { display: none }`. `/work/<project>` & `/work/<project>/<kategori>` tidak punya CTA kontak sama sekali. ⚠️ `/work` **sudah** punya (`.pl-cta`, `src/components/pages/ProjectList.tsx:153-166`) — tidak ikut jadi temuan |
| 3 | 72 video sekaligus | **RED** | `src/components/pages/ProjectContent.tsx:117` — `projectCategory ? visibleWorks : visibleWorks.slice(0, limit)` → limit **dilewati** di halaman kategori; `src/components/pages/CategoryFeed.tsx:196-205` render semua item; `src/styles/case-player.css:576-597` grid 3 kolom ≥1024; `preload="metadata"` (`CategoryFeed.tsx:40`). Jumlah per kategori dari `src/data/seed.ts`: Promo Konten **72**, Daily Konten 27, Branding 24, Clipping 17 |
| 4 | Ganti bahasa bukan kontrol | **RED** | `src/components/layout/LanguageToggle.tsx:7-15` = `<span>`/`<b>` + `onClick`, tanpa `role`/`tabIndex`/`onKeyDown`/`aria-pressed`; 13px (`page.css:181`); render 3× (`Navbar.tsx:38`, `MobileMenu.tsx:22`, `Footer.tsx:124`) |
| 5 | Fokus keyboard tak terlihat | **RED** | `:focus-visible` hanya di `src/styles/case-player.css:129-130` dan `.pcm` (`src/styles/portfolio.css:916,931,946`); nav link/button/field tidak punya; `src/styles/portfolio.css:258` `outline: none` pada input edit |
| 6 | Menu mobile bocor fokus | **RED** | Tidak ada `inert`/`aria-modal`/focus trap di `src/components/layout/MobileMenu.tsx:14-24` & `src/hooks/useMenu.ts`; `#menuBar` z-index 320 di atas overlay 300 (`page.css:119` vs `page.css:251`) → Tab masuk konten di belakang layar. (Escape sudah benar, `useMenu.ts:48`) |
| 7 | Teks 10px / 7.2px | **RED** | `src/styles/base.css:132` `h6` clamp 10–13px + letter-spacing 2px; `src/styles/page.css:980` 10–12px `#727272`; label edit **7.2px** (`src/styles/portfolio.css:236`) |
| 8 | Teks hasil edit hilang saat refresh | **RED** (owner) | Tidak ada storage portfolio (satu-satunya write: `src/i18n/LanguageContext.tsx:26` `nsrl.lang`); `?edit=1` dibuang router di `src/hooks/useRouting.ts:185,208`. ⚠️ `DOCS.md` §13 #1 + `AGENT.md` §3.2 menyebut "seed-only" sebagai **keputusan** → perlu keputusan produk |
| 9 | Klik pertama "lihat lebih banyak" mati | **RED** | `src/components/editing/FoldCTA.tsx:49-56` capture-phase `preventDefault()` + `stopPropagation()` pada klik pertama |
| 10 | Embed TikTok/Drive gagal = layar kosong | **GREEN** | 140 ref `www.tiktok.com` di `src/data/seed.ts`; `<iframe>` tanpa fallback (`src/components/pages/CategoryFeed.tsx:54-61`, `src/components/detail/CaseDetailCanvas.tsx:75`) |
| 11 | Judul tiap halaman sama | **GREEN** (ikut T1) | Tidak ada `document.title` di seluruh `src/` |
| 12 | Kontrol video nutup video di HP | **WHITE** | Sudah ditangani benar: `@media (hover: hover)` guard auto-hide + `@media (pointer: coarse)` pointer-events (`src/styles/case-player.css:339-359`) |
| 13 | Preloader, warna, tidak ada search/login | **WHITE** | Noise/selera. Preloader hanya 1× per sesi (`src/App.tsx:46-54`) |
| 14 | `#about`/`#services` hanya jalan di home | **WHITE** | Bukan bug: section-nya memang hanya di-render di home (`src/App.tsx:151`); guard `src/App.tsx:111` konsisten |
| 15 | `lang` HTML tidak berubah | **WHITE** | Sudah benar: `src/i18n/LanguageContext.tsx:24,31` |
| 16 | Tidak bisa seek di mobile | **WHITE** | Sudah ada scrub bar + pointer handlers (`src/components/detail/CaseVideoPlayer.tsx:143-160,256-263`) |

---

## 4. Tickets

Tag: `ux-review`

### T1 — Share WhatsApp/Facebook = link polos · RED ✅ Selesai
- **Quote:** "Kirim ke group boss: link doang. Nggak ada preview. Malu."
- **Isu:** tidak ada `og:*`/`twitter:*`; `<title>` statis untuk semua route. Channel utama visitor
  (WhatsApp/Instagram) tidak menampilkan preview.
- **Fix (selesai):** meta `og:type/site_name/title/description/image(+width/height)` +
  `twitter:card/title/description/image` di `index.html`; hook baru `src/hooks/usePageTitle.ts`
  menulis `document.title` per route (`{label} — {title index.html}`), dipanggil dari `App.tsx`.
  ⚠️ `og:image` masih **path relatif** (`/assets/hero.png`) — ganti ke URL absolut begitu domain
  produksi tersedia.

### T2 — Tombol hubungi tidak terlihat di halaman project · RED ✅ Selesai
- **Quote:** "Di mana tombol WA? Saya harus tahu koordinat footer."
- **Isu:** CTA navbar di-hide ≤1024px; `/work/<project>` dan `/work/<project>/<kategori>` tidak punya
  CTA kontak sama sekali. `/work` sudah punya `.pl-cta` (`ProjectList.tsx:153-166`) sehingga tidak
  termasuk temuan.
- **Fix (selesai):** CTA navbar tidak lagi di-hide ≤1024 (padding dikecilkan, `page.css` blok 1024);
  `ProjectContent` menerima `onNavContact` dan merender `<PageCta>` yang sudah ada setelah feed.

### T3 — Halaman kategori memuat 72 video sekaligus · RED
- **Quote:** "72 video sekaligus? HP saya bukan server."
- **Isu:** `ProjectContent.tsx:117` melewati `limit` untuk `projectCategory`; semua item dirender
  (`CategoryFeed.tsx:196-205`), `preload="metadata"`, plus 72 dot button di mobile (`CategoryFeed.tsx:208-220`).
- **Fix:** terapkan `limit` juga untuk kategori (reset saat ganti kategori), `preload="none"` untuk
  item offscreen, ganti dots dengan indikator scroll-linked.

### T4 — Ganti bahasa tidak bisa dipakai keyboard/screen reader · RED
- **Quote:** "'en / id' kecil sekali dan bukan tombol."
- **Isu:** `<span>`/`<b>` dengan `onClick` saja; 3 instance; 13px.
- **Fix:** ubah ke `<button type="button" aria-pressed>` (atau `<select>`), target ≥44px, samakan
  dengan ukuran minimum T7.

### T5 — Tidak ada indikator fokus keyboard · RED
- **Quote:** "Saya tekan Tab, focus went somewhere I couldn't see."
- **Isu:** hanya player & kartu `.pcm` punya `:focus-visible`; input edit justru `outline: none`.
- **Fix:** satu aturan `:focus-visible` global (outline 2px + offset); hapus `outline: none`
  di `portfolio.css:258` (ganti dengan `:focus-visible`).

### T6 — Mobile menu tidak mengunci fokus · RED
- **Quote:** "Pas buka menu di HP, fokusnya kabur."
- **Isu:** tidak ada `inert`/`aria-modal`/focus trap; navbar `z-index` di atas overlay.
- **Fix:** `inert` pada `<main>` + footer saat menu terbuka, focus trap, `aria-controls`/`aria-modal`,
  return focus ke tombol menu saat ditutup. (Escape sudah benar.)

### T7 — Skala teks minimum 10px · RED
- **Quote:** "10px buat apa, buat zoom."
- **Isu:** kicker `h6` 10–13px, `.case-view h6` 10–12px, label edit 7.2px.
- **Fix:** floor 12–13px untuk label/kicker, 14px untuk meta, label edit ≥11px.

### T8 — Copy hasil edit hilang saat refresh; `?edit=1` hilang · RED (owner)
- **Quote:** (dari panel Edit) "Saya ketik dua paragraf, reload, dan semua hilang."
- **Isu:** nol persistensi portfolio; `?edit=1` dibuang `useRouting.ts:185,208`.
- **Fix (butuh keputusan produk):** (a) persist ke localStorage, atau (b) banner peringatan
  "Reload menghapus semua edit" + tombol Export. Pertahankan `?edit=1` saat navigasi.

### T9 — Klik pertama FoldCTA tidak bereaksi · RED
- **Quote:** "Klik pertama nggak terjadi. Klik lagi baru masuk. Broken."
- **Isu:** capture-phase `preventDefault()` (efek visual), klik berikutnya baru navigasi.
- **Fix:** jadikan kontrol sungguhan (`<button aria-expanded>`) atau reveal hanya saat hover/fokus
  sehingga klik pertama tetap menavigasi.

### T10 — Embed eksternal gagal = layar kosong · GREEN
- **Quote:** "Video-nya nggak muncul, cuma kotak putih."
- **Isu:** `<iframe>` TikTok/Drive tanpa fallback; `loading="lazy"` tidak menjamin Dalton.
- **Fix:** poster statis + link "Buka di TikTok/YouTube" + `referrerpolicy`.

---

## 5. Catatan YELLOW (satu ticket_notes, tidak masuk 10)

| Lokasi | Temuan |
|---|---|
| `Footer.tsx:42,54-56` vs `:88-127` | 4 field editable (`who`, `copyright`, `legal`, `privacy`) tidak pernah dirender di footer publik |
| `Preloader.tsx:14` | Hardcode "Nasrul" padahal `copy.footer.who` tersedia |
| `ProjectList.tsx:106` | `PageHeader` tanpa `onBack` (tidak ada back link) + `label=""` → `<h6>` kosong |
| `portfolio.css:361-388`, `:679-683`, `:1024-1033` | Dead CSS: `.pd-intro`, `.wc-more`, `.psc-title` |
| `case-player.css:160-161,184-187` + `usePlParallax.ts:22` | `.is-fs` fullscreen CSS tanpa implementasi; `t.case.fullscreenToggle` tidak dipakai |
| `AGENT.md` §3.3 | Mengklaim shortcut `F` = fullscreen; `CaseVideoPlayer.tsx:186-202` hanya handle Space/K/←/→/M |
| `ProjectShowcase.tsx:49-50` | `CATEGORY_SHOWCASE[category].heading` tidak pernah dirender |
| `src/i18n/types.ts` | Key mati: `t.case.fullscreenToggle`, `t.nav.menuAria` (`Navbar.tsx:42` hardcode `"Menu"`) |

---

## 6. Temuan yang dibantah sendiri (jangan jadi tiket)

- `html lang` **sudah** ikut berubah (`LanguageContext.tsx:24,31`).
- Scrub/seek di mobile **sudah** ada dan touch-safe (`case-player.css:339-359`).
- Anchor `#about`/`#services` hanya di home **konsisten**, bukan bug.
- Player **tidak** perlu `controls` native — ada play/mute/scrub custom yang berfungsi.

---

## 7. Status

| Ticket | Status |
|---|---|
| T1 | ✅ Selesai (2026-10-02) |
| T2 | ✅ Selesai (2026-10-02) |
| T3–T10 | ⬜ Backlog |

Detail implementasi T1/T2 ada di `DOCS.md` §16 (Phase 8).
