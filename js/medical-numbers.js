/**
 * KaigoNihongo v5.0 — js/medical-numbers.js
 * Modul Drill Interaktif Angka Medis, TTV, Porsi Makan (Wari), Dosis Obat, Volume Cairan & Jam Shift
 * Dilengkapi Generator Soal Acak + Audio ja-JP (Normal 1.0x & Lambat 0.7x) + Panduan Cara Baca.
 */

window.KAIGO_MED_NUMBERS = (() => {
  "use strict";

  const CATEGORIES = [
    { id: "temp", label: "🌡️ Suhu Tubuh (°C)" },
    { id: "bp", label: "💓 Tekanan Darah" },
    { id: "wari", label: "🍚 Porsi Makan (割)" },
    { id: "ml", label: "💧 Volume Cairan (ml)" },
    { id: "meds", label: "💊 Dosis & Jadwal Obat" },
    { id: "time", label: "⏰ Jam Shift" }
  ];

  const DIGITS_JP = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];
  const BU_JP = ["", "いちぶ", "にぶ", "さんぶ", "よんぶ", "ごぶ", "ろっぷ", "ななぶ", "はっぷ", "きゅうぶ"];
  const WARI_JP = {
    1: "いちわり", 2: "にわり", 3: "さんわり", 4: "よんわり", 5: "ごわり",
    6: "ろくわり", 7: "ななわり", 8: "はちわり", 9: "きゅうわり", 10: "ぜんりょう（じゅうわり）"
  };

  function numToKana(n) {
    if (n === 0) return "ゼロ";
    let res = "";
    const h = Math.floor(n / 100);
    const t = Math.floor((n % 100) / 10);
    const o = n % 10;
    if (h === 1) res += "ひゃく";
    else if (h === 3) res += "さんびゃく";
    else if (h === 6) res += "ろっぴゃく";
    else if (h === 8) res += "はっぴゃく";
    else if (h > 0) res += DIGITS_JP[h] + "ひゃく";
    if (t === 1) res += "じゅう";
    else if (t > 1) res += DIGITS_JP[t] + "じゅう";
    if (o > 0) res += DIGITS_JP[o];
    return res;
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateItem(cat = "temp") {
    if (cat === "temp") {
      const whole = randomInt(35, 39);
      const dec = randomInt(0, 9);
      const display = `${whole}.${dec}°C`;
      const jpText = dec === 0 ? `${whole}度` : `${whole}度${dec}分`;
      const kana = dec === 0 ? `${numToKana(whole)}ど` : `${numToKana(whole)}ど ${BU_JP[dec]}`;
      const note = whole >= 38 ? "Demam tinggi (高熱 / kounetsu)" : whole >= 37 ? "Demam ringan (微熱 / binetsu)" : "Suhu normal (平熱 / heinetsu)";
      return {
        cat,
        display,
        jpText,
        kana,
        romaji: `${whole}-do ${dec === 0 ? "" : dec + "-bu"}`.trim(),
        tip: `${note}. Desimal suhu tubuh di Jepang dibaca ～度～分 (do / bu).`,
        distractors: [
          `${whole}.${(dec + 2) % 10}°C`,
          `${whole === 39 ? 36 : whole + 1}.${dec}°C`,
          `${whole - 1}.${(dec + 5) % 10}°C`
        ]
      };
    }

    if (cat === "bp") {
      const sys = randomInt(10, 17) * 10 + randomInt(0, 9);
      const dia = randomInt(6, 9) * 10 + randomInt(0, 9);
      const display = `${sys} / ${dia} mmHg`;
      const jpText = `${sys}の${dia}`;
      const kana = `${numToKana(sys)} の ${numToKana(dia)}`;
      const note = sys >= 140 ? "Cenderung tinggi (高血圧注意)" : sys < 100 ? "Cenderung rendah (低血圧注意)" : "Rentang stabil";
      return {
        cat,
        display,
        jpText,
        kana,
        romaji: `${sys} no ${dia}`,
        tip: `${note}. Angka atas (sistolik) & bawah (diastolik) dihubungkan partikel「の」.`,
        distractors: [
          `${sys + 10} / ${dia} mmHg`,
          `${sys} / ${Math.max(50, dia - 12)} mmHg`,
          `${Math.max(90, sys - 15)} / ${dia + 6} mmHg`
        ]
      };
    }

    if (cat === "wari") {
      const w = randomInt(1, 10);
      const display = w === 10 ? "100% (Habis Semua)" : `${w * 10}%`;
      const jpText = w === 10 ? "全量摂取" : `${w}割摂取`;
      const kana = `${WARI_JP[w]} せっしゅ`;
      return {
        cat,
        display,
        jpText,
        kana,
        romaji: w === 10 ? "zenryou sesshu" : `${w}-wari sesshu`,
        tip: "1割 (ichi-wari) = 10%. Contoh: 主食5割 (makanan pokok habis 50%), 副食8割 (lauk 80%).",
        distractors: [1, 2, 3]
          .map((d) => ((w + d * 2 - 1) % 10) + 1)
          .map((x) => (x === 10 ? "100% (Habis Semua)" : `${x * 10}%`))
      };
    }

    if (cat === "ml") {
      const val = randomInt(2, 10) * 50;
      return {
        cat,
        display: `${val} ml`,
        jpText: `${val}ミリリットル`,
        kana: `${numToKana(val)} みりりっとる`,
        romaji: `${val} miririttoru`,
        tip: "Gunakan satuan ミリリットル saat melaporkan volume asupan cairan (水分摂取量) atau urine.",
        distractors: [`${val + 100} ml`, `${Math.max(50, val - 50)} ml`, `${val + 200} ml`]
      };
    }

    if (cat === "meds") {
      const pool = [
        { display: "Sesudah makan, 3x/hari, 1 tablet", jpText: "食後、1日3回、1回1錠", kana: "しょくご、いちにちさんかい、いっかいいちじょう", romaji: "shokugo, ichinichi sankai, ikkai ichijou", tip: "食後 = sesudah makan, 錠 (jou) = tablet." },
        { display: "Sebelum makan, 2x/hari, 2 tablet", jpText: "食前、1日2回、1回2錠", kana: "しょくぜん、いちにちにかい、いっかいにじょう", romaji: "shokuzen, ichinichi nikai, ikkai nijou", tip: "食前 = sebelum makan." },
        { display: "Sebelum tidur, 1x/hari, 1 bungkus", jpText: "就寝前、1日1回、1回1包", kana: "しゅうしんまえ、いちにちいっかい、いっかいいっぽう", romaji: "shuushinmae, ichinichi ikkai, ikkai ippou", tip: "就寝前 = sebelum tidur, 包 (hou/pou) = sachet/bungkus." },
        { display: "Saat demam/nyeri saja (PRN), 1 tablet", jpText: "頓服、発熱時に1錠", kana: "とんぷく、はつねつじにいちじょう", romaji: "tonpuku, hatsunetsuji ni ichijou", tip: "頓服 (tonpuku) = obat minum bila perlu (PRN)." }
      ];
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      return {
        cat,
        ...chosen,
        distractors: pool.filter((x) => x.display !== chosen.display).map((x) => x.display)
      };
    }

    // time (shift hours)
    const shifts = [
      { display: "07:00 Pagi (Hayaban)", jpText: "午前7時", kana: "ごぜん しちじ", romaji: "gozen shichi-ji", tip: "7時 wajib dibaca しちじ (shichi-ji), bukan ななじ." },
      { display: "09:00 Pagi (Nikkin)", jpText: "午前9時", kana: "ごぜん くじ", romaji: "gozen ku-ji", tip: "9時 wajib dibaca くじ (ku-ji), bukan きゅうじ." },
      { display: "16:30 Sore (Pulang)", jpText: "午後4時半", kana: "ごご よじはん", romaji: "gogo yo-ji han", tip: "4時 wajib dibaca よじ (yo-ji), 半 (han) = 30 menit." },
      { display: "17:00 Sore (Mulai Yakin)", jpText: "午後5時", kana: "ごご ごじ", romaji: "gogo go-ji", tip: "午前 = AM (pagi), 午後 = PM (siang/sore/malam)." },
      { display: "22:00 Malam (Patroli)", jpText: "午後10時", kana: "ごご じゅうじ", romaji: "gogo juu-ji", tip: "22:00 dalam format 12 jam Jepang = 午後10時." }
    ];
    const s = shifts[Math.floor(Math.random() * shifts.length)];
    return {
      cat,
      ...s,
      distractors: shifts.filter((x) => x.display !== s.display).slice(0, 3).map((x) => x.display)
    };
  }

  let activeCat = "temp";
  let curItem = null;
  let scoreOk = 0;
  let scoreTot = 0;

  function renderQuiz() {
    const box = document.getElementById("mednum-stage");
    if (!box) return;
    curItem = generateItem(activeCat);
    const opts = [curItem.display, ...curItem.distractors].sort(() => 0.5 - Math.random());

    box.innerHTML = `
      <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-center">
        <div class="text-[11px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">Dengarkan / Baca Istilah Angka Medis Ini</div>
        <div class="font-jp text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">${curItem.jpText}</div>
        <div class="text-xs font-jp text-teal-600 dark:text-teal-400 font-semibold">${curItem.kana} • <span class="italic">${curItem.romaji}</span></div>
        <div class="flex justify-center gap-2 pt-1">
          <button id="btn-mn-play" type="button" class="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow">🔊 Normal (1.0x)</button>
          <button id="btn-mn-slow" type="button" class="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold">🐢 Lambat (0.7x)</button>
        </div>
      </div>
      <div id="mednum-opts" class="grid grid-cols-2 gap-2"></div>
      <div id="mednum-fb" class="hidden p-3 rounded-xl text-xs font-bold"></div>
      <div class="flex items-center justify-between text-xs font-bold text-slate-500 pt-1">
        <span>Skor Latihan Angka: <span class="text-teal-600 dark:text-teal-400">${scoreOk}/${scoreTot}</span></span>
        <button id="btn-mn-next" type="button" class="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700">Soal Baru ↻</button>
      </div>
    `;

    box.querySelector("#btn-mn-play")?.addEventListener("click", () => window.KAIGO_AUDIO?.speak(curItem.jpText, 1.0));
    box.querySelector("#btn-mn-slow")?.addEventListener("click", () => window.KAIGO_AUDIO?.speak(curItem.jpText, 0.7));
    box.querySelector("#btn-mn-next")?.addEventListener("click", renderQuiz);

    const optBox = box.querySelector("#mednum-opts");
    const fb = box.querySelector("#mednum-fb");
    let locked = false;
    opts.forEach((optTxt) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-500 text-xs sm:text-sm font-bold transition";
      b.textContent = optTxt;
      b.addEventListener("click", () => {
        if (locked) return;
        locked = true;
        scoreTot++;
        fb.classList.remove("hidden");
        if (optTxt === curItem.display) {
          scoreOk++;
          b.className = "p-2.5 rounded-xl bg-emerald-500/20 border-2 border-emerald-500 text-xs sm:text-sm font-extrabold";
          fb.className = "p-3 rounded-xl bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 text-xs font-bold";
          fb.textContent = `✅ Tepat (+8 XP)! ${curItem.tip}`;
          window.KAIGO_DB?.recordActivity(8);
          window.KAIGO_AUDIO?.speak(curItem.jpText, 0.95);
        } else {
          b.className = "p-2.5 rounded-xl bg-rose-500/20 border-2 border-rose-500 text-xs sm:text-sm font-extrabold";
          fb.className = "p-3 rounded-xl bg-rose-500/15 text-rose-800 dark:text-rose-200 text-xs font-bold";
          fb.textContent = `❌ Jawaban benar: ${curItem.display}. ${curItem.tip}`;
        }
      });
      optBox.appendChild(b);
    });
  }

  function init() {
    const tabs = document.getElementById("mednum-cat-tabs");
    if (!tabs) return;
    tabs.innerHTML = "";
    CATEGORIES.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className =
        c.id === activeCat
          ? "px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-600 text-white whitespace-nowrap"
          : "px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 whitespace-nowrap";
      b.textContent = c.label;
      b.addEventListener("click", () => {
        activeCat = c.id;
        init();
      });
      tabs.appendChild(b);
    });
    renderQuiz();
  }

  return { init, renderQuiz };
})();
