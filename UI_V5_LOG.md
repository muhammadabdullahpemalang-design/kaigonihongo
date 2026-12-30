# UI_V5_LOG.md — KaigoNihongo V5.0 Pixel-Level Redesign (`v9.0`)

Tanggal Rilis: 30 Desember 2026  
URL Live: https://muhammadabdullahpemalang-design.github.io/kaigonihongo/  
Cache Service Worker: `kaigonihongo-worldclass-v9.0`

---

## 1. Design Tokens (`styles.css`)
- **Light Mode (Warm Washi Paper / Clean Matcha-Slate):**
  - `--bg-app`: `#F5F5F2`
  - `--bg-surface`: `#FFFFFF`
  - `--bg-surface-2`: `#EFEFEB`
  - `--border-subtle`: `1px solid rgba(15, 23, 42, 0.08)`
  - `--text-primary`: `#111827` | `--text-secondary`: `#4B5563` | `--text-muted`: `#9CA3AF`
  - `--accent`: `#0F766E` | `--accent-hover`: `#115E59` | `--accent-soft`: `rgba(15, 118, 110, 0.10)`
- **Dark Mode (Deep Charcoal Slate):**
  - `--bg-app`: `#0B0E14` | `--bg-surface`: `#131823` | `--bg-surface-2`: `#1C2333`
  - `--border-subtle`: `1px solid rgba(255, 255, 255, 0.08)`
  - `--text-primary`: `#F8FAFC` | `--text-secondary`: `#CBD5E1` | `--text-muted`: `#64748B`
  - `--accent`: `#14B8A6` | `--accent-soft`: `rgba(20, 184, 166, 0.14)`
- **Semantik SRS:** Again `#EF4444` | Hard `#F59E0B` | Good `#3B82F6` | Easy `#10B981`
- **Tipografi Jepang:** `Plus Jakarta Sans` + `Inter` (UI) & `Noto Sans JP` dengan **`font-feature-settings: "palt"`** dan **`line-height: 1.7`** agar `<ruby>` furigana tidak pernah bertumpuk.

---

## 2. App Shell & Micro-Interaction (`index.html`, `styles.css`)
- **Mobile Header (`56px` sticky):** latar frosted translucent `--bg-app`, judul `KaigoNihongo V5`, serta 3 kontrol kompak di kanan (**Streak pill 🔥**, **Toggle Dark/Light**, **Pengaturan ⚙️**).
- **Floating Glass Bottom Navigation (`.v5-floating-nav`):**
  - Mengambang `10px` di atas tepi bawah (`bottom: max(10px, env(safe-area-inset-bottom))`), `inset-x-3`, tinggi `62px`, `rounded-[22px]`, blur `20px`, shadow lembut.
  - 5 tab seimbang: **Hari Ini**, **Kartu**, **AI Chat** (tombol tengah menonjol `.v5-center-fab`), **Terjemah**, **Kaigo**.
  - Indikator titik aktif kecil (`4×4px`) di bawah item aktif.
- **Desktop Sidebar:** branding bersih `KaigoNihongo V5.0` tanpa mengubah satupun ID/handler fungsional.
- **Zero Browser Alerts:** terverifikasi `0` pemanggilan `alert()` atau `confirm()` di seluruh `js/*.js`.
- **Utilitas:** `.tap-press` (`active: scale(0.97)`), `tabular-nums`, `.v4-skeleton` shimmer, & padding aman bawah `calc(7.5rem + env(safe-area-inset-bottom))`.

---

## 3. Verifikasi & Deploy
- `node --check` lulus pada seluruh file JS & SW (**0 error**).
- `0` missing static DOM IDs, `0` duplicate IDs (`251` total), `21/21` `CORE_ASSETS` valid.
- Cache Service Worker dinaikkan ke **`kaigonihongo-worldclass-v9.0`** (**Network-First**).
