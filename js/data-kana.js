/**
 * KaigoNihongo — js/data-kana.js
 * 100% Hiragana & Katakana Lengkap (46 Gojuuon + 25 Dakuten/Handakuten + 33 Yoon = 104 Pasang)
 * + 50 Kanji Inti N5, N4 & Medis Kaigo lengkap dengan Onyomi, Kunyomi, Arti, Goresan, Jukugo Panti,
 * serta vektor panduan animasi urutan goresan dasar untuk Kanvas Genkouyoushi.
 */

window.KAIGO_KANA_DATA = {
  gojuuon: [
    { h: "あ", k: "ア", r: "a", row: "Vokal", note: "Vokal 'a' terbuka jelas seperti pada 'apa'" },
    { h: "い", k: "イ", r: "i", row: "Vokal", note: "Vokal 'i' terang seperti pada 'ibu'" },
    { h: "う", k: "ウ", r: "u", row: "Vokal", note: "Vokal 'u' bibir rileks tidak terlalu maju" },
    { h: "え", k: "エ", r: "e", row: "Vokal", note: "Vokal 'é' terang seperti pada 'enak' (bukan pepet)" },
    { h: "お", k: "オ", r: "o", row: "Vokal", note: "Vokal 'o' bulat jelas seperti pada 'obat'" },

    { h: "か", k: "カ", r: "ka", row: "K", note: "Konsonan 'k' ringan diikuti 'a'" },
    { h: "き", k: "キ", r: "ki", row: "K", note: "Seperti 'ki' pada 'kita'" },
    { h: "く", k: "ク", r: "ku", row: "K", note: "Seperti 'ku' dengan bibir rileks" },
    { h: "け", k: "ケ", r: "ke", row: "K", note: "Bunyi 'ké' terang seperti 'kemarin'" },
    { h: "こ", k: "コ", r: "ko", row: "K", note: "Seperti 'ko' pada 'kota'" },

    { h: "さ", k: "サ", r: "sa", row: "S", note: "Seperti 'sa' pada 'satu'" },
    { h: "し", k: "シ", r: "shi", row: "S", note: "Desis lembut 'syi' (bukan 'si' tajam)" },
    { h: "す", k: "ス", r: "su", row: "S", note: "Seperti 'su'; pada akhir 'desu' terdengar tipis" },
    { h: "せ", k: "セ", r: "se", row: "S", note: "Bunyi 'sé' terang seperti 'sehat'" },
    { h: "そ", k: "ソ", r: "so", row: "S", note: "Seperti 'so' pada 'sore'" },

    { h: "た", k: "タ", r: "ta", row: "T", note: "Seperti 'ta' pada 'tangan'" },
    { h: "ち", k: "チ", r: "chi", row: "T", note: "Dibaca 'ci' lembut seperti 'cinta'" },
    { h: "つ", k: "ツ", r: "tsu", row: "T", note: "Gabungan cepat 't+su' di belakang gigi atas" },
    { h: "て", k: "テ", r: "te", row: "T", note: "Bunyi 'té' terang seperti 'teh'" },
    { h: "と", k: "ト", r: "to", row: "T", note: "Seperti 'to' pada 'toko'" },

    { h: "な", k: "ナ", r: "na", row: "N", note: "Seperti 'na' pada 'nama'" },
    { h: "に", k: "ニ", r: "ni", row: "N", note: "Seperti 'ni' pada 'nilai'" },
    { h: "ぬ", k: "ヌ", r: "nu", row: "N", note: "Seperti 'nu' pada 'nusa'" },
    { h: "ね", k: "ネ", r: "ne", row: "N", note: "Bunyi 'né' terang (partikel ramah di akhir kalimat)" },
    { h: "の", k: "ノ", r: "no", row: "N", note: "Seperti 'no' (partikel kepemilikan)" },

    { h: "は", k: "ハ", r: "ha", row: "H", note: "Dibaca 'ha', namun dibaca 'wa' saat menjadi partikel topik" },
    { h: "ひ", k: "ヒ", r: "hi", row: "H", note: "Embusan 'hi' halus" },
    { h: "ふ", k: "フ", r: "fu", row: "H", note: "Antara 'fu' & 'hu' lewat celah dua bibir tanpa menggigit bibir" },
    { h: "へ", k: "ヘ", r: "he", row: "H", note: "Dibaca 'hé', namun dibaca 'é' saat menjadi partikel arah" },
    { h: "ほ", k: "ホ", r: "ho", row: "H", note: "Seperti 'ho' pada 'hotel'" },

    { h: "ま", k: "マ", r: "ma", row: "M", note: "Seperti 'ma' pada 'makan'" },
    { h: "み", k: "ミ", r: "mi", row: "M", note: "Seperti 'mi' pada 'minum'" },
    { h: "む", k: "ム", r: "mu", row: "M", note: "Seperti 'mu' pada 'muda'" },
    { h: "め", k: "メ", r: "me", row: "M", note: "Bunyi 'mé' terang (arti: mata)" },
    { h: "も", k: "モ", r: "mo", row: "M", note: "Seperti 'mo' (partikel 'juga')" },

    { h: "や", k: "ヤ", r: "ya", row: "Y", note: "Seperti 'ya' pada 'yakin'" },
    null,
    { h: "ゆ", k: "ユ", r: "yu", row: "Y", note: "Seperti 'yu' (arti: air hangat mandi)" },
    null,
    { h: "よ", k: "ヨ", r: "yo", row: "Y", note: "Seperti 'yo' (partikel penegas ramah)" },

    { h: "ら", k: "ラ", r: "ra", row: "R", note: "Ketukan lidah tunggal 'r' lembut (tidak digetarkan panjang)" },
    { h: "り", k: "リ", r: "ri", row: "R", note: "Ketukan tunggal 'ri' ringan" },
    { h: "る", k: "ル", r: "ru", row: "R", note: "Ketukan tunggal 'ru' ringan" },
    { h: "れ", k: "レ", r: "re", row: "R", note: "Ketukan tunggal 'ré' terang" },
    { h: "ろ", k: "ロ", r: "ro", row: "R", note: "Ketukan tunggal 'ro' ringan" },

    { h: "わ", k: "ワ", r: "wa", row: "W", note: "Seperti 'wa' pada 'waktu'" },
    null,
    null,
    null,
    { h: "を", k: "ヲ", r: "wo", row: "W", note: "Dilafalkan 'o' (khusus partikel objek langsung)" },

    { h: "ん", k: "ン", r: "n", row: "Nasal", note: "Sengau: 'm' sebelum b/p/m, 'n' sebelum t/d/n, 'ng' di akhir" },
    null,
    null,
    null,
    null
  ],

  dakuten: [
    { h: "が", k: "ガ", r: "ga", row: "G", note: "Bunyi 'ka' bersuara menjadi 'ga'" },
    { h: "ぎ", k: "ギ", r: "gi", row: "G", note: "Seperti 'gi' pada 'gigi'" },
    { h: "ぐ", k: "グ", r: "gu", row: "G", note: "Seperti 'gu' pada 'guru'" },
    { h: "げ", k: "ゲ", r: "ge", row: "G", note: "Bunyi 'gé' terang" },
    { h: "ご", k: "ゴ", r: "go", row: "G", note: "Seperti 'go' (prefiks hormat Keigo)" },

    { h: "ざ", k: "ザ", r: "za", row: "Z", note: "Desis bersuara 'za'" },
    { h: "じ", k: "ジ", r: "ji", row: "Z", note: "Dibaca 'ji' lembut seperti 'jika'" },
    { h: "ず", k: "ズ", r: "zu", row: "Z", note: "Desis bersuara 'zu'" },
    { h: "ぜ", k: "ゼ", r: "ze", row: "Z", note: "Desis bersuara 'zé'" },
    { h: "ぞ", k: "ゾ", r: "zo", row: "Z", note: "Desis bersuara 'zo'" },

    { h: "だ", k: "ダ", r: "da", row: "D", note: "Seperti 'da' pada 'dada'" },
    { h: "ぢ", k: "ヂ", r: "ji (di)", row: "D", note: "Bunyi sama dengan じ (mis. hanaji / mimisan)" },
    { h: "づ", k: "ヅ", r: "zu (du)", row: "D", note: "Bunyi sama dengan ず (mis. tsuzuku / berlanjut)" },
    { h: "で", k: "デ", r: "de", row: "D", note: "Bunyi 'dé' terang (partikel lokasi aksi & alat)" },
    { h: "ど", k: "ド", r: "do", row: "D", note: "Seperti 'do' (satuan derajat suhu: ～度)" },

    { h: "ば", k: "バ", r: "ba", row: "B", note: "Seperti 'ba' pada 'baju'" },
    { h: "び", k: "ビ", r: "bi", row: "B", note: "Seperti 'bi' pada 'biru'" },
    { h: "ぶ", k: "ブ", r: "bu", row: "B", note: "Seperti 'bu' (desimal suhu: ～分)" },
    { h: "べ", k: "ベ", r: "be", row: "B", note: "Bunyi 'bé' terang (mis. ベッド / beddo)" },
    { h: "ぼ", k: "ボ", r: "bo", row: "B", note: "Seperti 'bo' pada 'bola'" },

    { h: "ぱ", k: "パ", r: "pa", row: "P", note: "Handakuten (bulatan kecil): letupan 'pa'" },
    { h: "ぴ", k: "ピ", r: "pi", row: "P", note: "Letupan 'pi'" },
    { h: "ぷ", k: "プ", r: "pu", row: "P", note: "Letupan 'pu'" },
    { h: "ぺ", k: "ペ", r: "pe", row: "P", note: "Letupan 'pé' terang" },
    { h: "ぽ", k: "ポ", r: "po", row: "P", note: "Letupan 'po' (mis. ポータブルトイレ)" }
  ],

  yoon: [
    { h: "きゃ", k: "キャ", r: "kya", note: "ki + ya kecil (1 ketukan)" },
    { h: "きゅ", k: "キュ", r: "kyu", note: "ki + yu kecil (mis. kyuuhen / darurat)" },
    { h: "きょ", k: "キョ", r: "kyo", note: "ki + yo kecil (mis. kyou / hari ini)" },
    { h: "しゃ", k: "シャ", r: "sha", note: "shi + ya kecil (mis. isha / dokter)" },
    { h: "しゅ", k: "シュ", r: "shu", note: "shi + yu kecil (mis. shushoku / makanan pokok)" },
    { h: "しょ", k: "ショ", r: "sho", note: "shi + yo kecil (mis. shokuji / makan)" },
    { h: "ちゃ", k: "チャ", r: "cha", note: "chi + ya kecil (mis. ocha / teh)" },
    { h: "ちゅ", k: "チュ", r: "chu", note: "chi + yu kecil (mis. chuui / perhatian)" },
    { h: "ちょ", k: "チョ", r: "cho", note: "chi + yo kecil (mis. choushoku / sarapan)" },
    { h: "にゃ", k: "ニャ", r: "nya", note: "ni + ya kecil" },
    { h: "にゅ", k: "ニュ", r: "nyu", note: "ni + yu kecil (mis. nyuuyoku / mandi)" },
    { h: "にょ", k: "ニョ", r: "nyo", note: "ni + yo kecil (mis. hainyou / BAK)" },
    { h: "ひゃ", k: "ヒャ", r: "hya", note: "hi + ya kecil (mis. hyaku / seratus)" },
    { h: "ひゅ", k: "ヒュ", r: "hyu", note: "hi + yu kecil" },
    { h: "ひょ", k: "ヒョ", r: "hyo", note: "hi + yo kecil (mis. hyoujou / ekspresi wajah)" },
    { h: "みゃ", k: "ミャ", r: "mya", note: "mi + ya kecil (mis. myakuhaku / nadi)" },
    { h: "みゅ", k: "ミュ", r: "myu", note: "mi + yu kecil" },
    { h: "みょ", k: "ミョ", r: "myo", note: "mi + yo kecil" },
    { h: "りゃ", k: "リャ", r: "rya", note: "ri + ya kecil" },
    { h: "りゅ", k: "リュ", r: "ryu", note: "ri + yu kecil" },
    { h: "りょ", k: "リョ", r: "ryo", note: "ri + yo kecil (mis. riyousha / lansia)" },
    { h: "ぎゃ", k: "ギャ", r: "gya", note: "gi + ya kecil" },
    { h: "ぎゅ", k: "ギュ", r: "gyu", note: "gi + yu kecil (mis. gyuunyuu / susu)" },
    { h: "ぎょ", k: "ギョ", r: "gyo", note: "gi + yo kecil" },
    { h: "じゃ", k: "ジャ", r: "ja", note: "ji + ya kecil (mis. ja arimasen)" },
    { h: "じゅ", k: "ジュ", r: "ju", note: "ji + yu kecil (mis. juyou / penerimaan)" },
    { h: "じょ", k: "ジョ", r: "jo", note: "ji + yo kecil (mis. jokusou / dekubitus)" },
    { h: "びゃ", k: "ビャ", r: "bya", note: "bi + ya kecil" },
    { h: "びゅ", k: "ビュ", r: "byu", note: "bi + yu kecil" },
    { h: "びょ", k: "ビョ", r: "byo", note: "bi + yo kecil (mis. byouin / RS)" },
    { h: "ぴゃ", k: "ピャ", r: "pya", note: "pi + ya kecil" },
    { h: "ぴゅ", k: "ピュ", r: "pyu", note: "pi + yu kecil" },
    { h: "ぴょ", k: "ピョ", r: "pyo", note: "pi + yo kecil" }
  ],

  // Prinsip & Koordinat Animasi Urutan Goresan Dasar pada Kanvas 300x300
  strokeAnimations: {
    "あ": [
      [[75, 95], [220, 90]],
      [[145, 45], [138, 160], [142, 245]],
      [[195, 125], [150, 215], [95, 225], [85, 180], [145, 145], [215, 175], [200, 240]]
    ],
    "い": [
      [[85, 80], [82, 185], [105, 225], [122, 195]],
      [[195, 95], [212, 185]]
    ],
    "う": [
      [[125, 55], [178, 72]],
      [[92, 125], [190, 115], [205, 165], [170, 235], [125, 250]]
    ],
    "ア": [
      [[70, 80], [225, 80], [175, 140]],
      [[150, 125], [142, 195], [100, 250]]
    ],
    "介": [
      [[150, 45], [60, 150]],
      [[150, 45], [245, 150]],
      [[115, 140], [112, 205], [85, 255]],
      [[188, 135], [188, 255]]
    ],
    "日": [
      [[85, 65], [85, 245]],
      [[85, 65], [215, 65], [215, 245]],
      [[85, 150], [215, 150]],
      [[85, 245], [215, 245]]
    ],
    "人": [
      [[155, 55], [130, 160], [65, 248]],
      [[142, 135], [195, 205], [242, 248]]
    ],
    "口": [
      [[80, 85], [80, 225]],
      [[80, 85], [220, 85], [220, 225]],
      [[80, 225], [220, 225]]
    ]
  }
};

// 50 KANJI INTI N5, N4 & MEDIS KAIGO (KHUSUS PANTI LANSIA & KOKKA SHIKEN)
window.KAIGO_KANJI_DOJO = [
  { k: "介", on: "カイ", kun: "-", arti: "Bantuan Asuhan", strokes: 4, tag: "Kaigo", rule: "Atas-bawah simetris (人 di atas, dua garis vertikal di bawah)", jukugo: "介護 (かいご) = Asuhan lansia; 食事介助 (しょくじかいじょ) = Bantuan makan" },
  { k: "護", on: "ゴ", kun: "まも-る", arti: "Melindungi / Merawat", strokes: 20, tag: "Kaigo", rule: "Kiri ke kanan: radikal 言 (ucapan) + 蒦", jukugo: "看護師 (かんごし) = Perawat; 介護福祉士 = Careworker nasional" },
  { k: "福", on: "フク", kun: "-", arti: "Kesejahteraan / Berkah", strokes: 13, tag: "Kaigo", rule: "Kiri 礻 (4 goresan) diikuti 一 + 口 + 田", jukugo: "福祉 (ふくし) = Kesejahteraan sosial; 福祉用具 = Alat bantu kaigo" },
  { k: "祉", on: "シ", kun: "-", arti: "Kemakmuran Sosial", strokes: 8, tag: "Kaigo", rule: "Kiri 礻 diikuti 止 (berhenti)", jukugo: "社会福祉 (しゃかいふくし) = Kesejahteraan sosial masyarakat" },
  { k: "日", on: "ニチ・ジツ", kun: "ひ・-び", arti: "Hari / Matahari", strokes: 4, tag: "N5", rule: "Vertikal kiri → siku atas-kanan → tengah → tutup bawah", jukugo: "日勤 (にっきん) = Shift pagi; 本日 (ほんじつ) = Hari ini" },
  { k: "月", on: "ゲツ・ガツ", kun: "つき", arti: "Bulan", strokes: 4, tag: "N5", rule: "Kiri melengkung → siku kanan kait → dua garis tengah", jukugo: "月曜日 (げつようび) = Senin; 来月 (らいげつ) = Bulan depan" },
  { k: "水", on: "スイ", kun: "みず", arti: "Air / Cairan", strokes: 4, tag: "N5", rule: "Tiang tengah kait dulu → kiri → kanan", jukugo: "水分摂取 (すいぶんせっしゅ) = Asupan cairan; 脱水 (だっすい) = Dehidrasi" },
  { k: "人", on: "ジン・ニン", kun: "ひと", arti: "Orang / Manusia", strokes: 2, tag: "N5", rule: "Sapu kiri dari puncak → sapu kanan menopang", jukugo: "一人 (ひとり) = Sendiri; 高齢者・老人 = Lansia" },
  { k: "口", on: "コウ・ク", kun: "くち", arti: "Mulut", strokes: 3, tag: "N5", rule: "Kiri vertikal → atas-kanan satu tarikan → tutup bawah", jukugo: "口腔ケア (こうくうケア) = Oral care; 入口 (いりぐち) = Pintu masuk" },
  { k: "手", on: "シュ", kun: "て", arti: "Tangan", strokes: 4, tag: "N5", rule: "Sapu pendek atas → 2 horizontal → kait vertikal tengah", jukugo: "手すり (てすり) = Handrail; お手洗い (おてあらい) = Toilet" },
  { k: "足", on: "ソク", kun: "あし・た-りる", arti: "Kaki / Cukup", strokes: 7, tag: "N5", rule: "Kotak 口 di atas → tiang tengah → cabang bawah", jukugo: "足浴 (そくよく) = Rendam kaki; 不足 (ふそく) = Kekurangan" },
  { k: "目", on: "モク", kun: "め", arti: "Mata", strokes: 5, tag: "N5", rule: "Kotak luar → 2 garis dalam → tutup bawah paling akhir", jukugo: "目薬 (めぐすり) = Obat tetes mata; 目線 (めせん) = Sejajar pandangan" },
  { k: "耳", on: "ジ", kun: "みみ", arti: "Telinga", strokes: 6, tag: "N5", rule: "Atas horizontal → dua tiang → isi tengah → garis bawah", jukugo: "耳鼻科 (じびか) = Poli THT; 耳が遠い = Pendengaran menurun" },
  { k: "体", on: "タイ", kun: "からだ", arti: "Tubuh / Badan", strokes: 7, tag: "N5", rule: "Radikal 亻 (orang) di kiri + 本 di kanan", jukugo: "体温 (たいおん) = Suhu tubuh; 体位変換 (たいいへんかん) = Alih baring" },
  { k: "頭", on: "トウ・ズ", kun: "あたま", arti: "Kepala", strokes: 16, tag: "N4", rule: "豆 (kacang) di kiri + 頁 (kepala) di kanan", jukugo: "頭痛 (ずつう) = Sakit kepala; 頭部 (とうぶ) = Bagian kepala" },
  { k: "顔", on: "ガン", kun: "かお", arti: "Wajah / Ekspresi", strokes: 18, tag: "N4", rule: "彦 di kiri + 頁 di kanan", jukugo: "笑顔 (えがお) = Wajah tersenyum; 顔色 (かおいろ) = Rona wajah pasien" },
  { k: "食", on: "ショク", kun: "た-べる", arti: "Makan", strokes: 9, tag: "N5", rule: "Atap 人 di atas → titik → bagian 良 di bawah", jukugo: "朝食 (ちょうしょく) = Sarapan; 食後 (しょくご) = Sesudah makan" },
  { k: "飲", on: "イン", kun: "の-む", arti: "Minum", strokes: 12, tag: "N5", rule: "Radikal 飠 (makan) di kiri + 欠 di kanan", jukugo: "飲み物 (のみもの) = Minuman; 誤飲 (ごいん) = Tertelan benda asing" },
  { k: "見", on: "ケン", kun: "み-る", arti: "Melihat / Mengamati", strokes: 7, tag: "N5", rule: "目 di atas + dua kaki 儿 di bawah", jukugo: "見守り (みまもり) = Pengawasan aktif; 発見 (はっけん) = Temuan" },
  { k: "聞", on: "ブン・モン", kun: "き-く", arti: "Mendengar / Bertanya", strokes: 14, tag: "N5", rule: "Gerbang 門 terlebih dahulu → baru isi 耳 di tengah", jukugo: "新聞 (しんぶん) = Koran; 聞き取り = Wawancara keluhan" },
  { k: "言", on: "ゲン・ゴン", kun: "い-う・こと", arti: "Berkata / Kata", strokes: 7, tag: "N5", rule: "4 garis horizontal dari atas ke bawah → kotak 口", jukugo: "言葉 (ことば) = Kosakata; 伝言 (でんごん) = Pesan titipan" },
  { k: "話", on: "ワ", kun: "はな-す・はなし", arti: "Berbicara / Cerita", strokes: 13, tag: "N5", rule: "言 di kiri + 舌 (lidah) di kanan", jukugo: "会話 (かいわ) = Percakapan; 電話 (でんわ) = Telepon" },
  { k: "読", on: "ドク", kun: "よ-む", arti: "Membaca", strokes: 14, tag: "N5", rule: "言 di kiri + 売 di kanan", jukugo: "読み方 (よみかた) = Cara baca" },
  { k: "書", on: "ショ", kun: "か-く", arti: "Menulis / Dokumen", strokes: 10, tag: "N5", rule: "Bagian kuas atas → tiang vertikal menembus → 日 di bawah", jukugo: "報告書 (ほうこくしょ) = Dokumen laporan; 辞書 (じしょ) = Kamus" },
  { k: "行", on: "コウ・ギョウ", kun: "い-く・おこな-う", arti: "Pergi / Melaksanakan", strokes: 6, tag: "N5", rule: "Radikal langkah 彳 di kiri → bagian kanan", jukugo: "歩行器 (ほこうき) = Walker; 行います = Melaksanakan tindakan" },
  { k: "来", on: "ライ", kun: "く-る", arti: "Datang", strokes: 7, tag: "N5", rule: "Horizontal atas → dua titik → garis panjang → tiang tengah → cabang", jukugo: "来週 (らいしゅう) = Minggu depan; 外来 (がいらい) = Rawat jalan" },
  { k: "帰", on: "キ", kun: "かえ-る", arti: "Pulang / Kembali", strokes: 10, tag: "N4", rule: "Kiri 刂 pendek + ヨ + 巾 di kanan", jukugo: "帰宅願望 (きたくがんぼう) = Keinginan pulang pada lansia demensia" },
  { k: "休", on: "キュウ", kun: "やす-む", arti: "Istirahat / Libur", strokes: 6, tag: "N5", rule: "Orang 亻 bersandar di pohon 木", jukugo: "休憩 (きゅうけい) = Istirahat shift; 休日 (きゅうじつ) = Hari libur" },
  { k: "起", on: "キ", kun: "お-きる", arti: "Bangun / Bangkit", strokes: 10, tag: "N4", rule: "走 (lari) menopang 己 di atasnya", jukugo: "起床 (きしょう) = Bangun tidur pagi; 起き上がり = Bangkit duduk" },
  { k: "寝", on: "シン", kun: "ね-る", arti: "Tidur / Berbaring", strokes: 13, tag: "N4", rule: "Atap 宀 di atas → kiri 爿 → kanan", jukugo: "就寝 (しゅうしん) = Pergi tidur malam; 寝具 (しんぐ) = Perlengkapan tidur" },
  { k: "朝", on: "チョウ", kun: "あさ", arti: "Pagi", strokes: 12, tag: "N5", rule: "十 + 日 + 十 di kiri, 月 di kanan", jukugo: "今朝 (けさ) = Pagi ini; 朝食 (ちょうしょく) = Makan pagi" },
  { k: "昼", on: "チュウ", kun: "ひる", arti: "Siang", strokes: 9, tag: "N4", rule: "尺 di atas + 日 + 一 di bawah", jukugo: "昼食 (ちゅうしょく) = Makan siang; 日中 (にっちゅう) = Siang hari" },
  { k: "夜", on: "ヤ", kun: "よる・よ", arti: "Malam", strokes: 8, tag: "N5", rule: "亠 di atas → 亻 di kiri + 夕 bersilang di kanan", jukugo: "夜勤 (やきん) = Shift malam; 夜間 (やかん) = Malam hari" },
  { k: "車", on: "シャ", kun: "くるま", arti: "Kendaraan / Roda", strokes: 7, tag: "N5", rule: "Horizontal atas → 日 → horizontal bawah → tiang tengah terakhir", jukugo: "車椅子 (くるまいす) = Kursi roda; 救急車 = Ambulans" },
  { k: "病", on: "ビョウ", kun: "やまい", arti: "Penyakit / Sakit", strokes: 10, tag: "Kaigo", rule: "Radikal sakit 疒 (5 goresan) memayungi 丙", jukugo: "病院 (びょういん) = Rumah sakit; 病気 (びょうき) = Sakit" },
  { k: "院", on: "イン", kun: "-", arti: "Rumah Sakit / Panti", strokes: 10, tag: "Kaigo", rule: "阝 di kiri + 完 di kanan", jukugo: "入院 (にゅういん) = Rawat inap; 退院 (たいいん) = Pulang dari RS" },
  { k: "医", on: "イ", kun: "-", arti: "Medis / Kedokteran", strokes: 7, tag: "N4", rule: "Garis atas → 矢 (panah) di dalam → siku 匚 penutup", jukugo: "医者・医師 (いしゃ・いし) = Dokter; 医療 (いりょう) = Pelayanan medis" },
  { k: "薬", on: "ヤク", kun: "くすり", arti: "Obat", strokes: 16, tag: "Kaigo", rule: "Rumput 艹 di atas + 楽 (nyaman) di bawah", jukugo: "服薬介助 (ふくやくかいじょ) = Bantuan minum obat; 目薬 = Tetes mata" },
  { k: "熱", on: "ネツ", kun: "あつ-い", arti: "Panas / Demam", strokes: 15, tag: "Kaigo", rule: "埶 di atas + 4 titik api 灬 di bawah", jukugo: "発熱 (はつねつ) = Demam; 微熱 (びねつ) = Demam ringan" },
  { k: "痛", on: "ツウ", kun: "いた-い", arti: "Nyeri / Sakit", strokes: 12, tag: "Kaigo", rule: "Radikal sakit 疒 + 甬 di dalam", jukugo: "頭痛 (ずつう) = Sakit kepala; 腹痛 = Sakit perut; 腰痛 = Nyeri pinggang" },
  { k: "血", on: "ケツ", kun: "ち", arti: "Darah", strokes: 6, tag: "Kaigo", rule: "Tetesan atas ノ + 皿 (wadah) di bawah", jukugo: "血圧 (けつあつ) = Tekanan darah; 出血 (しゅっけつ) = Perdarahan" },
  { k: "圧", on: "アツ", kun: "-", arti: "Tekanan", strokes: 5, tag: "Kaigo", rule: "Tebing 厂 (2 goresan) + 土 (tanah) di dalam", jukugo: "高血圧 (こうけつあつ) = Hipertensi; 除圧 (じょあつ) = Bebas tekanan" },
  { k: "温", on: "オン", kun: "あたた-かい", arti: "Suhu / Hangat", strokes: 12, tag: "Kaigo", rule: "Air 氵 di kiri + 日 di atas 皿", jukugo: "体温計 (たいおんけい) = Termometer; 室温 (しつおん) = Suhu ruangan" },
  { k: "脈", on: "ミャク", kun: "-", arti: "Nadi / Pembuluh", strokes: 10, tag: "Kaigo", rule: "月 (organ tubuh) di kiri + 派 tanpa air di kanan", jukugo: "脈拍 (みゃくはく) = Denyut nadi" },
  { k: "便", on: "ベン・ビン", kun: "たよ-り", arti: "Feses (BAB) / Praktis", strokes: 9, tag: "Kaigo", rule: "亻 di kiri + 更 di kanan", jukugo: "排便 (はいべん) = BAB; 便秘 (べんぴ) = Sembelit; 軟便 = Feses lembek" },
  { k: "尿", on: "ニョウ", kun: "-", arti: "Urine (BAK)", strokes: 7, tag: "Kaigo", rule: "尸 (tubuh) memayungi 水 (air)", jukugo: "排尿 (はいにょう) = BAK; 糖尿病 (とうにょうびょう) = Diabetes" },
  { k: "浴", on: "ヨク", kun: "あ-びる", arti: "Mandi / Berendam", strokes: 10, tag: "Kaigo", rule: "Air 氵 di kiri + 谷 (lembah) di kanan", jukugo: "入浴介助 (にゅうよくかいじょ) = Bantuan mandi; 清拭・足浴" },
  { k: "転", on: "テン", kun: "ころ-ぶ", arti: "Berguling / Terjatuh", strokes: 11, tag: "Kaigo", rule: "車 (roda) di kiri + 云 di kanan", jukugo: "転倒 (てんとう) = Insiden jatuh; 転落 (てんらく) = Jatuh dari bed" },
  { k: "記", on: "キ", kun: "しる-す", arti: "Mencatat / Rekaman", strokes: 10, tag: "Kaigo", rule: "言 di kiri + 己 di kanan", jukugo: "介護記録 (かいごきろく) = Catatan asuhan kaigo" },
  { k: "申", on: "シン", kun: "もう-す", arti: "Menyampaikan (Hormat)", strokes: 5, tag: "Kaigo", rule: "Kotak 日 melebar ditusuk satu garis vertikal lurus di tengah", jukugo: "申し送り (もうしおくり) = Operan shift; 申します = Nama saya (Kenjougo)" }
];
