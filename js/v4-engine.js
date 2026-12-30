/**
 * KaigoNihongo — js/v4-engine.js (V4.0 World-Class Edition)
 * Modular Learning Scientist Engine (100% Offline-First, Zero-Build):
 * 1. Guided Daily Session (One-Click 4-Stage Flow: 15/30/60/90 min)
 * 2. Pro SRS Forecast (7-Day Chart) & Leech Detector (lapses >= 3)
 * 3. Active Grammar Trainer — Interactive Conjugation Drill + Nuance Diff (ala Bunpro)
 * 4. Blind Recall Toggle helper for Kana/Kanji Dojo
 * 5. Real-World Kaigo Workflows:
 *    - Moushiokuri 5-Part Rubric Scorer
 *    - Kiken Yochi / 30s Emergency Drill
 *    - G to G Matching Interview Simulator (15 HRD Questions + Personal Answer Builder)
 */

window.KAIGO_V4 = (() => {
  "use strict";

  const SESSION_KEY = "kaigo_v4_guided_session";
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // =========================================================================
  // DATA: CONJUGATION DRILL + NUANCE DIFF (ALA BUNPRO)
  // =========================================================================
  const CONJUGATION_DRILLS = [
    { base: "たべます (makan)", prompt: "Ubah ke bentuk Te-form untuk meminta izin sopan", target: "たべて", options: ["たべて", "たべた", "たべない", "たべます"], nuanceBad: "たべろ！(Kasual/memerintah — dilarang ke lansia)", nuanceGood: "どうぞ召し上がってください。(Sangat santun & lembut di panti)" },
    { base: "のみます (minum)", prompt: "Ubah ke bentuk Negatif (Nai-form) saat melapor pasien belum/tidak minum", target: "のまない", options: ["のまない", "のんで", "のんだ", "のめます"], nuanceBad: "飲まなかった？(Terlalu santai ke kepala shift)", nuanceGood: "水分を召し上がっていらっしゃいません。(Keigo/laporan formal)" },
    { base: "はかります (mengukur)", prompt: "Ubah ke bentuk Te-form untuk izin mengukur tensi/suhu", target: "はかって", options: ["はかって", "はかった", "はからない", "はかれる"], nuanceBad: "測るよ！(Terlalu akrab/kurang sopan)", nuanceGood: "血圧をお測りしてもよろしいでしょうか。(Santun & meminta izin)" },
    { base: "おきます (bangun)", prompt: "Ubah ke bentuk Lampau Biasa (Ta-form)", target: "おきた", options: ["おきた", "おきて", "おきない", "おきられる"], nuanceBad: "早く起きて！(Nada mendesak lansia)", nuanceGood: "そろそろお目覚めの時間ですね。(Lembut & menghormati ritme lansia)" },
    { base: "いきます (pergi)", prompt: "Ubah ke bentuk Te-form untuk mengajak ke toilet/ruang makan", target: "いって", options: ["いって", "いった", "いかない", "いける"], nuanceBad: "トイレ行け。(Kasar — tidak boleh digunakan)", nuanceGood: "よろしければご一緒にまいりましょうか。(Sangat sopan)" },
    { base: "みます (melihat/memantau)", prompt: "Ubah ke bentuk Potensial (bisa melihat)", target: "みられる", options: ["みられる", "みて", "みた", "みない"], nuanceBad: "見てあげます。(Terkesan merendahkan)", nuanceGood: "ご様子を確認させていただきます。(Profesional Kaigo)" },
    { base: "てつだいます (membantu)", prompt: "Ubah ke bentuk Te-form (tolong/bantu)", target: "てつだって", options: ["てつだって", "てつだった", "てつだわない", "てつだえる"], nuanceBad: "手伝ってあげる。(Kurang halus bagi lansia)", nuanceGood: "お手伝いしてもよろしいでしょうか。(Menghormati kemandirian pasien)" },
    { base: "します (melakukan)", prompt: "Ubah ke bentuk Negatif Biasa (Nai-form)", target: "しない", options: ["しない", "して", "した", "できる"], nuanceBad: "しないで！(Terlalu keras)", nuanceGood: "少しお待ちいただけますか。(Menenangkan & aman)" }
  ];

  // =========================================================================
  // DATA: KIKEN YOCHI / 30-SECOND EMERGENCY DRILL
  // =========================================================================
  const EMERGENCY_SCENARIOS = [
    {
      id: "em1",
      title: "Pasien Tersedak Saat Makan (窒息・誤嚥)",
      desc: "Saat menyuapi bubur, Sato-san tiba-tiba batuk keras, memegang leher, dan wajah memerah!",
      options: [
        { text: "Hentikan suapan, condongkan ke depan, tekan bel perawat & teriak panggil bantuan", jp: "大丈夫ですか！すぐ看護師さんを呼びます！", correct: true },
        { text: "Berikan banyak air putih supaya makanan turun cepat", jp: "お水をたくさん飲んでください。", correct: false },
        { text: "Tunggu 10 menit sambil melanjutkan menulis laporan", jp: "少し様子を見ましょう。", correct: false }
      ],
      tip: "Jangan pernah memberi air pada pasien tersedak karena memperparah aspirasi. Hentikan makan, posisikan aman, dan segera panggil perawat (ナースコール / 報告)."
    },
    {
      id: "em2",
      title: "Jatuh dari Kursi Roda (転倒・転落)",
      desc: "Anda mendengar suara jatuh dan melihat Tanaka-san duduk di lantai dekat kursi roda.",
      options: [
        { text: "Cek kesadaran & nyeri dulu, JANGAN angkat paksa sebelum dicek cedera, panggil perawat", jp: "動かないでください。どこか痛みますか？すぐ人を呼びます。", correct: true },
        { text: "Langsung angkat sendiri ke ranjang secepat mungkin", jp: "すぐベッドへ戻しましょう。", correct: false },
        { text: "Tanya siapa yang mendorong kursi roda terlebih dahulu", jp: "誰が押しましたか？", correct: false }
      ],
      tip: "Prinsip utama 転倒 (tentou): JANGAN memindahkan korban paksa sebelum mengecek fraktur/cedera kepala. Segera lapor kepala shift."
    },
    {
      id: "em3",
      title: "Demam Mendadak 38.5°C (発熱)",
      desc: "Saat pengukuran TTV pagi, termometer menunjukkan 38度5分 (di atas normal).",
      options: [
        { text: "Cek ulang TTV lengkap (tensi/nadi/SpO2), istirahatkan, & segera Hou-Ren-Sou ke perawat", jp: "お熱が38度5分あります。すぐ看護師へ報告します。", correct: true },
        { text: "Tetap ajak mandi berendam air panas seperti jadwal biasa", jp: "いつも通りお風呂に入りましょう。", correct: false },
        { text: "Catat 36.5°C supaya laporan terlihat normal", jp: "36度5分と記録します。", correct: false }
      ],
      tip: "Demam ≥37.5°C biasanya menunda mandi berendam (入浴中止) dan wajib segera dilaporkan akurat ke perawat."
    },
    {
      id: "em4",
      title: "Disorientasi Demensia — Ingin Pulang (帰宅願望)",
      desc: "Sore hari, Suzuki-san gelisah menuju pintu sambil berkata: 'Saya harus pulang masak untuk anak!'",
      options: [
        { text: "Validasi perasaannya dulu dengan lembut lalu alihkan perhatian dengan teh hangat", jp: "ご心配ですね。少しお茶を飲んでからお話ししませんか？", correct: true },
        { text: "Bantah keras: 'Ini panti, Anda tidak punya rumah lagi!'", jp: "ここは施設です。帰れません！", correct: false },
        { text: "Biarkan keluar pintu sendiri tanpa pengawasan", jp: "お気をつけていってらっしゃい。", correct: false }
      ],
      tip: "Pada lansia demensia (認知症), prinsip utamanya adalah **menerima & memvalidasi emosi (受容)**, bukan membantah realitas."
    }
  ];

  // =========================================================================
  // DATA: G TO G MATCHING INTERVIEW SIMULATOR (15 HRD QUESTIONS)
  // =========================================================================
  const INTERVIEW_QUESTIONS = [
    { q: "自己紹介をお願いします。", id: "Silakan perkenalkan diri Anda.", tpl: (n) => `はじめまして。${n}と申します。インドネシアから参りました。どうぞよろしくお願いいたします。` },
    { q: "なぜ日本で介護の仕事をしたいですか。", id: "Mengapa ingin bekerja sebagai Careworker di Jepang?", tpl: () => "日本の高い介護技術と、利用者様一人ひとりを尊重する姿勢を学びたいからです。" },
    { q: "あなたの長所と短所は何ですか。", id: "Apa kelebihan dan kekurangan Anda?", tpl: () => "長所は明るく忍耐強いことです。短所は少し心配性ですが、確認を徹底して克服しています。" },
    { q: "夜勤は大丈夫ですか。", id: "Apakah siap menjalani shift malam?", tpl: () => "はい、大丈夫です。体調管理を徹底して、夜勤も責任を持って頑張ります。" },
    { q: "介護で一番大切なことは何だと思いますか。", id: "Menurut Anda, apa hal terpenting dalam Kaigo?", tpl: () => "笑顔で声をかけ、利用者様の安全と尊厳を守ることだと思います。" },
    { q: "日本語の勉強は毎日どのくらいしていますか。", id: "Berapa lama Anda belajar bahasa Jepang setiap hari?", tpl: () => "毎日60分から90分、アプリと声に出す練習で勉強しています。" },
    { q: "認知症の利用者様が怒った時、どうしますか。", id: "Apa yang dilakukan jika lansia demensia marah?", tpl: () => "否定せず、まず気持ちを受け止めて、落ち着いた声で寄り添います。" },
    { q: "チームワークで大切にしていることは何ですか。", id: "Apa yang Anda utamakan dalam kerja tim?", tpl: () => "報告・連絡・相談（ホウレンソウ）を早めに行うことです。" },
    { q: "ストレス解消法は何ですか。", id: "Bagaimana cara Anda mengelola stres?", tpl: () => "十分な睡眠と運動、そして家族と話すことです。" },
    { q: "日本の冬の寒さは大丈夫ですか。", id: "Apakah sanggup menghadapi musim dingin Jepang?", tpl: () => "はい、暖かい服を準備して、しっかり体調管理をします。" },
    { q: "今までの看護・介護の経験を教えてください。", id: "Ceritakan pengalaman keperawatan/kaigo Anda.", tpl: () => "バイタル測定や食事・移動のサポートを通じて、相手の立場に立つ大切さを学びました。" },
    { q: "介護福祉士国家試験の合格を目指していますか。", id: "Apakah Anda menargetkan lulus ujian nasional Kaigofukushishi?", tpl: () => "はい、必ず合格するために今から計画的に勉強しています。" },
    { q: "苦手な利用者様とどう接しますか。", id: "Bagaimana menghadapi lansia yang sulit diajak kerja sama?", tpl: () => "相手のペースに合わせてゆっくり話し、先輩に相談しながら工夫します。" },
    { q: "5年後の目標を教えてください。", id: "Apa target Anda 5 tahun ke depan?", tpl: () => "国家試験に合格し、職場で信頼される介護福祉士になりたいです。" },
    { q: "最後に何か質問はありますか。", id: "Ada pertanyaan terakhir untuk kami?", tpl: () => "入職までに特に予習しておいた方がよい介護用語やマナーはありますか。" }
  ];

  // =========================================================================
  // 1. GUIDED DAILY SESSION (15 / 30 / 60 / 90 MIN)
  // =========================================================================
  function getTodayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function loadSession() {
    try {
      const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      if (saved && saved.date === getTodayKey()) return saved;
    } catch (_) {}
    return { date: getTodayKey(), mins: 30, done: [false, false, false, false], rewarded: false };
  }

  function saveSession(sess) {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    } catch (_) {}
  }

  function renderGuidedSession() {
    const mount = document.getElementById("v4-guided-session");
    if (!mount) return;
    const sess = loadSession();
    const doneCount = sess.done.filter(Boolean).length;
    const pct = Math.round((doneCount / 4) * 100);
    const planMap = {
      15: ["5m Review SRS", "3m Micro-Lesson", "4m Active Recall", "3m Voice/Shadowing"],
      30: ["10m Review SRS", "7m Micro-Lesson", "8m Active Recall", "5m Voice/Shadowing"],
      60: ["15m Review SRS", "15m Micro-Lesson", "15m Active Recall", "15m Voice/Shadowing"],
      90: ["20m Review SRS", "30m Micro-Lesson", "25m Active Recall", "15m Voice/Shadowing"]
    };
    const durations = planMap[sess.mins] || planMap[30];
    const stages = [
      { idx: 0, title: "Review SRS Jatuh Tempo", desc: `${durations[0]} • Ulangi kartu yang waktunya hari ini`, tab: "srs", icon: "🗂️" },
      { idx: 1, title: "Micro-Lesson (i+1)", desc: `${durations[1]} • 3–5 kosakata, 1 bunpou & 1 kanji`, tab: "kana", icon: "🌱" },
      { idx: 2, title: "Active Recall Drill", desc: `${durations[2]} • Konjugasi & kuis cepat`, tab: "quiz", icon: "⚡" },
      { idx: 3, title: "Voice / Shadowing", desc: `${durations[3]} • 1 skenario pendek mic [ID]|[JP]`, tab: "voice", icon: "🎙️" }
    ];

    mount.innerHTML = `
      <div class="v4-card p-5 sm:p-6 shadow-sm space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-teal-500/15 text-teal-700 dark:text-teal-300">✨ V4.0 Guided Daily Session</span>
              <span class="text-xs font-extrabold tabular-nums text-slate-500">${doneCount}/4 selesai (${pct}%)</span>
            </div>
            <h3 class="text-lg sm:text-xl font-extrabold mt-1">Alur Belajar Otomatis Hari Ini</h3>
          </div>
          <div class="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 shrink-0">
            ${[15, 30, 60, 90].map((m) => `
              <button type="button" data-v4-min="${m}" class="px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums transition ${sess.mins === m ? "bg-teal-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-300"}">${m}m</button>
            `).join("")}
          </div>
        </div>

        <div class="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div class="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-300" style="width:${pct}%"></div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          ${stages.map((st) => {
            const isDone = sess.done[st.idx];
            return `
              <div class="p-3.5 rounded-xl border transition ${isDone ? "bg-emerald-500/10 border-emerald-500/40" : "bg-slate-50/70 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800"} flex flex-col justify-between gap-2.5">
                <div>
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-lg">${st.icon}</span>
                    <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full ${isDone ? "bg-emerald-500 text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}">${isDone ? "✓ Selesai" : `Tahap ${st.idx + 1}/4`}</span>
                  </div>
                  <div class="font-extrabold text-sm mt-1.5 leading-tight">${st.title}</div>
                  <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${st.desc}</div>
                </div>
                <div class="flex gap-1.5">
                  <button type="button" data-v4-go="${st.tab}" class="flex-1 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-[11px] font-bold">Mulai →</button>
                  <button type="button" data-v4-toggle="${st.idx}" class="px-2.5 py-1.5 rounded-lg ${isDone ? "bg-emerald-600 text-white" : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"} text-[11px] font-bold" title="Tandai selesai">${isDone ? "↩" : "✓"}</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
        ${doneCount === 4 ? `<div class="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold text-center">🎉 Mantap! Sesi Harian 4/4 selesai — XP & Daily Streak otomatis bertambah!</div>` : ""}
      </div>
    `;

    mount.querySelectorAll("[data-v4-min]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sess.mins = Number(btn.dataset.v4Min);
        saveSession(sess);
        renderGuidedSession();
      });
    });

    mount.querySelectorAll("[data-v4-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const navBtn = document.querySelector(`[data-tab="${btn.dataset.v4Go}"]`);
        if (navBtn) navBtn.click();
      });
    });

    mount.querySelectorAll("[data-v4-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.v4Toggle);
        sess.done[i] = !sess.done[i];
        if (sess.done.every(Boolean) && !sess.rewarded) {
          sess.rewarded = true;
          window.KAIGO_DB?.recordActivity(60);
          window.KAIGO_APP?.toast("🎉 Guided Daily Session 4/4 selesai! +60 XP & Streak terjaga!", "success");
        }
        saveSession(sess);
        renderGuidedSession();
      });
    });
  }

  // =========================================================================
  // 2. PRO SRS FORECAST (7-DAY) & LEECH DETECTOR
  // =========================================================================
  function renderSRSForecast() {
    const mount = document.getElementById("v4-srs-forecast");
    if (!mount || !window.KAIGO_DB) return;
    const st = window.KAIGO_DB.getState();
    const srs = st.srs || {};
    const now = Date.now();
    const dayMs = 86400000;
    const days = ["Hari Ini", "+1h", "+2h", "+3h", "+4h", "+5h", "+6h"];
    const counts = new Array(7).fill(0);
    const leeches = [];

    Object.entries(srs).forEach(([id, entry]) => {
      if ((entry.lapses || 0) >= 3) leeches.push({ id, lapses: entry.lapses });
      const diff = Math.max(0, Math.floor(((entry.due || now) - now) / dayMs));
      if (diff >= 0 && diff < 7) counts[diff]++;
    });

    const maxC = Math.max(1, ...counts);
    const allVocab = [...(window.KAIGO_VOCAB_KAIGO || []), ...(window.KAIGO_VOCAB_N5N4 || []), ...(st.customCards || [])];

    mount.innerHTML = `
      <div class="v4-card p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-extrabold text-sm">📊 Perkiraan Review 7 Hari & Leech Detector</h3>
          <span class="text-[11px] font-bold px-2 py-0.5 rounded-full ${leeches.length ? "bg-rose-500/15 text-rose-600 dark:text-rose-300" : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"}">
            ${leeches.length ? `⚠️ ${leeches.length} Kartu Leech (Sulit)` : "✓ 0 Leech"}
          </span>
        </div>
        <div class="grid grid-cols-7 gap-1.5 items-end h-20 pt-2">
          ${counts.map((c, i) => `
            <div class="flex flex-col items-center gap-1 h-full justify-end">
              <span class="text-[10px] font-bold tabular-nums text-slate-500">${c}</span>
              <div class="w-full max-w-[32px] rounded-t-md ${i === 0 ? "bg-teal-600" : "bg-teal-500/45"} transition-all" style="height:${Math.max(8, Math.round((c / maxC) * 48))}px"></div>
              <span class="text-[9px] font-bold text-slate-400 truncate">${days[i]}</span>
            </div>
          `).join("")}
        </div>
        ${leeches.length ? `
          <div class="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1">
            <div class="text-[11px] font-bold text-rose-600 dark:text-rose-300">Kartu yang sering ditekan Ulangi (≥3x):</div>
            <div class="flex flex-wrap gap-1.5">
              ${leeches.slice(0, 6).map((l) => {
                const found = allVocab.find((v) => v.id === l.id);
                const label = found ? `${found.kanji} (${found.arti})` : l.id;
                return `<span class="px-2 py-0.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px] font-bold">${esc(label)} • ${l.lapses}x</span>`;
              }).join("")}
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  // =========================================================================
  // 3. ACTIVE GRAMMAR TRAINER — CONJUGATION DRILL + NUANCE DIFF (ALA BUNPRO)
  // =========================================================================
  function renderConjugationLab() {
    const mount = document.getElementById("v4-conjugation-lab");
    if (!mount) return;
    let cIdx = 0;

    const draw = () => {
      const d = CONJUGATION_DRILLS[cIdx % CONJUGATION_DRILLS.length];
      mount.innerHTML = `
        <div class="v4-card p-5 space-y-3.5 border-2 border-teal-500/30">
          <div class="flex items-center justify-between gap-2">
            <div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-500/15 text-teal-700 dark:text-teal-300">⚡ Active Grammar Trainer (ala Bunpro)</span>
              <h3 class="font-extrabold text-base mt-1">Latihan Konjugasi Kata Kerja & Nuance Diff</h3>
            </div>
            <span class="text-xs font-bold tabular-nums text-slate-400">${(cIdx % CONJUGATION_DRILLS.length) + 1}/${CONJUGATION_DRILLS.length}</span>
          </div>
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-1">
            <div class="font-jp font-black text-xl text-teal-700 dark:text-teal-300">${esc(d.base)}</div>
            <div class="text-xs font-semibold text-slate-600 dark:text-slate-300">${esc(d.prompt)}</div>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            ${d.options.map((opt) => `
              <button type="button" data-conj-opt="${esc(opt)}" class="py-2.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-teal-500 font-jp font-bold text-sm transition">${esc(opt)}</button>
            `).join("")}
          </div>
          <div id="v4-conj-fb" class="hidden p-3.5 rounded-xl text-xs space-y-1.5"></div>
          <div class="flex justify-end">
            <button id="v4-conj-next" type="button" class="px-4 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold">Soal Berikutnya →</button>
          </div>
        </div>
      `;

      mount.querySelectorAll("[data-conj-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const picked = btn.dataset.conjOpt;
          const ok = picked === d.target;
          const fb = mount.querySelector("#v4-conj-fb");
          if (fb) {
            fb.classList.remove("hidden");
            fb.className = `p-3.5 rounded-xl text-xs space-y-1.5 border ${ok ? "bg-emerald-500/10 border-emerald-500/40" : "bg-rose-500/10 border-rose-500/40"}`;
            fb.innerHTML = `
              <div class="font-extrabold">${ok ? "✅ Benar! (+8 XP)" : `❌ Kurang tepat. Jawaban benar: <span class="font-jp">${esc(d.target)}</span>`}</div>
              <div class="text-rose-700 dark:text-rose-300">✗ Kaku/Kurang Sopan: <span class="font-jp">${esc(d.nuanceBad)}</span></div>
              <div class="text-emerald-700 dark:text-emerald-300">✓ Natural di Panti: <span class="font-jp">${esc(d.nuanceGood)}</span></div>
            `;
          }
          if (ok) {
            window.KAIGO_DB?.recordActivity(8);
            window.KAIGO_AUDIO?.speak(d.target, 0.9, "ja-JP");
          }
        });
      });

      mount.querySelector("#v4-conj-next")?.addEventListener("click", () => {
        cIdx++;
        draw();
      });
    };
    draw();
  }

  // =========================================================================
  // 4. REAL-WORLD KAIGO WORKFLOWS (MOUSHIOKURI SCORER, EMERGENCY, INTERVIEW)
  // =========================================================================
  function renderKaigoWorkflows() {
    const mount = document.getElementById("v4-kaigo-workflows");
    if (!mount) return;
    let activeTab = "emergency";
    let emIdx = 0;
    let emSecs = 30;
    let emTimer = null;
    let ivIdx = 0;

    const stopEmTimer = () => {
      if (emTimer) {
        clearInterval(emTimer);
        emTimer = null;
      }
    };

    const draw = () => {
      stopEmTimer();
      const userName = window.KAIGO_DB?.getActiveProfile()?.name || "アリ";

      let body = "";
      if (activeTab === "emergency") {
        const sc = EMERGENCY_SCENARIOS[emIdx % EMERGENCY_SCENARIOS.length];
        emSecs = 30;
        body = `
          <div class="space-y-3">
            <div class="flex items-center justify-between text-xs font-extrabold">
              <span class="text-rose-600 dark:text-rose-400">🚨 ${esc(sc.title)}</span>
              <span id="v4-em-timer" class="px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 tabular-nums">⏱ 30s</span>
            </div>
            <p class="text-sm font-medium leading-relaxed bg-slate-50 dark:bg-slate-900/70 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">${esc(sc.desc)}</p>
            <div class="space-y-2">
              ${sc.options.map((o, i) => `
                <button type="button" data-em-opt="${i}" class="w-full text-left p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-teal-500 transition text-xs sm:text-sm space-y-0.5">
                  <div class="font-bold">${esc(o.text)}</div>
                  <div class="font-jp text-teal-600 dark:text-teal-400 text-xs">${esc(o.jp)}</div>
                </button>
              `).join("")}
            </div>
            <div id="v4-em-fb" class="hidden p-3.5 rounded-xl text-xs leading-relaxed"></div>
            <div class="flex justify-end">
              <button id="v4-em-next" type="button" class="px-4 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold">Skenario Berikutnya →</button>
            </div>
          </div>
        `;
      } else if (activeTab === "scorer") {
        body = `
          <div class="space-y-3">
            <p class="text-xs text-slate-500">Centang komponen operan shift yang sudah Anda sampaikan untuk menghitung skor kelengkapan <strong>Moushiokuri</strong>:</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              ${[
                ["salam", "1. Sapaan & Transisi (お疲れ様です・申し送りします)"],
                ["id", "2. Identitas Lansia & Kamar (佐藤様・205号室)"],
                ["data", "3. Data Objektif (TTV, % makan, BAB/BAK)"],
                ["risiko", "4. Keluhan / Risiko Jatuh / Perubahan"],
                ["tutup", "5. Rencana Tindakan & Penutup (よろしくお願いいたします)"]
              ].map(([k, lbl]) => `
                <label class="flex items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 cursor-pointer font-semibold">
                  <input type="checkbox" data-ms-score="${k}" class="w-4 h-4 accent-teal-600 rounded" />
                  <span>${lbl}</span>
                </label>
              `).join("")}
            </div>
            <div id="v4-ms-score-out" class="p-3.5 rounded-xl bg-teal-500/10 border border-teal-500/30 text-xs font-extrabold flex items-center justify-between">
              <span>Skor Kelengkapan Operan:</span>
              <span class="text-lg tabular-nums text-teal-700 dark:text-teal-300">0 / 100</span>
            </div>
          </div>
        `;
      } else {
        const iv = INTERVIEW_QUESTIONS[ivIdx % INTERVIEW_QUESTIONS.length];
        const sampleJp = iv.tpl(userName);
        body = `
          <div class="space-y-3">
            <div class="flex items-center justify-between text-xs font-bold text-slate-400">
              <span>Pertanyaan HRD G to G</span>
              <span class="tabular-nums">${(ivIdx % INTERVIEW_QUESTIONS.length) + 1}/${INTERVIEW_QUESTIONS.length}</span>
            </div>
            <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-1">
              <div class="font-jp font-black text-base sm:text-lg">${esc(iv.q)}</div>
              <div class="text-xs text-slate-500">${esc(iv.id)}</div>
            </div>
            <div class="p-4 rounded-xl bg-teal-500/10 border border-teal-500/30 space-y-2">
              <div class="text-[11px] font-extrabold text-teal-700 dark:text-teal-300">💡 Contoh Jawaban Terpersonalisasi (${esc(userName)}):</div>
              <div class="font-jp font-bold text-sm leading-relaxed">${esc(sampleJp)}</div>
              <div class="flex gap-2">
                <button id="v4-iv-speak-q" type="button" class="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold">🔊 Dengar Pertanyaan</button>
                <button id="v4-iv-speak-a" type="button" class="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-bold">🔊 Dengar Jawaban</button>
              </div>
            </div>
            <div class="flex justify-between">
              <button id="v4-iv-prev" type="button" class="px-3.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold">← Sebelumnya</button>
              <button id="v4-iv-next" type="button" class="px-3.5 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-bold">Pertanyaan Berikutnya →</button>
            </div>
          </div>
        `;
      }

      mount.innerHTML = `
        <div class="v4-card p-5 space-y-4">
          <div class="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-3">
            <button type="button" data-wf-tab="emergency" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${activeTab === "emergency" ? "bg-rose-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}">🚨 Emergency Drill (30s)</button>
            <button type="button" data-wf-tab="scorer" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${activeTab === "scorer" ? "bg-teal-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}">📋 Moushiokuri Scorer</button>
            <button type="button" data-wf-tab="interview" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${activeTab === "interview" ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}">👔 Wawancara G to G (15)</button>
          </div>
          ${body}
        </div>
      `;

      mount.querySelectorAll("[data-wf-tab]").forEach((b) => {
        b.addEventListener("click", () => {
          activeTab = b.dataset.wfTab;
          draw();
        });
      });

      if (activeTab === "emergency") {
        const sc = EMERGENCY_SCENARIOS[emIdx % EMERGENCY_SCENARIOS.length];
        const tEl = mount.querySelector("#v4-em-timer");
        emTimer = setInterval(() => {
          emSecs--;
          if (tEl) tEl.textContent = `⏱ ${Math.max(0, emSecs)}s`;
          if (emSecs <= 0) stopEmTimer();
        }, 1000);
        mount.querySelectorAll("[data-em-opt]").forEach((btn) => {
          btn.addEventListener("click", () => {
            stopEmTimer();
            const chosen = sc.options[Number(btn.dataset.emOpt)];
            const fb = mount.querySelector("#v4-em-fb");
            if (fb) {
              fb.classList.remove("hidden");
              fb.className = `p-3.5 rounded-xl text-xs leading-relaxed border ${chosen.correct ? "bg-emerald-500/10 border-emerald-500/40" : "bg-rose-500/10 border-rose-500/40"}`;
              fb.innerHTML = `<div class="font-extrabold mb-1">${chosen.correct ? "✅ Tindakan Tepat! (+15 XP)" : "⚠️ Belum Tepat!"}</div><div>${esc(sc.tip)}</div>`;
            }
            if (chosen.correct) {
              window.KAIGO_DB?.recordActivity(15);
              window.KAIGO_AUDIO?.speak(chosen.jp, 0.92, "ja-JP");
            }
          });
        });
        mount.querySelector("#v4-em-next")?.addEventListener("click", () => {
          emIdx++;
          draw();
        });
      } else if (activeTab === "scorer") {
        const updateScore = () => {
          const checked = mount.querySelectorAll("[data-ms-score]:checked").length;
          const score = checked * 20;
          const out = mount.querySelector("#v4-ms-score-out");
          if (out) {
            out.innerHTML = `<span>Skor Kelengkapan Operan (${checked}/5 bagian):</span><span class="text-lg tabular-nums ${score >= 80 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-300"}">${score} / 100</span>`;
          }
        };
        mount.querySelectorAll("[data-ms-score]").forEach((c) => c.addEventListener("change", updateScore));
      } else {
        const iv = INTERVIEW_QUESTIONS[ivIdx % INTERVIEW_QUESTIONS.length];
        mount.querySelector("#v4-iv-speak-q")?.addEventListener("click", () => window.KAIGO_AUDIO?.speak(iv.q, 0.92, "ja-JP"));
        mount.querySelector("#v4-iv-speak-a")?.addEventListener("click", () => window.KAIGO_AUDIO?.speak(iv.tpl(userName), 0.9, "ja-JP"));
        mount.querySelector("#v4-iv-prev")?.addEventListener("click", () => { ivIdx = (ivIdx - 1 + INTERVIEW_QUESTIONS.length) % INTERVIEW_QUESTIONS.length; draw(); });
        mount.querySelector("#v4-iv-next")?.addEventListener("click", () => { ivIdx++; draw(); });
      }
    };

    draw();
  }

  // =========================================================================
  // 5. BLIND RECALL TOGGLE FOR KANA / KANJI DOJO
  // =========================================================================
  function initBlindRecallToggle() {
    const wm = document.getElementById("kana-wm");
    const btn = document.getElementById("btn-v4-blind-recall");
    if (!wm || !btn) return;
    let blind = false;
    btn.addEventListener("click", () => {
      blind = !blind;
      wm.style.opacity = blind ? "0" : "";
      btn.textContent = blind ? "👁️ Tampilkan Panduan" : "🙈 Mode Ingatan (Blind)";
      btn.className = blind
        ? "px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold"
        : "px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold";
      if (blind) {
        const activeChar = wm.textContent?.trim();
        if (activeChar) window.KAIGO_AUDIO?.speak(activeChar, 0.85, "ja-JP");
      }
    });
  }

  function init() {
    renderGuidedSession();
    renderSRSForecast();
    renderConjugationLab();
    renderKaigoWorkflows();
    initBlindRecallToggle();
  }

  // Auto-init once DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(init, 120));
  } else {
    setTimeout(init, 120);
  }

  return { init, renderGuidedSession, renderSRSForecast, renderConjugationLab, renderKaigoWorkflows };
})();
