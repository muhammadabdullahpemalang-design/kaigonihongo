/**
 * KaigoNihongo — js/ai-engine.js
 * Bring-Your-Own-Key (BYOK) Gemini API Engine + Offline Rule-Based Smart Fallback:
 * 1. AI Smart Translator (Kanji+Ruby, Romaji, Arti, 3 Tingkat Kesopanan, 3 Contoh Nyata, Bedah Kata)
 * 2. AI Sensei & Live Voice Roleplay (4 Persona: Sato-san 82th, Tanaka Leader, HRD G to G, Teman Jepang)
 * 3. AI Onboarding Study Planner & Context-Aware Page Assistant ("Tanya AI Cara Pakai / Materi")
 * 4. AI Smart Study Coach & 3 Personalized Daily Weak-Point Quiz Generator
 * 5. AI Flashcard Generator (1 Topik -> 10 Kartu SRS) & AI Diary 3-Sentence Grammar Checker
 *
 * KEAMANAN: Tidak ada API key yang di-hardcode. Kunci hanya dibaca dari localStorage browser pengguna.
 */

window.KAIGO_AI = (() => {
  "use strict";

  const PERSONAS = {
    sato_lansia: {
      id: "sato_lansia",
      name: "佐藤 ハナ (Sato-san, 82 thn)",
      role: "Lansia Penghuni Panti Sakura-en",
      avatar: "👵",
      rate: 0.85,
      greeting_ruby: "あら、おはよう。<ruby>今日<rt>きょう</rt></ruby>はあなたが<ruby>担当<rt>たんとう</rt></ruby>なのね。よろしくね。",
      greeting_plain: "あら、おはよう。今日はあなたが担当なのね。よろしくね。",
      greeting_romaji: "Ara, ohayou. Kyou wa anata ga tantou nano ne. Yoroshiku ne.",
      greeting_id: "Wah, selamat pagi. Hari ini kamu yang bertugas merawat Nenek ya. Mohon bantuannya ya.",
      systemPrompt:
        "Anda adalah Nenek Sato Hana (82 tahun), penghuni panti lansia Jepang (Sakura-en). Bicara lembut, pelan, sopan campur logat lansia ramah (~わね, ~かしら, ~ありがとうね). Pengguna adalah careworker Indonesia yang berlatih koe-kake (makan, mandi, toilet, ukur tensi). Tanggapilah secara natural dalam 1-2 kalimat."
    },
    tanaka_leader: {
      id: "tanaka_leader",
      name: "田中 リーダー (Kepala Shift)",
      role: "Senior Kaigofukushishi • Latihan Moushiokuri",
      avatar: "🧑‍⚕️",
      rate: 0.98,
      greeting_ruby: "お疲れ様です。<ruby>今朝<rt>けさ</rt></ruby>の<ruby>利用者様<rt>りようしゃさま</rt></ruby>のバイタルと<ruby>様子<rt>ようす</rt></ruby>を<ruby>申<rt>もう</rt></ruby>し<ruby>送<rt>おく</rt></ruby>りしてください。",
      greeting_plain: "お疲れ様です。今朝の利用者様のバイタルと様子を申し送りしてください。",
      greeting_romaji: "Otsukaresama desu. Kesa no riyousha-sama no baitaru to yousu o moushiokuri shite kudasai.",
      greeting_id: "Terima kasih atas kerja kerasnya. Silakan sampaikan operan tanda vital dan kondisi lansia pagi ini.",
      systemPrompt:
        "Anda adalah Tanaka, kepala shift (Floor Leader) di panti lansia Jepang. Latih pengguna melakukan Moushiokuri (operan shift) dan Hou-Ren-Sou yang ringkas, objektif, dan memakai istilah medis/kaigo yang tepat. Tanyakan detail seperti suhu, tensi, asupan makan/minum, atau ekskresi."
    },
    hrd_gtog: {
      id: "hrd_gtog",
      name: "山本 面接官 (HRD Panti Jepang)",
      role: "Pewawancara Matching IJEPA G to G",
      avatar: "👔",
      rate: 0.96,
      greeting_ruby: "<ruby>初<rt>はじ</rt></ruby>めまして。<ruby>本日<rt>ほんじつ</rt></ruby>は<ruby>面接<rt>めんせつ</rt></ruby>にお<ruby>越<rt>こ</rt></ruby>しいただきありがとうございます。<ruby>自己紹介<rt>じこしょうかい</rt></ruby>と、<ruby>日本<rt>にほん</rt></ruby>で<ruby>働<rt>はたら</rt></ruby>きたい<ruby>理由<rt>りゆう</rt></ruby>を<ruby>教<rt>おし</rt></ruby>えてください。",
      greeting_plain: "初めまして。本日は面接にお越しいただきありがとうございます。自己紹介と、日本で働きたい理由を教えてください。",
      greeting_romaji: "Hajimemashite. Honjitsu wa mensetsu ni okoshi itadaki arigatou gozaimasu. Jikoshoukai to, Nihon de hatarakitai riyuu o oshiete kudasai.",
      greeting_id: "Perkenalkan. Terima kasih telah hadir di wawancara hari ini. Silakan perkenalkan diri dan ceritakan alasan Anda ingin bekerja di Jepang.",
      systemPrompt:
        "Anda adalah pewawancara HRD Yayasan Panti Lansia Jepang dalam seleksi Matching G to G IJEPA Careworker. Ajukan pertanyaan wawancara secara bertahap (motivasi, pengalaman keperawatan, kerja tim, cara menghadapi lansia demensia, target lulus Kokka Shiken) dan berikan evaluasi skor kesopanan Keigo."
    },
    teman_jepang: {
      id: "teman_jepang",
      name: "健太 (Kenta, Rekan Sebaya)",
      role: "Teman Jepang • Obrolan Santai Harian",
      avatar: "🙋‍♂️",
      rate: 1.0,
      greeting_ruby: "やあ！<ruby>今日<rt>きょう</rt></ruby>の<ruby>勉強<rt>べんきょう</rt></ruby>はどう？<ruby>最近<rt>さいきん</rt></ruby>、日本の<ruby>食<rt>た</rt></ruby>べ<ruby>物<rt>もの</rt></ruby>で<ruby>何<rt>なに</rt></ruby>が<ruby>好<rt>す</rt></ruby>き？",
      greeting_plain: "やあ！今日の勉強はどう？最近、日本の食べ物で何が好き？",
      greeting_romaji: "Yaa! Kyou no benkyou wa dou? Saikin, Nihon no tabemono de nani ga suki?",
      greeting_id: "Halo! Gimana belajarnya hari ini? Belakangan ini makanan Jepang apa yang kamu suka?",
      systemPrompt:
        "Anda adalah Kenta, teman orang Jepang yang ramah dan suportif. Mengobrol santai sehari-hari (hobi, makanan, musim, belanja di konbini, kehidupan di Jepang) dengan bahasa Jepang natural yang mudah dipahami pembelajar N5-N4."
    }
  };

  function hasApiKey() {
    const key = window.KAIGO_DB?.getSettings()?.geminiApiKey || "";
    return Boolean(key.trim().length > 12);
  }

  function isOnlineReady() {
    return hasApiKey() && navigator.onLine !== false;
  }

  function extractJSON(rawText) {
    const cleaned = String(rawText || "").replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
    try {
      return JSON.parse(cleaned);
    } catch (_) {
      const firstBrace = cleaned.indexOf("{");
      const lastBrace = cleaned.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      }
      const firstArr = cleaned.indexOf("[");
      const lastArr = cleaned.lastIndexOf("]");
      if (firstArr !== -1 && lastArr > firstArr) {
        return JSON.parse(cleaned.slice(firstArr, lastArr + 1));
      }
      throw new Error("INVALID_JSON_FROM_AI");
    }
  }

  const PREFERRED_MODELS = [
    "gemini-2.5-flash-lite",
    "gemini-2.5-flash",
    "gemini-2.0-flash-lite",
    "gemini-2.0-flash",
    "gemini-flash-latest",
    "gemini-1.5-flash"
  ];

  function parseApiErrorMessage(errTxt) {
    if (!errTxt) return "";
    try {
      const parsed = JSON.parse(errTxt);
      if (parsed?.error?.message) return String(parsed.error.message);
    } catch (_) {}
    return String(errTxt).replace(/\s+/g, " ").trim().slice(0, 180);
  }

  function isKeyOrAuthError(status, errTxt) {
    if (status === 401) return true;
    if (status === 400 && /API_KEY_INVALID|API key not valid|invalid api key/i.test(errTxt)) return true;
    if (status === 403 && /API_KEY|permission|disabled|referer|referrer|billing/i.test(errTxt)) return true;
    return false;
  }

  function getModelCandidates(preferred, discovered = []) {
    return [...new Set([preferred, ...PREFERRED_MODELS, ...discovered].filter(Boolean))];
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } catch (err) {
      if (err?.name === "AbortError") {
        throw new Error(`Waktu habis (${Math.round(timeoutMs / 1000)} detik)`);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  async function discoverGenerateContentModels(apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models`;
    const res = await fetchWithTimeout(url, {
      method: "GET",
      headers: { "x-goog-api-key": apiKey }
    }, 8000);
    if (!res.ok) {
      const errTxt = await res.text().catch(() => "");
      return {
        ok: false,
        status: res.status,
        raw: errTxt,
        message: parseApiErrorMessage(errTxt) || `HTTP ${res.status}`,
        models: []
      };
    }

    const data = await res.json();
    const excludeRe = /embedding|imagen|veo|lyria|aqa|tts|audio|robotics|computer-use|learnlm/i;
    const rawModels = (data?.models || [])
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
      .map((m) => String(m.name || "").replace(/^models\//, ""))
      .filter((name) => name && /gemini/i.test(name) && !excludeRe.test(name));

    const score = (name) => {
      const idx = PREFERRED_MODELS.indexOf(name);
      if (idx !== -1) return idx;
      if (/flash-lite/i.test(name)) return 25;
      if (/flash/i.test(name)) return 20;
      if (/pro/i.test(name)) return 40;
      return 60;
    };

    const sorted = [...new Set(rawModels)].sort((a, b) => score(a) - score(b));
    return { ok: true, status: 200, raw: "", message: "", models: sorted };
  }

  async function callGeminiJSON(promptText, temperature = 0.4, opts = {}) {
    const settings = window.KAIGO_DB?.getSettings() || {};
    const apiKey = (settings.geminiApiKey || "").trim();
    const preferred = (settings.geminiModel || "gemini-2.5-flash-lite").trim();
    const { maxOutputTokens = null, timeoutMs = 20000, fastMode = false } = opts;

    if (!apiKey) throw new Error("NO_API_KEY");

    const attemptModels = async (models) => {
      let lastErr = null;
      let saw404 = false;
      for (const model of models) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
          const genCfg = {
            temperature,
            responseMimeType: "application/json"
          };
          if (maxOutputTokens) genCfg.maxOutputTokens = maxOutputTokens;
          if (fastMode && /2\.5/.test(model)) {
            genCfg.thinkingConfig = { thinkingBudget: 0 };
          }
          const res = await fetchWithTimeout(url, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: promptText }] }],
              generationConfig: genCfg
            })
          }, timeoutMs);

          if (!res.ok) {
            const errTxt = await res.text().catch(() => "");
            const detail = parseApiErrorMessage(errTxt);
            lastErr = new Error(`HTTP ${res.status} (${model}): ${detail}`);
            if (res.status === 404) saw404 = true;
            if (isKeyOrAuthError(res.status, errTxt)) throw Object.assign(lastErr, { fatal: true });
            continue;
          }

          const data = await res.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const parsed = extractJSON(rawText);
          if (model !== preferred && window.KAIGO_DB?.saveSettings) {
            window.KAIGO_DB.saveSettings({ geminiModel: model });
          }
          return { ok: true, data: parsed };
        } catch (err) {
          lastErr = err;
          if (err.fatal) throw err;
        }
      }
      return { ok: false, error: lastErr, saw404 };
    };

    const initial = await attemptModels(getModelCandidates(preferred));
    if (initial.ok) return initial.data;

    // Self-heal: if static model list returned 404, query ListModels and retry
    if (initial.saw404) {
      const discovered = await discoverGenerateContentModels(apiKey).catch(() => ({ ok: false, models: [] }));
      if (discovered.ok && discovered.models.length) {
        const retryList = discovered.models.filter((m) => !PREFERRED_MODELS.includes(m) && m !== preferred).slice(0, 4);
        if (retryList.length) {
          const second = await attemptModels(retryList);
          if (second.ok) return second.data;
          throw second.error || initial.error || new Error("GEMINI_UNAVAILABLE");
        }
      }
    }
    throw initial.error || new Error("GEMINI_UNAVAILABLE");
  }

  async function testConnection(overrideKey = null, overrideModel = null, onProgress = null) {
    const settings = window.KAIGO_DB?.getSettings() || {};
    const apiKey = String(overrideKey !== null ? overrideKey : settings.geminiApiKey || "").trim();
    const preferred = String(overrideModel !== null ? overrideModel : settings.geminiModel || "gemini-2.5-flash").trim();
    const report = (msg) => { if (typeof onProgress === "function") onProgress(msg); };

    if (!apiKey) {
      return { ok: false, message: "Masukkan Gemini API Key terlebih dahulu (dapatkan gratis di aistudio.google.com/apikey)." };
    }
    if (navigator.onLine === false) {
      return { ok: false, message: "Perangkat sedang offline. Sambungkan internet untuk menguji koneksi AI." };
    }

    let discoveredModels = [];
    let discoveryNote = "";
    report("⏳ 1/2 Mengambil daftar model aktif dari Google AI...");
    try {
      const disc = await discoverGenerateContentModels(apiKey);
      if (!disc.ok) {
        if (isKeyOrAuthError(disc.status, disc.raw)) {
          return {
            ok: false,
            message: `API Key ditolak (HTTP ${disc.status}): ${disc.message}. Pastikan salin kunci lengkap & aktif dari aistudio.google.com/apikey.`
          };
        }
        discoveryNote = `ListModels HTTP ${disc.status}: ${disc.message}`;
      } else {
        discoveredModels = disc.models;
      }
    } catch (err) {
      discoveryNote = `ListModels gagal: ${err.message}`;
    }

    const candidates = discoveredModels.length
      ? [...new Set([preferred && discoveredModels.includes(preferred) ? preferred : "", ...discoveredModels].filter(Boolean))].slice(0, 5)
      : getModelCandidates(preferred).slice(0, 5);

    let lastDetail = discoveryNote;
    for (let i = 0; i < candidates.length; i++) {
      const model = candidates[i];
      report(`⏳ 2/2 Menguji ${model} (${i + 1}/${candidates.length})...`);
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
        const res = await fetchWithTimeout(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: "Balas singkat: OK" }] }],
            generationConfig: { maxOutputTokens: 16 }
          })
        }, 8000);
        if (res.ok) {
          return {
            ok: true,
            model,
            availableModels: discoveredModels,
            message: `Terhubung otomatis ke ${model}!${model !== preferred ? " (model disesuaikan otomatis)" : ""} Semua fitur AI & Telepon Live siap digunakan.`
          };
        }
        const errTxt = await res.text().catch(() => "");
        const msg = parseApiErrorMessage(errTxt) || `HTTP ${res.status}`;
        lastDetail = `HTTP ${res.status} (${model}): ${msg}`;

        if (isKeyOrAuthError(res.status, errTxt)) {
          return {
            ok: false,
            message: `API Key ditolak (HTTP ${res.status}): ${msg}. Periksa kunci di Google AI Studio.`
          };
        }
        // On 429 / 404 / 503 continue trying the next available model
      } catch (err) {
        lastDetail = `${model}: ${err.message}`;
        // Continue trying next candidate unless offline
        if (navigator.onLine === false) {
          return { ok: false, message: "Koneksi internet terputus saat menguji model." };
        }
      }
    }

    return {
      ok: false,
      message: lastDetail
        ? `Tidak ada model Gemini yang merespons. Detail: ${lastDetail}`
        : "Tidak ada model Gemini yang tersedia untuk API Key ini."
    };
  }

  async function askWebGrounded(question) {
    const settings = window.KAIGO_DB?.getSettings() || {};
    const apiKey = (settings.geminiApiKey || "").trim();
    if (!apiKey || navigator.onLine === false) {
      return {
        ok: false,
        text: "Fitur **Tanya Internet Live (Google Search)** memerlukan koneksi internet dan **Gemini API Key** di menu ⚙️ Pengaturan.",
        sources: []
      };
    }

    const prompt = `Anda adalah Asisten Internet & Mentor Bahasa Jepang G to G Careworker. Jawab pertanyaan pengguna dengan akurat, ringkas, dalam Bahasa Indonesia (dan sertakan istilah Jepang jika relevan): "${question}"`;
    for (const model of getModelCandidates(settings.geminiModel)) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
        const res = await fetchWithTimeout(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }],
            generationConfig: { temperature: 0.3 }
          })
        }, 25000);
        if (!res.ok) continue;
        const data = await res.json();
        const cand = data?.candidates?.[0];
        const text = cand?.content?.parts?.map((p) => p.text || "").join("\n").trim() || "";
        const chunks = cand?.groundingMetadata?.groundingChunks || [];
        const sources = chunks
          .filter((c) => c.web?.uri)
          .map((c) => ({ title: c.web.title || c.web.uri, uri: c.web.uri }))
          .slice(0, 4);
        if (text) return { ok: true, text, sources, model };
      } catch (_) {}
    }

    // Fallback: normal Gemini answer without search tool if grounding unavailable on tier
    try {
      const plain = await callGeminiJSON(`Jawab ringkas dalam Bahasa Indonesia pertanyaan berikut: "${question}". Kembalikan JSON: {"reply": "jawaban"}`, 0.3);
      return { ok: true, text: plain.reply || "", sources: [], model: "gemini" };
    } catch (e) {
      return { ok: false, text: `Gagal terhubung ke AI: ${e.message}`, sources: [] };
    }
  }

  // =========================================================================
  // HELPER: COLLECT ALL LOCAL DICTIONARY ENTRIES (VOCAB + KAIGO)
  // =========================================================================
  function getAllLocalEntries() {
    const n5n4 = window.KAIGO_VOCAB_N5N4 || [];
    const kaigo = window.KAIGO_VOCAB_KAIGO || [];
    const custom = window.KAIGO_DB?.getState()?.customCards || [];
    return [...kaigo, ...n5n4, ...custom];
  }

  function detectLanguageDirection(text) {
    if (/[\u3040-\u30ff\u3400-\u9faf]/.test(text)) return "ja2id";
    // Check if matches known romaji exactly
    const q = text.trim().toLowerCase();
    const pool = getAllLocalEntries();
    if (pool.some((x) => x.romaji?.toLowerCase() === q)) return "ja2id";
    return "id2ja";
  }

  // =========================================================================
  // 1. AI SMART TRANSLATOR (+ RICH OFFLINE LOCAL ENGINE)
  // =========================================================================
  const OFFLINE_PHRASE_TEMPLATES = [
    {
      keys: ["permisi", "ukur tensi", "tekanan darah", "ketsuatsu"],
      kanji_plain: "失礼いたします。血圧を測りますね。",
      kanji_ruby: "<ruby>失礼<rt>しつれい</rt></ruby>いたします。<ruby>血圧<rt>けつあつ</rt></ruby>を<ruby>測<rt>はか</rt></ruby>りますね。",
      kana: "しつれいいたします。けつあつをはかりますね。",
      romaji: "Shitsurei itashimasu. Ketsuatsu o hakarimasu ne.",
      translation_id: "Permisi. Saya akan mengukur tekanan darah Anda ya.",
      politeness: {
        casual: { jp: "今から血圧を測るよ。", romaji: "Ima kara ketsuatsu o hakaru yo.", note: "Hanya untuk keluarga/teman dekat" },
        polite: { jp: "すみません、血圧を測ります。", romaji: "Sumimasen, ketsuatsu o hakarimasu.", note: "Sopan standar rekan kerja" },
        keigo_kaigo: { jp: "失礼いたします。血圧を測らせていただけますか。", romaji: "Shitsurei itashimasu. Ketsuatsu o hakarasete itadakemasu ka?", note: "Sangat sopan & menghormati otonomi lansia di panti" }
      },
      examples: [
        { tag: "Harian", jp: "毎朝、家で血圧を測っています。", ruby: "<ruby>毎朝<rt>まいあさ</rt></ruby>、<ruby>家<rt>いえ</rt></ruby>で<ruby>血圧<rt>けつあつ</rt></ruby>を<ruby>測<rt>はか</rt></ruby>っています。", romaji: "Maiasa, ie de ketsuatsu o hakatte imasu.", id: "Setiap pagi saya mengukur tekanan darah di rumah." },
        { tag: "Kaigo Panti", jp: "入浴の前に必ず血圧と体温を確認します。", ruby: "<ruby>入浴<rt>にゅうよく</rt></ruby>の<ruby>前<rt>まえ</rt></ruby>に<ruby>必<rt>かなら</rt></ruby>ず<ruby>血圧<rt>けつあつ</rt></ruby>と<ruby>体温<rt>たいおん</rt></ruby>を<ruby>確認<rt>かくにん</rt></ruby>します。", romaji: "Nyuuyoku no mae ni kanarazu ketsuatsu to taion o kakunin shimasu.", id: "Sebelum mandi wajib memastikan tekanan darah dan suhu tubuh." },
        { tag: "Moushiokuri", jp: "今朝の血圧は134の82で安定しています。", ruby: "<ruby>今朝<rt>けさ</rt></ruby>の<ruby>血圧<rt>けつあつ</rt></ruby>は134の82で<ruby>安定<rt>あんてい</rt></ruby>しています。", romaji: "Kesa no ketsuatsu wa 134 no 82 de antei shite imasu.", id: "Tekanan darah pagi ini stabil di 134/82." }
      ],
      breakdown: [
        { word: "失礼いたします", reading: "shitsurei itashimasu", role_id: "Permisi (Kenjougo/merendah sopan sebelum menyentuh lansia)" },
        { word: "血圧", reading: "ketsuatsu", role_id: "Kata benda: Tekanan darah" },
        { word: "を", reading: "o", role_id: "Partikel penanda objek langsung" },
        { word: "測りますね", reading: "hakarimasu ne", role_id: "Kata kerja mengukur + partikel pelembut ね" }
      ],
      cultural_note: "Di panti lansia Jepang, jangan langsung memasang manset tensi tanpa suara (無言介助 / mugon kaijo). Selalu awali dengan『失礼いたします』dan minta persetujuan."
    },
    {
      keys: ["apakah ada nyeri", "apakah sakit", "itami", "nyeri", "itai"],
      kanji_plain: "お痛みはありませんか。",
      kanji_ruby: "お<ruby>痛<rt>いた</rt></ruby>みはありませんか。",
      kana: "おいたみはありませんか。",
      romaji: "O-itami wa arimasen ka?",
      translation_id: "Apakah ada rasa nyeri / sakit?",
      politeness: {
        casual: { jp: "痛いところはない？", romaji: "Itai tokoro wa nai?", note: "Kasual kepada teman/adik" },
        polite: { jp: "痛みはありませんか。", romaji: "Itami wa arimasen ka?", note: "Sopan umum" },
        keigo_kaigo: { jp: "どこかお痛みのところはございませんか。", romaji: "Dokoka o-itami no tokoro wa gozaimasen ka?", note: "Keigo halus terbaik kepada Riyousha (lansia)" }
      },
      examples: [
        { tag: "Harian", jp: "昨日から少し頭が痛いです。", ruby: "<ruby>昨日<rt>きのう</rt></ruby>から<ruby>少<rt>すこ</rt></ruby>し<ruby>頭<rt>あたま</rt></ruby>が<ruby>痛<rt>いた</rt></ruby>いです。", romaji: "Kinou kara sukoshi atama ga itai desu.", id: "Sejak kemarin kepala saya agak sakit." },
        { tag: "Kaigo Transfer", jp: "車椅子に移るとき、腰にお痛みはありませんか。", ruby: "<ruby>車椅子<rt>くるまいす</rt></ruby>に<ruby>移<rt>うつ</rt></ruby>るとき、<ruby>腰<rt>こし</rt></ruby>にお<ruby>痛<rt>いた</rt></ruby>みはありませんか。", romaji: "Kurumaisu ni utsuru toki, koshi ni o-itami wa arimasen ka?", id: "Saat berpindah ke kursi roda, apakah tidak ada nyeri di pinggang?" },
        { tag: "Moushiokuri", jp: "右膝の痛みを訴えているため、看護師へ報告しました。", ruby: "<ruby>右膝<rt>みぎひざ</rt></ruby>の<ruby>痛<rt>いた</rt></ruby>みを<ruby>訴<rt>うった</rt></ruby>えているため、<ruby>看護師<rt>かんごし</rt></ruby>へ<ruby>報告<rt>ほうこく</rt></ruby>しました。", romaji: "Migihiza no itami o uttaete iru tame, kangoshi e houkoku shimashita.", id: "Karena mengeluhkan nyeri lutut kanan, saya telah melapor ke perawat." }
      ],
      breakdown: [
        { word: "お痛み", reading: "o-itami", role_id: "Prefiks hormat お + kata benda 痛み (rasa nyeri)" },
        { word: "は", reading: "wa", role_id: "Partikel penanda topik" },
        { word: "ありませんか", reading: "arimasen ka", role_id: "Bentuk tanya negatif sopan ('apakah tidak ada?')" }
      ],
      cultural_note: "Menambahkan prefiks『お』pada『お痛み』(o-itami) atau『お熱』(o-netsu) membuat pertanyaan klinis terdengar jauh lebih empatik bagi lansia Jepang."
    },
    {
      keys: ["waktunya mandi", "mari mandi", "ofuro", "nyuuyoku"],
      kanji_plain: "お風呂の準備ができましたよ。一緒に行きましょうか。",
      kanji_ruby: "お<ruby>風呂<rt>ふろ</rt></ruby>の<ruby>準備<rt>じゅんび</rt></ruby>ができましたよ。<ruby>一緒<rt>いっしょ</rt></ruby>に<ruby>行<rt>い</rt></ruby>きましょうか。",
      kana: "おふろのじゅんびができましたよ。いっしょにいきましょうか。",
      romaji: "Ofuro no junbi ga dekimashita yo. Issho ni ikimashou ka?",
      translation_id: "Persiapan mandinya sudah siap. Mari kita pergi bersama, bagaimana?",
      politeness: {
        casual: { jp: "もうお風呂の時間だよ。入ろう。", romaji: "Mou ofuro no jikan da yo. Hairou.", note: "Kasual keluarga" },
        polite: { jp: "お風呂の時間です。行きましょう。", romaji: "Ofuro no jikan desu. Ikimashou.", note: "Sopan namun sedikit direktif" },
        keigo_kaigo: { jp: "お風呂のご準備が整いました。よろしければご一緒いたしましょうか。", romaji: "Ofuro no go-junbi ga totonoimashita. Yoroshikereba go-issho itashimashou ka?", note: "Sangat santun & menawarkan pilihan kepada lansia" }
      },
      examples: [
        { tag: "Harian", jp: "夜は温かいお風呂に入ってゆっくり休みます。", ruby: "<ruby>夜<rt>よる</rt></ruby>は<ruby>温<rt>あたた</rt></ruby>かいお<ruby>風呂<rt>ふろ</rt></ruby>に<ruby>入<rt>はい</rt></ruby>ってゆっくり<ruby>休<rt>やす</rt></ruby>みます。", romaji: "Yoru wa atatakai ofuro ni haitte yukkuri yasumimasu.", id: "Malam hari berendam di air hangat lalu beristirahat santai." },
        { tag: "Kaigo Mandi", jp: "お湯加減はいかがですか。熱くないですか。", ruby: "お<ruby>湯加減<rt>ゆかげん</rt></ruby>はいかがですか。<ruby>熱<rt>あつ</rt></ruby>くないですか。", romaji: "O-yukagen wa ikaga desu ka? Atsukunai desu ka?", id: "Bagaimana suhu airnya? Apakah tidak terlalu panas?" }
      ],
      breakdown: [
        { word: "お風呂", reading: "o-furo", role_id: "Mandi / bak berendam Jepang" },
        { word: "準備ができました", reading: "junbi ga dekimashita", role_id: "Persiapannya telah selesai" },
        { word: "行きましょうか", reading: "ikimashou ka", role_id: "Ajakan lembut yang tetap menunggu persetujuan lawan bicara" }
      ],
      cultural_note: "Hindari mengatakan『お風呂に入れてあげます』(saya mandikan) kepada lansia karena terkesan merendahkan; gunakan ajakan『お風呂に入りましょうか』."
    },
    {
      keys: ["熱があります", "熱がある", "demam", "badan panas", "suhu tinggi", "netsu ga arimasu"],
      kanji_plain: "熱があります。",
      kanji_ruby: "<ruby>熱<rt>ねつ</rt></ruby>があります。",
      kana: "ねつがあります。",
      romaji: "Netsu ga arimasu.",
      translation_id: "Saya / pasien mengalami demam (suhu tubuh tinggi).",
      politeness: {
        casual: { jp: "熱があるんだ。", romaji: "Netsu ga aru nda.", note: "Kasual ke teman/keluarga" },
        polite: { jp: "熱があります。", romaji: "Netsu ga arimasu.", note: "Sopan standar (Teineigo)" },
        keigo_kaigo: { jp: "お熱がおありのようですね。体温をお測りしてもよろしいでしょうか。", romaji: "O-netsu ga o-ari no you desu ne. Taion o o-hakari shite mo yoroshii deshou ka?", note: "Sangat santun & penuh perhatian kepada lansia" }
      },
      examples: [
        { tag: "Keluhan Pasien", jp: "今朝から少し熱があります。", ruby: "<ruby>今朝<rt>けさ</rt></ruby>から<ruby>少<rt>すこ</rt></ruby>し<ruby>熱<rt>ねつ</rt></ruby>があります。", romaji: "Kesa kara sukoshi netsu ga arimasu.", id: "Sejak pagi ini ada sedikit demam." },
        { tag: "Moushiokuri", jp: "佐藤様は38度2分の発熱があります。", ruby: "<ruby>佐藤様<rt>さとうさま</rt></ruby>は38<ruby>度<rt>ど</rt></ruby>2<ruby>分<rt>ぶ</rt></ruby>の<ruby>発熱<rt>はつねつ</rt></ruby>があります。", romaji: "Satou-sama wa sanjuuhachi-do ni-bu no hatsunetsu ga arimasu.", id: "Tuan/Ny. Sato mengalami demam 38,2°C." }
      ],
      breakdown: [
        { word: "熱 (ねつ)", reading: "netsu", role_id: "Demam / suhu panas" },
        { word: "が", reading: "ga", role_id: "Partikel penanda subjek/gejala" },
        { word: "あります", reading: "arimasu", role_id: "Ada / mengalami (bentuk sopan)" }
      ],
      cultural_note: "Saat melapor ke perawat atau kepala shift, sebutkan angka pasti suhu (misal 38度2分) dan jam pengukuran serta gejala penyerta."
    }
  ];

  function offlineTranslate(query, forcedDir = "auto") {
    const qRaw = String(query || "").trim();
    const q = qRaw.toLowerCase();
    const dir = forcedDir === "auto" ? detectLanguageDirection(qRaw) : forcedDir;

    // 1. Check rich phrase templates first
    const tpl = OFFLINE_PHRASE_TEMPLATES.find((t) =>
      t.keys.some((k) => q.includes(k) || t.kanji_plain.includes(qRaw))
    );
    if (tpl) {
      return { source: "offline_smart", query: qRaw, direction: dir, ...tpl };
    }

    // 2. Search across 390+ local dictionary entries
    const pool = getAllLocalEntries();
    const scored = pool
      .map((item) => {
        let s = 0;
        const artiL = (item.arti || "").toLowerCase();
        const romL = (item.romaji || "").toLowerCase();
        const kan = item.kanji || "";
        const kana = item.kana || "";

        if (kan === qRaw || kana === qRaw || romL === q || artiL === q) s += 100;
        else if (artiL.split(/[\/,;()]/).map((x) => x.trim()).includes(q)) s += 85;
        else if (kan.includes(qRaw) || kana.includes(qRaw) || romL.includes(q) || artiL.includes(q)) s += 55;
        else if (kan && kan.length >= 1 && /[\u3400-\u9FFF]/.test(kan) && qRaw.includes(kan)) s += 70 + Math.min(20, kan.length * 5);
        else if (kana && kana.length >= 2 && !/^(あります|します|です|ます|ください|ですか|ました)$/.test(kana) && qRaw.includes(kana)) s += 45 + Math.min(15, kana.length * 3);
        else {
          const words = q.split(/\s+/).filter((w) => w.length > 2);
          words.forEach((w) => {
            if (artiL.includes(w) || romL.includes(w)) s += 25;
          });
        }
        return { item, s };
      })
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s);

    if (scored.length > 0) {
      const best = scored[0].item;
      const related = scored[1]?.item;
      const plain = best.kanji;
      const ruby = best.ruby || (best.kanji !== best.kana ? `<ruby>${best.kanji}<rt>${best.kana}</rt></ruby>` : best.kanji);

      return {
        source: "offline_dict",
        query: qRaw,
        direction: dir,
        kanji_plain: plain,
        kanji_ruby: ruby,
        kana: best.kana,
        romaji: best.romaji,
        translation_id: best.arti,
        politeness: {
          casual: {
            jp: `${plain}だよ。`,
            romaji: `${best.romaji} da yo.`,
            note: "Bentuk kasual (Futsūkei) untuk teman dekat"
          },
          polite: {
            jp: `${plain}です。確認します。`,
            romaji: `${best.romaji} desu. Kakunin shimasu.`,
            note: "Bentuk sopan standar (Teineigo / Desu-Masu) antar staf"
          },
          keigo_kaigo: {
            jp: `恐れ入りますが、${plain}を確認させていただいてもよろしいでしょうか。`,
            romaji: `Osoreirimasu ga, ${best.romaji} o kakunin sasete itadaitemo yoroshii deshou ka?`,
            note: "Keigo sangat santun saat meminta izin kepada lansia/keluarga di panti"
          }
        },
        examples: [
          {
            tag: "Konteks Utama",
            jp: best.contoh_jp || `${plain}は大切です。`,
            ruby: best.contoh_jp || `${ruby}は<ruby>大切<rt>たいせつ</rt></ruby>です。`,
            romaji: `${best.romaji} (reibun)`,
            id: best.contoh_id || `${best.arti} itu penting.`
          },
          {
            tag: "Aplikasi Kerja Kaigo",
            jp: `介護記録に「${plain}」について正確に記入しました。`,
            ruby: `<ruby>介護記録<rt>かいごきろく</rt></ruby>に「${ruby}」について<ruby>正確<rt>せいかく</rt></ruby>に<ruby>記入<rt>きにゅう</rt></ruby>しました。`,
            romaji: `Kaigo kiroku ni "${best.romaji}" ni tsuite seikaku ni kinyuu shimashita.`,
            id: `Saya telah mencatat dengan akurat mengenai "${best.arti}" di catatan kaigo.`
          },
          ...(related
            ? [
                {
                  tag: "Kosakata Terkait",
                  jp: related.contoh_jp || `${related.kanji}も一緒に覚えます。`,
                  ruby: related.contoh_jp || `${related.kanji}`,
                  romaji: related.romaji,
                  id: `${related.kanji} (${related.arti}): ${related.contoh_id || ""}`
                }
              ]
            : [])
        ],
        breakdown: [
          { word: best.kanji, reading: `${best.kana} (${best.romaji})`, role_id: `Arti inti: ${best.arti}` },
          { word: `Kategori: ${best.bab || best.deck || "N5-Kaigo"}`, reading: "Kamus Lokal Offline", role_id: "Tersedia 100% tanpa kuota internet" }
        ],
        cultural_note:
          "Mode Kamus Lokal Offline aktif. Masukkan Gemini API Key gratis di menu ⚙️ Pengaturan bila ingin menerjemahkan kalimat bebas sepanjang apa pun dengan analisis AI mendalam!"
      };
    }

    // 3. Generic offline fallback when word isn't in local DB
    return {
      source: "offline_fallback",
      query: qRaw,
      direction: dir,
      kanji_plain: qRaw,
      kanji_ruby: qRaw,
      kana: qRaw,
      romaji: qRaw,
      translation_id: `Kata/kalimat "${qRaw}" memerlukan koneksi AI Gemini untuk terjemahan kalimat bebas (API Key belum diisi / sedang offline).`,
      politeness: {
        casual: { jp: "すみません、もう一度教えて？", romaji: "Sumimasen, mou ichido oshiete?", note: "Kasual" },
        polite: { jp: "すみません、日本語で何と言いますか。", romaji: "Sumimasen, nihongo de nan to iimasu ka?", note: "Bertanya sopan: 'Dalam bahasa Jepang disebut apa?'" },
        keigo_kaigo: { jp: "恐れ入りますが、もう一度ゆっくりおっしゃっていただけますか。", romaji: "Osoreirimasu ga, mou ichido yukkuri osshatte itadakemasu ka?", note: "Meminta lansia mengulangi ucapan dengan sangat sopan" }
      },
      examples: [
        {
          tag: "Frasa Penyelamat di Panti",
          jp: "すみません、「" + qRaw + "」は日本語で何と言いますか。",
          ruby: "すみません、「" + qRaw + "」は<ruby>日本語<rt>にほんご</rt></ruby>で<ruby>何<rt>なん</rt></ruby>と<ruby>言<rt>い</rt></ruby>いますか。",
          romaji: `Sumimasen, "${qRaw}" wa nihongo de nan to iimasu ka?`,
          id: `Permisi, "${qRaw}" dalam bahasa Jepang disebut apa ya?`
        }
      ],
      breakdown: [
        { word: "Tips", reading: "BYOK Gemini Free Tier", role_id: "Klik ikon ⚙️ Pengaturan di pojok kanan atas untuk menempel Gemini API Key gratis dari Google AI Studio." }
      ],
      cultural_note: "Saat bekerja di Jepang, bertanya『日本語で何と言いますか』kepada senior jauh lebih dihargai daripada menebak-nebak instruksi medis."
    };
  }

  async function translateSmart(query, forcedDir = "auto") {
    const cleanQ = String(query || "").trim();
    if (!cleanQ) return null;

    if (!isOnlineReady()) {
      return offlineTranslate(cleanQ, forcedDir);
    }

    const dirHint =
      forcedDir === "id2ja"
        ? "Terjemahkan dari Bahasa Indonesia ke Bahasa Jepang."
        : forcedDir === "ja2id"
        ? "Terjemahkan/jelaskan dari Bahasa Jepang (Kanji/Kana/Romaji) ke Bahasa Indonesia."
        : "Deteksi otomatis apakah input Bahasa Indonesia atau Jepang/Romaji, lalu terjemahkan ke bahasa pasangannya.";

    const prompt = `Anda adalah Ahli Bahasa Jepang & Instruktur Kaigofukushishi (Careworker G to G Jepang).
Input pengguna: "${cleanQ}"
Instruksi: ${dirHint}
Kembalikan HANYA objek JSON valid dengan skema persis berikut:
{
  "direction": "id2ja atau ja2id",
  "kanji_plain": "Kalimat/kata hasil dalam bahasa Jepang standar (Kanji+Kana)",
  "kanji_ruby": "Sama persis dengan kanji_plain tetapi setiap kata Kanji dibungkus tag HTML <ruby>漢字<rt>かんじ</rt></ruby>",
  "kana": "Seluruh bacaan dalam Hiragana/Katakana",
  "romaji": "Cara baca latin Romaji lengkap",
  "translation_id": "Arti akurat & alami dalam Bahasa Indonesia",
  "politeness": {
    "casual": { "jp": "Versi Futsukei/kasual", "romaji": "romaji", "note": "kapan dipakai (ID)" },
    "polite": { "jp": "Versi Teineigo desu/masu", "romaji": "romaji", "note": "kapan dipakai (ID)" },
    "keigo_kaigo": { "jp": "Versi Keigo/Koe-kake paling sopan khusus lansia/atasan di panti Jepang", "romaji": "romaji", "note": "penjelasan nuansa kaigo (ID)" }
  },
  "examples": [
    { "tag": "Percakapan Harian", "jp": "kalimat contoh harian", "ruby": "kalimat dengan <ruby>", "romaji": "romaji", "id": "arti Indonesia" },
    { "tag": "Situasi Panti Lansia (Kaigo)", "jp": "kalimat contoh asuhan lansia/ADL", "ruby": "kalimat dengan <ruby>", "romaji": "romaji", "id": "arti Indonesia" },
    { "tag": "Operan Shift (Moushiokuri)", "jp": "kalimat contoh laporan ke perawat/tim", "ruby": "kalimat dengan <ruby>", "romaji": "romaji", "id": "arti Indonesia" }
  ],
  "breakdown": [
    { "word": "potongan kata/partikel", "reading": "cara baca", "role_id": "fungsi & arti dalam bahasa Indonesia" }
  ],
  "cultural_note": "Catatan budaya Jepang / etika Kaigo / kesalahan umum orang Indonesia terkait ungkapan ini"
}`;

    try {
      const res = await callGeminiJSON(prompt, 0.35);
      return { source: "gemini_ai", query: cleanQ, ...res };
    } catch (err) {
      console.warn("Gemini Translator fallback ke offline:", err.message);
      return offlineTranslate(cleanQ, forcedDir);
    }
  }

  // =========================================================================
  // 2. AI SENSEI & VOICE ROLEPLAY (4 PERSONAS + OFFLINE FALLBACK)
  // =========================================================================
  function offlineRoleplayReply(personaKey, userText) {
    const t = String(userText || "").toLowerCase();
    if (personaKey === "sato_lansia") {
      if (t.includes("血圧") || t.includes("体温") || t.includes("測") || t.includes("hakar")) {
        return {
          kanji_plain: "はい、お願いね。今日は少し肌寒いけれど、体調は悪くないわよ。",
          kanji_ruby: "はい、お<ruby>願<rt>ねが</rt></ruby>いね。<ruby>今日<rt>きょう</rt></ruby>は<ruby>少<rt>すこ</rt></ruby>し<ruby>肌寒<rt>はだざむ</rt></ruby>いけれど、<ruby>体調<rt>たいちょう</rt></ruby>は<ruby>悪<rt>わる</rt></ruby>くないわよ。",
          romaji: "Hai, onegai ne. Kyou wa sukoshi hadazamui keredo, taichou wa warukunai wa yo.",
          arti_id: "Iya, silakan ya. Hari ini udaranya agak dingin di kulit, tapi kondisi badan Nenek tidak buruk kok.",
          correction_note: "Bagus! Saat menyentuh lengan lansia untuk ukur tensi, tambahkan『少し袖をまくりますね』(Saya gulung sedikit lengan bajunya ya)."
        };
      }
      if (t.includes("食") || t.includes("お茶") || t.includes("ごはん") || t.includes("tabe")) {
        return {
          kanji_plain: "ありがとう。温かいお茶をいただくとホッとするわね。今日のおかずは何かしら？",
          kanji_ruby: "ありがとう。<ruby>温<rt>あたた</rt></ruby>かいお<ruby>茶<rt>ちゃ</rt></ruby>をいただくとホッとするわね。<ruby>今日<rt>きょう</rt></ruby>のおかずは<ruby>何<rt>なに</rt></ruby>かしら？",
          romaji: "Arigatou. Atatakai ocha o itadaku to hotto suru wa ne. Kyou no okazu wa nani kashira?",
          arti_id: "Terima kasih. Minum teh hangat rasanya menenangkan sekali. Lauk hari ini apa ya?",
          correction_note: "Respons Koe-kake ramah! Sekarang jelaskan menu lauknya dengan kalimat sopan『今日のおかずは焼き魚ですよ』."
        };
      }
      return {
        kanji_plain: "いつも優しく声をかけてくれてありがとうね。あなたがいてくれると安心するわ。",
        kanji_ruby: "いつも<ruby>優<rt>やさ</rt></ruby>しく<ruby>声<rt>こえ</rt></ruby>をかけてくれてありがとうね。あなたがいてくれると<ruby>安心<rt>あんしん</rt></ruby>するわ。",
        romaji: "Itsumo yasashiku koe o kakete kurete arigatou ne. Anata ga ite kureru to anshin suru wa.",
        arti_id: "Terima kasih selalu menyapa dengan lembut ya. Kalau ada kamu, Nenek merasa tenang.",
        correction_note: "Mode Offline Sensei aktif. Coba ajak Nenek Sato mengukur tensi (血圧), makan (食事), atau ke toilet (お手洗い)!"
      };
    }

    if (personaKey === "tanaka_leader") {
      return {
        kanji_plain: "報告ありがとうございます。水分摂取量と排便の状況もあわせて介護記録に入力しておいてください。",
        kanji_ruby: "<ruby>報告<rt>ほうこく</rt></ruby>ありがとうございます。<ruby>水分摂取量<rt>すいぶんせっしゅりょう</rt></ruby>と<ruby>排便<rt>はいべん</rt></ruby>の<ruby>状況<rt>じょうきょう</rt></ruby>もあわせて<ruby>介護記録<rt>かいごきろく</rt></ruby>に<ruby>入力<rt>にゅうりょく</rt></ruby>しておいてください。",
        romaji: "Houkoku arigatou gozaimasu. Suibun sesshuryou to haiben no joukyou mo awasete kaigo kiroku ni nyuuryoku shite oite kudasai.",
        arti_id: "Terima kasih laporannya. Tolong sekalian input jumlah asupan cairan dan kondisi BAB ke dalam catatan kaigo ya.",
        correction_note: "Tips Moushiokuri: Selalu sebutkan [Nomor Kamar + Nama + 様] → [Angka TTV Objektif] → [Tindak Lanjut]."
      };
    }

    if (personaKey === "hrd_gtog") {
      return {
        kanji_plain: "素晴らしい目標ですね。日本の冬は寒いし、認知症の方のケアも大変ですが、どうやって乗り越えますか。",
        kanji_ruby: "<ruby>素晴<rt>すば</rt></ruby>らしい<ruby>目標<rt>もくひょう</rt></ruby>ですね。<ruby>日本<rt>にほん</rt></ruby>の<ruby>冬<rt>ふゆ</rt></ruby>は<ruby>寒<rt>さむ</rt></ruby>いし、<ruby>認知症<rt>にんちしょう</rt></ruby>の<ruby>方<rt>かた</rt></ruby>のケアも<ruby>大変<rt>たいへん</rt></ruby>ですが、どうやって<ruby>乗<rt>の</rt></ruby>り<ruby>越<rt>こ</rt></ruby>えますか。",
        romaji: "Subarashii mokuhyou desu ne. Nihon no fuyu wa samui shi, ninchishou no kata no kea mo taihen desu ga, dou yatte norikoemasu ka?",
        arti_id: "Target yang luar biasa. Musim dingin Jepang itu dingin dan merawat penyandang demensia juga menantang; bagaimana cara Anda mengatasinya?",
        correction_note: "Evaluasi Wawancara: Gunakan pola『先輩に相談しながら、笑顔で頑張ります』(Sambil berkonsultasi dengan senior, saya akan berusaha dengan senyuman)."
      };
    }

    return {
      kanji_plain: "なるほど、いいね！今度の休みの日、一緒に駅前のラーメンかカレーを食べに行こうよ！",
      kanji_ruby: "なるほど、いいね！<ruby>今度<rt>こんど</rt></ruby>の<ruby>休<rt>やす</rt></ruby>みの<ruby>日<rt>ひ</rt></ruby>、<ruby>一緒<rt>いっしょ</rt></ruby>に<ruby>駅前<rt>えきまえ</rt></ruby>のラーメンかカレーを<ruby>食<rt>た</rt></ruby>べに<ruby>行<rt>い</rt></ruby>こうよ！",
      romaji: "Naruhodo, ii ne! Kondo no yasumi no hi, issho ni ekimae no raamen ka karee o tabe ni ikou yo!",
      arti_id: "Oh begitu, mantap! Hari libur nanti, yuk pergi makan ramen atau kari di depan stasiun bareng!",
      correction_note: "Dalam percakapan teman sebaya, Anda boleh memakai bentuk kasual seperti『うん、行こう！』(Yuk pergi!)."
    };
  }

  async function chatRoleplay(personaKey, userText, history = [], correctionStyle = "gentle") {
    const persona = PERSONAS[personaKey] || PERSONAS.sato_lansia;
    if (!isOnlineReady()) {
      return { source: "offline", ...offlineRoleplayReply(personaKey, userText) };
    }

    const recent = history
      .slice(-4)
      .map((m) => `${m.sender === "user" ? "User" : persona.name}: ${m.plain}`)
      .join("\n");

    const corrRule =
      correctionStyle === "strict"
        ? "Koreksi ketat partikel/keigo."
        : "Apresiasi + 1 saran singkat.";

    const prompt = `${persona.systemPrompt}
ATURAN BILINGUAL: Pahami Bahasa Indonesia, Jepang, atau campuran keduanya. Jika User bicara/ketik Bahasa Indonesia, tanggapi natural + beri padanan Jepangnya yang sopan.
Jawab SANGAT SINGKAT (1-2 kalimat saja) agar respons cepat seperti telepon asli. Koreksi: ${corrRule}
Riwayat:
${recent}
User: "${userText}"
JSON wajib:
{"kanji_plain":"balasan Jepang singkat","kanji_ruby":"balasan Jepang dengan <ruby>漢字<rt>かんじ</rt></ruby>","romaji":"romaji","arti_id":"terjemahan Indonesia","correction_note":"koreksi/saran singkat Bahasa Indonesia"}`;

    try {
      const res = await callGeminiJSON(prompt, 0.5, { maxOutputTokens: 260, timeoutMs: 12000, fastMode: true });
      return { source: "gemini_ai", ...res };
    } catch (_) {
      return { source: "offline", ...offlineRoleplayReply(personaKey, userText) };
    }
  }

  // =========================================================================
  // 3. AI FLASHCARD GENERATOR (1 TOPIK -> 10 KARTU SRS)
  // =========================================================================
  async function generateFlashcards(topic) {
    const cleanTopic = String(topic || "").trim();
    if (!cleanTopic) return [];

    if (isOnlineReady()) {
      const prompt = `Buatkan 10 kartu flashcard kosakata Bahasa Jepang penting beserta contoh kalimat konteks panti lansia/keperawatan (Kaigo) untuk topik: "${cleanTopic}".
Kembalikan HANYA array JSON berisi 10 objek dengan format persis:
[
  {
    "kanji": "Kata Jepang (Kanji/Kana)",
    "ruby": "Kata Jepang dengan <ruby>漢字<rt>かな</rt></ruby>",
    "kana": "Cara baca hiragana/katakana murni",
    "romaji": "romaji",
    "arti": "Arti Bahasa Indonesia",
    "contoh_jp": "Contoh kalimat lengkap dalam bahasa Jepang",
    "contoh_id": "Terjemahan contoh kalimat dalam bahasa Indonesia"
  }
]`;
      try {
        const arr = await callGeminiJSON(prompt, 0.5);
        if (Array.isArray(arr) && arr.length > 0) return arr;
      } catch (e) {
        console.warn("AI Card Generator fallback:", e.message);
      }
    }

    // Offline Smart Topic Matcher from our 390+ database + curated emergency cards
    const q = cleanTopic.toLowerCase();
    const pool = getAllLocalEntries();
    const matched = pool.filter(
      (c) =>
        (c.arti || "").toLowerCase().includes(q) ||
        (c.bab || "").toLowerCase().includes(q) ||
        (c.contoh_id || "").toLowerCase().includes(q) ||
        (c.romaji || "").toLowerCase().includes(q)
    );

    if (matched.length >= 4) {
      return matched.slice(0, 10).map((c) => ({
        kanji: c.kanji,
        ruby: c.ruby || c.kanji,
        kana: c.kana,
        romaji: c.romaji,
        arti: c.arti,
        contoh_jp: c.contoh_jp,
        contoh_id: c.contoh_id
      }));
    }

    // Curated fallback pack (Demensia & Keselamatan Lansia)
    return [
      { kanji: "見当識障害", ruby: "<ruby>見当識障害<rt>けんとうしきしょうがい</rt></ruby>", kana: "けんとうしきしょうがい", romaji: "kentoushiki shougai", arti: "Disorientasi waktu/tempat/orang (gejala inti demensia)", contoh_jp: "見当識障害がある方にはカレンダーで日付を伝えます。", contoh_id: "Pada lansia dengan disorientasi, sampaikan tanggal menggunakan kalender." },
      { kanji: "徘徊", ruby: "<ruby>徘徊<rt>はいかい</rt></ruby>", kana: "はいかい", romaji: "haikai", arti: "Berjalan mondar-mandir / keluyuran (BPSD demensia)", contoh_jp: "徘徊の理由を傾聴して一緒に歩きます。", contoh_id: "Mendengarkan alasan lansia berjalan keluar lalu mendampinginya berjalan." },
      { kanji: "傾聴", ruby: "<ruby>傾聴<rt>けいちょう</rt></ruby>", kana: "けいちょう", romaji: "keichou", arti: "Mendengarkan aktif penuh empati", contoh_jp: "目線を合わせて利用者さんの話を傾聴します。", contoh_id: "Menyejajarkan pandangan mata dan mendengarkan cerita lansia dengan empatik." },
      { kanji: "受容", ruby: "<ruby>受容<rt>じゅよう</rt></ruby>", kana: "じゅよう", romaji: "juyou", arti: "Penerimaan tanpa menyangkal perasaan lansia", contoh_jp: "否定せずにまず気持ちを受容することが大切です。", contoh_id: "Penting untuk menerima perasaan beliau terlebih dahulu tanpa membantah." },
      { kanji: "回想法", ruby: "<ruby>回想法<rt>かいそうほう</rt></ruby>", kana: "かいそうほう", romaji: "kaisouhou", arti: "Terapi kenangan masa lalu (reminiscence therapy)", contoh_jp: "昔の写真を見ながら回想法を行います。", contoh_id: "Melakukan terapi kenangan sambil melihat foto masa lalu." }
    ];
  }

  // =========================================================================
  // 4. AI DIARY 3-SENTENCE GRAMMAR CHECKER
  // =========================================================================
  async function checkDiaryGrammar(text) {
    const clean = String(text || "").trim();
    if (!clean) return null;

    if (isOnlineReady()) {
      const prompt = `Anda adalah Guru Bahasa Jepang N5-N3 spesialis Kaigofukushishi.
Periksa tulisan Jurnal Harian siswa berikut:
"""
${clean}
"""
Kembalikan HANYA objek JSON valid:
{
  "score": 85,
  "corrected_jp": "Tulisan siswa yang sudah diperbaiki tata bahasa/partikel/kanjinya",
  "natural_jp": "Versi bahasa Jepang yang paling alami ala careworker Jepang asli",
  "romaji": "Romaji dari natural_jp",
  "feedback_id": "Penjelasan ramah dalam Bahasa Indonesia tentang apa yang sudah bagus dan partikel/pola apa yang diperbaiki"
}`;
      try {
        return await callGeminiJSON(prompt, 0.3);
      } catch (_) {}
    }

    // Offline Rule-Based Japanese Sentence Analyzer
    const hasJp = /[\u3040-\u30ff\u3400-\u9faf]/.test(clean);
    const lines = clean.split(/\n+/).filter((l) => l.trim().length > 0);
    const hasPolite = /(です|ます|ました|ません|ください)/.test(clean);
    const hasPunct = /。/.test(clean);

    let score = hasJp ? 78 : 45;
    if (lines.length >= 3) score += 8;
    if (hasPolite) score += 8;
    if (hasPunct) score += 5;
    score = Math.min(98, score);

    const tips = [];
    if (!hasJp) tips.push("Tulisan masih menggunakan huruf Latin/Romaji. Cobalah mengetik dengan Hiragana/Kanji Jepang!");
    if (!hasPolite && hasJp) tips.push("Gunakan akhiran sopan ～です / ～ます / ～ました agar terbiasa dengan gaya komunikasi kerja & Kaigo Kiroku.");
    if (!hasPunct && hasJp) tips.push("Jangan lupa menutup kalimat bahasa Jepang dengan tanda titik bulat Jepang『。』.");
    if (lines.length < 3) tips.push(`Saat ini baru ${lines.length} baris; targetkan 3 kalimat utuh setiap hari!`);
    if (tips.length === 0) tips.push("Struktur kalimat sudah sopan, memakai huruf Jepang, dan memiliki tanda baca yang rapi! Pertahankan!");

    return {
      score,
      corrected_jp: hasPunct ? clean : clean + "。",
      natural_jp: clean,
      romaji: "(Evaluasi Tata Bahasa Offline — Isi Gemini API Key di Pengaturan untuk koreksi ulang kalimat secara mendalam oleh AI)",
      feedback_id: tips.join(" ")
    };
  }

  // =========================================================================
  // 5. AI SMART STUDY COACH & 3 PERSONALIZED DAILY WEAK-POINT QUIZZES
  // =========================================================================
  function getCoachAnalysisSync() {
    const st = window.KAIGO_DB?.getState() || {};
    const allCards = getAllLocalEntries();
    const allQuizzes = window.KAIGO_QUIZ_BANK || [];

    const weakCards = allCards.filter((c) => {
      const p = st.srsProgress?.[c.id];
      return p && (p.lastRating === "again" || p.lastRating === "hard" || p.ef < 2.3);
    });

    const topicErrs = st.weakStats?.topicErrors || {};
    const worstTopic = Object.entries(topicErrs).sort((a, b) => b[1] - a[1])[0];
    const streak = window.KAIGO_DB?.getEffectiveStreak() || 0;

    let advice = "";
    if (weakCards.length > 0) {
      const sample = weakCards.slice(0, 3).map((c) => `${c.kanji} (${c.arti})`).join(", ");
      advice = `Minggu ini ada ${weakCards.length} kosakata yang sering menekan 'Ulangi/Sulit' (seperti: ${sample}). Fokuskan 15 menit pertama hari ini di Deck Kartu Sulit, lalu praktikkan kalimatnya di AI Translator!`;
    } else if (worstTopic && worstTopic[1] > 0) {
      advice = `Analisis kuis menunjukkan tantangan terbesar Anda ada pada kategori "${worstTopic[0]}" (${worstTopic[1]} kesalahan). Kerjakan 3 Soal Personalisasi di bawah untuk menutup celah tersebut!`;
    } else if (streak === 0) {
      advice = "Mulai nyalakan Streak hari pertama Anda! Cukup selesaikan 10 kartu SRS dan 1 dialog singkat bersama Nenek Sato di AI Voice Roleplay.";
    } else {
      advice = `Luar biasa, Streak ${streak} hari terjaga! Hari ini tingkatkan level ke kalimat aktif: coba mode Kanji Tanpa Furigana di SRS dan tulis 3 kalimat laporan Moushiokuri di Jurnal.`;
    }

    // Build 3 Personalized Questions from missed quizzes OR weak flashcards!
    const missedIds = st.weakStats?.missedQuizIds || [];
    const personalQuizzes = [];

    missedIds.forEach((qid) => {
      if (personalQuizzes.length < 3) {
        const found = allQuizzes.find((q) => q.id === qid);
        if (found) personalQuizzes.push(found);
      }
    });

    weakCards.forEach((wc) => {
      if (personalQuizzes.length < 3) {
        const distractors = allCards
          .filter((x) => x.id !== wc.id)
          .sort(() => 0.5 - Math.random())
          .slice(0, 3)
          .map((x) => x.arti);
        const opts = [wc.arti, ...distractors].sort(() => 0.5 - Math.random());
        personalQuizzes.push({
          id: `pers_${wc.id}`,
          mode: "personal",
          question: `【Kuis Personalisasi Kelemahan】Apa arti dan bacaan yang tepat untuk kosakata『${wc.kanji}』(${wc.kana})?`,
          options: opts,
          answer: opts.indexOf(wc.arti),
          penjelasan: `${wc.kanji} (${wc.kana} / ${wc.romaji}) berarti "${wc.arti}". Contoh: ${wc.contoh_jp}`
        });
      }
    });

    // Fill remaining up to 3 from high-yield Kaigo/Bunpou questions
    if (personalQuizzes.length < 3) {
      const shuffledQ = [...allQuizzes].sort(() => 0.5 - Math.random());
      for (const q of shuffledQ) {
        if (personalQuizzes.length >= 3) break;
        if (!personalQuizzes.some((p) => p.id === q.id)) personalQuizzes.push(q);
      }
    }

    return { advice, personalQuizzes, weakCount: weakCards.length };
  }

  // =========================================================================
  // 6. CONTEXT-AWARE FLOATING AI HELPER ("TANYA AI CARA PAKAI / MATERI")
  // =========================================================================
  const TAB_CONTEXT_GUIDES = {
    dashboard:
      "Anda sedang di **Dashboard & Smart Roadmap**. Di sini Anda bisa mengatur Timer Pomodoro 90 menit, melihat Heatmap Kalender 84 hari, membaca **Saran AI Smart Coach**, mengerjakan 3 Kuis Kelemahan Harian, serta melakukan Backup/Restore JSON.",
    kana:
      "Anda sedang di **Kana & Kanji Dojo Studio**. Klik huruf Hiragana, Katakana, atau 50 Kanji Kaigo untuk mendengar suara ja-JP, lihat animasi panduan urutan goresan, lalu latih tulisan jari/mouse Anda di kotak *Genkouyoushi*!",
    srs:
      "Anda sedang di **Pro SRS Flashcard (SM-2)**. Anda dapat beralih mode tampilan (*Kanji+Furigana*, *Kanji Saja*, atau *Audio Saja*), menekan tombol keyboard `Spasi` untuk membalik kartu & angka `1-4` untuk memberi nilai, atau mengetik 1 topik di kotak **AI Generate 10 Kartu**!",
    bunpou:
      "Anda sedang di **Bunpou Lab, Moushiokuri & Kamus Kaigo**. Pelajari 42 pola tata bahasa N5–N3 Kaigo lengkap dengan catatan kesalahan umum orang Indonesia, mainkan *Sentence Builder*, atau buat paragraf operan Shift Pagi/Siang/Malam otomatis!",
    translator:
      "Anda sedang di **AI Smart Translator & Konteks Kaigo**. Ketik atau ucapkan kata/kalimat Indonesia maupun Jepang untuk mendapatkan 3 tingkat kesopanan (*Kasual*, *Sopan*, *Keigo Lansia*), contoh kalimat panti, bedah partikel, lalu klik **+ Simpan ke SRS** atau **Lanjut Latihan Bicara**!",
    voice:
      "Anda sedang di **AI Sensei & Live Voice Roleplay**. Pilih salah satu dari 4 Persona (Nenek Sato 82 thn, Leader Tanaka, HRD Wawancara G to G, atau Kenta), tekan tombol mikrofon untuk berbicara bahasa Jepang, dan dapatkan balasan bersuara + kotak koreksi halus!",
    quiz:
      "Anda sedang di **Bank Kuis, Simulasi JLPT/Kokka Shiken & Jurnal AI**. Pilih latihan cepat 10 soal, ujian berwaktu dengan hitung mundur, ulangi soal yang pernah salah, atau tulis 3 kalimat harian dan klik **Periksa dengan AI**!"
  };

  async function askContextAssistant(activeTab, userQuestion) {
    const cleanQ = String(userQuestion || "").trim();
    const baseInfo = TAB_CONTEXT_GUIDES[activeTab] || TAB_CONTEXT_GUIDES.dashboard;

    if (!cleanQ) {
      return baseInfo;
    }

    if (isOnlineReady()) {
      const prompt = `Anda adalah Asisten Pemandu Aplikasi KaigoNihongo & Tutor Bahasa Jepang G to G Careworker.
Konteks halaman yang sedang dibuka pengguna: ${activeTab} (${baseInfo}).
Pertanyaan pengguna: "${cleanQ}"
Jawablah dengan ringkas, ramah, jelas, dan berikan contoh bahasa Jepang (Kanji + cara baca + arti) bila relevan. Kembalikan JSON: {"reply": "jawaban teks rapi"}`;
      try {
        const res = await callGeminiJSON(prompt, 0.45);
        if (res?.reply) return res.reply;
      } catch (_) {}
    }

    // Smart offline answer combining context + dictionary lookup
    const tr = offlineTranslate(cleanQ, "auto");
    if (tr.source === "offline_dict" || tr.source === "offline_smart") {
      return `${baseInfo}\n\n🔎 **Hasil Kamus Cepat untuk "${cleanQ}":**\n• Jepang: ${tr.kanji_plain} (${tr.kana} / ${tr.romaji})\n• Arti: ${tr.translation_id}\n• Keigo Panti: ${tr.politeness.keigo_kaigo.jp}`;
    }
    return `${baseInfo}\n\n💡 Untuk tanya-jawab bebas tanpa batas dengan AI Gemini tentang "${cleanQ}", silakan masukkan **Gemini API Key gratis** Anda di menu **⚙️ Pengaturan** (pojok kanan atas).`;
  }

  async function translateImage(base64Data, mimeType = "image/jpeg") {
    const settings = window.KAIGO_DB?.getSettings() || {};
    const apiKey = (settings.geminiApiKey || "").trim();
    if (!apiKey) {
      throw new Error("Mode Lens Foto membutuhkan Gemini API Key gratis di ⚙️ Pengaturan.");
    }
    if (navigator.onLine === false) {
      throw new Error("Perangkat sedang offline. Sambungkan internet untuk membaca teks foto.");
    }

    const prompt = `Anda adalah OCR & Penerjemah Bahasa Jepang spesialis G to G Careworker (Kaigo).
Baca SELURUH teks Jepang yang terlihat pada gambar ini (catatan obat, buku Minna no Nihongo, lembar kerja panti, papan tanda, dll).
Kembalikan HANYA JSON valid dengan struktur:
{
  "kanji_plain": "teks Jepang utama hasil baca foto",
  "kanji_ruby": "teks Jepang dengan tag <ruby>漢字<rt>かんじ</rt></ruby>",
  "kana": "bacaan hiragana penuh",
  "romaji": "cara baca romaji",
  "translation_id": "terjemahan bahasa Indonesia lengkap dan akurat",
  "context_note": "penjelasan konteks singkat (situasi panti/medis/harian)",
  "key_words": [
    { "kanji": "kata1", "kana": "かな1", "romaji": "romaji1", "arti": "arti1" }
  ]
}`;

    const preferred = (settings.geminiModel || "gemini-2.5-flash").trim();
    const candidates = getModelCandidates(preferred).slice(0, 4);
    let lastErr = null;
    for (const model of candidates) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
        const res = await fetchWithTimeout(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({
            contents: [{
              role: "user",
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: base64Data } }
              ]
            }],
            generationConfig: { temperature: 0.2, responseMimeType: "application/json" }
          })
        }, 30000);
        if (!res.ok) {
          const errTxt = await res.text().catch(() => "");
          lastErr = new Error(`HTTP ${res.status} (${model}): ${parseApiErrorMessage(errTxt)}`);
          if (isKeyOrAuthError(res.status, errTxt)) throw Object.assign(lastErr, { fatal: true });
          continue;
        }
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        return extractJSON(rawText);
      } catch (err) {
        lastErr = err;
        if (err.fatal) throw err;
      }
    }
    throw lastErr || new Error("Gagal memproses foto dengan Gemini Vision.");
  }

  return {
    PERSONAS,
    hasApiKey,
    isOnlineReady,
    testConnection,
    askWebGrounded,
    translateSmart,
    translateImage,
    chatRoleplay,
    generateFlashcards,
    checkDiaryGrammar,
    getCoachAnalysisSync,
    askContextAssistant,
    TAB_CONTEXT_GUIDES
  };
})();
