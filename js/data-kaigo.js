/**
 * KaigoNihongo — js/data-kaigo.js
 * 130 Istilah Spesialis Kaigo, Anatomi, Tanda Vital (TTV), ADL (Makan, Mandi, Ekskresi, Transfer, Ganti Baju),
 * Keigo Panti, Moushiokuri, Pencegahan Infeksi, Keamanan/Bencana (Bousai), & Demensia (Ninchishou).
 * Seluruh 130 entri nyata, akurat, tanpa placeholder.
 */

(() => {
  "use strict";

  function toRuby(kanji, kana) {
    if (!kanji || kanji === kana || !/[\u4e00-\u9faf]/.test(kanji)) return kanji;
    let kEnd = kanji.length - 1;
    let rEnd = kana.length - 1;
    while (kEnd >= 0 && rEnd >= 0 && kanji[kEnd] === kana[rEnd] && !/[\u4e00-\u9faf]/.test(kanji[kEnd])) {
      kEnd--;
      rEnd--;
    }
    let kStart = 0;
    let rStart = 0;
    while (kStart <= kEnd && rStart <= rEnd && kanji[kStart] === kana[rStart] && !/[\u4e00-\u9faf]/.test(kanji[kStart])) {
      kStart++;
      rStart++;
    }
    const prefix = kanji.slice(0, kStart);
    const coreK = kanji.slice(kStart, kEnd + 1);
    const coreR = kana.slice(rStart, rEnd + 1);
    const suffix = kanji.slice(kEnd + 1);
    if (!coreK) return kanji;
    return `${prefix}<ruby>${coreK}<rt>${coreR}</rt></ruby>${suffix}`;
  }

  // Decks: "anatomi_ttv" | "kaigo_adl" | "keigo_panti" | "moushiokuri"
  const RAW = [
    // === 1. ANATOMI, TANDA VITAL & GEJALA KLINIS (38 Entri) ===
    ["kg_001", "anatomi_ttv", "Tanda Vital", "バイタルサイン", "バイタルサイン", "baitaru sain", "Tanda-tanda vital (TTV)", "毎朝バイタルサインを測定します。", "Setiap pagi mengukur tanda-tanda vital."],
    ["kg_002", "anatomi_ttv", "Tanda Vital", "体温", "たいおん", "taion", "Suhu tubuh", "今朝の体温は36度5分です。", "Suhu tubuh pagi ini 36,5 derajat."],
    ["kg_003", "anatomi_ttv", "Tanda Vital", "血圧", "けつあつ", "ketsuatsu", "Tekanan darah", "入浴前に血圧を測ります。", "Mengukur tekanan darah sebelum mandi."],
    ["kg_004", "anatomi_ttv", "Tanda Vital", "脈拍", "みゃくはく", "myakuhaku", "Denyut nadi", "脈拍は1分間に72回です。", "Denyut nadi 72 kali per menit."],
    ["kg_005", "anatomi_ttv", "Tanda Vital", "呼吸", "こきゅう", "kokyuu", "Pernapasan", "呼吸が苦しくないか観察します。", "Mengamati apakah pernapasan terasa sesak."],
    ["kg_006", "anatomi_ttv", "Tanda Vital", "酸素飽和度", "さんそほうわど", "sanso houwado", "Saturasi oksigen (SpO2)", "パルスオキシメーターで酸素飽和度を測ります。", "Mengukur SpO2 dengan pulse oximeter."],
    ["kg_007", "anatomi_ttv", "Tanda Vital", "意識", "いしき", "ishiki", "Kesadaran", "声をかけて意識を確認します。", "Memanggil untuk memastikan tingkat kesadaran."],
    ["kg_008", "anatomi_ttv", "Tanda Vital", "高血圧", "こうけつあつ", "kouketsuatsu", "Hipertensi (tekanan darah tinggi)", "高血圧のため塩分を控えています。", "Mengurangi garam karena hipertensi."],
    ["kg_009", "anatomi_ttv", "Tanda Vital", "低血圧", "ていけつあつ", "teiketsuatsu", "Hipotensi (tekanan darah rendah)", "立ちくらみと起立性低血圧に注意します。", "Waspadai pusing berdiri & hipotensi ortostatik."],
    ["kg_010", "anatomi_ttv", "Gejala", "発熱", "はつねつ", "hatsunetsu", "Demam", "夜間に38度の発熱がありました。", "Malam hari terdapat demam 38 derajat."],
    ["kg_011", "anatomi_ttv", "Gejala", "微熱", "びねつ", "binetsu", "Demam ringan (37.0–37.9°C)", "微熱があるため清拭に変更します。", "Karena demam ringan, diubah ke seka badan."],
    ["kg_012", "anatomi_ttv", "Gejala", "寒気", "さむけ", "samuke", "Menggigil / Rasa dingin sebelum demam", "寒気を訴えているため毛布を掛けます。", "Memakaikan selimut karena mengeluh menggigil."],
    ["kg_013", "anatomi_ttv", "Gejala", "頭痛", "ずつう", "zutsuu", "Sakit kepala", "朝から軽い頭痛があります。", "Sejak pagi ada sakit kepala ringan."],
    ["kg_014", "anatomi_ttv", "Gejala", "腹痛", "ふくつう", "fukutsuu", "Sakit perut", "食後に腹痛を訴えました。", "Mengeluh sakit perut sesudah makan."],
    ["kg_015", "anatomi_ttv", "Gejala", "腰痛", "ようつう", "youtsuu", "Nyeri pinggang / Low back pain", "ボディメカニクスで腰痛を予防します。", "Mencegah nyeri pinggang dengan body mechanics."],
    ["kg_016", "anatomi_ttv", "Gejala", "めまい", "めまい", "memai", "Pusing berputar / Vertigo", "起きたときにめまいがしませんか。", "Saat bangun apakah tidak pusing?"],
    ["kg_017", "anatomi_ttv", "Gejala", "ふらつき", "ふらつき", "furatsuki", "Sempoyongan / Goyah saat berjalan", "歩行時にふらつきが見られます。", "Terlihat sempoyongan saat berjalan."],
    ["kg_018", "anatomi_ttv", "Gejala", "吐き気", "はきけ", "hakike", "Rasa mual", "吐き気があるときは顔を横に向けます。", "Saat mual, miringkan kepala agar tidak aspirasi."],
    ["kg_019", "anatomi_ttv", "Gejala", "嘔吐", "おうと", "outo", "Muntah", "嘔吐物による感染に注意して処理します。", "Menangani muntahan dengan protokol cegah infeksi."],
    ["kg_020", "anatomi_ttv", "Gejala", "咳", "せき", "seki", "Batuk", "夜間から乾いた咳が出ています。", "Sejak malam muncul batuk kering."],
    ["kg_021", "anatomi_ttv", "Gejala", "痰", "たん", "tan", "Dahak / Sputum", "喉に痰が絡んでいます。", "Dahak menyangkut di tenggorokan."],
    ["kg_022", "anatomi_ttv", "Gejala", "便秘", "べんぴ", "benpi", "Konstipasi / Sembelit", "3日間排便がなく便秘気味です。", "Sudah 3 hari belum BAB, cenderung sembelit."],
    ["kg_023", "anatomi_ttv", "Gejala", "下痢", "げり", "geri", "Diare", "下痢の後は陰部を清潔に保ちます。", "Setelah diare, jaga kebersihan area perianal."],
    ["kg_024", "anatomi_ttv", "Gejala", "脱水", "だっすい", "dassui", "Dehidrasi", "高齢者は冬でも脱水に注意が必要です。", "Lansia perlu waspada dehidrasi bahkan di musim dingin."],
    ["kg_025", "anatomi_ttv", "Gejala", "浮腫", "ふしゅ / むくみ", "fushu / mukumi", "Edema / Bengkak (terutama tungkai)", "両足に軽い浮腫が見られます。", "Terlihat edema ringan pada kedua kaki."],
    ["kg_026", "anatomi_ttv", "Gejala", "発赤", "ほっせき", "hosseki", "Kemerahan kulit (tanda awal dekubitus)", "仙骨部に2センチの発赤があります。", "Ada kemerahan 2 cm di area sakrum."],
    ["kg_027", "anatomi_ttv", "Gejala", "かゆみ", "かゆみ", "kayumi", "Rasa gatal", "乾燥で背中に皮膚のかゆみがあります。", "Kulit punggung gatal karena kering."],
    ["kg_028", "anatomi_ttv", "Gejala", "しびれ", "しびれ", "shibire", "Kesemutan / Kebas", "右足にしびれはありませんか。", "Apakah tidak ada kesemutan di kaki kanan?"],
    ["kg_029", "anatomi_ttv", "Anatomi", "首", "くび", "kubi", "Leher", "首をゆっくり回して体操します。", "Senam memutar leher secara perlahan."],
    ["kg_030", "anatomi_ttv", "Anatomi", "肩", "かた", "kata", "Bahu", "肩が冷えないようにタオルを掛けます。", "Menaruh handuk agar bahu tidak kedinginan."],
    ["kg_031", "anatomi_ttv", "Anatomi", "胸", "むね", "mune", "Dada", "胸が苦しいときはすぐ教えてください。", "Jika dada terasa sesak segera beri tahu ya."],
    ["kg_032", "anatomi_ttv", "Anatomi", "背中", "せなか", "senaka", "Punggung", "むせたときは背中を優しくさすります。", "Saat tersedak usap punggungnya dengan lembut."],
    ["kg_033", "anatomi_ttv", "Anatomi", "腰", "こし", "koshi", "Pinggang", "腰をひねらないように介助します。", "Membantu tanpa memuntir pinggang."],
    ["kg_034", "anatomi_ttv", "Anatomi", "膝", "ひざ", "hiza", "Lutut", "介護士は膝を曲げて重心を低くします。", "Careworker menekuk lutut merendahkan titik berat."],
    ["kg_035", "anatomi_ttv", "Anatomi", "股関節", "こかんせつ", "kokansetsu", "Sendi panggul (rawan fraktur saat jatuh)", "転倒時に股関節の痛みを訴えました。", "Mengeluh nyeri sendi panggul saat terjatuh."],
    ["kg_036", "anatomi_ttv", "Anatomi", "仙骨部", "せんこつぶ", "senkotsubu", "Area tulang sakrum / tulang ekor", "仰臥位では仙骨部に褥瘡ができやすいです。", "Saat telentang, dekubitus mudah muncul di sakrum."],
    ["kg_037", "anatomi_ttv", "Anatomi", "踵部", "しょうぶ / かかと", "kakato", "Area tumit", "かかとの除圧にクッションを使います。", "Memakai bantal untuk melepas tekanan di tumit."],
    ["kg_038", "anatomi_ttv", "Kondisi", "片麻痺", "かたまひ", "katamahi", "Hemiplegia (kelumpuhan separuh tubuh)", "右片麻痺があるため左側に杖を持ちます。", "Karena hemiplegia kanan, tongkat dipegang di tangan kiri."],

    // === 2. KAIGO ADL, ALAT BANTU, DEMENSIA & KEAMANAN/BENCANA (52 Entri) ===
    ["kg_039", "kaigo_adl", "ADL Makan", "食事介助", "しょくじかいじょ", "shokuji kaijo", "Bantuan makan", "目線を同じ高さにして食事介助をします。", "Melakukan bantuan makan sejajar pandangan mata."],
    ["kg_040", "kaigo_adl", "ADL Makan", "誤嚥", "ごえん", "goen", "Aspirasi (masuk ke saluran napas)", "顎を引いた姿勢で誤嚥を防ぎます。", "Mencegah aspirasi dengan postur dagu sedikit menunduk."],
    ["kg_041", "kaigo_adl", "ADL Makan", "嚥下障害", "えんげしょうがい", "enge shougai", "Disfagia (gangguan menelan)", "嚥下障害の方に刻み食やペースト食を出します。", "Menyajikan makanan cincang/halus bagi pasien disfagia."],
    ["kg_042", "kaigo_adl", "ADL Makan", "とろみ剤", "とろみざい", "toromizai", "Bubuk pengental minuman", "むせを防ぐためお茶にとろみ剤を入れます。", "Menambahkan pengental ke teh untuk mencegah tersedak."],
    ["kg_043", "kaigo_adl", "ADL Makan", "口腔ケア", "こうくうケア", "koukuu kea", "Perawatan mulut & gigi", "誤嚥性肺炎の予防に口腔ケアが有効です。", "Oral care efektif mencegah pneumonia aspirasi."],
    ["kg_044", "kaigo_adl", "ADL Makan", "義歯", "ぎし / いれば", "gishi / ireba", "Gigi palsu (denture)", "夜は義歯を外して水を入れた容器に保管します。", "Malam hari lepas gigi palsu dan simpan di wadah berisi air."],
    ["kg_045", "kaigo_adl", "ADL Makan", "服薬介助", "ふくやくかいじょ", "fukuyaku kaijo", "Bantuan minum obat", "本人・薬・時間を確認して服薬介助をします。", "Cek nama, obat, dan waktu sebelum bantuan minum obat."],
    ["kg_046", "kaigo_adl", "ADL Mandi", "入浴介助", "にゅうよくかいじょ", "nyuuyoku kaijo", "Bantuan mandi", "入浴介助の前後に水分補給を行います。", "Memberikan minum sebelum dan sesudah bantuan mandi."],
    ["kg_047", "kaigo_adl", "ADL Mandi", "全身清拭", "ぜんしんせいしき", "zenshin seishiki", "Seka seluruh badan di tempat tidur", "発熱時は入浴を中止し全身清拭をします。", "Saat demam batalkan mandi dan lakukan seka badan."],
    ["kg_048", "kaigo_adl", "ADL Mandi", "足浴", "そくよく", "sokuyoku", "Rendam kaki air hangat", "足浴は血行を良くして睡眠を促します。", "Rendam kaki melancarkan sirkulasi dan membantu tidur."],
    ["kg_049", "kaigo_adl", "ADL Mandi", "手浴", "しゅよく", "shuyoku", "Rendam tangan air hangat", "拘縮がある手を温めて手浴をします。", "Merendam tangan hangat pada jari yang kaku/kontraktur."],
    ["kg_050", "kaigo_adl", "ADL Mandi", "洗髪", "せんぱつ", "senpatsu", "Keramas / Mencuci rambut", "お湯が目や耳に入らないように洗髪します。", "Mencuci rambut hati-hati agar air tak masuk mata/telinga."],
    ["kg_051", "kaigo_adl", "ADL Ekskresi", "排泄介助", "はいせつかいじょ", "haisetsu kaijo", "Bantuan ekskresi (BAB/BAK)", "羞恥心に配慮して排泄介助を行います。", "Melakukan bantuan ekskresi dengan menjaga rasa malu/privasi."],
    ["kg_052", "kaigo_adl", "ADL Ekskresi", "ポータブルトイレ", "ポータブルトイレ", "pootaburu toire", "Toilet portabel di samping tempat tidur", "夜間はポータブルトイレを使用します。", "Malam hari menggunakan toilet portabel."],
    ["kg_053", "kaigo_adl", "ADL Ekskresi", "おむつ交換", "おむつこうかん", "omutsu koukan", "Penggantian popok / diaper", "カーテンを閉めてからおむつ交換をします。", "Menutup tirai terlebih dahulu sebelum mengganti popok."],
    ["kg_054", "kaigo_adl", "ADL Ekskresi", "陰部洗浄", "いんぶせんじょう", "inbu senjou", "Pembersihan area perianal/genital", "前から後ろへ向かって陰部洗浄をします。", "Membersihkan area perianal dari arah depan ke belakang."],
    ["kg_055", "kaigo_adl", "ADL Ekskresi", "尿意・便意", "にょうい・べんい", "nyoui / ben'i", "Rasa ingin BAK / Rasa ingin BAB", "尿意や便意のリズムを把握します。", "Memahami ritme rasa ingin BAK dan BAB lansia."],
    ["kg_056", "kaigo_adl", "ADL Pakaian", "更衣介助", "こういかいじょ", "koui kaijo", "Bantuan mengganti pakaian", "室温を調整してから更衣介助を始めます。", "Mengatur suhu kamar sebelum memulai ganti pakaian."],
    ["kg_057", "kaigo_adl", "ADL Pakaian", "脱健着患", "だっけんちゃっかん", "dakken chakkan", "Prinsip lepas sisi sehat, pakai sisi sakit", "更衣介助の基本は脱健着患です。", "Prinsip dasar ganti baju adalah lepas sehat, pakai sakit."],
    ["kg_058", "kaigo_adl", "ADL Pakaian", "健側", "けんそく", "kensoku", "Sisi tubuh yang sehat / kuat", "杖や手すりは健側の手で持ちます。", "Tongkat dan handrail dipegang dengan tangan sisi sehat."],
    ["kg_059", "kaigo_adl", "ADL Pakaian", "患側", "かんそく", "kansoku", "Sisi tubuh yang sakit / lumpuh", "歩行介助では介護士は患側の後ろに立ちます。", "Saat bantu jalan, careworker berdiri di sisi sakit agak belakang."],
    ["kg_060", "kaigo_adl", "ADL Mobilitas", "移動介助", "いどうかいじょ", "idou kaijo", "Bantuan berpindah tempat", "廊下の安全を確認して移動介助をします。", "Memastikan koridor aman sebelum bantuan mobilitas."],
    ["kg_061", "kaigo_adl", "ADL Mobilitas", "移乗介助", "いじょうかいじょ", "ijou kaijo", "Bantuan transfer (bed ↔ kursi roda)", "移乗介助の前にフットサポートを上げます。", "Menaikkan pijakan kaki kursi roda sebelum transfer."],
    ["kg_062", "kaigo_adl", "ADL Mobilitas", "体位変換", "たいいへんかん", "taii henkan", "Alih baring / Ubah posisi tidur", "褥瘡予防のため2時間おきに体位変換します。", "Alih baring tiap 2 jam demi mencegah dekubitus."],
    ["kg_063", "kaigo_adl", "ADL Mobilitas", "ボディメカニクス", "ボディメカニクス", "bodi mekanikusu", "Mekanika tubuh (cegah cedera pinggang)", "支持基底面を広くしてボディメカニクスを活用します。", "Melebarkan tumpuan kaki menerapkan body mechanics."],
    ["kg_064", "kaigo_adl", "Alat Bantu", "車椅子", "くるまいす", "kurumaisu", "Kursi roda", "段差を降りるとき車椅子は後ろ向きに進みます。", "Saat menuruni lereng/undakan tajam, kursi roda berjalan mundur."],
    ["kg_065", "kaigo_adl", "Alat Bantu", "歩行器", "ほこうき", "hokouki", "Walker / Alat bantu jalan", "歩行器を使って食堂まで歩きます。", "Berjalan ke ruang makan memakai walker."],
    ["kg_066", "kaigo_adl", "Alat Bantu", "杖", "つえ", "tsue", "Tongkat jalan", "杖のゴムがすり減っていないか点検します。", "Memeriksa apakah karet ujung tongkat tidak aus."],
    ["kg_067", "kaigo_adl", "Alat Bantu", "手すり", "てすり", "tesuri", "Pegangan tangan (handrail)", "トイレの手すりを持って立ち上がります。", "Bangkit berdiri sambil memegang handrail toilet."],
    ["kg_068", "kaigo_adl", "Alat Bantu", "スライディングボード", "スライディングボード", "suraidingu boodo", "Papan geser bantu transfer", "持ち上げずにスライディングボードで移乗します。", "Transfer tanpa mengangkat paksa memakai sliding board."],
    ["kg_069", "kaigo_adl", "Filosofi", "自立支援", "じりつしえん", "jiritsu shien", "Dukungan kemandirian lansia", "できる力を活かす自立支援を行います。", "Melakukan dukungan kemandirian memanfaatkan sisa kemampuan."],
    ["kg_070", "kaigo_adl", "Filosofi", "尊厳の保持", "そんげんのほじ", "songen no hoji", "Menjaga martabat manusia", "どんなときも利用者様の尊厳の保持を最優先します。", "Dalam kondisi apa pun, menjaga martabat lansia adalah prioritas utama."],
    ["kg_071", "kaigo_adl", "Filosofi", "見守り", "みまもり", "mimamori", "Pengawasan aktif tanpa mengambil alih", "転倒しないようにそばで見守りをします。", "Melakukan pengawasan di dekatnya agar tidak terjatuh."],
    ["kg_072", "kaigo_adl", "Perawatan Kulit", "褥瘡", "じょくそう", "jokusou", "Dekubitus / Luka tekan", "栄養管理と除圧で褥瘡を予防します。", "Mencegah dekubitus lewat manajemen gizi dan pelepasan tekanan."],
    ["kg_073", "kaigo_adl", "Demensia", "認知症", "にんちしょう", "ninchishou", "Demensia", "認知症の方の世界観を理解して接します。", "Berinteraksi dengan memahami sudut pandang penyandang demensia."],
    ["kg_074", "kaigo_adl", "Demensia", "見当識障害", "けんとうしきしょうがい", "kentoushiki shougai", "Disorientasi waktu, tempat & orang", "季節の飾りで見当識障害をサポートします。", "Membantu orientasi waktu lewat dekorasi musim."],
    ["kg_075", "kaigo_adl", "Demensia", "帰宅願望", "きたくがんぼう", "kitaku ganbou", "Keinginan kuat untuk pulang (sundowning)", "夕方に帰宅願望が強くなります。", "Sore hari keinginan ingin pulang menjadi lebih kuat."],
    ["kg_076", "kaigo_adl", "Demensia", "傾聴", "けいちょう", "keichou", "Mendengarkan aktif penuh empati", "否定せずにうなずきながら傾聴します。", "Mendengarkan sambil mengangguk tanpa menyangkal."],
    ["kg_077", "kaigo_adl", "Demensia", "受容", "じゅよう", "juyou", "Menerima & memvalidasi emosi lansia", "不安な気持ちをそのまま受容します。", "Menerima apa adanya perasaan cemas lansia."],
    ["kg_078", "kaigo_adl", "Keselamatan", "転倒・転落", "てんとう・てんらく", "tentou / tenraku", "Terjatuh di lantai / Jatuh dari tempat tidur", "夜間のトイレ移動は転倒リスクが高いです。", "Perpindahan ke toilet malam hari berisiko tinggi jatuh."],
    ["kg_079", "kaigo_adl", "Keselamatan", "ヒヤリハット", "ヒヤリハット", "hiyari-hatto", "Kejadian nyaris celaka (near-miss)", "小さなヒヤリハットもチームで共有します。", "Berbagi kejadian nyaris celaka sekecil apa pun bersama tim."],
    ["kg_080", "kaigo_adl", "Keselamatan", "身体拘束禁止", "しんたいこうそくきんし", "shintai kousoku kinshi", "Larangan pengikatan/gekang fisik lansia", "原則として身体拘束は禁止されています。", "Secara prinsip pengikatan fisik dilarang oleh hukum Jepang."],
    ["kg_081", "kaigo_adl", "Infeksi", "感染症予防", "かんせんしょうよぼう", "kansenshou yobou", "Pencegahan penyakit infeksi", "マスク・手袋・手洗いで感染症予防を徹底します。", "Disiplin masker, sarung tangan & cuci tangan cegah infeksi."],
    ["kg_082", "kaigo_adl", "Infeksi", "手指消毒", "しゅししょうどく", "shushi shoudoku", "Disinfeksi tangan dengan alkohol", "一ケアごとに手指消毒を行います。", "Melakukan disinfeksi tangan setiap berganti satu tindakan asuhan."],
    ["kg_083", "kaigo_adl", "Infeksi", "ノロウイルス", "ノロウイルス", "norouirusu", "Norovirus (gastroenteritis menular)", "ノロウイルスには次亜塩素酸ナトリウムで消毒します。", "Untuk Norovirus, disinfeksi memakai natrium hipoklorit (klorin)."],
    ["kg_084", "kaigo_adl", "Bencana", "防災訓練", "ぼうさいくんれん", "bousai kunren", "Latihan kesiapsiagaan bencana", "施設では定期的に防災訓練を行います。", "Di panti rutin diadakan latihan evakuasi bencana."],
    ["kg_085", "kaigo_adl", "Bencana", "地震", "じしん", "jishin", "Gempa bumi", "地震のときはまず頭を守りドアを開けて出口を確保します。", "Saat gempa lindungi kepala dulu dan buka pintu amankan jalur keluar."],
    ["kg_086", "kaigo_adl", "Bencana", "避難誘導", "ひなんゆうどう", "hinan yuudou", "Evakuasi pemanduan ke tempat aman", "自力で歩けない方の避難誘導を優先します。", "Memprioritaskan evakuasi lansia yang tak mampu jalan mandiri."],
    ["kg_087", "kaigo_adl", "Bencana", "非常口", "ひじょうぐち", "hijouguchi", "Pintu keluar darurat", "非常口の周りに物を置かないでください。", "Jangan menaruh barang di sekitar pintu darurat."],
    ["kg_088", "kaigo_adl", "Bencana", "消火器", "しょうかき", "shoukaki", "Alat Pemadam Api Ringan (APAR)", "消火器の場所を全員が確認しています。", "Seluruh staf telah mengetahui letak APAR."],
    ["kg_089", "kaigo_adl", "Tim Panti", "介護支援専門員", "かいごしえんせんもんいん", "kaigo shien senmon'in", "Care Manager (penyusun Care Plan)", "ケアプランについて介護支援専門員と相談します。", "Berkonsultasi dengan Care Manager mengenai Care Plan."],
    ["kg_090", "kaigo_adl", "Tim Panti", "理学療法士", "りがくりょうほうし", "rigaku ryouhoushi", "Fisioterapis (PT)", "理学療法士から歩行介助の助言を受けます。", "Menerima saran bantuan jalan dari fisioterapis."],

    // === 3. KEIGO PANTI & KOE-KAKE LANSIA (20 Entri) ===
    ["kg_091", "keigo_panti", "Koe-kake Pagi", "ご気分はいかがですか", "ごきぶんはいかがですか", "go-kibun wa ikaga desu ka", "Bagaimana perasaan/kondisi Anda? (Sopan)", "おはようございます。今朝のご気分はいかがですか。", "Selamat pagi. Bagaimana perasaan Anda pagi ini?"],
    ["kg_092", "keigo_panti", "Izin Masuk", "失礼いたします", "しつれいいたします", "shitsurei itashimasu", "Permisi (sangat sopan saat masuk kamar/menyentuh)", "ノックをして「失礼いたします」と入室します。", "Mengetuk pintu lalu masuk sambil mengucap 'Permisi'."],
    ["kg_093", "keigo_panti", "Persetujuan", "かしこまりました", "かしこまりました", "kashikomarimashita", "Baik, saya mengerti (lebih sopan dari wakarimashita)", "温かいお茶ですね。かしこまりました。", "Teh hangat ya. Baik, segera saya siapkan."],
    ["kg_094", "keigo_panti", "Menunggu", "少々お待ちください", "しょうしょうおまちください", "shoushou omachi kudasai", "Mohon tunggu sebentar", "今タオルをお持ちしますので、少々お待ちください。", "Saya ambilkan handuk sekarang, mohon tunggu sebentar."],
    ["kg_095", "keigo_panti", "Mandi", "お湯加減はいかがですか", "おゆかげんはいかがですか", "o-yukagen wa ikaga desu ka", "Bagaimana suhu air hangatnya?", "お湯加減はいかがですか。熱くないですか。", "Bagaimana suhu airnya? Apakah tidak terlalu panas?"],
    ["kg_096", "keigo_panti", "Makan", "召し上がってください", "めしあがってください", "meshiagatte kudasai", "Silakan dimakan / diminum (Sonkeigo)", "温かいうちにどうぞ召し上がってください。", "Silakan dinikmati selagi masih hangat."],
    ["kg_097", "keigo_panti", "Tawaran", "お手伝いしましょうか", "おてつだいしましょうか", "o-tetsudai shimashou ka", "Apakah perlu saya bantu?", "背中のファスナーをお手伝いしましょうか。", "Maukah saya bantu ritsleting di punggung?"],
    ["kg_098", "keigo_panti", "Ketenangan", "安心してくださいね", "あんしんしてくださいね", "anshin shite kudasai ne", "Tenang saja / Tidak perlu cemas ya", "ブレーキはかかっていますから安心してくださいね。", "Remnya sudah terkunci, jadi tenang saja ya."],
    ["kg_099", "keigo_panti", "Kecepatan", "ゆっくりで結構ですよ", "ゆっくりでけっこうですよ", "yukkuri de kekkou desu yo", "Pelan-pelan saja sudah cukup baik kok", "時間はありますから、ゆっくりで結構ですよ。", "Waktunya masih panjang, jadi pelan-pelan saja tidak apa-apa."],
    ["kg_100", "keigo_panti", "Pakaian", "お着替えをしましょうか", "おきがえをしましょうか", "o-kigae o shimashou ka", "Mari kita berganti pakaian, bagaimana?", "汗をかきましたので、お着替えをしましょうか。", "Karena berkeringat, bagaimana kalau kita ganti pakaian?"],
    ["kg_101", "keigo_panti", "Izin Tindakan", "測らせていただけますか", "はからせていただけますか", "hakarasete itadakemasu ka", "Bolehkah saya izinkan mengukur (tensi/suhu)?", "お熱と血圧を測らせていただけますか。", "Bolehkah saya mengukur suhu dan tekanan darah Anda?"],
    ["kg_102", "keigo_panti", "Minta Maaf", "申し訳ございません", "もうしわけございません", "moushiwake gozaimasen", "Mohon maaf sebesar-besarnya (resmi)", "お待たせしてしまい、申し訳ございません。", "Mohon maaf telah membuat Anda menunggu."],
    ["kg_103", "keigo_panti", "Minta Izin", "恐れ入りますが", "おそれいりますが", "osoreirimasu ga", "Mohon maaf mengganggu, namun... (pembuka halus)", "恐れ入りますが、少しお名前を確認させてください。", "Mohon maaf, izinkan saya memastikan nama Anda sebentar."],
    ["kg_104", "keigo_panti", "Istirahat", "おやすみなさいませ", "おやすみなさいませ", "oyasuminasaimase", "Selamat beristirahat malam (sopan)", "また巡視に参ります。おやすみなさいませ。", "Nanti saya patroli lagi. Selamat beristirahat malam."],
    ["kg_105", "keigo_panti", "Rekan Kerja", "お疲れ様です", "おつかれさまです", "otsukaresama desu", "Terima kasih atas kerja kerasnya (salam wajib antar staf)", "夜勤お疲れ様です。日勤よろしくお願いします。", "Terima kasih kerja kerasnya di shift malam. Mohon kerja sama shift pagi."],
    ["kg_106", "keigo_panti", "Konsul Atasan", "今お時間よろしいでしょうか", "いまおじかんよろしいでしょうか", "ima o-jikan yoroshii deshou ka", "Apakah sekarang Anda ada waktu sebentar?", "リーダー、ご相談があります。今お時間よろしいでしょうか。", "Leader, ada yang ingin saya konsultasikan. Apakah ada waktu sebentar?"],
    ["kg_107", "keigo_panti", "Selesai Makan", "ごちそうさまでした", "ごちそうさまでした", "gochisousama deshita", "Terima kasih atas hidangannya (sesudah makan)", "全部召し上がりましたね。ごちそうさまでした。", "Sudah habis semua ya. Terima kasih atas makanannya."],
    ["kg_108", "keigo_panti", "Menyapa Keluarga", "いつもお世話になっております", "いつもおせわになっております", "itsumo osewa ni natte orimasu", "Terima kasih atas kerja sama & kepercayaannya selalu", "ご家族様へ「いつもお世話になっております」と挨拶します。", "Menyapa keluarga pasien dengan ungkapan hormat standar."],
    ["kg_109", "keigo_panti", "Pemanduan", "足元にお気をつけください", "あしもとにおきをつけください", "ashimoto ni o-ki o tsuke kudasai", "Mohon berhati-hati dengan langkah kaki Anda", "ここに段差がありますので、足元にお気をつけください。", "Di sini ada undakan, mohon hati-hati langkah kakinya."],
    ["kg_110", "keigo_panti", "Kedinginan", "お寒くないですか", "おさむくないですか", "o-samukunai desu ka", "Apakah Anda tidak merasa kedinginan?", "膝掛けをお持ちしました。お寒くないですか。", "Saya bawakan selimut lutut. Apakah tidak kedinginan?"],

    // === 4. MOUSHIOKURI, KAIGO KIROKU & MANAJEMEN SHIFT (20 Entri -> Total 130 Entri!) ===
    ["kg_111", "moushiokuri", "Operan Shift", "申し送り", "もうしおくり", "moushiokuri", "Operan shift / Timbang terima", "簡潔で正確な申し送りを心がけます。", "Mengupayakan operan shift yang ringkas dan akurat."],
    ["kg_112", "moushiokuri", "Dokumentasi", "介護記録", "かいごきろく", "kaigo kiroku", "Catatan asuhan Kaigo", "主観と客観を分けて介護記録を書きます。", "Menulis catatan kaigo dengan memisahkan fakta objektif & subjektif."],
    ["kg_113", "moushiokuri", "Shift", "日勤", "にっきん", "nikkin", "Shift pagi/siang", "本日の日勤リーダーは田中さんです。", "Leader shift pagi hari ini adalah Tanaka."],
    ["kg_114", "moushiokuri", "Shift", "夜勤", "やきん", "yakin", "Shift malam", "夜勤中は2時間ごとに巡視します。", "Selama shift malam melakukan patroli tiap 2 jam."],
    ["kg_115", "moushiokuri", "Shift", "早番・遅番", "はやばん・おそばん", "hayaban / osoban", "Shift pagi awal / Shift siang-malam", "明日は早番なので7時に出勤します。", "Besok jadwal hayaban jadi masuk kerja pukul 7."],
    ["kg_116", "moushiokuri", "Komunikasi Tim", "報連相", "ほうれんそう", "hou-ren-sou", "Houkoku (Lapor), Renraku (Info), Soudan (Konsul)", "困ったときは一人で判断せず報連相をします。", "Saat ragu jangan putuskan sendiri, lakukan Hou-Ren-Sou."],
    ["kg_117", "moushiokuri", "Tidur", "良眠", "りょうみん", "ryoumin", "Tidur nyenyak", "夜間は覚醒なく良眠されていました。", "Sepanjang malam tidur nyenyak tanpa terbangun."],
    ["kg_118", "moushiokuri", "Tidur", "中途覚醒", "ちゅうとかくせい", "chuuto kakusei", "Terbangun di tengah malam", "トイレのため2回中途覚醒がありました。", "Terbangun 2 kali tengah malam untuk ke toilet."],
    ["kg_119", "moushiokuri", "Asupan", "全量摂取", "ぜんりょうせっしゅ", "zenryou sesshu", "Makan habis 100% (seluruh porsi)", "朝食は主食・副食ともに全量摂取です。", "Sarapan baik nasi maupun lauk habis 100%."],
    ["kg_120", "moushiokuri", "Asupan", "主食・副食", "しゅしょく・ふくしょく", "shushoku / fukushoku", "Makanan pokok (nasi/bubur) & Lauk-pauk", "主食6割、副食8割を摂取されました。", "Menghabiskan makanan pokok 60% dan lauk 80%."],
    ["kg_121", "moushiokuri", "Asupan", "水分摂取量", "すいぶんせっしゅりょう", "suibun sesshuryou", "Jumlah volume asupan cairan (ml)", "午前中の水分摂取量は450mlです。", "Volume asupan cairan sepanjang pagi adalah 450 ml."],
    ["kg_122", "moushiokuri", "Ekskresi", "排便・排尿", "はいべん・はいにょう", "haiben / hainyou", "Buang Air Besar (BAB) & Buang Air Kecil (BAK)", "排尿は普通量、排便は中等量ありました。", "BAK jumlah normal, BAB jumlah sedang."],
    ["kg_123", "moushiokuri", "Ekskresi", "軟便・普通便", "なんべん・ふつうべん", "nanben / futsuuben", "Feses lembek / Feses normal", "早朝5時に軟便が少量ありました。", "Pukul 5 pagi terdapat BAB lembek sedikit."],
    ["kg_124", "moushiokuri", "Darurat", "急変", "きゅうへん", "kyuuhen", "Perubahan kondisi mendadak / Darurat medis", "急変時は応援を呼び看護師へ報告します。", "Saat kondisi darurat panggil bantuan dan lapor perawat."],
    ["kg_125", "moushiokuri", "Pemeriksaan", "再検温", "さいけんおん", "saiken'on", "Pengukuran ulang suhu tubuh", "10時に再検温をお願いします。", "Mohon lakukan pengukuran ulang suhu pada pukul 10."],
    ["kg_126", "moushiokuri", "Observasi", "経過観察", "けいかかんさつ", "keika kansatsu", "Observasi perkembangan kondisi", "食後の吐き気がないか経過観察をします。", "Melakukan observasi lanjutan apakah ada mual sesudah makan."],
    ["kg_127", "moushiokuri", "Perubahan", "変わりなく", "かわりなく", "kawarinaku", "Stabil tanpa perubahan/kelainan khusus", "夜間は特に変わりなく過ごされました。", "Malam hari dilewati stabil tanpa kelainan khusus."],
    ["kg_128", "moushiokuri", "Patroli", "巡視", "じゅんし", "junshi", "Patroli keliling kamar lansia", "2時の巡視ではスヤスヤ眠っていました。", "Pada patroli pukul 2 pagi beliau tidur lelap."],
    ["kg_129", "moushiokuri", "Panggilan", "ナースコール", "ナースコール", "naasukooru", "Bel pemanggil perawat/careworker", "ナースコールが鳴ったらすぐ訪室します。", "Segera mengunjungi kamar saat nurse call berbunyi."],
    ["kg_130", "moushiokuri", "Penutup", "確認事項", "かくにんじこう", "kakunin jikou", "Hal-hal yang perlu dikonfirmasi ulang", "申し送りは以上です。確認事項はありますか。", "Sekian operannya. Apakah ada hal yang ingin dikonfirmasi?"]
  ];

  window.KAIGO_VOCAB_KAIGO = RAW.map(([id, deck, bab, kanji, kana, romaji, arti, contoh_jp, contoh_id]) => ({
    id,
    deck,
    bab,
    kanji,
    ruby: toRuby(kanji, kana),
    kana,
    romaji,
    arti,
    contoh_jp,
    contoh_id
  }));
})();
