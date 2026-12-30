/**
 * KaigoNihongo v4.0 — js/app.js (Master Orchestrator)
 * Menghubungkan seluruh modul: db.js, audio-engine.js, ai-engine.js, translator.js,
 * dan 6 file database (data-kana, data-vocab-n5n4, data-kaigo, data-bunpou, data-scenarios, data-quiz).
 */

window.KAIGO_APP = (() => {
  "use strict";

  const DB = window.KAIGO_DB;
  const AUDIO = window.KAIGO_AUDIO;
  const AI = window.KAIGO_AI;
  const TRANSLATOR = window.KAIGO_TRANSLATOR;

  const ROADMAP_PHASES = [
    { id: 1, code: "FASE 1", title: "Nol → Kana & Salam", sub: "104 Hiragana/Katakana & Aisatsu" },
    { id: 2, code: "FASE 2", title: "JLPT N5 / JFT Dasar", sub: "Minna no Nihongo I & 200+ Kosakata" },
    { id: 3, code: "FASE 3", title: "JLPT N4 (Syarat G to G)", sub: "Keigo dasar & wawancara matching IJEPA" },
    { id: 4, code: "FASE 4", title: "N3 & Nihongo Kaigo", sub: "Koe-kake, Kaigo Kiroku & Moushiokuri" },
    { id: 5, code: "FASE 5", title: "Kokka Shiken", sub: "Ujian Nasional Kaigofukushishi" }
  ];

  const DAILY_TASKS = [
    { id: "chk_srs", mins: 20, title: "20 Menit: Pro SRS Flashcard (SM-2)", desc: "Review kartu jatuh tempo & kartu sulit hari ini." },
    { id: "chk_bunpou", mins: 40, title: "40 Menit: Bunpou Lab & Kanji Dojo", desc: "Pelajari pola kalimat N5–N3 Kaigo & Susun Kalimat." },
    { id: "chk_listening", mins: 20, title: "20 Menit: AI Voice Roleplay / Shadowing", desc: "Bicara dengan 4 persona AI atau putar 16 dialog & cerita." },
    { id: "chk_output", mins: 10, title: "10 Menit: Jurnal 3 Kalimat + Cek AI", desc: "Tulis 3 kalimat bahasa Jepang lalu periksa tata bahasanya." }
  ];

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function toast(message, type = "info") {
    const box = document.getElementById("toast-container");
    if (!box) return;
    const cls = {
      info: "bg-slate-900 dark:bg-slate-800 text-white border-teal-500",
      success: "bg-emerald-700 text-white border-emerald-400",
      warn: "bg-amber-600 text-white border-amber-300",
      error: "bg-rose-700 text-white border-rose-400"
    }[type] || "bg-slate-900 text-white border-teal-500";

    const el = document.createElement("div");
    el.className = `pointer-events-auto px-4 py-3 rounded-xl shadow-xl border-l-4 text-xs font-bold transition-all duration-300 ${cls}`;
    el.textContent = message;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  function awardXP(xp, opts = {}) {
    const res = DB.recordActivity(xp, opts);
    if (res.toastMsg) toast(res.toastMsg, "success");
    res.badgeAlerts.forEach((m) => toast(m, "success"));
    refreshGlobalHUD();
  }

  function getAllCards() {
    const st = DB.getState();
    return [
      ...(window.KAIGO_VOCAB_KAIGO || []),
      ...(window.KAIGO_VOCAB_N5N4 || []),
      ...(st.customCards || [])
    ];
  }

  // =========================================================================
  // GLOBAL THEME, NAVIGATION, INSTALL PROMPT & HUD
  // =========================================================================
  let deferredInstallPrompt = null;

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    const meta = document.getElementById("meta-theme-color");
    if (meta) meta.setAttribute("content", isDark ? "#0f172a" : "#f8fafc");
    document.querySelectorAll(".theme-icon").forEach((el) => {
      el.textContent = isDark ? "☀️" : "🌙";
    });
    KanaDojo.redraw();
  }

  function refreshGlobalHUD() {
    const st = DB.getState();
    const prof = DB.getActiveProfile();
    const lv = DB.computeLevel(st.xpTotal || 0);
    const streak = DB.getEffectiveStreak();

    document.querySelectorAll(".active-profile-name").forEach((el) => (el.textContent = prof.name));
    document.querySelectorAll(".active-profile-avatar").forEach((el) => (el.textContent = prof.avatar || "🧑‍⚕️"));
    document.querySelectorAll(".streak-val").forEach((el) => (el.textContent = streak));
    document.querySelectorAll(".xp-val").forEach((el) => (el.textContent = st.xpTotal || 0));
    document.querySelectorAll(".level-title").forEach((el) => (el.textContent = lv.title));
    document.querySelectorAll(".level-badge").forEach((el) => (el.textContent = lv.badge));
    document.querySelectorAll(".xp-bar").forEach((el) => (el.style.width = `${lv.pct}%`));

    const aiReady = AI.isOnlineReady();
    document.querySelectorAll(".ai-status-pill").forEach((el) => {
      el.textContent = aiReady ? "✨ Gemini AI Aktif" : "⚡ Offline Smart";
      el.className = aiReady
        ? "ai-status-pill font-bold text-emerald-600 dark:text-emerald-400"
        : "ai-status-pill font-bold text-amber-600 dark:text-amber-400";
    });

    const cards = getAllCards();
    const now = Date.now();
    const due = cards.filter((c) => {
      const p = st.srsProgress[c.id];
      return !p || p.nextReview <= now;
    }).length;
    const learned = cards.filter((c) => st.srsProgress[c.id]?.reps > 0).length;

    document.querySelectorAll(".srs-due-badge").forEach((el) => (el.textContent = due));
    const dashDue = document.getElementById("dash-due");
    const dashLearned = document.getElementById("dash-learned");
    const dashTotal = document.getElementById("dash-total-cards");
    const todayXp = document.getElementById("dash-today-xp");
    if (dashDue) dashDue.textContent = due;
    if (dashLearned) dashLearned.textContent = learned;
    if (dashTotal) dashTotal.textContent = cards.length;
    if (todayXp) todayXp.textContent = st.dailyXP?.[DB.todayStr()] || 0;
  }

  function switchTab(tab) {
    AUDIO.stop();
    const st = DB.getState();
    st.activeTab = tab;
    DB.save();

    document.querySelectorAll(".tab-view").forEach((sec) => sec.classList.add("hidden"));
    document.getElementById(`view-${tab}`)?.classList.remove("hidden");
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tab);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (tab === "dashboard") Dashboard.render();
    if (tab === "kana") KanaDojo.onShow();
    if (tab === "srs") SRS.render();
    if (tab === "voice") VoiceRoleplay.render();
    if (tab === "quiz") QuizDiary.refreshMeta();
  }

  function jumpToVoicePractice(phrase) {
    switchTab("voice");
    const inp = document.getElementById("voice-text-input");
    if (inp) {
      inp.value = phrase;
      inp.focus();
    }
    toast("🎙️ Kalimat siap dipraktikkan di AI Voice Roleplay!", "info");
  }

  function setupInstallPrompt() {
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      document.getElementById("install-banner")?.classList.remove("hidden");
    });

    document.getElementById("btn-install-now")?.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      document.getElementById("install-banner")?.classList.add("hidden");
    });

    document.getElementById("btn-install-dismiss")?.addEventListener("click", () => {
      document.getElementById("install-banner")?.classList.add("hidden");
    });
  }

  // =========================================================================
  // TAB 1: DASHBOARD, HEATMAP, COACH AI, CHECKLIST, POMODORO, ROADMAP & BADGES
  // =========================================================================
  const Dashboard = (() => {
    let totalSec = 20 * 60;
    let remSec = 20 * 60;
    let timerId = null;

    function updateTimer() {
      const m = String(Math.floor(remSec / 60)).padStart(2, "0");
      const s = String(remSec % 60).padStart(2, "0");
      const d = document.getElementById("timer-display");
      const b = document.getElementById("timer-bar");
      const btn = document.getElementById("btn-timer-start");
      if (d) d.textContent = `${m}:${s}`;
      if (b) b.style.width = `${totalSec > 0 ? (remSec / totalSec) * 100 : 0}%`;
      if (btn) btn.textContent = timerId ? "⏸ Jeda" : "▶ Mulai";
    }

    function setPreset(mins, autoStart = false) {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      totalSec = mins * 60;
      remSec = totalSec;
      const badge = document.getElementById("timer-badge");
      if (badge) badge.textContent = `${mins} Menit`;
      document.querySelectorAll(".timer-preset").forEach((el) => {
        const active = Number(el.dataset.pmin) === mins;
        el.className = active
          ? "timer-preset py-1.5 rounded-xl border-2 border-teal-500 bg-teal-500/10 text-teal-700 dark:text-teal-300 text-xs font-bold"
          : "timer-preset py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold";
      });
      updateTimer();
      if (autoStart) toggleTimer();
    }

    function toggleTimer() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
        updateTimer();
        return;
      }
      if (remSec <= 0) remSec = totalSec;
      timerId = setInterval(() => {
        remSec--;
        if (remSec <= 0) {
          remSec = 0;
          clearInterval(timerId);
          timerId = null;
          awardXP(25);
          toast("🎉 Sesi Pomodoro selesai (+25 XP)! お疲れ様でした！", "success");
          renderHeatmap();
        }
        updateTimer();
      }, 1000);
      updateTimer();
    }

    function renderHeatmap() {
      const box = document.getElementById("heatmap-container");
      if (!box) return;
      const st = DB.getState();
      box.innerHTML = "";
      for (let i = -83; i <= 0; i++) {
        const dStr = DB.todayStr(i);
        const xp = Number(st.dailyXP?.[dStr] || 0);
        const cell = document.createElement("div");
        const color =
          xp === 0
            ? "bg-slate-200/80 dark:bg-slate-800"
            : xp < 30
            ? "bg-teal-200 dark:bg-teal-900"
            : xp < 80
            ? "bg-teal-400 dark:bg-teal-600"
            : "bg-teal-600 dark:bg-teal-400";
        cell.className = `heatmap-cell ${color} ${i === 0 ? "ring-2 ring-amber-400" : ""}`;
        cell.title = `${dStr}: ${xp} XP`;
        box.appendChild(cell);
      }
    }

    function renderChecklist() {
      const st = DB.getState();
      const box = document.getElementById("dash-checklist-box");
      if (!box) return;
      box.innerHTML = "";
      let doneMins = 0;
      DAILY_TASKS.forEach((t) => {
        const checked = Boolean(st.dailyChecklist.items[t.id]);
        if (checked) doneMins += t.mins;
        const row = document.createElement("div");
        row.className = `p-3 rounded-xl border flex items-start justify-between gap-2 transition ${
          checked ? "bg-teal-500/10 border-teal-500/40" : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
        }`;
        row.innerHTML = `
          <label class="flex items-start gap-2.5 cursor-pointer flex-1">
            <input type="checkbox" data-chk="${t.id}" ${checked ? "checked" : ""} class="mt-0.5 w-4 h-4 accent-teal-600" />
            <div>
              <div class="text-xs sm:text-sm font-bold ${checked ? "line-through text-teal-700 dark:text-teal-300" : ""}">${esc(t.title)}</div>
              <div class="text-[11px] text-slate-500">${esc(t.desc)}</div>
            </div>
          </label>
          <button type="button" data-go-min="${t.mins}" class="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold shrink-0">⏱ ${t.mins}m</button>
        `;
        box.appendChild(row);
      });
      const pctEl = document.getElementById("dash-chk-pct");
      if (pctEl) pctEl.textContent = `${Math.round((doneMins / 90) * 100)}%`;

      box.querySelectorAll("[data-chk]").forEach((inp) => {
        inp.addEventListener("change", (e) => {
          const id = e.target.dataset.chk;
          const prev = Boolean(st.dailyChecklist.items[id]);
          st.dailyChecklist.items[id] = e.target.checked;
          DB.save();
          if (e.target.checked && !prev) awardXP(20);
          renderChecklist();
          renderHeatmap();
        });
      });

      box.querySelectorAll("[data-go-min]").forEach((btn) => {
        btn.addEventListener("click", () => {
          setPreset(Number(btn.dataset.goMin), true);
          toast(`⏱ Timer ${btn.dataset.goMin} menit dimulai!`, "info");
        });
      });
    }

    function renderRoadmapAndBadges() {
      const st = DB.getState();
      const rmBox = document.getElementById("roadmap-list");
      if (rmBox) {
        rmBox.innerHTML = "";
        let sum = 0;
        ROADMAP_PHASES.forEach((p) => {
          const v = Number(st.roadmapProgress[p.id] ?? 0);
          sum += v;
          const el = document.createElement("div");
          el.className = "p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5";
          el.innerHTML = `
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <div><span class="font-extrabold text-teal-600 dark:text-teal-400 mr-1.5">${p.code}</span><strong>${esc(p.title)}</strong> <span class="text-xs text-slate-400 hidden sm:inline">• ${esc(p.sub)}</span></div>
              <span class="font-black text-teal-600 dark:text-teal-400" id="rmv-${p.id}">${v}%</span>
            </div>
            <input type="range" min="0" max="100" step="5" value="${v}" data-rmid="${p.id}" class="w-full accent-teal-600 h-3" />
          `;
          rmBox.appendChild(el);
        });
        document.getElementById("roadmap-avg").textContent = `${Math.round(sum / ROADMAP_PHASES.length)}%`;
        rmBox.querySelectorAll("[data-rmid]").forEach((sl) => {
          sl.addEventListener("input", (e) => {
            const id = e.target.dataset.rmid;
            st.roadmapProgress[id] = Number(e.target.value);
            document.getElementById(`rmv-${id}`).textContent = `${e.target.value}%`;
            const total = ROADMAP_PHASES.reduce((a, x) => a + Number(st.roadmapProgress[x.id] ?? 0), 0);
            document.getElementById("roadmap-avg").textContent = `${Math.round(total / ROADMAP_PHASES.length)}%`;
            DB.save();
          });
        });
      }

      const bGrid = document.getElementById("badges-grid");
      if (bGrid) {
        const unlocked = st.unlockedBadges || [];
        document.getElementById("badges-count").textContent = `${unlocked.length}/${DB.BADGE_DEFS.length}`;
        bGrid.innerHTML = "";
        DB.BADGE_DEFS.forEach((b) => {
          const isOpen = unlocked.includes(b.id);
          const card = document.createElement("div");
          card.className = `p-2.5 rounded-xl border text-center space-y-0.5 ${
            isOpen
              ? "bg-amber-500/10 border-amber-500/40"
              : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 opacity-45 grayscale"
          }`;
          card.title = b.desc;
          card.innerHTML = `<div class="text-xl">${b.icon}</div><div class="text-[10px] font-extrabold leading-tight">${esc(b.title)}</div>`;
          bGrid.appendChild(card);
        });
      }
    }

    function render() {
      refreshGlobalHUD();
      const st = DB.getState();
      const planSum = document.getElementById("dash-study-plan-summary");
      if (planSum) planSum.textContent = `Target: ${st.studyPlan.focusSummary}`;

      const coach = AI.getCoachAnalysisSync();
      const adviceEl = document.getElementById("coach-advice-text");
      if (adviceEl) adviceEl.textContent = coach.advice;

      renderHeatmap();
      renderChecklist();
      renderRoadmapAndBadges();
      updateTimer();
    }

    function init() {
      document.querySelectorAll(".timer-preset").forEach((b) => {
        b.addEventListener("click", () => setPreset(Number(b.dataset.pmin), false));
      });
      document.getElementById("btn-timer-start")?.addEventListener("click", toggleTimer);
      document.getElementById("btn-timer-reset")?.addEventListener("click", () => {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
        remSec = totalSec;
        updateTimer();
      });
      document.getElementById("btn-reset-chk")?.addEventListener("click", () => {
        const st = DB.getState();
        Object.keys(st.dailyChecklist.items).forEach((k) => (st.dailyChecklist.items[k] = false));
        DB.save();
        renderChecklist();
      });

      document.getElementById("btn-coach-personal-quiz")?.addEventListener("click", () => {
        const coach = AI.getCoachAnalysisSync();
        switchTab("quiz");
        QuizDiary.startQuiz("personal", coach.personalQuizzes);
      });
      document.getElementById("btn-coach-open-translator")?.addEventListener("click", () => switchTab("translator"));
      document.getElementById("btn-coach-open-voice")?.addEventListener("click", () => switchTab("voice"));

      document.getElementById("btn-export-png")?.addEventListener("click", () => {
        const canvas = document.createElement("canvas");
        canvas.width = 900;
        canvas.height = 480;
        const ctx = canvas.getContext("2d");
        const prof = DB.getActiveProfile();
        const st = DB.getState();
        const lv = DB.computeLevel(st.xpTotal || 0);
        const cards = getAllCards();
        const learned = cards.filter((c) => st.srsProgress[c.id]?.reps > 0).length;
        const streak = DB.getEffectiveStreak();

        const grad = ctx.createLinearGradient(0, 0, 900, 480);
        grad.addColorStop(0, "#0f766e");
        grad.addColorStop(0.55, "#115e59");
        grad.addColorStop(1, "#0f172a");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 900, 480);

        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.beginPath();
        ctx.arc(790, 90, 170, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#5eead4";
        ctx.font = "bold 20px Inter, sans-serif";
        ctx.fillText("KAIGONIHONGO v5 • RAPORT BELAJAR G TO G JEPANG", 52, 66);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 46px Inter, sans-serif";
        ctx.fillText(`${prof.avatar || "🧑‍⚕️"} ${prof.name}`, 52, 134);

        ctx.fillStyle = "#fde047";
        ctx.font = "bold 26px Inter, sans-serif";
        ctx.fillText(`${lv.badge} Level ${lv.level}: ${lv.title}`, 52, 178);

        const stats = [
          { lbl: "TOTAL XP", val: `${st.xpTotal || 0} XP` },
          { lbl: "DAILY STREAK", val: `${streak} Hari` },
          { lbl: "KATA DIKUASAI", val: `${learned} / ${cards.length}` },
          { lbl: "LENCANA", val: `${(st.unlockedBadges || []).length} / ${DB.BADGE_DEFS.length}` }
        ];
        stats.forEach((item, i) => {
          const x = 52 + i * 204;
          const y = 228;
          ctx.fillStyle = "rgba(255,255,255,0.11)";
          ctx.fillRect(x, y, 186, 132);
          ctx.fillStyle = "#ccfbf1";
          ctx.font = "bold 15px Inter, sans-serif";
          ctx.fillText(item.lbl, x + 20, y + 44);
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 30px Inter, sans-serif";
          ctx.fillText(item.val, x + 20, y + 94);
        });

        ctx.fillStyle = "rgba(255,255,255,0.78)";
        ctx.font = "18px Inter, sans-serif";
        ctx.fillText(`Dicetak ${DB.todayStr()} • 毎日の努力は決して裏切りません！(Usaha harian takkan mengkhianati hasil)`, 52, 424);

        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = `kaigonihongo-raport-${DB.todayStr()}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        toast("🏅 Raport Belajar PNG berhasil diunduh!", "success");
      });

      document.getElementById("btn-export-ics")?.addEventListener("click", () => {
        const dt = new Date();
        dt.setDate(dt.getDate() + 1);
        const y = dt.getFullYear();
        const m = String(dt.getMonth() + 1).padStart(2, "0");
        const d = String(dt.getDate()).padStart(2, "0");
        const plan = DB.getState().studyPlan || {};
        const ics = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//KaigoNihongo PWA//ID",
          "BEGIN:VEVENT",
          `UID:kaigonihongo-daily-${Date.now()}@pwa`,
          `DTSTART:${y}${m}${d}T193000`,
          `DTEND:${y}${m}${d}T210000`,
          "RRULE:FREQ=DAILY",
          "SUMMARY:Belajar KaigoNihongo (Sesi G to G Careworker)",
          `DESCRIPTION:Rencana Harian (${plan.dailyMinutes || 90} menit): ${plan.focusSummary || "20m SRS, 40m Bunpou/Kanji, 20m Voice AI, 10m Jurnal"}.`,
          "BEGIN:VALARM",
          "TRIGGER:-PT10M",
          "ACTION:DISPLAY",
          "DESCRIPTION:10 menit lagi waktunya belajar Bahasa Jepang!",
          "END:VALARM",
          "END:VEVENT",
          "END:VCALENDAR"
        ].join("\r\n");
        const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "jadwal-belajar-kaigonihongo.ics";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast("📅 File jadwal .ics diunduh! Buka untuk menambahkan pengingat harian ke Kalender.", "success");
      });

      document.getElementById("btn-export-json")?.addEventListener("click", async () => {
        await DB.exportBackupJSON();
        toast("⬇️ Backup JSON lengkap berhasil diunduh!", "success");
      });
      document.getElementById("input-import-json")?.addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          await DB.importBackupJSON(file);
          applyTheme(DB.getState().theme);
          render();
          TRANSLATOR.renderHistoryList();
          toast("✅ Data progres berhasil dipulihkan!", "success");
        } catch (err) {
          toast(`Gagal restore: ${err.message}`, "error");
        }
        e.target.value = "";
      });

      render();
    }

    return { init, render };
  })();

  // =========================================================================
  // TAB 3: AI SENSEI & LIVE VOICE ROLEPLAY (4 PERSONAS)
  // =========================================================================
  const VoiceRoleplay = (() => {
    let activePersona = "sato_lansia";
    let showFuri = true;
    let correctionMode = "gentle";
    let messages = [];
    let missionCards = [];
    let completedMissions = new Set();

    function pickMissionWords() {
      const st = DB.getState();
      const all = getAllCards();
      const weak = all.filter((c) => {
        const p = st.srsProgress[c.id];
        return p && (p.lastRating === "again" || p.lastRating === "hard");
      });
      const source = weak.length >= 3 ? weak : all.filter((c) => c.deck === "kaigo_adl" || c.deck === "keigo_panti" || c.deck === "moushiokuri");
      missionCards = shuffle(source).slice(0, 3);
      completedMissions = new Set();
      renderMissionChips();
    }

    function renderMissionChips() {
      const box = document.getElementById("voice-mission-chips");
      const prog = document.getElementById("voice-mission-progress");
      if (!box) return;
      if (prog) prog.textContent = `${completedMissions.size}/${missionCards.length}`;
      box.innerHTML = "";
      missionCards.forEach((c) => {
        const done = completedMissions.has(c.id);
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = done
          ? "px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500 text-emerald-800 dark:text-emerald-200 text-xs font-jp font-bold"
          : "px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-amber-500/40 hover:border-teal-500 text-xs font-jp font-bold transition";
        chip.textContent = `${done ? "✅ " : ""}${c.kanji} (${c.arti.split("(")[0].trim()})`;
        chip.title = "Klik untuk menyisipkan ke kotak pesan";
        chip.addEventListener("click", () => {
          const inp = document.getElementById("voice-text-input");
          if (inp) {
            inp.value = inp.value ? `${inp.value} ${c.kanji}` : c.kanji;
            inp.focus();
          }
        });
        box.appendChild(chip);
      });
    }

    async function loadPersonaMessages() {
      const saved = await DB.getAIChatHistory(activePersona);
      const p = AI.PERSONAS[activePersona];
      if (saved && saved.length > 0) {
        messages = saved;
      } else {
        messages = [
          {
            sender: "ai",
            plain: p.greeting_plain,
            ruby: p.greeting_ruby,
            romaji: p.greeting_romaji,
            arti_id: p.greeting_id,
            correction_note: ""
          }
        ];
      }
      renderFeed();
    }

    function renderPersonas() {
      const grid = document.getElementById("voice-persona-grid");
      if (!grid) return;
      grid.innerHTML = "";
      Object.values(AI.PERSONAS).forEach((p) => {
        const active = p.id === activePersona;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
          active
            ? "bg-teal-500/15 border-teal-500 ring-1 ring-teal-500"
            : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-teal-500/50"
        }`;
        btn.innerHTML = `
          <span class="text-2xl shrink-0">${p.avatar}</span>
          <div class="min-w-0">
            <div class="text-xs font-extrabold truncate">${esc(p.name)}</div>
            <div class="text-[10px] text-slate-500 truncate">${esc(p.role)}</div>
          </div>
        `;
        btn.addEventListener("click", () => {
          activePersona = p.id;
          AUDIO.stop();
          renderPersonas();
          loadPersonaMessages();
        });
        grid.appendChild(btn);
      });
    }

    function renderFeed() {
      const feed = document.getElementById("voice-chat-feed");
      if (!feed) return;
      const p = AI.PERSONAS[activePersona];
      feed.className = `p-4 sm:p-5 space-y-4 min-h-[320px] max-h-[520px] overflow-y-auto bg-slate-50/70 dark:bg-slate-950/60 ${
        showFuri ? "" : "hide-furigana"
      }`;
      feed.innerHTML = "";

      messages.forEach((m) => {
        const isUser = m.sender === "user";
        const wrap = document.createElement("div");
        wrap.className = `flex ${isUser ? "justify-end" : "justify-start"}`;
        if (isUser) {
          wrap.innerHTML = `
            <div class="max-w-[85%] rounded-2xl rounded-tr-sm bg-teal-600 text-white px-4 py-3 shadow text-sm font-jp font-bold">
              ${esc(m.plain)}
            </div>
          `;
        } else {
          wrap.innerHTML = `
            <div class="max-w-[90%] rounded-2xl rounded-tl-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-extrabold text-teal-600 dark:text-teal-400">${p.avatar} ${esc(p.name)}</span>
                <div class="flex gap-1">
                  <button type="button" data-vp-mine="${esc(m.plain)}|||${esc(m.romaji || "")}|||${esc(m.arti_id || "")}" class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold" title="Simpan kalimat ini ke Flashcard SRS">+ SRS</button>
                  <button type="button" data-vp-play="${esc(m.plain)}" class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-bold">🔊</button>
                </div>
              </div>
              <div class="font-jp font-bold text-base leading-loose">${m.ruby || esc(m.plain)}</div>
              <div class="text-[11px] italic text-teal-600 dark:text-teal-400">${esc(m.romaji || "")}</div>
              <div class="text-xs text-slate-600 dark:text-slate-300">${esc(m.arti_id || "")}</div>
              ${
                m.correction_note
                  ? `<div class="mt-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-800 dark:text-amber-200">💡 <strong>Koreksi / Tips:</strong> ${esc(m.correction_note)}</div>`
                  : ""
              }
            </div>
          `;
        }
        feed.appendChild(wrap);
      });

      feed.querySelectorAll("[data-vp-play]").forEach((b) => {
        b.addEventListener("click", () => AUDIO.speak(b.dataset.vpPlay, p.rate));
      });
      feed.querySelectorAll("[data-vp-mine]").forEach((b) => {
        b.addEventListener("click", () => {
          const [jp, ro, idTxt] = b.dataset.vpMine.split("|||");
          DB.getState().customCards.unshift({
            id: `cust_mine_${Date.now()}`,
            deck: "custom",
            bab: "Sentence Mining (Voice)",
            kanji: jp,
            ruby: jp,
            kana: jp,
            romaji: ro,
            arti: idTxt || "Kalimat hasil mining percakapan",
            contoh_jp: jp,
            contoh_id: idTxt || ""
          });
          awardXP(8, { badgeId: "bdg_translator" });
          toast("⛏️ Kalimat disimpan ke Deck Kartu Saya (+8 XP)!", "success");
        });
      });
      feed.scrollTop = feed.scrollHeight;
    }

    async function sendUserMessage(textOverride = null) {
      const inp = document.getElementById("voice-text-input");
      const text = (textOverride !== null ? textOverride : inp?.value || "").trim();
      if (!text) return;
      if (inp) inp.value = "";

      // Check SRS-Driven Mission Words usage
      missionCards.forEach((mc) => {
        if (!completedMissions.has(mc.id) && (text.includes(mc.kanji) || text.includes(mc.kana) || text.toLowerCase().includes(mc.romaji.toLowerCase()))) {
          completedMissions.add(mc.id);
          awardXP(10);
          toast(`🎯 Misi Kata Tercapai: "${mc.kanji}" (+10 XP)!`, "success");
        }
      });
      renderMissionChips();

      messages.push({ sender: "user", plain: text });
      renderFeed();

      const reply = await AI.chatRoleplay(activePersona, text, messages, correctionMode);
      messages.push({
        sender: "ai",
        plain: reply.kanji_plain,
        ruby: reply.kanji_ruby,
        romaji: reply.romaji,
        arti_id: reply.arti_id,
        correction_note: reply.correction_note
      });

      await DB.saveAIChatHistory(activePersona, messages);
      awardXP(15, { badgeId: "bdg_voice_sensei" });
      renderFeed();

      if (DB.getSettings().autoSpeakAI !== false) {
        AUDIO.speak(reply.kanji_plain, AI.PERSONAS[activePersona].rate);
      }
    }

    function render() {
      renderPersonas();
      if (!missionCards.length) pickMissionWords();
      loadPersonaMessages();
    }

    function init() {
      document.getElementById("voice-correction-mode")?.addEventListener("change", (e) => {
        correctionMode = e.target.value;
        toast(correctionMode === "strict" ? "🎯 Mode Koreksi Ketat (Keigo) aktif!" : "😊 Mode Koreksi Halus aktif!", "info");
      });
      document.getElementById("btn-voice-send")?.addEventListener("click", () => sendUserMessage());
      document.getElementById("voice-text-input")?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          sendUserMessage();
        }
      });

      document.getElementById("btn-voice-furi-toggle")?.addEventListener("click", (e) => {
        showFuri = !showFuri;
        e.currentTarget.textContent = showFuri ? "Furigana: ON" : "Furigana: OFF";
        renderFeed();
      });

      document.getElementById("btn-voice-clear-chat")?.addEventListener("click", async () => {
        await DB.saveAIChatHistory(activePersona, []);
        loadPersonaMessages();
      });

      let micLang = "ja-JP";
      document.querySelectorAll(".voice-miclang-btn").forEach((b) => {
        b.addEventListener("click", () => {
          micLang = b.dataset.miclang || "ja-JP";
          document.querySelectorAll(".voice-miclang-btn").forEach((x) => {
            x.className = x.dataset.miclang === micLang
              ? "voice-miclang-btn px-2 py-2 rounded-lg text-[11px] font-extrabold bg-teal-600 text-white"
              : "voice-miclang-btn px-2 py-2 rounded-lg text-[11px] font-extrabold text-slate-600 dark:text-slate-300";
          });
          toast(`🎙️ Bahasa mikrofon: ${micLang === "id-ID" ? "Indonesia (id-ID)" : "Jepang (ja-JP)"}`, "info");
        });
      });

      const micBtn = document.getElementById("btn-voice-mic");
      micBtn?.addEventListener("click", () => {
        AUDIO.listen({
          lang: micLang,
          onStart: () => micBtn.classList.add("mic-listening"),
          onResult: (transcript) => sendUserMessage(transcript),
          onError: (msg) => toast(msg, "warn"),
          onEnd: () => micBtn.classList.remove("mic-listening")
        });
      });

      // Compare Voice Recorder (MediaRecorder API)
      let mediaRecorder = null;
      let recChunks = [];
      let recStream = null;
      const recBtn = document.getElementById("btn-rec-toggle");
      const recLbl = document.getElementById("rec-status-lbl");
      const recAudio = document.getElementById("rec-playback-audio");

      recBtn?.addEventListener("click", async () => {
        if (mediaRecorder && mediaRecorder.state === "recording") {
          mediaRecorder.stop();
          return;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
          toast("Browser ini belum mendukung fitur rekam suara (MediaRecorder).", "warn");
          return;
        }
        try {
          recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          recChunks = [];
          mediaRecorder = new MediaRecorder(recStream);
          mediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) recChunks.push(e.data);
          };
          mediaRecorder.onstop = () => {
            const blob = new Blob(recChunks, { type: "audio/webm" });
            if (recAudio) {
              recAudio.src = URL.createObjectURL(blob);
              recAudio.classList.remove("hidden");
            }
            if (recStream) {
              recStream.getTracks().forEach((t) => t.stop());
              recStream = null;
            }
            recBtn.classList.remove("mic-listening");
            recBtn.textContent = "⏺ Rekam Ulang";
            if (recLbl) recLbl.textContent = "Rekaman siap diputar & dibandingkan!";
          };
          mediaRecorder.start();
          recBtn.classList.add("mic-listening");
          recBtn.textContent = "⏹ Stop Rekam";
          if (recLbl) recLbl.textContent = "Merekam suara Anda...";
        } catch (_) {
          toast("Izin mikrofon diperlukan untuk merekam suara.", "warn");
        }
      });

      // === v6.5: REAL-TIME HANDS-FREE AI PHONE CALL ENGINE ===
      let callActive = false;
      let callMuted = false;
      let callTimerId = null;
      let callSecs = 0;
      let callTurns = 0;
      let lastAIPhrase = "";
      let callCorrections = [];

      function playCallBeep(freq = 660, duration = 0.14) {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          const ctx = new AC();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.08, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + duration + 0.02);
        } catch (_) {}
      }

      function setCallUIStatus(status, ringPulse = false) {
        const el = document.getElementById("call-status-text");
        const ring = document.getElementById("call-ring");
        if (el) el.textContent = status;
        if (ring) ring.classList.toggle("animate-ping", ringPulse);
      }

      async function submitCallTurn(userText, sourceLabel = "Anda (Suara Terdeteksi)") {
        if (!callActive || !userText.trim()) return;
        callTurns++;
        document.getElementById("call-sub-speaker").textContent = sourceLabel;
        document.getElementById("call-sub-jp").textContent = userText;
        document.getElementById("call-sub-id").textContent = "";
        document.getElementById("call-sub-corr").classList.add("hidden");
        setCallUIStatus("🤔 AI sedang berpikir...", false);

        messages.push({ sender: "user", plain: userText });
        const reply = await AI.chatRoleplay(activePersona, userText, messages, correctionMode);
        if (!callActive) return;

        lastAIPhrase = reply.kanji_plain;
        if (reply.correction_note) callCorrections.push(reply.correction_note);

        messages.push({
          sender: "ai",
          plain: reply.kanji_plain,
          ruby: reply.kanji_ruby,
          romaji: reply.romaji,
          arti_id: reply.arti_id,
          correction_note: reply.correction_note
        });
        await DB.saveAIChatHistory(activePersona, messages);
        renderFeed();
        awardXP(15, { badgeId: "bdg_voice_sensei" });

        const p = AI.PERSONAS[activePersona];
        document.getElementById("call-sub-speaker").textContent = `${p.avatar} ${p.name}`;
        document.getElementById("call-sub-jp").innerHTML = reply.kanji_ruby || esc(reply.kanji_plain);
        document.getElementById("call-sub-id").textContent = reply.arti_id || "";
        if (reply.correction_note) {
          const cEl = document.getElementById("call-sub-corr");
          cEl.textContent = `💡 ${reply.correction_note}`;
          cEl.classList.remove("hidden");
        }

        setCallUIStatus("🗣️ AI sedang berbicara...", true);
        AUDIO.speak(reply.kanji_plain, p.rate, "ja-JP", () => {
          if (callActive && !callMuted) {
            setTimeout(listenNextCallTurn, 420);
          }
        });
      }

      function listenNextCallTurn() {
        if (!callActive || callMuted) return;
        setCallUIStatus(`🎙️ Giliran Anda (${micLang === "id-ID" ? "ID" : "JP"}) — Mendengarkan...`, true);
        AUDIO.listen({
          lang: micLang,
          onResult: async (transcript) => {
            await submitCallTurn(transcript, "Anda (Suara Terdeteksi)");
          },
          onError: (msg) => {
            if (!callActive) return;
            setCallUIStatus(`⚠️ ${msg}`, false);
          }
        });
      }

      document.getElementById("form-call-text")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const inp = document.getElementById("call-text-input");
        const val = inp?.value.trim() || "";
        if (!val) return;
        inp.value = "";
        AUDIO.stop();
        await submitCallTurn(val, "Anda (Ketik)");
      });

      function startLiveCall() {
        const p = AI.PERSONAS[activePersona];
        callActive = true;
        callMuted = false;
        callSecs = 0;
        callTurns = 0;
        callCorrections = [];
        lastAIPhrase = p.greeting_plain;

        document.getElementById("call-avatar").textContent = p.avatar;
        document.getElementById("call-persona-name").textContent = p.name;
        document.getElementById("call-timer").textContent = "00:00";
        document.getElementById("call-summary-box").classList.add("hidden");
        document.getElementById("call-mute-icon").textContent = "🎙️";
        document.getElementById("call-sub-speaker").textContent = `${p.avatar} ${p.name}`;
        document.getElementById("call-sub-jp").innerHTML = p.greeting_ruby;
        document.getElementById("call-sub-id").textContent = p.greeting_id;
        document.getElementById("call-sub-corr").classList.add("hidden");
        document.getElementById("modal-live-call").classList.remove("hidden");

        playCallBeep(587, 0.16);
        setTimeout(() => playCallBeep(880, 0.22), 180);

        callTimerId = setInterval(() => {
          callSecs++;
          const mm = String(Math.floor(callSecs / 60)).padStart(2, "0");
          const ss = String(callSecs % 60).padStart(2, "0");
          document.getElementById("call-timer").textContent = `${mm}:${ss}`;
        }, 1000);

        setCallUIStatus(AI.isOnlineReady() ? "🟢 Terhubung ke Gemini AI Live..." : "🟡 Terhubung (Mode Offline Smart)...", true);
        AUDIO.speak(p.greeting_plain, p.rate, "ja-JP", () => {
          if (callActive && !callMuted) setTimeout(listenNextCallTurn, 420);
        });
      }

      function endLiveCall() {
        if (!callActive) {
          document.getElementById("modal-live-call")?.classList.add("hidden");
          return;
        }
        callActive = false;
        AUDIO.stop();
        if (callTimerId) {
          clearInterval(callTimerId);
          callTimerId = null;
        }
        playCallBeep(392, 0.2);

        const sum = document.getElementById("call-summary-box");
        if (callTurns > 0 && sum) {
          sum.innerHTML = `
            <div class="font-extrabold text-emerald-200">📋 Ringkasan Telepon (${document.getElementById("call-timer").textContent} • ${callTurns} giliran bicara)</div>
            <div>${callCorrections.length ? `Catatan terakhir: ${esc(callCorrections[callCorrections.length - 1])}` : "Percakapan selesai dengan baik!"}</div>
          `;
          sum.classList.remove("hidden");
          setCallUIStatus("Panggilan selesai — Tekan Akhiri untuk tutup", false);
          setTimeout(() => {
            if (!callActive) document.getElementById("modal-live-call")?.classList.add("hidden");
          }, 3200);
        } else {
          document.getElementById("modal-live-call")?.classList.add("hidden");
        }
      }

      document.getElementById("btn-start-live-call")?.addEventListener("click", startLiveCall);
      document.getElementById("btn-call-end")?.addEventListener("click", endLiveCall);
      document.getElementById("btn-call-mute")?.addEventListener("click", () => {
        callMuted = !callMuted;
        document.getElementById("call-mute-icon").textContent = callMuted ? "🔇" : "🎙️";
        if (callMuted) {
          AUDIO.stop();
          setCallUIStatus("🔇 Mikrofon dibisukan", false);
        } else {
          listenNextCallTurn();
        }
      });
      document.getElementById("btn-call-repeat")?.addEventListener("click", () => {
        if (!lastAIPhrase) return;
        const p = AI.PERSONAS[activePersona];
        setCallUIStatus("🗣️ Mengulangi ucapan AI...", true);
        AUDIO.speak(lastAIPhrase, p.rate, "ja-JP", () => {
          if (callActive && !callMuted) setTimeout(listenNextCallTurn, 420);
        });
      });

      render();
    }

    return { init, render };
  })();

  // =========================================================================
  // TAB 4: KANA & 50 KANJI DOJO + HANDWRITING CANVAS + STROKE ANIMATION
  // =========================================================================
  const KanaDojo = (() => {
    let script = "hiragana";
    let category = "gojuuon";
    let selectedKana = window.KAIGO_KANA_DATA.gojuuon[0];
    let selectedKanji = window.KAIGO_KANJI_DOJO[0];
    let showWm = true;
    let strokes = [];
    let drawing = false;
    let curStroke = null;
    let animId = null;
    let miniOk = 0;
    let miniTot = 0;

    function getActiveChar() {
      if (category === "kanji") return selectedKanji.k;
      return script === "katakana" ? selectedKana.k : selectedKana.h;
    }

    function updateBanner() {
      const c = document.getElementById("kana-banner-char");
      const t = document.getElementById("kana-banner-title");
      const n = document.getElementById("kana-banner-note");
      const wm = document.getElementById("kana-wm");

      const mn = window.KAIGO_MNEMONICS;
      if (category === "kanji") {
        c.textContent = selectedKanji.k;
        t.textContent = `${selectedKanji.arti} • ${selectedKanji.strokes}画 (On: ${selectedKanji.on} / Kun: ${selectedKanji.kun})`;
        const mText = mn?.kanji?.[selectedKanji.k] ? ` | 💡 Ingat: ${mn.kanji[selectedKanji.k]}` : "";
        n.textContent = `${selectedKanji.jukugo} — Goresan: ${selectedKanji.rule}${mText}`;
      } else {
        c.textContent = `${selectedKana.h} / ${selectedKana.k}`;
        t.textContent = `Romaji: ${selectedKana.r.toUpperCase()}`;
        const mText = mn?.kana?.[selectedKana.h] ? ` | 💡 Ingat: ${mn.kana[selectedKana.h]}` : "";
        n.textContent = `${selectedKana.note || ""}${mText}`;
      }

      if (wm) {
        const ch = getActiveChar();
        wm.textContent = ch;
        wm.style.fontSize = ch.length > 1 ? "6rem" : "10.5rem";
        wm.style.opacity = showWm ? "1" : "0";
      }
    }

    function renderGrid() {
      const box = document.getElementById("kana-grid-box");
      if (!box) return;
      box.innerHTML = "";

      if (category === "kanji") {
        box.className = "grid grid-cols-3 sm:grid-cols-5 gap-2";
        window.KAIGO_KANJI_DOJO.forEach((kj) => {
          const active = selectedKanji.k === kj.k;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `p-2 rounded-xl border text-center min-h-[76px] flex flex-col items-center justify-between transition ${
            active ? "bg-teal-500/15 border-teal-500 ring-1 ring-teal-500" : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-teal-500/60"
          }`;
          btn.innerHTML = `
            <span class="text-[9px] font-bold text-slate-400">${kj.tag} • ${kj.strokes}画</span>
            <span class="font-jp font-black text-2xl">${esc(kj.k)}</span>
            <span class="text-[9px] font-bold truncate w-full">${esc(kj.arti.split("/")[0])}</span>
          `;
          btn.addEventListener("click", () => {
            selectedKanji = kj;
            strokes = [];
            redraw();
            updateBanner();
            renderGrid();
            AUDIO.speak(`${kj.k}。${kj.jukugo.split("(")[0].trim()}`);
          });
          box.appendChild(btn);
        });
        return;
      }

      const list = window.KAIGO_KANA_DATA[category] || [];
      box.className = category === "yoon" ? "grid grid-cols-3 gap-2" : "grid grid-cols-5 gap-2";
      list.forEach((it) => {
        if (!it) {
          box.appendChild(Object.assign(document.createElement("div"), { className: "rounded-xl border border-dashed border-slate-200/40 dark:border-slate-800/40 min-h-[60px]" }));
          return;
        }
        const active = selectedKana.h === it.h;
        const disp = script === "hiragana" ? it.h : script === "katakana" ? it.k : `${it.h}/${it.k}`;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `p-2 rounded-xl border text-center min-h-[62px] flex flex-col items-center justify-center transition ${
          active ? "bg-teal-500/15 border-teal-500 ring-1 ring-teal-500" : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
        }`;
        btn.innerHTML = `<span class="font-jp font-black ${script === "both" ? "text-base" : "text-2xl"}">${esc(disp)}</span><span class="text-[10px] font-bold text-slate-500">${esc(it.r)}</span>`;
        btn.addEventListener("click", () => {
          selectedKana = it;
          strokes = [];
          redraw();
          updateBanner();
          renderGrid();
          AUDIO.speak(it.h);
        });
        box.appendChild(btn);
      });
    }

    function redraw() {
      const canvas = document.getElementById("dojo-canvas");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const rect = canvas.getBoundingClientRect();
      const w = rect.width || 300;
      const h = rect.height || 300;
      ctx.clearRect(0, 0, w, h);
      const isDark = document.documentElement.classList.contains("dark");
      ctx.strokeStyle = isDark ? "#f8fafc" : "#0f172a";
      ctx.lineWidth = category === "kanji" ? 6 : 8;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      strokes.forEach((st) => {
        if (!st.length) return;
        ctx.beginPath();
        ctx.moveTo(st[0].x, st[0].y);
        for (let i = 1; i < st.length; i++) ctx.lineTo(st[i].x, st[i].y);
        ctx.stroke();
      });
    }

    function playStrokeAnimation() {
      const ch = getActiveChar();
      const seq = window.KAIGO_KANA_DATA.strokeAnimations[ch];
      const canvas = document.getElementById("dojo-canvas");
      if (!canvas) return;
      if (!seq) {
        toast(`Goresan "${ch}": Ikuti prinsip dasar kiri→kanan, atas→bawah pada bayangan kotak!`, "info");
        return;
      }
      if (animId) cancelAnimationFrame(animId);
      strokes = [];
      const rect = canvas.getBoundingClientRect();
      const sx = (rect.width || 300) / 300;
      const sy = (rect.height || 300) / 300;
      let sIdx = 0;
      let pIdx = 1;
      const ctx = canvas.getContext("2d");

      const drawStrokeBadge = (num, x, y) => {
        ctx.save();
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(x, y, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 10px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(num), x, y + 0.5);
        ctx.restore();
      };

      const step = () => {
        if (sIdx >= seq.length) return;
        const pts = seq[sIdx];
        if (pIdx === 1) {
          drawStrokeBadge(sIdx + 1, pts[0][0] * sx, pts[0][1] * sy);
        }
        ctx.strokeStyle = "#14b8a6";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(pts[pIdx - 1][0] * sx, pts[pIdx - 1][1] * sy);
        ctx.lineTo(pts[pIdx][0] * sx, pts[pIdx][1] * sy);
        ctx.stroke();
        pIdx++;
        if (pIdx >= pts.length) {
          sIdx++;
          pIdx = 1;
        }
        setTimeout(() => {
          animId = requestAnimationFrame(step);
        }, 120);
      };
      ctx.clearRect(0, 0, rect.width || 300, rect.height || 300);
      step();
    }

    function nextMini() {
      const pool = category === "kanji" ? window.KAIGO_KANJI_DOJO : window.KAIGO_KANA_DATA.gojuuon.filter(Boolean);
      const ans = pool[Math.floor(Math.random() * pool.length)];
      const opts = shuffle([ans, ...shuffle(pool.filter((x) => x !== ans)).slice(0, 3)]);
      document.getElementById("kmini-q").textContent = category === "kanji" ? ans.k : script === "katakana" ? ans.k : ans.h;
      document.getElementById("kmini-fb").textContent = "";
      const box = document.getElementById("kmini-opts");
      box.innerHTML = "";
      let locked = false;
      opts.forEach((o) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "py-2 px-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-500 text-xs font-bold";
        b.textContent = category === "kanji" ? o.arti.split("/")[0] : o.r;
        b.addEventListener("click", () => {
          if (locked) return;
          locked = true;
          miniTot++;
          if (o === ans) {
            miniOk++;
            awardXP(5);
            b.className = "py-2 px-2.5 rounded-xl bg-emerald-500/20 border-2 border-emerald-500 text-xs font-extrabold";
          } else {
            b.className = "py-2 px-2.5 rounded-xl bg-rose-500/20 border-2 border-rose-500 text-xs font-extrabold";
          }
          document.getElementById("kmini-score").textContent = `${miniOk}/${miniTot}`;
          AUDIO.speak(category === "kanji" ? ans.k : ans.h);
          setTimeout(nextMini, 850);
        });
        box.appendChild(b);
      });
    }

    function onShow() {
      const canvas = document.getElementById("dojo-canvas");
      if (canvas) {
        const r = canvas.getBoundingClientRect();
        if (r.width > 0) {
          const dpr = window.devicePixelRatio || 1;
          canvas.width = Math.round(r.width * dpr);
          canvas.height = Math.round(r.height * dpr);
          canvas.getContext("2d").scale(dpr, dpr);
          redraw();
        }
      }
    }

    function init() {
      document.querySelectorAll(".kscript-btn").forEach((b) => {
        b.addEventListener("click", () => {
          script = b.dataset.kscript;
          if (category === "kanji") category = "gojuuon";
          document.querySelectorAll(".kscript-btn").forEach((x) => {
            x.className = x.dataset.kscript === script ? "kscript-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-600 text-white" : "kscript-btn px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300";
          });
          updateBanner();
          renderGrid();
          nextMini();
        });
      });

      document.querySelectorAll(".kcat-btn").forEach((b) => {
        b.addEventListener("click", () => {
          category = b.dataset.kcat;
          document.querySelectorAll(".kcat-btn").forEach((x) => {
            x.className = x.dataset.kcat === category
              ? "kcat-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/40 whitespace-nowrap"
              : "kcat-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 whitespace-nowrap";
          });
          strokes = [];
          redraw();
          updateBanner();
          renderGrid();
          nextMini();
        });
      });

      document.getElementById("btn-kana-speak")?.addEventListener("click", () => AUDIO.speak(getActiveChar()));
      document.getElementById("btn-kana-wm")?.addEventListener("click", (e) => {
        showWm = !showWm;
        e.currentTarget.textContent = showWm ? "👁️ ON" : "👁️ OFF";
        updateBanner();
      });
      document.getElementById("btn-dojo-undo")?.addEventListener("click", () => {
        strokes.pop();
        redraw();
      });
      document.getElementById("btn-dojo-clear")?.addEventListener("click", () => {
        strokes = [];
        redraw();
      });
      document.getElementById("btn-dojo-anim")?.addEventListener("click", playStrokeAnimation);

      const canvas = document.getElementById("dojo-canvas");
      if (canvas) {
        const pos = (e) => {
          const r = canvas.getBoundingClientRect();
          const pt = e.touches ? e.touches[0] : e;
          return { x: pt.clientX - r.left, y: pt.clientY - r.top };
        };
        const down = (e) => {
          e.preventDefault();
          drawing = true;
          curStroke = [pos(e)];
          strokes.push(curStroke);
          redraw();
        };
        const move = (e) => {
          if (!drawing || !curStroke) return;
          e.preventDefault();
          curStroke.push(pos(e));
          redraw();
        };
        const up = () => {
          if (drawing) {
            drawing = false;
            curStroke = null;
            DB.unlockBadge("bdg_kanji_writer", (m) => toast(m, "success"));
          }
        };
        canvas.addEventListener("mousedown", down);
        canvas.addEventListener("mousemove", move);
        window.addEventListener("mouseup", up);
        canvas.addEventListener("touchstart", down, { passive: false });
        canvas.addEventListener("touchmove", move, { passive: false });
        canvas.addEventListener("touchend", up);
      }

      updateBanner();
      renderGrid();
      nextMini();

      const pitchBox = document.getElementById("pitch-tips-list");
      if (pitchBox) {
        const pairs = [
          { a: "病院 (びょういん)", am: "Rumah Sakit (byōin)", b: "美容院 (びよういん)", bm: "Salon (biyōin)" },
          { a: "箸 (はし ↑↓)", am: "Sumpit (HA-shi)", b: "橋 (はし ↓↑)", bm: "Jembatan (ha-SHI)" },
          { a: "お箸 (おはし)", am: "Sumpit makan lansia", b: "足 (あし)", bm: "Kaki (ashi)" },
          { a: "着る (きる)", am: "Memakai baju", b: "切る (きる)", bm: "Memotong makanan" },
          { a: "熱い (あつい)", am: "Panas (air mandi)", b: "厚い (あつい)", bm: "Tebal (selimut)" }
        ];
        pitchBox.innerHTML = pairs.map((p) => `
          <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="font-jp font-bold"><button type="button" data-pt="${esc(p.a.split(" ")[0])}" class="text-teal-600 dark:text-teal-400 hover:underline">🔊 ${esc(p.a)}</button> — ${esc(p.am)}</div>
              <div class="font-jp text-slate-500 mt-0.5"><button type="button" data-pt="${esc(p.b.split(" ")[0])}" class="text-amber-600 dark:text-amber-400 hover:underline">🔊 ${esc(p.b)}</button> — ${esc(p.bm)}</div>
            </div>
          </div>
        `).join("");
        pitchBox.querySelectorAll("[data-pt]").forEach((btn) => {
          btn.addEventListener("click", () => AUDIO.speak(btn.dataset.pt, 0.85));
        });
      }
    }

    return { init, onShow, redraw };
  })();

  // =========================================================================
  // TAB 5: PRO SRS FLASHCARD (SM-2 + 3 MODES + KEYBOARD + AI 10-CARD GEN)
  // =========================================================================
  const SRS = (() => {
    let deck = "all";
    let cramQueue = null;
    let cur = null;
    let flipped = false;

    function getDeckCards() {
      const all = getAllCards();
      const st = DB.getState();
      if (deck === "all") return all;
      if (deck === "custom") return st.customCards || [];
      if (deck === "weak") {
        return all.filter((c) => {
          const p = st.srsProgress[c.id];
          return p && (p.lastRating === "again" || p.lastRating === "hard" || p.ef < 2.3);
        });
      }
      return all.filter((c) => c.deck === deck);
    }

    function nextIntervals(id) {
      const prev = DB.getState().srsProgress[id] || { reps: 0, ef: 2.5, intervalMs: 0 };
      const MIN = 60000;
      const HR = 60 * MIN;
      if (prev.reps === 0 || prev.intervalMs < HR) {
        return {
          again: { ms: MIN, reps: 0, ef: Math.max(1.3, prev.ef - 0.2) },
          hard: { ms: HR, reps: 1, ef: Math.max(1.3, prev.ef - 0.15) },
          good: { ms: 3 * HR, reps: 1, ef: prev.ef },
          easy: { ms: 7 * HR, reps: 1, ef: prev.ef + 0.15 }
        };
      }
      return {
        again: { ms: MIN, reps: 0, ef: Math.max(1.3, prev.ef - 0.2) },
        hard: { ms: Math.max(HR, Math.round(prev.intervalMs * 1.2)), reps: prev.reps + 1, ef: Math.max(1.3, prev.ef - 0.15) },
        good: { ms: Math.max(3 * HR, Math.round(prev.intervalMs * prev.ef)), reps: prev.reps + 1, ef: prev.ef },
        easy: { ms: Math.max(7 * HR, Math.round(prev.intervalMs * prev.ef * 1.35)), reps: prev.reps + 1, ef: prev.ef + 0.15 }
      };
    }

    function fmtIvl(ms) {
      const m = Math.round(ms / 60000);
      if (m < 60) return `${m}m`;
      const h = Math.round(m / 60);
      return h < 24 ? `${h}h` : `${Math.round(h / 24)}hr`;
    }

    function render() {
      const st = DB.getState();
      const cards = getDeckCards();
      const now = Date.now();
      const dueList = cards.filter((c) => {
        const p = st.srsProgress[c.id];
        return !p || p.nextReview <= now || deck === "weak";
      });
      const learned = cards.filter((c) => st.srsProgress[c.id]?.reps > 0).length;

      document.getElementById("srs-due").textContent = dueList.length;
      document.getElementById("srs-learned").textContent = learned;
      document.getElementById("srs-total").textContent = cards.length;
      refreshGlobalHUD();

      if (cramQueue) {
        if (!cramQueue.length) cramQueue = null;
        else cur = cramQueue[0];
      } else {
        cur = dueList[0] || null;
      }

      const stage = document.getElementById("srs-stage");
      const done = document.getElementById("srs-done");
      if (!cur) {
        stage?.classList.add("hidden");
        done?.classList.remove("hidden");
        return;
      }
      stage?.classList.remove("hidden");
      done?.classList.add("hidden");

      flipped = false;
      document.getElementById("srs-flip")?.classList.remove("is-flipped");

      const mode = st.srsDisplayMode || "furigana";
      document.querySelectorAll(".srs-mode-btn").forEach((b) => {
        b.className = b.dataset.smode === mode
          ? "srs-mode-btn px-2.5 py-1 rounded-lg font-bold bg-teal-600 text-white"
          : "srs-mode-btn px-2.5 py-1 rounded-lg font-bold text-slate-600 dark:text-slate-300";
      });

      const frontText = document.getElementById("srs-front-text");
      const audioHint = document.getElementById("srs-audio-hint");
      if (mode === "audio_only") {
        frontText.innerHTML = "🎧";
        audioHint?.classList.remove("hidden");
        AUDIO.speak(cur.kana || cur.kanji);
      } else if (mode === "cloze") {
        const sentence = cur.contoh_jp || `${cur.kanji}を使います。`;
        const blanked = sentence.replace(cur.kanji, "【 ＿＿＿ 】");
        frontText.innerHTML = `<div class="text-xl sm:text-2xl font-jp font-bold leading-relaxed">${esc(blanked)}</div><div class="text-xs font-sans font-semibold text-teal-600 dark:text-teal-400 mt-3">Clue: ${esc(cur.arti)}</div>`;
        audioHint?.classList.add("hidden");
      } else if (mode === "kanji_only") {
        frontText.textContent = cur.kanji;
        audioHint?.classList.add("hidden");
      } else {
        frontText.innerHTML = cur.ruby || esc(cur.kanji);
        audioHint?.classList.add("hidden");
      }

      document.getElementById("srs-badge").textContent = `${cur.bab || cur.deck}`;
      document.getElementById("btn-srs-del")?.classList.toggle("hidden", !String(cur.id).startsWith("cust_"));
      document.getElementById("srs-back-kanji").textContent = cur.kanji;
      document.getElementById("srs-back-kana").textContent = cur.kana;
      document.getElementById("srs-back-romaji").textContent = cur.romaji;
      document.getElementById("srs-back-arti").textContent = cur.arti;
      document.getElementById("srs-back-exjp").textContent = cur.contoh_jp || "";
      document.getElementById("srs-back-exid").textContent = cur.contoh_id || "";

      const iv = nextIntervals(cur.id);
      document.getElementById("ivl-again").textContent = fmtIvl(iv.again.ms);
      document.getElementById("ivl-hard").textContent = fmtIvl(iv.hard.ms);
      document.getElementById("ivl-good").textContent = fmtIvl(iv.good.ms);
      document.getElementById("ivl-easy").textContent = fmtIvl(iv.easy.ms);
    }

    function rate(key) {
      if (!cur) return;
      const st = DB.getState();
      const iv = nextIntervals(cur.id)[key];
      st.srsProgress[cur.id] = {
        reps: iv.reps,
        ef: Number(iv.ef.toFixed(2)),
        intervalMs: iv.ms,
        nextReview: Date.now() + iv.ms,
        lastRating: key
      };
      if (cramQueue) {
        if (key === "again") cramQueue.push(cramQueue.shift());
        else cramQueue.shift();
      }
      awardXP(6);
      render();
    }

    function init() {
      document.querySelectorAll(".srs-deck").forEach((b) => {
        b.addEventListener("click", () => {
          deck = b.dataset.deck;
          cramQueue = null;
          document.querySelectorAll(".srs-deck").forEach((x) => {
            x.className = x.dataset.deck === deck
              ? "srs-deck px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-600 text-white whitespace-nowrap"
              : "srs-deck px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 whitespace-nowrap";
          });
          render();
        });
      });

      document.querySelectorAll(".srs-mode-btn").forEach((b) => {
        b.addEventListener("click", () => {
          DB.getState().srsDisplayMode = b.dataset.smode;
          DB.save();
          render();
        });
      });

      document.getElementById("srs-card-wrap")?.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        flipped = !flipped;
        document.getElementById("srs-flip")?.classList.toggle("is-flipped", flipped);
      });

      document.getElementById("btn-srs-play-front")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (cur) AUDIO.speak(cur.kana || cur.kanji);
      });
      document.getElementById("btn-srs-play-back")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (cur) AUDIO.speak(cur.kana || cur.kanji);
      });
      document.getElementById("btn-srs-play-ex")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (cur) AUDIO.speak(cur.contoh_jp || cur.kanji);
      });

      document.getElementById("btn-srs-del")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!cur) return;
        const st = DB.getState();
        st.customCards = st.customCards.filter((c) => c.id !== cur.id);
        delete st.srsProgress[cur.id];
        DB.save();
        render();
      });

      document.querySelectorAll(".srs-rate").forEach((b) => b.addEventListener("click", () => rate(b.dataset.rate)));
      document.getElementById("btn-srs-cram")?.addEventListener("click", () => {
        cramQueue = shuffle(getDeckCards());
        render();
      });

      // Desktop Keyboard Shortcuts (Space = Flip, 1-4 = SM-2 Rate after flip)
      window.addEventListener("keydown", (e) => {
        if (DB.getState().activeTab !== "srs") return;
        if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
        if (!cur) return;
        if (e.code === "Space") {
          e.preventDefault();
          flipped = !flipped;
          document.getElementById("srs-flip")?.classList.toggle("is-flipped", flipped);
        } else if (["1", "2", "3", "4"].includes(e.key)) {
          if (!flipped) {
            flipped = true;
            document.getElementById("srs-flip")?.classList.toggle("is-flipped", true);
          } else {
            rate({ 1: "again", 2: "hard", 3: "good", 4: "easy" }[e.key]);
          }
        }
      });

      // Manual Add Form
      const addForm = document.getElementById("form-srs-add");
      document.getElementById("btn-srs-add-toggle")?.addEventListener("click", () => addForm?.classList.toggle("hidden"));
      document.getElementById("btn-srs-add-close")?.addEventListener("click", () => addForm?.classList.add("hidden"));
      addForm?.addEventListener("submit", (e) => {
        e.preventDefault();
        const kanji = document.getElementById("add-c-kanji").value.trim();
        const kana = document.getElementById("add-c-kana").value.trim();
        DB.getState().customCards.unshift({
          id: `cust_${Date.now()}`,
          deck: "custom",
          bab: "Kartu Saya",
          kanji,
          ruby: kanji !== kana ? `<ruby>${kanji}<rt>${kana}</rt></ruby>` : kanji,
          kana,
          romaji: document.getElementById("add-c-romaji").value.trim(),
          arti: document.getElementById("add-c-arti").value.trim(),
          contoh_jp: document.getElementById("add-c-exjp").value.trim() || `${kanji}を覚えます。`,
          contoh_id: document.getElementById("add-c-exid").value.trim() || "Kosakata buatan sendiri."
        });
        DB.save();
        addForm.reset();
        addForm.classList.add("hidden");
        toast(`✅ "${kanji}" ditambahkan ke Kartu Saya!`, "success");
        render();
      });

      // AI 10-Card Generator Form
      const aiForm = document.getElementById("form-srs-ai");
      document.getElementById("btn-srs-ai-toggle")?.addEventListener("click", () => aiForm?.classList.toggle("hidden"));
      document.getElementById("btn-srs-ai-close")?.addEventListener("click", () => aiForm?.classList.add("hidden"));
      aiForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const topic = document.getElementById("srs-ai-topic").value.trim();
        const btn = document.getElementById("btn-srs-ai-submit");
        if (!topic) return;
        btn.disabled = true;
        btn.textContent = "⏳ Membuat...";
        const created = await AI.generateFlashcards(topic);
        btn.disabled = false;
        btn.textContent = "Buat Kartu →";
        if (created.length > 0) {
          const st = DB.getState();
          created.forEach((c, idx) => {
            st.customCards.unshift({
              id: `cust_ai_${Date.now()}_${idx}`,
              deck: "custom",
              bab: `AI: ${topic}`,
              ...c
            });
          });
          awardXP(20);
          aiForm.reset();
          aiForm.classList.add("hidden");
          toast(`✨ Berhasil membuat ${created.length} kartu baru untuk topik "${topic}"!`, "success");
          render();
        }
      });

      render();
    }

    return { init, render };
  })();

  // =========================================================================
  // TAB 6: BUNPOU, SENTENCE BUILDER, MOUSHIOKURI, DICTIONARY & 16 SHADOWING
  // =========================================================================
  const BunpouLab = (() => {
    let bunpouLv = "all";
    let sdIdx = 0;
    let sdSel = [];
    let sdBank = [];
    let scGroup = "stories";
    let scItemIdx = 0;

    function loadDrill(i) {
      const list = window.KAIGO_BUNPOU_DATA.sentenceDrills;
      sdIdx = ((i % list.length) + list.length) % list.length;
      const d = list[sdIdx];
      sdSel = [];
      sdBank = shuffle(d.tokens.map((t, k) => ({ k, t })));
      document.getElementById("sd-idx").textContent = sdIdx + 1;
      document.getElementById("sd-total").textContent = list.length;
      document.getElementById("sd-level").textContent = d.level;
      document.getElementById("sd-prompt").textContent = d.prompt_id;
      document.getElementById("sd-fb")?.classList.add("hidden");
      renderDrillTiles();
    }

    function renderDrillTiles() {
      const ans = document.getElementById("sd-answer");
      const bnk = document.getElementById("sd-bank");
      if (!ans || !bnk) return;
      ans.innerHTML = sdSel.length ? "" : `<span class="text-xs text-slate-400">Ketuk potongan kata di bawah...</span>`;
      sdSel.forEach((o, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "word-tile px-3 py-1.5 rounded-xl bg-teal-600 text-white font-jp font-bold text-sm";
        b.textContent = o.t;
        b.onclick = () => { sdSel.splice(i, 1); sdBank.push(o); renderDrillTiles(); };
        ans.appendChild(b);
      });
      bnk.innerHTML = "";
      sdBank.forEach((o, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "word-tile px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-jp font-bold text-sm";
        b.textContent = o.t;
        b.onclick = () => { sdBank.splice(i, 1); sdSel.push(o); AUDIO.speak(o.t); renderDrillTiles(); };
        bnk.appendChild(b);
      });
    }

    function renderPatterns() {
      const box = document.getElementById("bunpou-list");
      if (!box) return;
      const list = window.KAIGO_BUNPOU_DATA.patterns.filter((p) => bunpouLv === "all" || p.level === bunpouLv);
      box.innerHTML = list.map((p) => `
        <div class="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-500/15 text-teal-700 dark:text-teal-300">${esc(p.level)}</span>
            <button type="button" data-bp-spk="${esc(p.ex_jp)}" class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold">🔊</button>
          </div>
          <h4 class="font-extrabold text-sm font-jp">${esc(p.title)}</h4>
          <div class="p-2 rounded-lg bg-teal-500/10 text-xs font-jp font-bold">${esc(p.formula)}</div>
          <p class="text-xs text-slate-600 dark:text-slate-300">${esc(p.nuance)}</p>
          <p class="text-[11px] text-rose-600 dark:text-rose-400">⚠ Awas: ${esc(p.mistake_id)}</p>
          <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div class="font-jp font-bold text-sm">${esc(p.ex_jp)}</div>
            <div class="text-[11px] italic text-teal-600 dark:text-teal-400">${esc(p.ex_ro)}</div>
            <div class="text-xs text-slate-500">${esc(p.ex_id)}</div>
          </div>
        </div>
      `).join("");
      box.querySelectorAll("[data-bp-spk]").forEach((b) => (b.onclick = () => AUDIO.speak(b.dataset.bpSpk)));
    }

    function updateMoushiokuri() {
      const [sLabel, sPair] = (document.getElementById("ms-shift")?.value || "朝|夜勤から日勤").split("|");
      const pt = document.getElementById("ms-patient")?.value || "203号室の佐藤様";
      const temp = (document.getElementById("ms-temp")?.value || "36.6").replace(".", "度") + "分";
      const bp = (document.getElementById("ms-bp")?.value || "128/78").replace("/", "の");
      const mealWari = document.getElementById("ms-meal")?.value || "8";
      const mealJp = mealWari === "10" ? "全量摂取" : `${mealWari}割摂取`;
      const elim = document.getElementById("ms-elim")?.value || "";

      const jp = `お疲れ様です。${sPair}への申し送りです。${pt}ですが、体温${temp}、血圧${bp}です。${sLabel}食は${mealJp}されました。${elim}引き続き観察をよろしくお願いします。`;
      const id = `Operan (${sPair}) — ${pt}: Suhu ${document.getElementById("ms-temp")?.value}°C, Tensi ${document.getElementById("ms-bp")?.value}, Makan ${mealWari * 10}%, ${elim}`;
      document.getElementById("ms-out-jp").textContent = jp;
      document.getElementById("ms-out-id").textContent = id;
    }

    function renderDictionary(q = "") {
      const box = document.getElementById("dict-results");
      if (!box) return;
      const ql = q.trim().toLowerCase();
      const hits = getAllCards().filter((c) => {
        if (!ql) return true;
        return (c.kanji + c.kana + c.romaji + c.arti + (c.bab || "")).toLowerCase().includes(ql);
      }).slice(0, 40);
      box.innerHTML = hits.map((c) => `
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="font-jp font-black text-base">${esc(c.kanji)} <span class="text-xs font-normal text-teal-600 dark:text-teal-400">(${esc(c.kana)})</span></div>
            <div class="text-[11px] italic text-slate-400">${esc(c.romaji)} • ${esc(c.bab || "")}</div>
            <div class="text-xs font-bold mt-0.5">${esc(c.arti)}</div>
          </div>
          <button type="button" data-dk-spk="${esc(c.kana || c.kanji)}" class="px-2 py-1 rounded bg-white dark:bg-slate-800 text-xs font-bold shrink-0">🔊</button>
        </div>
      `).join("");
      box.querySelectorAll("[data-dk-spk]").forEach((b) => (b.onclick = () => AUDIO.speak(b.dataset.dkSpk)));
    }

    function renderShadowing() {
      const pills = document.getElementById("sc-item-pills");
      const stage = document.getElementById("sc-stage");
      if (!pills || !stage) return;

      document.querySelectorAll(".scgrp-btn").forEach((b) => {
        b.className = b.dataset.scgroup === scGroup
          ? "scgrp-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-600 text-white"
          : "scgrp-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800";
      });

      const items = scGroup === "stories"
        ? window.KAIGO_SCENARIOS_DATA.shortStories
        : window.KAIGO_SCENARIOS_DATA.dialogs.filter((d) => d.category === scGroup);
      if (scItemIdx >= items.length) scItemIdx = 0;

      pills.innerHTML = "";
      items.forEach((it, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = idx === scItemIdx
          ? "px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-600 text-white whitespace-nowrap"
          : "px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 whitespace-nowrap";
        b.textContent = scGroup === "stories" ? `${it.title_jp} (${it.title_id})` : it.title;
        b.onclick = () => { scItemIdx = idx; AUDIO.stop(); renderShadowing(); };
        pills.appendChild(b);
      });

      const cur = items[scItemIdx];
      if (!cur) return;

      const lines = scGroup === "stories"
        ? cur.sentences.map((s, i) => ({ speaker: `Kalimat ${i + 1}`, jp: s.jp, ruby: s.ruby, romaji: s.romaji, id: s.id }))
        : cur.lines.map((l) => ({ speaker: l.speaker, jp: l.jp, ruby: l.jp, romaji: l.romaji, id: l.id }));

      stage.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h4 class="font-extrabold text-base font-jp">${esc(scGroup === "stories" ? `${cur.title_jp} — ${cur.title_id}` : cur.title)}</h4>
            ${cur.tip ? `<p class="text-xs text-slate-500 mt-0.5">💡 ${esc(cur.tip)}</p>` : ""}
          </div>
          <div class="flex gap-2">
            <button id="btn-sc-play" type="button" class="px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold shadow">🔊 Putar Semua</button>
            <button id="btn-sc-auto" type="button" class="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold shadow">🔁 Auto-Shadow</button>
          </div>
        </div>
        <div class="space-y-2.5">
          ${lines.map((ln, idx) => `
            <div id="scl-${idx}" class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1 transition">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold text-teal-600 dark:text-teal-400">${esc(ln.speaker)}</span>
                <div class="flex gap-1">
                  <button type="button" data-sc-mine="${esc(ln.jp)}|||${esc(ln.romaji)}|||${esc(ln.id)}" class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold" title="Tambahkan kalimat ini ke Flashcard SRS">+ SRS</button>
                  <button type="button" data-sc-one="${esc(ln.jp)}" class="px-2 py-0.5 rounded bg-white dark:bg-slate-800 text-xs font-bold">🔊</button>
                </div>
              </div>
              <div class="font-jp font-bold text-base leading-relaxed">${ln.ruby || esc(ln.jp)}</div>
              <div class="text-xs italic text-teal-600 dark:text-teal-400">${esc(ln.romaji)}</div>
              <div class="text-xs text-slate-500">${esc(ln.id)}</div>
            </div>
          `).join("")}
        </div>
      `;

      stage.querySelectorAll("[data-sc-one]").forEach((b) => (b.onclick = () => AUDIO.speak(b.dataset.scOne)));
      stage.querySelectorAll("[data-sc-mine]").forEach((b) => {
        b.onclick = () => {
          const [jp, ro, idTxt] = b.dataset.scMine.split("|||");
          DB.getState().customCards.unshift({
            id: `cust_sc_${Date.now()}`,
            deck: "custom",
            bab: "Sentence Mining (Shadowing)",
            kanji: jp,
            ruby: jp,
            kana: jp,
            romaji: ro,
            arti: idTxt,
            contoh_jp: jp,
            contoh_id: idTxt
          });
          awardXP(8, { badgeId: "bdg_translator" });
          toast("⛏️ Kalimat disimpan ke Deck Kartu Saya (+8 XP)!", "success");
        };
      });
      const runSeq = (autoPause) => {
        const banner = document.getElementById("sc-pause-banner");
        AUDIO.speakSequence(
          lines.map((l) => l.jp),
          {
            autoShadowPause: autoPause,
            onStep: (i) => {
              banner?.classList.add("hidden");
              lines.forEach((_, j) => document.getElementById(`scl-${j}`)?.classList.toggle("karaoke-active", j === i));
            },
            onPauseTick: (i, sec) => {
              if (!banner) return;
              banner.classList.toggle("hidden", sec <= 0);
              banner.textContent = `🗣️ Tirukan kalimat #${i + 1} sekarang! (${sec} detik...)`;
            },
            onFinish: () => {
              banner?.classList.add("hidden");
              lines.forEach((_, j) => document.getElementById(`scl-${j}`)?.classList.remove("karaoke-active"));
              if (autoPause) awardXP(15);
            }
          }
        );
      };
      stage.querySelector("#btn-sc-play").onclick = () => runSeq(false);
      stage.querySelector("#btn-sc-auto").onclick = () => runSeq(true);
    }

    function init() {
      document.querySelectorAll(".bsub-btn").forEach((b) => {
        b.addEventListener("click", () => {
          const target = b.dataset.bsub;
          AUDIO.stop();
          document.querySelectorAll(".bsub-btn").forEach((x) => {
            x.className = x.dataset.bsub === target
              ? "bsub-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-teal-600 text-white whitespace-nowrap"
              : "bsub-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-slate-800 whitespace-nowrap";
          });
          ["grammar", "moushiokuri", "shadowing"].forEach((k) => {
            document.getElementById(`bsub-${k}`)?.classList.toggle("hidden", k !== target);
          });
        });
      });

      document.querySelectorAll(".blv-btn").forEach((b) => {
        b.addEventListener("click", () => {
          bunpouLv = b.dataset.blv;
          document.querySelectorAll(".blv-btn").forEach((x) => {
            x.className = x.dataset.blv === bunpouLv ? "blv-btn px-3 py-1 rounded-lg text-xs font-bold bg-teal-600 text-white" : "blv-btn px-3 py-1 rounded-lg text-xs font-bold bg-slate-200 dark:bg-slate-800";
          });
          renderPatterns();
        });
      });

      document.getElementById("btn-sd-check")?.addEventListener("click", () => {
        const d = window.KAIGO_BUNPOU_DATA.sentenceDrills[sdIdx];
        const fb = document.getElementById("sd-fb");
        fb.classList.remove("hidden");
        if (sdSel.map((x) => x.t).join("") === d.tokens.join("")) {
          fb.className = "p-3 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold";
          fb.textContent = `✅ Tepat (+15 XP)! ${d.tokens.join("")}`;
          AUDIO.speak(d.tokens.join(""));
          awardXP(15);
          setTimeout(() => loadDrill(sdIdx + 1), 1600);
        } else {
          fb.className = "p-3 rounded-xl bg-rose-500/15 text-rose-700 dark:text-rose-300 text-xs font-bold";
          fb.textContent = `❌ Belum tepat. Petunjuk: ${d.hint}`;
        }
      });
      document.getElementById("btn-sd-hint")?.addEventListener("click", () => {
        const fb = document.getElementById("sd-fb");
        fb.classList.remove("hidden");
        fb.className = "p-3 rounded-xl bg-amber-500/15 text-amber-800 dark:text-amber-200 text-xs font-bold";
        fb.textContent = `💡 ${window.KAIGO_BUNPOU_DATA.sentenceDrills[sdIdx].hint}`;
      });
      document.getElementById("btn-sd-next")?.addEventListener("click", () => loadDrill(sdIdx + 1));

      ["ms-shift", "ms-patient", "ms-temp", "ms-bp", "ms-meal", "ms-elim"].forEach((id) => {
        document.getElementById(id)?.addEventListener("input", updateMoushiokuri);
        document.getElementById(id)?.addEventListener("change", updateMoushiokuri);
      });
      document.getElementById("btn-ms-speak")?.addEventListener("click", () => {
        AUDIO.speak(document.getElementById("ms-out-jp").textContent, 0.96);
        DB.unlockBadge("bdg_moushiokuri", (m) => toast(m, "success"));
      });
      document.getElementById("btn-ms-slow")?.addEventListener("click", () => {
        AUDIO.speak(document.getElementById("ms-out-jp").textContent, 0.7);
      });
      document.getElementById("btn-ms-save-diary")?.addEventListener("click", () => {
        const txt = document.getElementById("ms-out-jp").textContent;
        DB.getState().diaryEntries.unshift({ id: `d_${Date.now()}`, date: DB.todayStr(), text: txt });
        awardXP(15, { badgeId: "bdg_moushiokuri" });
        QuizDiary.renderDiary();
        toast("📓 Operan disimpan ke Jurnal Harian (+15 XP)!", "success");
      });

      document.getElementById("dict-search")?.addEventListener("input", (e) => renderDictionary(e.target.value));
      document.querySelectorAll(".scgrp-btn").forEach((b) => {
        b.addEventListener("click", () => { scGroup = b.dataset.scgroup; scItemIdx = 0; AUDIO.stop(); renderShadowing(); });
      });

      loadDrill(0);
      renderPatterns();
      updateMoushiokuri();
      renderDictionary("");
      renderShadowing();
    }

    return { init };
  })();

  // =========================================================================
  // TAB 7: 65-QUESTION QUIZ ENGINE (TIMED + REVIEW MISSED) & AI DIARY
  // =========================================================================
  const QuizDiary = (() => {
    let queue = [];
    let idx = 0;
    let right = 0;
    let timerId = null;
    let secsLeft = 600;
    let curMode = "quick10";
    let flaggedSet = new Set();

    function renderFlagBar() {
      const bar = document.getElementById("q-flag-bar");
      const fBtn = document.getElementById("btn-q-flag");
      if (fBtn) {
        const isFlagged = flaggedSet.has(idx);
        fBtn.textContent = isFlagged ? "🚩 Ditandai" : "🚩 Ragu";
        fBtn.className = isFlagged
          ? "px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold"
          : "px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold";
      }
      if (!bar) return;
      if (!flaggedSet.size) {
        bar.classList.add("hidden");
        bar.innerHTML = "";
        return;
      }
      bar.classList.remove("hidden");
      bar.innerHTML = `<span class="text-slate-400 font-bold self-center">Ragu:</span>` +
        [...flaggedSet].sort((a, b) => a - b).map((fi) =>
          `<button type="button" data-fjump="${fi}" class="px-2 py-0.5 rounded bg-amber-400/30 border border-amber-400/60 font-bold">No.${fi + 1}</button>`
        ).join("");
      bar.querySelectorAll("[data-fjump]").forEach((b) => {
        b.addEventListener("click", () => {
          idx = Number(b.dataset.fjump);
          renderQ();
        });
      });
    }

    function startQuiz(mode, customList = null) {
      curMode = mode;
      flaggedSet = new Set();
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      const bank = window.KAIGO_QUIZ_BANK;
      if (customList) queue = customList;
      else if (mode === "quick10") queue = shuffle(bank).slice(0, 10);
      else if (mode === "exam_timed") queue = shuffle(bank).slice(0, 20);
      else queue = shuffle(bank.filter((q) => q.mode === mode));

      if (!queue.length) {
        toast("Belum ada soal pada kategori ini.", "warn");
        return;
      }

      idx = 0;
      right = 0;
      document.getElementById("q-result")?.classList.add("hidden");
      document.getElementById("q-runner")?.classList.remove("hidden");
      document.getElementById("q-title").textContent =
        mode === "exam_timed" ? "⏱ Simulasi Ujian Berwaktu" : mode === "personal" ? "⚡ Kuis Personalisasi AI" : `Mode: ${mode.toUpperCase()}`;

      const tEl = document.getElementById("q-timer");
      if (mode === "exam_timed") {
        secsLeft = 600;
        tEl.classList.remove("hidden");
        timerId = setInterval(() => {
          secsLeft--;
          tEl.textContent = `${String(Math.floor(secsLeft / 60)).padStart(2, "0")}:${String(secsLeft % 60).padStart(2, "0")}`;
          if (secsLeft <= 0) finishQuiz();
        }, 1000);
      } else {
        tEl.classList.add("hidden");
      }

      renderQ();
    }

    function renderQ() {
      const q = queue[idx];
      document.getElementById("q-idx").textContent = idx + 1;
      document.getElementById("q-total").textContent = queue.length;
      document.getElementById("q-text").textContent = q.question;
      document.getElementById("q-exp")?.classList.add("hidden");
      document.getElementById("btn-q-next")?.classList.add("hidden");
      renderFlagBar();

      const ab = document.getElementById("q-audio-box");
      if (q.audio_script_jp) {
        ab.classList.remove("hidden");
        AUDIO.speak(q.audio_script_jp);
      } else {
        ab.classList.add("hidden");
      }

      const opts = document.getElementById("q-opts");
      opts.innerHTML = "";
      let locked = false;
      q.options.forEach((txt, oIdx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "w-full p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-teal-500 text-left text-xs sm:text-sm font-jp font-semibold transition";
        b.textContent = `${["A", "B", "C", "D"][oIdx]}. ${txt}`;
        b.onclick = () => {
          if (locked) return;
          locked = true;
          const st = DB.getState();
          const exp = document.getElementById("q-exp");
          exp.classList.remove("hidden");
          if (oIdx === q.answer) {
            right++;
            awardXP(10);
            st.weakStats.missedQuizIds = st.weakStats.missedQuizIds.filter((id) => id !== q.id);
            b.className = "w-full p-3 rounded-xl bg-emerald-500/15 border-2 border-emerald-500 text-left text-xs sm:text-sm font-jp font-bold";
            exp.className = "p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-xs sm:text-sm";
            exp.innerHTML = `<strong class="text-emerald-700 dark:text-emerald-300">✅ Benar (+10 XP)!</strong> ${esc(q.penjelasan)}`;
          } else {
            if (!String(q.id).startsWith("pers_") && !st.weakStats.missedQuizIds.includes(q.id)) {
              st.weakStats.missedQuizIds.push(q.id);
            }
            st.weakStats.topicErrors[q.mode] = (st.weakStats.topicErrors[q.mode] || 0) + 1;
            b.className = "w-full p-3 rounded-xl bg-rose-500/15 border-2 border-rose-500 text-left text-xs sm:text-sm font-jp font-bold";
            exp.className = "p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs sm:text-sm";
            exp.innerHTML = `<strong class="text-rose-700 dark:text-rose-300">❌ Jawaban benar: ${["A", "B", "C", "D"][q.answer]}.</strong> ${esc(q.penjelasan)}`;
          }
          DB.save();
          refreshMeta();
          document.getElementById("btn-q-next")?.classList.remove("hidden");
        };
        opts.appendChild(b);
      });
    }

    function finishQuiz() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      document.getElementById("q-runner")?.classList.add("hidden");
      document.getElementById("q-result")?.classList.remove("hidden");
      const pct = Math.round((right / queue.length) * 100);
      document.getElementById("q-final-pct").textContent = `${pct}%`;
      document.getElementById("q-final-msg").textContent = `Benar ${right} dari ${queue.length} soal. ${pct >= 80 ? "Luar biasa!" : "Ulangi soal yang salah untuk memperkuat pemahaman."}`;
      if (pct >= 80) awardXP(20, { badgeId: "bdg_kokka_try" });
    }

    function renderDiary() {
      const entries = DB.getState().diaryEntries || [];
      document.getElementById("diary-count").textContent = entries.length;
      const box = document.getElementById("diary-list");
      if (!box) return;
      box.innerHTML = entries.map((e) => `
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
          <div class="flex justify-between text-[10px] font-bold text-teal-600 dark:text-teal-400">
            <span>📅 ${esc(e.date || e.dateLabel || DB.todayStr())}</span>
            <button type="button" data-d-spk="${esc(e.text || e.content)}" class="text-slate-500">🔊</button>
          </div>
          <p class="font-jp text-xs whitespace-pre-line">${esc(e.text || e.content)}</p>
        </div>
      `).join("");
      box.querySelectorAll("[data-d-spk]").forEach((b) => (b.onclick = () => AUDIO.speak(b.dataset.dSpk)));
    }

    function renderReadinessBars() {
      const box = document.getElementById("quiz-readiness-bars");
      if (!box) return;
      const missedIds = DB.getState().weakStats?.missedQuizIds || [];
      const bank = window.KAIGO_QUIZ_BANK || [];
      const cats = [
        { key: "jlpt_n5n4", label: "📘 JLPT N5/N4" },
        { key: "choukai", label: "🎧 Choukai Audio" },
        { key: "moushiokuri", label: "📋 Moushiokuri" },
        { key: "kokka_kaigo", label: "🏆 Kokka Shiken" }
      ];
      box.innerHTML = cats.map((c) => {
        const totalInCat = bank.filter((q) => q.mode === c.key).length || 1;
        const missedInCat = bank.filter((q) => q.mode === c.key && missedIds.includes(q.id)).length;
        const readyPct = Math.max(0, Math.round(((totalInCat - missedInCat) / totalInCat) * 100));
        return `
          <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <div class="flex justify-between font-bold">
              <span>${c.label}</span>
              <span class="${readyPct >= 85 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}">${readyPct}%</span>
            </div>
            <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div class="h-full rounded-full ${readyPct >= 85 ? "bg-emerald-500" : "bg-amber-400"}" style="width: ${readyPct}%"></div>
            </div>
            <div class="text-[10px] text-slate-400">${missedInCat > 0 ? `${missedInCat} soal perlu diulang` : "Bebas catatan salah ✓"}</div>
          </div>
        `;
      }).join("");
    }

    function refreshMeta() {
      document.getElementById("missed-count").textContent = (DB.getState().weakStats?.missedQuizIds || []).length;
      renderReadinessBars();
      renderDiary();
    }

    function init() {
      document.querySelectorAll(".qstart-btn").forEach((b) => {
        b.addEventListener("click", () => startQuiz(b.dataset.qmode));
      });
      document.getElementById("btn-q-next")?.addEventListener("click", () => {
        idx++;
        if (idx >= queue.length) finishQuiz();
        else renderQ();
      });
      document.getElementById("btn-q-play")?.addEventListener("click", () => {
        if (queue[idx]?.audio_script_jp) AUDIO.speak(queue[idx].audio_script_jp, 1.0);
      });
      document.getElementById("btn-q-slow")?.addEventListener("click", () => {
        if (queue[idx]?.audio_script_jp) AUDIO.speak(queue[idx].audio_script_jp, 0.72);
      });
      document.getElementById("btn-quiz-review-missed")?.addEventListener("click", () => {
        const ids = DB.getState().weakStats?.missedQuizIds || [];
        const list = window.KAIGO_QUIZ_BANK.filter((q) => ids.includes(q.id));
        if (!list.length) toast("Hebat! Belum ada soal salah yang tersisa.", "success");
        else startQuiz("personal", list);
      });

      // V2.0: Latihan Khusus Kelemahanku (5 Soal Adaptif Instan)
      document.getElementById("btn-quiz-weak5")?.addEventListener("click", () => {
        const st = DB.getState();
        const missedIds = st.weakStats?.missedQuizIds || [];
        const catScores = st.weakStats?.categoryErrors || {};
        const bank = window.KAIGO_QUIZ_BANK;
        let list = bank.filter((q) => missedIds.includes(q.id)).slice(0, 5);
        if (list.length < 5) {
          const worstCat = Object.entries(catScores).sort((a, b) => b[1] - a[1])[0]?.[0];
          const extraPool = worstCat ? bank.filter((q) => q.mode === worstCat && !list.includes(q)) : [];
          list = [...list, ...shuffle(extraPool.length ? extraPool : bank.filter((q) => !list.includes(q)))].slice(0, 5);
        }
        startQuiz("personal", list);
        toast("🧠 5 Soal Latihan Khusus Kelemahan siap dikerjakan!", "info");
      });

      // V2.0: Penanda Ragu-Ragu (Flag Question)
      document.getElementById("btn-q-flag")?.addEventListener("click", () => {
        if (!queue.length) return;
        if (flaggedSet.has(idx)) flaggedSet.delete(idx);
        else flaggedSet.add(idx);
        renderFlagBar();
      });

      // V2.0: Shadowing Loop Player (1x / 3x / 5x) + Local MediaRecorder + Pitch Accent Trainer
      let shdLoopCount = 3;
      document.querySelectorAll(".shd-loop-btn").forEach((b) => {
        b.addEventListener("click", () => {
          shdLoopCount = Number(b.dataset.loop || 3);
          document.querySelectorAll(".shd-loop-btn").forEach((x) => {
            x.className = Number(x.dataset.loop) === shdLoopCount
              ? "shd-loop-btn px-3 py-1 rounded-lg text-xs font-bold bg-teal-600 text-white"
              : "shd-loop-btn px-3 py-1 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300";
          });
        });
      });

      const shdStatus = document.getElementById("shd-loop-status");
      const startLoopText = (txt) => {
        const clean = String(txt || "").trim();
        if (!clean) return;
        if (shdStatus) shdStatus.classList.remove("hidden");
        AUDIO.speakLoop(clean, {
          times: shdLoopCount,
          pauseMs: 2600,
          onRound: (r, total) => {
            if (shdStatus) shdStatus.textContent = `🔊 Memutar putaran ${r}/${total}... Dengarkan baik-baik!`;
          },
          onPause: (s) => {
            if (shdStatus) shdStatus.textContent = `🗣️ Tirukan dengan suara keras! (${s} detik)`;
          },
          onFinish: (ok) => {
            if (shdStatus) shdStatus.textContent = ok ? "✅ Selesai loop shadowing! (+5 XP)" : "⏹ Loop dihentikan.";
            if (ok) awardXP(5);
          }
        });
      };

      document.getElementById("btn-shd-loop-play")?.addEventListener("click", () => {
        startLoopText(document.getElementById("shd-loop-text")?.value);
      });
      document.getElementById("btn-shd-loop-stop")?.addEventListener("click", () => {
        AUDIO.stop();
        if (shdStatus) shdStatus.textContent = "⏹ Dihentikan.";
      });

      let shdRec = null;
      let shdChunks = [];
      let shdRecording = false;
      const shdRecBtn = document.getElementById("btn-shd-rec");
      shdRecBtn?.addEventListener("click", async () => {
        const audioEl = document.getElementById("shd-rec-audio");
        if (shdRecording && shdRec) {
          shdRec.stop();
          return;
        }
        if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
          toast("Browser tidak mendukung perekam suara lokal.", "warn");
          return;
        }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          shdChunks = [];
          shdRec = new MediaRecorder(stream);
          shdRec.ondataavailable = (ev) => { if (ev.data.size > 0) shdChunks.push(ev.data); };
          shdRec.onstop = () => {
            shdRecording = false;
            stream.getTracks().forEach((t) => t.stop());
            shdRecBtn.textContent = "🎙️ Rekam";
            shdRecBtn.classList.remove("mic-listening");
            const blob = new Blob(shdChunks, { type: "audio/webm" });
            if (audioEl) {
              audioEl.src = URL.createObjectURL(blob);
              audioEl.classList.remove("hidden");
            }
            toast("✅ Rekaman lokal siap dibandingkan dengan audio ja-JP!", "success");
          };
          shdRec.start();
          shdRecording = true;
          shdRecBtn.textContent = "⏹ Stop Rekam";
          shdRecBtn.classList.add("mic-listening");
        } catch (_) {
          toast("Izin mikrofon ditolak oleh browser.", "warn");
        }
      });

      const pitchGrid = document.getElementById("pitch-accent-grid");
      const pitchList = window.KAIGO_MNEMONICS?.pitch || [];
      if (pitchGrid && pitchList.length) {
        pitchGrid.innerHTML = pitchList.map((item) => {
          const bars = item.pattern.map((hl) =>
            `<span class="inline-block w-2.5 rounded-t ${hl === "H" ? "h-4 bg-teal-500" : "h-1.5 bg-slate-300 dark:bg-slate-600"}"></span>`
          ).join("");
          return `<button type="button" data-pitch-jp="${esc(item.jp)}" class="text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-teal-500 transition space-y-1">
            <div class="flex items-end justify-between gap-2">
              <span class="font-jp font-extrabold text-sm">${esc(item.jp)}</span>
              <span class="flex items-end gap-0.5 shrink-0" title="Tinggi (teal) / Rendah (abu)">${bars}</span>
            </div>
            <div class="text-[11px] font-mono text-teal-600 dark:text-teal-400">${esc(item.romaji)}</div>
            <div class="text-[11px] text-slate-500">${esc(item.arti)}</div>
          </button>`;
        }).join("");
        pitchGrid.querySelectorAll("[data-pitch-jp]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const jp = btn.dataset.pitchJp;
            const inp = document.getElementById("shd-loop-text");
            if (inp) inp.value = jp;
            AUDIO.speak(jp, 0.9);
          });
        });
      }

      const ta = document.getElementById("diary-inp");
      ta.value = DB.getState().diaryDraft || "";
      ta.addEventListener("input", () => { DB.getState().diaryDraft = ta.value; DB.save(); });
      document.getElementById("btn-diary-speak")?.addEventListener("click", () => AUDIO.speak(ta.value));
      document.getElementById("btn-diary-save")?.addEventListener("click", () => {
        const t = ta.value.trim();
        if (!t) return;
        DB.getState().diaryEntries.unshift({ id: `d_${Date.now()}`, date: DB.todayStr(), text: t });
        DB.getState().diaryDraft = "";
        ta.value = "";
        awardXP(20);
        renderDiary();
        toast("📓 Jurnal harian tersimpan (+20 XP)!", "success");
      });
      document.getElementById("btn-diary-check-ai")?.addEventListener("click", async () => {
        const t = ta.value.trim();
        if (!t) return toast("Tuliskan 3 kalimat terlebih dahulu.", "warn");
        const fb = document.getElementById("diary-ai-feedback");
        fb.classList.remove("hidden");
        fb.textContent = "⏳ Memeriksa tata bahasa & kesopanan...";
        const r = await AI.checkDiaryGrammar(t);
        if (r) {
          fb.innerHTML = `
            <div class="font-extrabold text-sm text-amber-600 dark:text-amber-400">Skor Evaluasi AI: ${r.score}/100</div>
            <div class="font-jp font-bold">✅ Koreksi: ${esc(r.corrected_jp)}</div>
            <div class="font-jp text-teal-600 dark:text-teal-400">🌸 Natural: ${esc(r.natural_jp)}</div>
            <div class="text-slate-600 dark:text-slate-300 leading-relaxed">${esc(r.feedback_id)}</div>
          `;
          awardXP(10);
        }
      });

      refreshMeta();
    }

    return { init, startQuiz, renderDiary, refreshMeta };
  })();

  // =========================================================================
  // MODALS: SETTINGS (BYOK GEMINI), ONBOARDING, FLOATING AI & MULTI-PROFILE
  // =========================================================================
  function setupModals() {
    // 1. Settings Modal (BYOK Gemini API + Voice Selector)
    const ensureModelOption = (sel, modelName) => {
      if (!sel || !modelName) return;
      if (![...sel.options].some((o) => o.value === modelName)) {
        const opt = document.createElement("option");
        opt.value = modelName;
        opt.textContent = `${modelName} (Terdeteksi Otomatis)`;
        sel.appendChild(opt);
      }
      sel.value = modelName;
    };

    const openSettings = () => {
      const s = DB.getSettings();
      document.getElementById("set-gemini-key").value = s.geminiApiKey || "";
      ensureModelOption(document.getElementById("set-gemini-model"), s.geminiModel || "gemini-2.5-flash");
      document.getElementById("set-rate").value = s.speechRate || 1.0;
      document.getElementById("set-rate-lbl").textContent = `${s.speechRate || 1.0}x`;

      const vSel = document.getElementById("set-voice-uri");
      const voices = AUDIO.getJapaneseVoices();
      vSel.innerHTML = voices.length
        ? voices.map((v) => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === s.preferredVoiceURI ? "selected" : ""}>${esc(v.name)} (${esc(v.lang)})</option>`).join("")
        : `<option value="">Suara default sistem ja-JP</option>`;
      const vIdSel = document.getElementById("set-voice-id-uri");
      if (vIdSel) {
        const idVoices = AUDIO.getIndonesianVoices();
        vIdSel.innerHTML = idVoices.length
          ? idVoices.map((v) => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === s.preferredIdVoiceURI ? "selected" : ""}>${esc(v.name)} (${esc(v.lang)})</option>`).join("")
          : `<option value="">Suara default sistem id-ID</option>`;
      }
      document.getElementById("modal-settings")?.classList.remove("hidden");
    };
    document.getElementById("btn-test-voice-jp")?.addEventListener("click", () => {
      AUDIO.setPreferredVoice(document.getElementById("set-voice-uri")?.value || "");
      AUDIO.testVoice("ja-JP");
    });
    document.getElementById("btn-test-voice-id")?.addEventListener("click", () => {
      AUDIO.setPreferredIdVoice(document.getElementById("set-voice-id-uri")?.value || "");
      AUDIO.testVoice("id-ID");
    });
    ["btn-open-settings-desktop", "btn-open-settings-mobile"].forEach((id) => document.getElementById(id)?.addEventListener("click", openSettings));
    document.getElementById("btn-close-settings")?.addEventListener("click", () => document.getElementById("modal-settings")?.classList.add("hidden"));
    document.getElementById("set-rate")?.addEventListener("input", (e) => {
      document.getElementById("set-rate-lbl").textContent = `${e.target.value}x`;
    });
    document.getElementById("btn-test-ai")?.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      const box = document.getElementById("set-test-status");
      const key = document.getElementById("set-gemini-key").value.trim();
      const sel = document.getElementById("set-gemini-model");
      const model = sel.value;
      btn.disabled = true;
      btn.classList.add("opacity-60");
      box.classList.remove("hidden");
      box.className = "p-3 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800";
      box.textContent = "⏳ Mendeteksi model Gemini yang tersedia & menguji koneksi...";
      try {
        const res = await AI.testConnection(key, model, (progressMsg) => {
          box.textContent = progressMsg;
        });
        box.className = res.ok
          ? "p-3 rounded-xl text-xs font-bold bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
          : "p-3 rounded-xl text-xs font-bold bg-rose-500/15 border border-rose-500/40 text-rose-700 dark:text-rose-300";
        box.textContent = res.ok ? `✅ ${res.message}` : `❌ ${res.message}`;
        if (res.ok && res.model) {
          ensureModelOption(sel, res.model);
          DB.saveSettings({ geminiApiKey: key, geminiModel: res.model });
          refreshGlobalHUD();
        }
      } catch (err) {
        box.className = "p-3 rounded-xl text-xs font-bold bg-rose-500/15 border border-rose-500/40 text-rose-700 dark:text-rose-300";
        box.textContent = `❌ Terjadi kesalahan tak terduga: ${err?.message || err}`;
      } finally {
        btn.disabled = false;
        btn.classList.remove("opacity-60");
      }
    });

    document.getElementById("btn-save-settings")?.addEventListener("click", () => {
      const rate = Number(document.getElementById("set-rate").value || 1.0);
      DB.saveSettings({
        geminiApiKey: document.getElementById("set-gemini-key").value.trim(),
        geminiModel: document.getElementById("set-gemini-model").value,
        speechRate: rate,
        preferredVoiceURI: document.getElementById("set-voice-uri").value,
        preferredIdVoiceURI: document.getElementById("set-voice-id-uri")?.value || ""
      });
      AUDIO.setRate(rate);
      AUDIO.setPreferredVoice(document.getElementById("set-voice-uri").value);
      AUDIO.setPreferredIdVoice(document.getElementById("set-voice-id-uri")?.value || "");
      refreshGlobalHUD();
      document.getElementById("modal-settings")?.classList.add("hidden");
      toast("✅ Pengaturan AI & Suara disimpan aman di perangkat ini!", "success");
    });

    // 2. Onboarding Modal
    const openOb = () => {
      document.getElementById("ob-date").value = DB.getState().studyPlan.targetDate || DB.todayStr(180);
      document.getElementById("modal-onboarding")?.classList.remove("hidden");
    };
    ["btn-sidebar-onboarding", "btn-hero-onboarding"].forEach((id) => document.getElementById(id)?.addEventListener("click", openOb));
    document.getElementById("btn-close-onboarding")?.addEventListener("click", () => {
      DB.getState().onboardingDone = true;
      DB.save();
      document.getElementById("modal-onboarding")?.classList.add("hidden");
    });
    document.getElementById("form-onboarding")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const lv = document.getElementById("ob-level").value;
      const mins = Number(document.getElementById("ob-mins").value || 90);
      const dt = document.getElementById("ob-date").value;
      const ratio = mins === 45
        ? "15m SRS • 15m Bunpou • 10m Voice AI • 5m Jurnal"
        : mins === 120
        ? "30m SRS • 50m Bunpou/Kanji • 25m Voice AI • 15m Jurnal"
        : "20m SRS • 40m Bunpou/Kanji • 20m Voice AI • 10m Jurnal";
      const st = DB.getState();
      st.onboardingDone = true;
      st.studyPlan = { currentLevel: lv, targetDate: dt, dailyMinutes: mins, focusSummary: ratio };
      DB.save();
      document.getElementById("modal-onboarding")?.classList.add("hidden");
      Dashboard.render();
      toast(`🎯 Rencana Belajar Adaptif (${mins}m/hari) aktif!`, "success");
    });

    // 3. Context-Aware Floating AI Assistant
    document.getElementById("btn-fab-ai")?.addEventListener("click", async () => {
      const modal = document.getElementById("modal-ai-help");
      const out = document.getElementById("ai-help-output");
      modal?.classList.remove("hidden");
      out.textContent = await AI.askContextAssistant(DB.getState().activeTab, "");
    });
    document.getElementById("btn-close-ai-help")?.addEventListener("click", () => document.getElementById("modal-ai-help")?.classList.add("hidden"));
    document.getElementById("form-ai-help")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const inp = document.getElementById("ai-help-input");
      const out = document.getElementById("ai-help-output");
      const srcBox = document.getElementById("ai-help-sources");
      const useWeb = Boolean(document.getElementById("chk-ai-web-search")?.checked);
      const q = inp.value.trim();
      if (!q) return;
      out.textContent = useWeb ? "🌍 Mencari di internet via Gemini Google Search..." : "⏳ Menyiapkan penjelasan...";
      srcBox.classList.add("hidden");
      srcBox.innerHTML = "";

      if (useWeb && AI.isOnlineReady()) {
        const res = await AI.askWebGrounded(q);
        out.textContent = res.text;
        if (res.sources && res.sources.length > 0) {
          srcBox.classList.remove("hidden");
          srcBox.innerHTML = res.sources.map((s) => `<a href="${esc(s.uri)}" target="_blank" rel="noopener noreferrer" class="px-2 py-1 rounded-lg bg-teal-500/15 text-teal-700 dark:text-teal-300 text-[10px] font-bold hover:underline">🔗 ${esc(s.title.slice(0, 32))}</a>`).join("");
        }
      } else {
        out.textContent = await AI.askContextAssistant(DB.getState().activeTab, q);
      }
      inp.value = "";
    });

    // 4. Multi-Profile Leaderboard Modal
    const renderProfiles = () => {
      const box = document.getElementById("profile-leaderboard");
      if (!box) return;
      const list = DB.getLeaderboard();
      box.innerHTML = list.map((p, i) => `
        <div class="p-3 rounded-xl border flex items-center justify-between gap-2 ${p.isActive ? "bg-teal-500/10 border-teal-500" : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"}">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="text-sm font-black w-5">${["🥇", "🥈", "🥉"][i] || i + 1}</span>
            <span class="text-xl">${esc(p.avatar)}</span>
            <div class="min-w-0">
              <div class="text-xs sm:text-sm font-extrabold truncate">${esc(p.name)} ${p.isActive ? "(Aktif)" : ""}</div>
              <div class="text-[11px] text-slate-500">${esc(p.levelObj.title)} • ${p.xp} XP • 🔥${p.streak}hr • 🏅${p.badgesCount}</div>
            </div>
          </div>
          <div class="flex gap-1 shrink-0">
            ${p.isActive ? "" : `<button type="button" data-p-use="${p.id}" class="px-2.5 py-1 rounded-lg bg-teal-600 text-white text-[11px] font-bold">Pakai</button>`}
            ${list.length > 1 ? `<button type="button" data-p-del="${p.id}" class="px-2 py-1 rounded-lg bg-rose-500/15 text-rose-600 text-[11px] font-bold">🗑</button>` : ""}
          </div>
        </div>
      `).join("");
      box.querySelectorAll("[data-p-use]").forEach((b) => (b.onclick = () => {
        DB.switchProfile(b.dataset.pUse);
        applyTheme(DB.getState().theme);
        Dashboard.render();
        SRS.render();
        VoiceRoleplay.render();
        QuizDiary.refreshMeta();
        renderProfiles();
      }));
      box.querySelectorAll("[data-p-del]").forEach((b) => (b.onclick = () => {
        DB.deleteProfile(b.dataset.pDel);
        renderProfiles();
        Dashboard.render();
      }));
    };

    const openProf = () => {
      renderProfiles();
      document.getElementById("modal-profile")?.classList.remove("hidden");
    };
    ["btn-open-profile-desktop", "btn-open-profile-mobile"].forEach((id) => document.getElementById(id)?.addEventListener("click", openProf));
    document.getElementById("btn-close-profile")?.addEventListener("click", () => document.getElementById("modal-profile")?.classList.add("hidden"));
    document.getElementById("form-new-profile")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("prof-name").value.trim();
      const av = document.getElementById("prof-avatar").value;
      if (!name) return;
      DB.createProfile(name, av);
      document.getElementById("prof-name").value = "";
      renderProfiles();
      Dashboard.render();
      SRS.render();
      VoiceRoleplay.render();
      toast(`👋 Profil "${name}" aktif!`, "success");
    });

    if (!DB.getState().onboardingDone) {
      setTimeout(openOb, 500);
    }
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  async function boot() {
    await DB.init();
    AUDIO.init();
    applyTheme(DB.getState().theme);

    document.getElementById("btn-theme-desktop")?.addEventListener("click", () => {
      DB.getState().theme = DB.getState().theme === "dark" ? "light" : "dark";
      DB.save();
      applyTheme(DB.getState().theme);
    });
    document.getElementById("btn-theme-mobile")?.addEventListener("click", () => {
      DB.getState().theme = DB.getState().theme === "dark" ? "light" : "dark";
      DB.save();
      applyTheme(DB.getState().theme);
    });
    document.getElementById("btn-mobile-quick-tr")?.addEventListener("click", () => switchTab("translator"));
    document.getElementById("btn-mobile-quick-voice")?.addEventListener("click", () => switchTab("voice"));

    document.querySelectorAll(".nav-btn").forEach((b) => {
      b.addEventListener("click", () => switchTab(b.dataset.tab));
    });

    Dashboard.init();
    TRANSLATOR.init();
    VoiceRoleplay.init();
    KanaDojo.init();
    SRS.init();
    BunpouLab.init();
    window.KAIGO_MED_NUMBERS?.init();
    QuizDiary.init();
    setupModals();
    setupInstallPrompt();

    switchTab(DB.getState().activeTab || "dashboard");

    if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
      let swReloading = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!swReloading && sessionStorage.getItem("kaigo_sw_reloaded") !== "6.9") {
          swReloading = true;
          sessionStorage.setItem("kaigo_sw_reloaded", "6.9");
          window.location.reload();
        }
      });
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").then((reg) => {
          reg.update().catch(() => {});
        }).catch(() => {});
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  return { toast, switchTab, jumpToVoicePractice };
})();
