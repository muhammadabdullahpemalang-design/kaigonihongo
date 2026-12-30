# V4_OVERHAUL_LOG.md — KaigoNihongo V4.0 (`v8.0` World-Class Edition)

Tanggal Rilis: 30 Desember 2026  
URL Live: https://muhammadabdullahpemalang-design.github.io/kaigonihongo/  
Cache Service Worker: `kaigonihongo-worldclass-v8.0`

---

## 1. Ringkasan Arsitektur Fitur Baru (`js/v4-engine.js`)

Seluruh peningkatan pedagogi V4.0 dipisahkan secara modular di [`js/v4-engine.js`](js/v4-engine.js) (100% offline-first, tanpa build tool, tanpa merusak fitur Backup/Restore JSON sebelumnya):

1. **Guided Daily Session (One-Click 4-Stage Flow)** — `#v4-guided-session` (paling atas Dashboard)
   - Pilihan durasi adaptif: **15 / 30 / 60 / 90 menit** dengan pembagian waktu otomatis di setiap tahap.
   - **4 Tahap Terpandu:**
     1. *Review SRS Jatuh Tempo* (mengulang kartu jatuh tempo hari ini)
     2. *Micro-Lesson (`i+1`)* (kosakata baru, 1 pola bunpou & 1 kanji Kaigo)
     3. *Active Recall Drill* (konjugasi / kuis cepat)
     4. *Voice / Shadowing* (latihan bicara mic `[ID] | [JP]`)
   - Progress bar otomatis (`1/4 → 4/4`); menyelesaikan semua tahap otomatis memberi **+60 XP** & menjaga **Daily Streak**.

2. **Pro Contextual SRS Forecast & Leech Detector** — `#v4-srs-forecast` (tab Flashcard)
   - **Grafik Perkiraan 7 Hari** jumlah kartu jatuh tempo (Hari Ini s.d. +6 hari).
   - **Leech Detector:** otomatis menandai kartu yang ditekan *Ulangi* `≥ 3 kali` dengan lencana `⚠️ Leech (Sulit)` agar user bisa fokus memperbaiki kartu yang sering lupa.

3. **Active Grammar Trainer (ala Bunpro)** — `#v4-conjugation-lab` (tab Bunpou)
   - **Interactive Conjugation Drill:** 8 kata kerja inti N5 & Kaigo (`たべます`, `のみます`, `はかります`, `おきます`, `いきます`, `みます`, `てつだいます`, `します`) untuk melatih perubahan `te`, `ta`, `nai`, dan *potensial*.
   - **Nuance Diff:** membandingkan langsung kalimat yang *kaku/kurang sopan* vs versi *natural dipakai di panti lansia Jepang*.

4. **Guided Writing & Blind Recall** — `#btn-v4-blind-recall` (Kana & Kanji Dojo)
   - Tombol **🙈 Mode Ingatan (Blind)** menyembunyikan huruf bayangan (*watermark*) di kanvas *Genkouyoushi* dan memutar suaranya agar user melatih menulis dari ingatan & pendengaran.

5. **Real-World Kaigo Workflows** — `#v4-kaigo-workflows` (tab Moushiokuri & Kamus)
   - **🚨 Kiken Yochi / Emergency Drill (30 Detik):** 4 skenario darurat nyata (*tersedak*, *jatuh dari kursi roda*, *demam 38.5°C*, *disorientasi demensia*) dengan timer hitung mundur.
   - **📋 Moushiokuri 5-Part Rubric Scorer:** penilaian kelengkapan operan `0–100` (*Sapaan → Identitas → Data → Risiko → Penutup*).
   - **👔 G to G Matching Interview Simulator:** 15 pertanyaan tersering HRD panti Jepang lengkap dengan **contoh jawaban terpersonalisasi** memakai nama profil aktif + tombol dengar audio `ja-JP`.

---

## 2. Perubahan UI/UX (Clean Japanese Minimalism di `styles.css`)

- **Palet Warna Tenang:** Light Mode `#F7F7F5` (warm off-white) & kartu `#FFFFFF`; Dark Mode `#0B0F17` (deep slate) & kartu `#131A26`; border tipis `rgba(15,23,42,0.08)` / `rgba(255,255,255,0.08)`.
- **Aksen Tunggal:** *Matcha Teal* (`#0D9488`) + warna semantik konsisten (Emerald, Amber, Rose, Indigo).
- **Tipografi & Angka:** `tabular-nums` untuk timer, skor, dan counter XP/SRS agar tidak bergeser saat angka berubah.
- **Mikro-Interaksi Halus:** transisi tab *fade + slide* (`v4TabIn`), *tactile press* (`scale(0.96)`), *skeleton shimmer* (`v4-skeleton`), dan refinement *floating glass* bottom bar mobile dengan `env(safe-area-inset-bottom)`.

---

## 3. Panduan Singkat Menggunakan *Guided Daily Session*

1. Buka halaman **Hari Ini / Dashboard**.
2. Pilih durasi belajar sesuai jadwal shift Anda: **`15m`**, **`30m`**, **`60m`**, atau **`90m`**.
3. Klik **`Mulai →`** pada **Tahap 1/4** hingga selesai, lalu tekan **`✓`** untuk menandai tahap selesai.
4. Lanjutkan ke Tahap **2/4**, **3/4**, dan **4/4** secara berurutan.
5. Setelah **4/4 selesai**, aplikasi otomatis memberikan **+60 XP** dan mencatat progres harian Anda.

---

## 4. Verifikasi & Status Deploy
- Seluruh **15/15 file JS & SW** lulus `node --check` (**0 syntax error**).
- **0 duplicate IDs**, **0 missing static DOM IDs**, **21/21 SW `CORE_ASSETS`** terverifikasi, **11/11 unit test** lulus, **0 hardcoded API keys**.
- Cache Service Worker dinaikkan ke `kaigonihongo-worldclass-v8.0` dengan strategi **Network-First** sehingga pengguna GitHub Pages otomatis mendapatkan V4.0.
