# AUDIT_REPORT.md — KaigoNihongo V2.0 (`v7.0`)

Tanggal Audit: 30 Desember 2026  
URL Live: https://muhammadabdullahpemalang-design.github.io/kaigonihongo/  
Cache Service Worker: `kaigonihongo-worldclass-v7.0`

---

## 1. Hasil Audit Menyeluruh & Bug yang Sudah Diperbaiki

| Area Audit | Status | Temuan & Perbaikan |
|---|---|---|
| **Sintaks JavaScript (`js/*.js` & `sw.js`)** | ✅ LULUS | 13/13 file JS (termasuk `data-mnemonics.js`) & `sw.js` lulus `node --check` dengan 0 error. |
| **Validasi Path Relatif GitHub Pages** | ✅ LULUS | Seluruh aset di `index.html`, `manifest.json`, dan `sw.js` memakai `./` (tidak ada path absolut `/` yang menyebabkan 404). |
| **Keutuhan ID HTML & DOM** | ✅ LULUS | 0 duplicate IDs & 0 missing static DOM IDs yang dipanggil `getElementById`. |
| **Service Worker Offline & Anti-Stale** | ✅ DIPERBAIKI | `sw.js` diubah ke strategi **Network-First** untuk file aplikasi (HTML/JS/CSS) agar update GitHub Pages langsung masuk tanpa nyangkut di cache lama + auto-reload saat `controllerchange`. |
| **Koneksi Gemini API (BYOK & Key `AQ.`)** | ✅ DIPERBAIKI | Mendukung kunci baru Google AI Studio berawalan **`AQ.` (Authorization Keys)** menggunakan header resmi `x-goog-api-key`, auto-deteksi model aktif lewat endpoint `ListModels`, batas waktu `fetchWithTimeout` 8 detik, dan pelaporan pesan error HTTP asli dari Google. |
| **Audio `ja-JP` di iOS Safari & Android** | ✅ DIPERBAIKI | `js/audio-engine.js` memakai `addEventListener("voiceschanged", ...)` + pemicu lazy-load `setTimeout(300)` + jeda aman `45ms` setelah `cancel()` dan `speechSynthesis.resume()` agar tidak bisu di iPhone Safari. |
| **Input Suara `SpeechRecognition` (`network`)** | ✅ DIPERBAIKI | Ditambahkan **kolom ketik balasan langsung di dalam modal Telepon Live AI** sehingga percakapan tetap bisa lanjut dengan suara balasan AI walaupun browser memblokir dikte suara (`error: network`), serta pesan error tidak lagi terpotong. |
| **Keamanan Kunci API** | ✅ LULUS | 0 hardcoded API keys (`AIza...` atau `AQ.Ab8...`) di seluruh repositori. Semua kunci murni BYOK di `localStorage` browser masing-masing pengguna. |
| **Integritas Database & SRS** | ✅ LULUS | 260 kosakata N5/N4, 130 istilah Kaigo, 50 Kanji Dojo, 42 pola Bunpou, 16 dialog + 4 cerita pendek, 65 soal kuis — 0 entri kosong/rusak. Jadwal SM-2 tersimpan persisten & fitur Backup/Restore JSON tersedia. |
| **Aset Offline `sw.js`** | ✅ LULUS | Seluruh 20 aset `CORE_ASSETS` (termasuk `js/data-mnemonics.js`) terverifikasi ada di disk. |

---

## 2. Fitur Baru Kelas Dunia yang Ditambahkan (V2.0 / `v7.0`)

1. **Kanji & Kana Visual Mnemonic + Nomor Urutan Goresan** *(ala Kanji Study & WaniKani)*
   - Modul baru [`js/data-mnemonics.js`](js/data-mnemonics.js) berisi jembatan keledai (mnemonic) Bahasa Indonesia untuk **46 Hiragana dasar** dan **38 Kanji Kaigo/N5/N4 inti** (`介, 護, 福, 祉, 食, 飲, 浴, 痛, 熱, 転, 倒, 排, 泄, 便, 尿, 血, 圧, 温, 脈, 薬`, dll.).
   - Animasi urutan goresan di kanvas *Genkouyoushi* kini menampilkan **lencana nomor urut goresan (`1, 2, 3...`)** berwarna amber di titik awal setiap tarikan.

2. **Shadowing Loop Player & Pelatih Pitch Accent** *(ala Speak)*
   - Panel baru di tab **Bunpou → Shadowing** untuk memutar kalimat Jepang berulang **1x / 3x / 5x** lengkap dengan jeda otomatis agar user menirukan dengan suara keras.
   - Tombol **Rekam Suara Sendiri (`MediaRecorder` lokal)** tanpa mengirim audio ke server agar pengucapan bisa dibandingkan langsung dengan `ja-JP`.
   - **Peta Pitch Accent Visual** (diagram batang Tinggi/Rendah) untuk 18 kosakata inti N5 & Kaigo.

3. **AI Lens Mode (Foto / Upload Teks Jepang)** *(ala Google Lens)*
   - Tombol **📷 Lens Foto** di tab **AI Translator** (`capture="environment"` untuk kamera langsung di iPhone & Android).
   - Terhubung ke **Gemini Vision API (`translateImage`)** menggunakan header `x-goog-api-key` untuk membaca teks dari foto buku *Minna no Nihongo*, catatan obat, atau lembar kerja panti → menampilkan Kanji+Furigana, Romaji, terjemahan Indonesia, kata penting, & tombol simpan ke SRS.

4. **AI Tutor Adaptif & Simulasi *Kokka Shiken* Lebih Lengkap**
   - Tombol **🚩 Ragu (Tandai Soal)** di runner kuis dengan bar lompat cepat ke soal yang ditandai sebelum ujian berakhir.
   - Tombol **🧠 Latihan Khusus Kelemahanku (5 Soal)** yang otomatis menarik soal salah tersering / kategori terlemah pengguna.

---

## 3. Rencana Pengembangan Selanjutnya (V3.0 Backlog)
- **Animasi Vektor Goresan Kanji (KanjiVG SVG)** penuh untuk seluruh 50+ Kanji Kaigo (bukan hanya 8 karakter koordinat utama).
- **Audio Native Offline (MP3/Opus terkompresi)** untuk 100 frasa darurat *Moushiokuri* bagi perangkat tanpa suara Jepang bawaan.
- **Sinkronisasi Cloud Opsional (Supabase / Google Drive Backup Otomatis)** agar progres bisa tersinkron otomatis lintas iPhone, Android, dan Laptop tanpa export/import manual.
- **Export Deck ke format Anki `.apkg` / `.csv`** untuk pengguna Anki Desktop.
- **Ekspansi Bank Soal *Kokka Shiken*** menuju 200+ soal lengkap dengan studi kasus bergambar & hukum asuransi perawatan jangka panjang Jepang (*Kaigo Hoken*).

---

## 4. Hotfix `v7.1` — AI Cepat, Bilingual (ID/JP), & Suara HP Natural

1. **Respon AI Real-Time (`js/ai-engine.js`):**
   - Prioritas model dipercepat: `gemini-2.5-flash-lite` → `gemini-2.5-flash` → `gemini-2.0-flash-lite` → `gemini-2.0-flash`.
   - `chatRoleplay` memakai prompt ringkas, `maxOutputTokens: 260`, `timeoutMs: 12000`, dan `thinkingConfig: { thinkingBudget: 0 }` pada model 2.5 agar respon jauh lebih cepat.
   - Instruksi **bilingual tegas**: AI memahami Bahasa Indonesia, Jepang, atau campuran keduanya dan membalas secara natural + padanan Jepangnya.
2. **Toggle Bahasa Mic `[ID] | [JP]` (`index.html`, `js/app.js`):**
   - Ditambahkan sakelar cepat **`ID` (`id-ID`) | `JP` (`ja-JP`)** di sebelah tombol mikrofon Voice Roleplay (dan juga digunakan otomatis oleh mode Telepon Live AI).
3. **Smart Voice Picker & Pembersih Teks Suara (`js/audio-engine.js`):**
   - Prioritas suara **iOS/iPhone** (*Kyoko / O-Ren / Otoya* Enhanced untuk JP, *Damayanti* untuk ID) dan **Android/Desktop** (*Google 日本語 / Nanami / Haruka* untuk JP, *Google Bahasa Indonesia / Gadis* untuk ID).
   - Fungsi `sanitizeForSpeech()` membersihkan markdown (`**`, `` ` ``, `#`), emoji, tag `<rt>`, dan teks romaji/terjemahan di dalam tanda kurung sebelum dibacakan oleh suara `ja-JP`.
   - Kecepatan default natural mobile diubah ke **`0.92x`**.
   - Ditambahkan pilihan & tombol **🔊 Cek** suara Jepang dan suara Indonesia di **⚙️ Pengaturan**.
4. **Service Worker:** Cache dinaikkan ke `kaigonihongo-worldclass-v7.1`.
