# KaigoNihongo v4 — World-Class Universal PWA (G to G Jepang Careworker)

**KaigoNihongo** adalah aplikasi Progressive Web App (PWA) **100% gratis, offline-first, tanpa backend**, dan siap dipasang oleh siapa saja di **Android, iPhone/iPad, Windows, macOS, Linux, dan Chromebook** untuk persiapan program **G to G Jepang (IJEPA)** jalur Careworker (*Kaigofukushishi*).

---

## Fitur Utama

- **Dashboard & Smart Roadmap 5 Fase** — Checklist Sesi 90 Menit, Pomodoro Timer (`10m / 20m / 40m`), Kalender Heatmap 84 Hari (gaya GitHub), *Daily Streak*, XP, 5 Level Karir (*Pemula Kana → Calon Kaigofukushishi*), dan 10 Lencana.
- **AI Smart Translator & Konteks Kaigo** — Auto-Detect `Indonesia ↔ Jepang`, 3 metode input (ketik, mikrofon `id-ID` / `ja-JP`, quick chips), 3 tingkat kesopanan (*Kasual / Sopan / Keigo Lansia*), contoh kalimat harian & panti, bedah kata, simpan langsung ke Flashcard SRS, lempar ke Voice Roleplay, serta Riwayat/Favorit offline (`IndexedDB`).
- **AI Sensei & Live Voice Roleplay (4 Persona)** — Bicara langsung menggunakan mikrofon `ja-JP` dengan *Nenek Sato (82 thn)*, *Tanaka Leader (Operan Shift)*, *HRD Panti Jepang (Simulasi Matching G to G)*, dan *Kenta (Teman Jepang)* lengkap dengan koreksi halus.
- **AI Onboarding & Context-Aware Helper** — Tur rencana belajar adaptif saat pertama kali dibuka + tombol mengambang **🤖 Tanya AI** yang paham halaman yang sedang dibuka.
- **AI Smart Study Coach** — Menganalisis kelemahan SRS/kuis Anda dan menyiapkan **3 soal kuis personalisasi** setiap hari.
- **Kana & 50 Kanji Dojo Studio** — 104 pasang Hiragana/Katakana + 50 Kanji N5/N4/Kaigo, Kanvas Tulis Tangan *Genkouyoushi*, animasi urutan goresan dasar, dan Mini-Kuis.
- **Pro SRS Flashcard (390+ Kartu SM-2)** — *260 kosakata Minna N5/N4* + *130 istilah Kaigo/Anatomi/TTV/ADL/Demensia/Keigo/Moushiokuri*, mode Kanji+Furigana / Kanji Saja / Audio Saja, shortcut keyboard (`Spasi` balik, `1–4` nilai), serta **AI Generate 10 Kartu** dari 1 topik.
- **Bunpou Lab, Simulator Moushiokuri & Shadowing** — **42 pola tata bahasa N5–N3 Kaigo**, mini-game *Susun Kalimat* (15 soal), Simulator Operan 3 Shift otomatis, Kamus Instan 390+ entri, **16 skenario dialog nyata**, dan **4 cerita pendek karaoke** dengan *Auto-Shadow*.
- **Bank Kuis 65 Soal & Jurnal 3 Kalimat AI** — Latihan Cepat, Ujian Berwaktu (10 menit), *Choukai* Audio Murni, *Kokka Shiken*, Ulangi Soal Salah, serta Jurnal Harian dengan **AI Grammar Checker** (skor 1–100).
- **Multi-Profil Pengguna & Papan Peringkat Lokal** — Satu perangkat dapat dipakai banyak teman/rekan asrama dengan progres terpisah.

---

## 1. Cara Mendapatkan & Memasukkan Gemini API Key Gratis (BYOK)

Aplikasi ini **tidak menyimpan kunci API di dalam kode**. Seluruh fitur AI dapat berjalan **100% gratis** menggunakan kuota *Free Tier* pribadi Anda (atau otomatis memakai *Mode Offline Smart* jika belum diisi):

1. Buka [Google AI Studio](https://aistudio.google.com/apikey) dan masuk dengan akun Google Anda.
2. Klik **Create API key** lalu salin kunci yang dihasilkan (berawalan `AIzaSy...`).
3. Di aplikasi **KaigoNihongo**, klik ikon **⚙️ Pengaturan** (pojok kiri atas sidebar desktop / pojok kanan atas header mobile).
4. Tempelkan API Key ke kolom **Gemini API Key**, pilih model `gemini-2.5-flash`, lalu klik **💾 Simpan Pengaturan**.
5. Kunci tersimpan **aman hanya di browser perangkat Anda** (`localStorage`) dan tidak pernah dikirim ke server pihak ketiga selain Google Gemini API.

---

## 2. Cara Hosting Gratis Sekali Klik (Satu Link HTTPS Publik)

Seluruh proyek ini 100% statis (tanpa build tool & tanpa server). Pilih salah satu platform gratis:

- **Netlify Drop (Paling Cepat):** Buka [app.netlify.com/drop](https://app.netlify.com/drop) → *drag & drop* folder proyek ini → dapatkan link `https://...netlify.app` instan.
- **GitHub Pages:** Upload seluruh file ke repositori GitHub → **Settings → Pages → Branch `main` / `/ (root)` → Save**.
- **Cloudflare Pages / Vercel:** Hubungkan repositori GitHub → biarkan *Build command* kosong & *Output directory* `.` → **Deploy**.

---

## 3. Cara Install / Add to Home Screen di Semua Perangkat

- **Android (Chrome / Edge):** Buka link HTTPS aplikasi → ketuk tombol **Install** pada banner yang muncul di atas layar (atau menu `⋮` → **Install app / Add to Home screen**).
- **iPhone / iPad (Safari):** Buka link HTTPS aplikasi di Safari → ketuk ikon **Share** (`↑`) → pilih **Add to Home Screen (Tambahkan ke Layar Utama)**.
- **Windows / macOS / Chromebook (Chrome / Edge):** Buka link HTTPS → klik ikon **Install** di sisi kanan bilah alamat URL.

---

## 4. Backup & Restore Data Progres Antar Perangkat

Karena seluruh data tersimpan lokal (privasi terjaga di `IndexedDB` & `localStorage`), Anda dapat memindahkan progres antar HP ↔ Laptop kapan saja:

1. Di perangkat lama, buka **Tab 1 (Dashboard)** → klik **⬇️ Backup JSON**. File `kaigonihongo-v4-...json` akan terunduh (berisi seluruh XP, Streak, Lencana, jadwal SRS, Jurnal, Kartu Kustom, dan Riwayat Translator).
2. Kirim file tersebut ke perangkat baru (via WhatsApp/Drive/kabel).
3. Di perangkat baru, klik **⬆️ Restore** lalu pilih file `.json` tadi. Seluruh progres langsung pulih 100%!
