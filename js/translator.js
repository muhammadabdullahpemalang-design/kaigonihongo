/**
 * KaigoNihongo — js/translator.js
 * Modul Lengkap AI Smart Translator & Konteks Kaigo (Ala Google Translate + Spesialis Panti Lansia):
 * - Auto-Detect Indonesia <-> Jepang (atau tukar arah manual)
 * - 3 Cara Input: Ketik Teks (ID/Kanji/Kana/Romaji), Input Suara Mic (id-ID & ja-JP), & Quick Chips
 * - Output Terstruktur: Kanji+Furigana (toggle), Romaji, Arti Indonesia, Audio 1.0x & 0.7x, Salin Teks
 * - 3 Tingkat Kesopanan: Kasual (Futsukei), Sopan (Teineigo), Sangat Sopan Lansia (Keigo / Kaigo)
 * - 3 Contoh Kalimat Nyata (Harian + Kerja Panti Kaigo + Moushiokuri) lengkap dengan suara
 * - Bedah AI (Word-by-Word Breakdown & Catatan Budaya/Kesalahan Umum)
 * - Integrasi "+ Simpan ke Flashcard SRS" & "🎙️ Lanjut Latihan Bicara ke AI Voice Roleplay"
 * - Riwayat Pencarian & Favorit Bintang (Tersimpan Offline di IndexedDB + localStorage)
 */

window.KAIGO_TRANSLATOR = (() => {
  "use strict";

  let direction = "auto"; // 'auto' | 'id2ja' | 'ja2id'
  let showFurigana = true;
  let lastResult = null;
  let historyFilter = "all"; // 'all' | 'fav'

  const QUICK_CHIPS = [
    "Permisi, mau ukur tensi",
    "Apakah ada nyeri?",
    "Waktunya mandi",
    "食事介助",
    "褥瘡予防",
    "申し送り",
    "脱水",
    "ご気分はいかがですか"
  ];

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderQuickChips() {
    const box = document.getElementById("tr-quick-chips");
    if (!box) return;
    box.innerHTML = "";
    QUICK_CHIPS.forEach((phrase) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-teal-500/20 hover:text-teal-700 dark:hover:text-teal-300 border border-slate-200 dark:border-slate-700 text-xs font-semibold whitespace-nowrap transition";
      btn.textContent = phrase;
      btn.addEventListener("click", () => {
        const inp = document.getElementById("tr-input");
        if (inp) inp.value = phrase;
        runTranslate(phrase);
      });
      box.appendChild(btn);
    });
  }

  async function runTranslate(overrideText = null) {
    const inp = document.getElementById("tr-input");
    const query = (overrideText !== null ? overrideText : inp?.value || "").trim();
    if (!query) {
      window.KAIGO_APP?.toast("Ketik atau ucapkan kata/kalimat yang ingin diterjemahkan.", "warn");
      return;
    }

    const btnGo = document.getElementById("btn-tr-submit");
    const outBox = document.getElementById("tr-result-card");
    if (btnGo) {
      btnGo.disabled = true;
      btnGo.textContent = "⏳ Menerjemahkan...";
    }

    try {
      const res = await window.KAIGO_AI.translateSmart(query, direction);
      if (res) {
        const saved = await window.KAIGO_DB.saveTranslationEntry(res);
        lastResult = saved;
        renderResultCard(saved);
        await renderHistoryList();
        outBox?.classList.remove("hidden");
      }
    } finally {
      if (btnGo) {
        btnGo.disabled = false;
        btnGo.textContent = "🌐 Terjemahkan & Bedah Konteks";
      }
    }
  }

  function renderResultCard(res) {
    const outBox = document.getElementById("tr-result-card");
    if (!outBox || !res) return;

    const badgeSource =
      res.source === "gemini_ai"
        ? `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">✨ Gemini AI + Konteks Kaigo</span>`
        : `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">⚡ Kamus Cerdas Offline</span>`;

    const pol = res.politeness || {};
    const examples = Array.isArray(res.examples) ? res.examples : [];
    const breakdown = Array.isArray(res.breakdown) ? res.breakdown : [];

    outBox.className = `bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border-2 border-teal-500/40 shadow-md space-y-5 ${
      showFurigana ? "" : "hide-furigana"
    }`;

    outBox.innerHTML = `
      <!-- Header Row -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div class="flex items-center gap-2">
          ${badgeSource}
          <span class="text-xs text-slate-400">${res.direction === "ja2id" ? "Jepang → Indonesia" : "Indonesia → Jepang"}</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <button id="btn-tr-toggle-furi" type="button" class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">
            Furigana: ${showFurigana ? "ON" : "OFF"}
          </button>
          <button id="btn-tr-fav" type="button" class="px-2.5 py-1 rounded-lg ${
            res.favorite ? "bg-amber-400 text-slate-950" : "bg-slate-100 dark:bg-slate-800"
          } text-xs font-bold">
            ${res.favorite ? "★ Favorit" : "☆ Simpan Favorit"}
          </button>
        </div>
      </div>

      <!-- Main Japanese, Romaji & Indonesian Meaning -->
      <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5">
        <div class="font-jp text-2xl sm:text-4xl font-black leading-loose text-slate-900 dark:text-white">
          ${res.kanji_ruby || esc(res.kanji_plain)}
        </div>
        <div class="text-xs sm:text-sm font-bold text-teal-600 dark:text-teal-400">
          <span class="font-jp">${esc(res.kana)}</span> • <span class="italic">${esc(res.romaji)}</span>
        </div>
        <div class="pt-2 border-t border-slate-200 dark:border-slate-800">
          <div class="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Terjemahan Bahasa Indonesia</div>
          <div class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">${esc(res.translation_id)}</div>
        </div>

        <!-- Audio & Action Bar -->
        <div class="flex flex-wrap gap-2 pt-2">
          <button id="btn-tr-speak-norm" type="button" class="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow">
            🔊 Dengar Normal (1.0x)
          </button>
          <button id="btn-tr-speak-slow" type="button" class="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-bold">
            🐢 Dengar Lambat (0.7x)
          </button>
          <button id="btn-tr-copy" type="button" class="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-bold">
            📋 Salin Teks
          </button>
          <button id="btn-tr-save-srs" type="button" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow">
            + Simpan ke Flashcard SRS
          </button>
          <button id="btn-tr-to-voice" type="button" class="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold shadow">
            🎙️ Lanjut Latihan Bicara
          </button>
        </div>
      </div>

      <!-- 3 Politeness Levels (Nuansa & Tingkat Kesopanan) -->
      <div class="space-y-2.5">
        <h4 class="font-extrabold text-sm">🎭 3 Tingkat Kesopanan & Nuansa Pemakaian</h4>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          ${[
            { key: "casual", badge: "1. Kasual (Futsūkei)", color: "border-slate-200 dark:border-slate-800", data: pol.casual },
            { key: "polite", badge: "2. Sopan Umum (Teineigo)", color: "border-sky-500/40 bg-sky-500/5", data: pol.polite },
            { key: "keigo_kaigo", badge: "3. Khusus Lansia / Panti (Keigo)", color: "border-teal-500/60 bg-teal-500/10", data: pol.keigo_kaigo }
          ]
            .map((lv) =>
              lv.data
                ? `
            <div class="p-3.5 rounded-xl border ${lv.color} space-y-1.5 flex flex-col justify-between">
              <div class="space-y-1">
                <div class="flex items-center justify-between gap-1">
                  <span class="text-[11px] font-extrabold text-teal-700 dark:text-teal-300">${lv.badge}</span>
                  <button type="button" data-tr-speak="${esc(lv.data.jp)}" class="px-2 py-0.5 rounded bg-white dark:bg-slate-800 text-xs font-bold">🔊</button>
                </div>
                <div class="font-jp font-bold text-sm text-slate-900 dark:text-white">${esc(lv.data.jp)}</div>
                <div class="text-[11px] italic text-slate-500">${esc(lv.data.romaji)}</div>
              </div>
              <div class="text-[11px] text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/60 dark:border-slate-800">💡 ${esc(lv.data.note)}</div>
            </div>`
                : ""
            )
            .join("")}
        </div>
      </div>

      <!-- Real Contextual Examples (Harian & Panti Lansia) -->
      <div class="space-y-2.5">
        <h4 class="font-extrabold text-sm">🏥 Contoh Penggunaan Nyata (Harian & Kerja Panti Kaigo)</h4>
        <div class="space-y-2.5">
          ${examples
            .map(
              (ex) => `
            <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
              <div class="space-y-1">
                <span class="px-2 py-0.5 rounded text-[10px] font-extrabold bg-teal-500/15 text-teal-700 dark:text-teal-300">${esc(ex.tag)}</span>
                <div class="font-jp font-bold text-sm sm:text-base leading-relaxed">${ex.ruby || esc(ex.jp)}</div>
                <div class="text-[11px] text-teal-600 dark:text-teal-400 italic">${esc(ex.romaji || "")}</div>
                <div class="text-xs text-slate-600 dark:text-slate-300">${esc(ex.id)}</div>
              </div>
              <button type="button" data-tr-speak="${esc(ex.jp)}" class="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold shrink-0">
                🔊
              </button>
            </div>`
            )
            .join("")}
        </div>
      </div>

      <!-- AI Deep Explanation (Bedah Kata & Catatan Budaya) -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1">
        <div class="md:col-span-7 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
          <h4 class="font-extrabold text-xs uppercase tracking-wider text-teal-600 dark:text-teal-400">🔬 Bedah Kata & Partikel</h4>
          <div class="space-y-1.5">
            ${breakdown
              .map(
                (b) => `
              <div class="text-xs flex flex-wrap items-baseline gap-1.5">
                <span class="px-2 py-0.5 rounded bg-teal-500/15 font-jp font-bold text-teal-800 dark:text-teal-200">${esc(b.word)}</span>
                <span class="text-slate-400">(${esc(b.reading)})</span>
                <span>→ ${esc(b.role_id)}</span>
              </div>`
              )
              .join("")}
          </div>
        </div>
        <div class="md:col-span-5 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
          <h4 class="font-extrabold text-xs uppercase tracking-wider text-amber-700 dark:text-amber-300">🎌 Catatan Budaya & Etika Kaigo</h4>
          <p class="text-xs leading-relaxed text-slate-700 dark:text-slate-200">${esc(res.cultural_note || "")}</p>
        </div>
      </div>
    `;

    // Bind buttons inside result card
    outBox.querySelector("#btn-tr-toggle-furi")?.addEventListener("click", () => {
      showFurigana = !showFurigana;
      renderResultCard(lastResult);
    });

    outBox.querySelector("#btn-tr-fav")?.addEventListener("click", async () => {
      const updated = await window.KAIGO_DB.toggleTranslatorFavorite(res.id);
      if (updated) {
        lastResult = updated;
        renderResultCard(updated);
        await renderHistoryList();
      }
    });

    outBox.querySelector("#btn-tr-speak-norm")?.addEventListener("click", () => {
      window.KAIGO_AUDIO.speak(res.kanji_plain, 1.0);
    });

    outBox.querySelector("#btn-tr-speak-slow")?.addEventListener("click", () => {
      window.KAIGO_AUDIO.speak(res.kanji_plain, 0.7);
    });

    outBox.querySelector("#btn-tr-copy")?.addEventListener("click", async () => {
      const copyStr = `${res.kanji_plain}\n(${res.kana} / ${res.romaji})\nArti: ${res.translation_id}`;
      try {
        await navigator.clipboard.writeText(copyStr);
        window.KAIGO_APP?.toast("📋 Hasil terjemahan disalin ke clipboard!", "success");
      } catch (_) {}
    });

    outBox.querySelector("#btn-tr-save-srs")?.addEventListener("click", () => {
      const st = window.KAIGO_DB.getState();
      const ex0 = examples[1] || examples[0] || {};
      const newCard = {
        id: `cust_tr_${Date.now()}`,
        deck: "custom",
        bab: "AI Translator",
        kanji: res.kanji_plain,
        ruby: res.kanji_ruby || res.kanji_plain,
        kana: res.kana || res.kanji_plain,
        romaji: res.romaji || "",
        arti: res.translation_id,
        contoh_jp: ex0.jp || res.politeness?.keigo_kaigo?.jp || res.kanji_plain,
        contoh_id: ex0.id || res.translation_id
      };
      st.customCards.unshift(newCard);
      window.KAIGO_DB.recordActivity(10, { badgeId: "bdg_translator" });
      window.KAIGO_APP?.toast(`✅ "${res.kanji_plain}" disimpan ke Deck Kartu Buatan Sendiri (+10 XP)!`, "success");
    });

    outBox.querySelector("#btn-tr-to-voice")?.addEventListener("click", () => {
      const targetPhrase = res.politeness?.keigo_kaigo?.jp || res.kanji_plain;
      window.KAIGO_APP?.jumpToVoicePractice(targetPhrase);
    });

    outBox.querySelectorAll("[data-tr-speak]").forEach((b) => {
      b.addEventListener("click", () => window.KAIGO_AUDIO.speak(b.dataset.trSpeak, 0.95));
    });
  }

  async function renderHistoryList() {
    const box = document.getElementById("tr-history-list");
    if (!box) return;
    const all = await window.KAIGO_DB.getTranslatorHistory();
    const list = historyFilter === "fav" ? all.filter((x) => x.favorite) : all;

    if (!list.length) {
      box.innerHTML = `
        <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
          ${historyFilter === "fav" ? "Belum ada terjemahan bertanda bintang ★." : "Riwayat terjemahan akan tersimpan otomatis di sini (bisa dibuka ulang saat offline)."}
        </div>`;
      return;
    }

    box.innerHTML = "";
    list.slice(0, 20).forEach((item) => {
      const row = document.createElement("div");
      row.className =
        "p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-teal-500 flex items-center justify-between gap-2 cursor-pointer transition";
      row.innerHTML = `
        <div class="min-w-0 flex-1">
          <div class="font-jp font-bold text-sm truncate">${esc(item.kanji_plain)} <span class="text-xs font-normal text-teal-600 dark:text-teal-400">(${esc(item.romaji)})</span></div>
          <div class="text-xs text-slate-500 truncate">${esc(item.translation_id)}</div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <span class="text-amber-500 text-sm">${item.favorite ? "★" : ""}</span>
          <button type="button" data-tr-del="${item.id}" class="px-2 py-1 rounded text-xs text-slate-400 hover:text-rose-500">✕</button>
        </div>
      `;
      row.addEventListener("click", (e) => {
        if (e.target.closest("[data-tr-del]")) return;
        lastResult = item;
        const inp = document.getElementById("tr-input");
        if (inp) inp.value = item.query || item.kanji_plain;
        renderResultCard(item);
        document.getElementById("tr-result-card")?.classList.remove("hidden");
      });
      row.querySelector("[data-tr-del]")?.addEventListener("click", async (e) => {
        e.stopPropagation();
        await window.KAIGO_DB.deleteTranslatorEntry(item.id);
        await renderHistoryList();
      });
      box.appendChild(row);
    });
  }

  function init() {
    renderQuickChips();
    renderHistoryList();

    // Direction switcher
    document.querySelectorAll(".tr-dir-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        direction = btn.dataset.dir;
        document.querySelectorAll(".tr-dir-btn").forEach((b) => {
          b.className =
            b.dataset.dir === direction
              ? "tr-dir-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-600 text-white"
              : "tr-dir-btn px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300";
        });
      });
    });

    document.getElementById("btn-tr-submit")?.addEventListener("click", () => runTranslate());
    document.getElementById("btn-tr-clear")?.addEventListener("click", () => {
      const inp = document.getElementById("tr-input");
      if (inp) inp.value = "";
      inp?.focus();
    });

    document.getElementById("tr-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        runTranslate();
      }
    });

    // Dual Voice Input (Mic ID & Mic JP)
    ["id-ID", "ja-JP"].forEach((langCode) => {
      const btnId = langCode === "id-ID" ? "btn-tr-mic-id" : "btn-tr-mic-ja";
      const btn = document.getElementById(btnId);
      btn?.addEventListener("click", () => {
        const origLabel = btn.innerHTML;
        window.KAIGO_AUDIO.listen({
          lang: langCode,
          onStart: () => {
            btn.classList.add("mic-listening");
            btn.textContent = `🎙️ Bicara (${langCode === "id-ID" ? "ID" : "JP"})...`;
          },
          onResult: (transcript) => {
            const inp = document.getElementById("tr-input");
            if (inp) inp.value = transcript;
            runTranslate(transcript);
          },
          onError: (msg) => window.KAIGO_APP?.toast(msg, "warn"),
          onEnd: () => {
            btn.classList.remove("mic-listening");
            btn.innerHTML = origLabel;
          }
        });
      });
    });

    // History filter (All vs Favorites)
    document.querySelectorAll(".tr-hist-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        historyFilter = btn.dataset.hfilter;
        document.querySelectorAll(".tr-hist-tab").forEach((b) => {
          b.className =
            b.dataset.hfilter === historyFilter
              ? "tr-hist-tab px-3 py-1 rounded-lg text-xs font-bold bg-teal-600 text-white"
              : "tr-hist-tab px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-500";
        });
        renderHistoryList();
      });
    });

    // V2.0: AI Lens Mode (Foto / Upload Gambar Teks Jepang -> Gemini Vision)
    document.getElementById("tr-lens-input")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const statusBox = document.getElementById("tr-lens-status");
      const preview = document.getElementById("tr-lens-preview");
      const msg = document.getElementById("tr-lens-msg");
      if (statusBox) statusBox.classList.remove("hidden");
      if (msg) msg.textContent = "⏳ Membaca teks Jepang dari foto dengan Gemini Vision...";

      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = String(reader.result || "");
        if (preview) {
          preview.src = dataUrl;
          preview.classList.remove("hidden");
        }
        const commaIdx = dataUrl.indexOf(",");
        const base64Data = commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : dataUrl;
        try {
          const visionRes = await window.KAIGO_AI.translateImage(base64Data, file.type || "image/jpeg");
          const entry = {
            id: `lens_${Date.now()}`,
            query: `[Foto Lens] ${visionRes.kanji_plain || ""}`.slice(0, 60),
            kanji_plain: visionRes.kanji_plain || "",
            kanji_ruby: visionRes.kanji_ruby || visionRes.kanji_plain || "",
            kana: visionRes.kana || "",
            romaji: visionRes.romaji || "",
            translation_id: visionRes.translation_id || "",
            cultural_note: visionRes.context_note || "Hasil pemindaian foto AI Lens Mode.",
            breakdown: (visionRes.key_words || []).map((kw) => ({
              token: kw.kanji || kw.kana || "",
              reading: kw.kana || kw.romaji || "",
              role: "Kata Penting",
              meaning: kw.arti || ""
            })),
            examples: (visionRes.key_words || []).slice(0, 3).map((kw) => ({
              ctx: "Kata Penting dari Foto",
              jp: `${kw.kanji || kw.kana} (${kw.kana || kw.romaji})`,
              romaji: kw.romaji || "",
              id: kw.arti || ""
            })),
            politeness: {
              casual: { jp: visionRes.kanji_plain || "", romaji: visionRes.romaji || "", note: "Teks asli di foto" },
              polite: { jp: visionRes.kanji_plain || "", romaji: visionRes.romaji || "", note: "Versi sopan" },
              keigo_kaigo: { jp: visionRes.kanji_plain || "", romaji: visionRes.romaji || "", note: "Konteks Kaigo" }
            },
            source: "gemini_vision",
            favorite: false
          };
          lastResult = entry;
          await window.KAIGO_DB.saveTranslatorEntry(entry);
          renderResultCard(entry);
          document.getElementById("tr-result-card")?.classList.remove("hidden");
          await renderHistoryList();
          window.KAIGO_DB.recordActivity(15, { badgeId: "bdg_translator" });
          if (msg) msg.textContent = `✅ Teks berhasil dibaca! (${(visionRes.key_words || []).length} kata penting ditemukan)`;
        } catch (err) {
          if (msg) msg.textContent = `⚠️ ${err.message}`;
        } finally {
          e.target.value = "";
        }
      };
      reader.readAsDataURL(file);
    });
  }

  return { init, runTranslate, renderHistoryList };
})();
