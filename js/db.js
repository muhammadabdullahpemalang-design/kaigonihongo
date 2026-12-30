/**
 * KaigoNihongo — js/db.js
 * Hybrid Persistence Engine: IndexedDB (kapasitas besar untuk Riwayat Translator, Favorit,
 * Log Percakapan AI, Bank Soal Salah & Kartu AI) + localStorage (akses sinkron cepat,
 * Multi-Profil, Pengaturan BYOK Gemini API Key lokal, Auto-Backup & Restore JSON, Migrasi v1-v4).
 */

window.KAIGO_DB = (() => {
  "use strict";

  const IDB_NAME = "KaigoNihongoWorldClassDB";
  const IDB_VERSION = 1;
  const REGISTRY_KEY = "kaigo_nihongo_registry_v4";
  const LEGACY_REG_V3 = "kaigo_nihongo_registry_v3";
  const LEGACY_KEY_V1 = "kaigo_nihongo_pwa_v1";
  const PROFILE_PREFIX = "kaigo_nihongo_prof_";
  const SETTINGS_KEY = "kaigo_nihongo_device_settings_v4";

  let idbInstance = null;

  const LEVELS = [
    { level: 1, minXP: 0, nextXP: 200, title: "Pemula Kana", badge: "🌱" },
    { level: 2, minXP: 200, nextXP: 600, title: "Kandidat N5", badge: "📘" },
    { level: 3, minXP: 600, nextXP: 1300, title: "Siap Matching G to G", badge: "🤝" },
    { level: 4, minXP: 1300, nextXP: 2400, title: "Pejuang N3 Kaigo", badge: "🩺" },
    { level: 5, minXP: 2400, nextXP: 4500, title: "Calon Kaigofukushishi", badge: "🏅" }
  ];

  const BADGE_DEFS = [
    { id: "bdg_first_step", icon: "🌸", title: "Langkah Pertama", desc: "Menyelesaikan aktivitas belajar pertama" },
    { id: "bdg_streak_3", icon: "🔥", title: "Disiplin 3 Hari", desc: "Mencapai Daily Streak 3 hari berturut-turut" },
    { id: "bdg_streak_7", icon: "⚡", title: "Semangat Isshoukenmei", desc: "Mencapai Daily Streak 7 hari berturut-turut" },
    { id: "bdg_srs_30", icon: "🗂️", title: "Kolektor Kosakata", desc: "Mempelajari minimal 30 kartu SRS" },
    { id: "bdg_srs_100", icon: "🧠", title: "Master Memori SM-2", desc: "Mempelajari minimal 100 kartu SRS" },
    { id: "bdg_kanji_writer", icon: "✍️", title: "Kaligrafer Dojo", desc: "Melatih goresan di Kanvas Genkouyoushi" },
    { id: "bdg_moushiokuri", icon: "📋", title: "Siap Operan Shift", desc: "Menggunakan Simulator Moushiokuri" },
    { id: "bdg_voice_sensei", icon: "🎙️", title: "Berani Bicara Jepang", desc: "Berlatih dialog suara di AI Voice Roleplay" },
    { id: "bdg_translator", icon: "🌐", title: "Penjelajah Konteks", desc: "Menyimpan kata dari AI Smart Translator ke SRS" },
    { id: "bdg_kokka_try", icon: "🏆", title: "Pejuang Kokka Shiken", desc: "Menyelesaikan Ujian Simulasi dengan skor ≥ 80%" }
  ];

  function todayStr(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function computeLevel(xp) {
    let cur = LEVELS[0];
    for (const lv of LEVELS) {
      if (xp >= lv.minXP) cur = lv;
    }
    const span = Math.max(1, cur.nextXP - cur.minXP);
    const into = Math.min(span, Math.max(0, xp - cur.minXP));
    const pct = cur.level === 5 && xp >= cur.nextXP ? 100 : Math.max(4, Math.round((into / span) * 100));
    return { ...cur, pct };
  }

  // =========================================================================
  // INDEXEDDB LAYER (LARGE CAPACITY STORAGE)
  // =========================================================================
  function openIDB() {
    if (idbInstance) return Promise.resolve(idbInstance);
    if (!("indexedDB" in window)) return Promise.resolve(null);

    return new Promise((resolve) => {
      try {
        const req = indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains("kv_store")) {
            db.createObjectStore("kv_store", { keyPath: "key" });
          }
          if (!db.objectStoreNames.contains("translator_history")) {
            const store = db.createObjectStore("translator_history", { keyPath: "id" });
            store.createIndex("timestamp", "timestamp", { unique: false });
          }
          if (!db.objectStoreNames.contains("ai_chat_logs")) {
            db.createObjectStore("ai_chat_logs", { keyPath: "persona" });
          }
        };
        req.onsuccess = (e) => {
          idbInstance = e.target.result;
          resolve(idbInstance);
        };
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function idbPut(storeName, value) {
    const db = await openIDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, "readwrite");
        tx.objectStore(storeName).put(value);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function idbGetAll(storeName) {
    const db = await openIDB();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, "readonly");
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      } catch (_) {
        resolve([]);
      }
    });
  }

  async function idbGet(storeName, key) {
    const db = await openIDB();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, "readonly");
        const req = tx.objectStore(storeName).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function idbDelete(storeName, key) {
    const db = await openIDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, "readwrite");
        tx.objectStore(storeName).delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  // =========================================================================
  // DEVICE SETTINGS (BYOK GEMINI API KEY — NEVER HARDCODED)
  // =========================================================================
  const defaultSettings = {
    geminiApiKey: "",
    geminiModel: "gemini-2.5-flash",
    speechRate: 1.0,
    preferredVoiceURI: "",
    autoSpeakAI: true
  };

  let deviceSettings = { ...defaultSettings };

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        deviceSettings = { ...defaultSettings, ...JSON.parse(raw) };
      }
    } catch (_) {
      deviceSettings = { ...defaultSettings };
    }
    return deviceSettings;
  }

  function saveSettings(partial) {
    deviceSettings = { ...deviceSettings, ...(partial || {}) };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(deviceSettings));
    } catch (_) {}
    return deviceSettings;
  }

  function getSettings() {
    return deviceSettings;
  }

  // =========================================================================
  // PROFILE STATE & SEAMLESS MIGRATION
  // =========================================================================
  function createDefaultProfileState() {
    return {
      version: 4,
      theme: "dark",
      activeTab: "dashboard",
      onboardingDone: false,
      studyPlan: {
        currentLevel: "Pemula / N5",
        targetDate: todayStr(180),
        dailyMinutes: 90,
        focusSummary: "20m SRS Kosakata • 40m Bunpou & Kanji • 20m AI Voice/Listening • 10m Jurnal Output"
      },
      xpTotal: 0,
      speedBestScore: 0,
      dailyXP: {}, // YYYY-MM-DD -> XP (used for 84-day GitHub Heatmap!)
      unlockedBadges: [],
      weakStats: {
        missedQuizIds: [],
        topicErrors: {} // mode/topic -> error count
      },
      roadmapProgress: { 1: 65, 2: 30, 3: 10, 4: 0, 5: 0 },
      dailyChecklist: {
        date: todayStr(0),
        items: { chk_srs: false, chk_bunpou: false, chk_listening: false, chk_output: false }
      },
      streak: { count: 0, lastActiveDate: null },
      srsProgress: {},
      customCards: [],
      showFurigana: true,
      srsDisplayMode: "furigana", // 'furigana' | 'kanji_only' | 'audio_only'
      diaryDraft: "",
      diaryEntries: [],
      translatorCache: [] // Local mirror fallback for offline translator history
    };
  }

  let registry = {
    activeProfileId: "prof_default",
    profiles: [{ id: "prof_default", name: "Kandidat Utama", avatar: "🧑‍⚕️", createdAt: Date.now() }]
  };

  let state = createDefaultProfileState();
  const changeListeners = [];

  function onChange(fn) {
    if (typeof fn === "function") changeListeners.push(fn);
  }

  function notifyChange() {
    changeListeners.forEach((fn) => {
      try {
        fn(state);
      } catch (_) {}
    });
  }

  function normalizeState(raw) {
    const def = createDefaultProfileState();
    const merged = {
      ...def,
      ...(raw || {}),
      version: 4,
      xpTotal: Number(raw?.xpTotal || 0),
      speedBestScore: Number(raw?.speedBestScore || 0),
      onboardingDone: Boolean(raw?.onboardingDone || raw?.tutorialSeen),
      studyPlan: { ...def.studyPlan, ...(raw?.studyPlan || {}) },
      dailyXP: raw?.dailyXP && typeof raw.dailyXP === "object" ? raw.dailyXP : {},
      unlockedBadges: Array.isArray(raw?.unlockedBadges) ? raw.unlockedBadges : [],
      weakStats: {
        missedQuizIds: Array.isArray(raw?.weakStats?.missedQuizIds) ? raw.weakStats.missedQuizIds : [],
        topicErrors: raw?.weakStats?.topicErrors || {}
      },
      roadmapProgress: { ...def.roadmapProgress, ...(raw?.roadmapProgress || {}) },
      streak: { ...def.streak, ...(raw?.streak || {}) },
      srsProgress: raw?.srsProgress || {},
      customCards: Array.isArray(raw?.customCards) ? raw.customCards : [],
      diaryEntries: Array.isArray(raw?.diaryEntries) ? raw.diaryEntries : [],
      translatorCache: Array.isArray(raw?.translatorCache) ? raw.translatorCache : []
    };

    if (!raw?.dailyChecklist || raw.dailyChecklist.date !== todayStr(0)) {
      merged.dailyChecklist = def.dailyChecklist;
    } else {
      merged.dailyChecklist = {
        date: todayStr(0),
        items: { ...def.dailyChecklist.items, ...(raw.dailyChecklist.items || {}) }
      };
    }
    return merged;
  }

  function loadProfileState(profId) {
    try {
      const raw = localStorage.getItem(PROFILE_PREFIX + profId);
      if (raw) return normalizeState(JSON.parse(raw));
    } catch (_) {}
    return createDefaultProfileState();
  }

  async function init() {
    loadSettings();
    await openIDB();

    try {
      const regV4 = localStorage.getItem(REGISTRY_KEY);
      const regV3 = localStorage.getItem(LEGACY_REG_V3);
      if (regV4) {
        const p = JSON.parse(regV4);
        if (p && Array.isArray(p.profiles) && p.profiles.length) registry = p;
      } else if (regV3) {
        const p = JSON.parse(regV3);
        if (p && Array.isArray(p.profiles) && p.profiles.length) {
          registry = { activeProfileId: p.activeProfileId, profiles: p.profiles };
        }
      } else {
        const legV1 = localStorage.getItem(LEGACY_KEY_V1);
        if (legV1) {
          const migrated = normalizeState(JSON.parse(legV1));
          localStorage.setItem(PROFILE_PREFIX + "prof_default", JSON.stringify(migrated));
        }
      }
    } catch (_) {}

    if (!registry.profiles.some((p) => p.id === registry.activeProfileId)) {
      registry.activeProfileId = registry.profiles[0].id;
    }

    state = loadProfileState(registry.activeProfileId);
    save();
    return state;
  }

  function save() {
    try {
      localStorage.setItem(REGISTRY_KEY, JSON.stringify(registry));
      localStorage.setItem(PROFILE_PREFIX + registry.activeProfileId, JSON.stringify(state));
      localStorage.setItem(LEGACY_KEY_V1, JSON.stringify(state));
      // Async snapshot to IndexedDB for extra durability
      idbPut("kv_store", {
        key: `snapshot_${registry.activeProfileId}`,
        updatedAt: Date.now(),
        data: state
      });
    } catch (e) {
      console.warn("Storage save warning:", e);
    }
  }

  function getEffectiveStreak(targetState = state) {
    const t = todayStr(0);
    const y = todayStr(-1);
    const last = targetState.streak?.lastActiveDate;
    if (last === t || last === y) return targetState.streak.count || 0;
    return 0;
  }

  function unlockBadge(badgeId, onToast) {
    if (!state.unlockedBadges.includes(badgeId)) {
      state.unlockedBadges.push(badgeId);
      const def = BADGE_DEFS.find((b) => b.id === badgeId);
      if (def && typeof onToast === "function") {
        onToast(`🏅 Lencana Baru Terbuka: ${def.icon} ${def.title}!`);
      }
      save();
    }
  }

  function recordActivity(xpGain = 0, opts = {}) {
    const t = todayStr(0);
    const y = todayStr(-1);
    const last = state.streak.lastActiveDate;
    let toastMsg = null;

    if (last === t) {
      if (state.streak.count < 1) state.streak.count = 1;
    } else if (last === y) {
      state.streak.count = (state.streak.count || 0) + 1;
      state.streak.lastActiveDate = t;
      toastMsg = `🔥 Daily Streak ${state.streak.count} Hari Berturut-turut!`;
    } else {
      state.streak.count = 1;
      state.streak.lastActiveDate = t;
    }

    const prevLv = computeLevel(state.xpTotal || 0);
    if (xpGain > 0) {
      state.xpTotal = (state.xpTotal || 0) + xpGain;
      state.dailyXP[t] = (state.dailyXP[t] || 0) + xpGain;
    }
    const nextLv = computeLevel(state.xpTotal || 0);
    if (nextLv.level > prevLv.level) {
      toastMsg = `🎖️ LEVEL UP! Anda naik ke ${nextLv.badge} ${nextLv.title}!`;
    }

    // Automatic Badge Checks
    const badgeAlerts = [];
    const pushAlert = (m) => badgeAlerts.push(m);
    unlockBadge("bdg_first_step", pushAlert);
    if (state.streak.count >= 3) unlockBadge("bdg_streak_3", pushAlert);
    if (state.streak.count >= 7) unlockBadge("bdg_streak_7", pushAlert);

    const learnedCount = Object.values(state.srsProgress || {}).filter((p) => p && p.reps > 0).length;
    if (learnedCount >= 30) unlockBadge("bdg_srs_30", pushAlert);
    if (learnedCount >= 100) unlockBadge("bdg_srs_100", pushAlert);
    if (opts.badgeId) unlockBadge(opts.badgeId, pushAlert);

    save();
    notifyChange();
    return { toastMsg, badgeAlerts };
  }

  // =========================================================================
  // MULTI-PROFILE & BACKUP / RESTORE
  // =========================================================================
  function getActiveProfile() {
    return registry.profiles.find((p) => p.id === registry.activeProfileId) || registry.profiles[0];
  }

  function createProfile(name, avatar = "🧑‍⚕️") {
    const clean = String(name || "").trim();
    if (!clean) return null;
    const id = `prof_${Date.now()}`;
    const meta = { id, name: clean, avatar, createdAt: Date.now() };
    registry.profiles.push(meta);
    registry.activeProfileId = id;
    state = createDefaultProfileState();
    state.theme = document.documentElement.classList.contains("dark") ? "dark" : "light";
    save();
    notifyChange();
    return meta;
  }

  function switchProfile(id) {
    if (!registry.profiles.some((p) => p.id === id)) return false;
    save();
    registry.activeProfileId = id;
    state = loadProfileState(id);
    save();
    notifyChange();
    return true;
  }

  function deleteProfile(id) {
    if (registry.profiles.length <= 1) return false;
    registry.profiles = registry.profiles.filter((p) => p.id !== id);
    try {
      localStorage.removeItem(PROFILE_PREFIX + id);
    } catch (_) {}
    if (registry.activeProfileId === id) {
      registry.activeProfileId = registry.profiles[0].id;
      state = loadProfileState(registry.activeProfileId);
    }
    save();
    notifyChange();
    return true;
  }

  function getLeaderboard() {
    return registry.profiles
      .map((meta) => {
        const st = meta.id === registry.activeProfileId ? state : loadProfileState(meta.id);
        const learned = Object.values(st.srsProgress || {}).filter((p) => p && p.reps > 0).length;
        return {
          ...meta,
          isActive: meta.id === registry.activeProfileId,
          xp: st.xpTotal || 0,
          levelObj: computeLevel(st.xpTotal || 0),
          streak: getEffectiveStreak(st),
          learned,
          badgesCount: (st.unlockedBadges || []).length
        };
      })
      .sort((a, b) => b.xp - a.xp || b.streak - a.streak);
  }

  async function exportBackupJSON() {
    const prof = getActiveProfile();
    const transHistory = await getTranslatorHistory();
    const payload = {
      app: "KaigoNihongo",
      version: 4,
      exportedAt: new Date().toISOString(),
      profile: prof,
      data: state,
      translatorHistory: transHistory
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = prof.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "backup";
    a.href = url;
    a.download = `kaigonihongo-v4-${slug}-${todayStr(0)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function importBackupJSON(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error("File kosong"));
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          const incoming = parsed?.app === "KaigoNihongo" && parsed.data ? parsed.data : parsed;
          if (!incoming || typeof incoming !== "object" || (!incoming.srsProgress && !incoming.roadmapProgress)) {
            return reject(new Error("Format JSON tidak dikenali"));
          }
          state = normalizeState(incoming);
          if (Array.isArray(parsed?.translatorHistory)) {
            for (const item of parsed.translatorHistory) {
              if (item && item.id) await idbPut("translator_history", item);
            }
          }
          save();
          notifyChange();
          resolve(true);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error("Gagal membaca file"));
      reader.readAsText(file);
    });
  }

  // =========================================================================
  // TRANSLATOR HISTORY & FAVORITES (INDEXEDDB + LOCAL FALLBACK)
  // =========================================================================
  async function saveTranslationEntry(entry) {
    const record = {
      ...entry,
      id: entry.id || `tr_${Date.now()}`,
      favorite: Boolean(entry.favorite),
      timestamp: Date.now()
    };
    await idbPut("translator_history", record);
    // Keep top 40 in state.translatorCache as synchronous fallback
    state.translatorCache = [
      record,
      ...(state.translatorCache || []).filter((x) => x.query !== record.query && x.id !== record.id)
    ].slice(0, 40);
    save();
    return record;
  }

  async function getTranslatorHistory() {
    const rows = await idbGetAll("translator_history");
    if (rows && rows.length > 0) {
      return rows.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    }
    return state.translatorCache || [];
  }

  async function toggleTranslatorFavorite(id) {
    const rows = await getTranslatorHistory();
    const target = rows.find((r) => r.id === id);
    if (!target) return null;
    target.favorite = !target.favorite;
    await idbPut("translator_history", target);
    state.translatorCache = (state.translatorCache || []).map((x) =>
      x.id === id ? { ...x, favorite: target.favorite } : x
    );
    save();
    return target;
  }

  async function deleteTranslatorEntry(id) {
    await idbDelete("translator_history", id);
    state.translatorCache = (state.translatorCache || []).filter((x) => x.id !== id);
    save();
  }

  async function saveAIChatHistory(persona, messages) {
    await idbPut("ai_chat_logs", { persona, messages: messages.slice(-30), updatedAt: Date.now() });
  }

  async function getAIChatHistory(persona) {
    const row = await idbGet("ai_chat_logs", persona);
    return row?.messages || [];
  }

  return {
    LEVELS,
    BADGE_DEFS,
    todayStr,
    computeLevel,
    init,
    save,
    onChange,
    getState: () => state,
    getSettings,
    saveSettings,
    getActiveProfile,
    createProfile,
    switchProfile,
    deleteProfile,
    getLeaderboard,
    getEffectiveStreak,
    recordActivity,
    unlockBadge,
    exportBackupJSON,
    importBackupJSON,
    saveTranslationEntry,
    getTranslatorHistory,
    toggleTranslatorFavorite,
    deleteTranslatorEntry,
    saveAIChatHistory,
    getAIChatHistory
  };
})();
