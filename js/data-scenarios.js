/**
 * KaigoNihongo — js/data-scenarios.js
 * 16 Skenario Dialog Nyata (ADL, Moushiokuri Shift Pagi/Siang/Malam, Wawancara Matching G to G,
 * Penanganan Pasien Jatuh, Demam, Menolak Makan, Demensia, Evakuasi Gempa, & Survival Jepang)
 * + 6 Cerita Pendek Bertingkat (Karaoke Shadowing) + Template Moushiokuri 3 Shift.
 */

window.KAIGO_SCENARIOS_DATA = {
  // 16 Skenario Dialog Lengkap untuk Shadowing & Praktek Suara
  dialogs: [
    {
      id: "sc_01", category: "adl", badge: "ADL TTV Pagi",
      title: "1. Koe-kake Pagi & Pengukuran Tanda Vital",
      tip: "Ketuk pintu, ucapkan salam sejajar pandangan mata (eye-level), dan wajib minta izin sebelum menyentuh lengan lansia.",
      lines: [
        { speaker: "介護士 (Anda)", jp: "佐藤さん、おはようございます。失礼いたします。", romaji: "Satou-san, ohayou gozaimasu. Shitsurei itashimasu.", id: "Ibu Sato, selamat pagi. Permisi saya masuk." },
        { speaker: "佐藤様 (Lansia)", jp: "おはよう。今日もいい天気ね。", romaji: "Ohayou. Kyou mo ii tenki ne.", id: "Selamat pagi. Hari ini pun cuacanya cerah ya." },
        { speaker: "介護士 (Anda)", jp: "そうですね。今朝のご気分はいかがですか。お熱と血圧を測らせていただけますか。", romaji: "Sou desu ne. Kesa no go-kibun wa ikaga desu ka? O-netsu to ketsuatsu o hakarasete itadakemasu ka?", id: "Benar sekali. Bagaimana perasaan Ibu pagi ini? Izinkan saya mengukur suhu dan tekanan darah Ibu, bolehkah?" },
        { speaker: "佐藤様 (Lansia)", jp: "ええ、お願いね。", romaji: "Ee, onegai ne.", id: "Ya, silakan." },
        { speaker: "介護士 (Anda)", jp: "体温は36度5分、血圧は128の76でバッチリ安定していますよ。", romaji: "Taion wa 36-do 5-bu, ketsuatsu wa 128 no 76 de batchiri antei shite imasu yo.", id: "Suhunya 36,5°C dan tensinya 128/76, sangat stabil Ibu." }
      ]
    },
    {
      id: "sc_02", category: "adl", badge: "ADL Makan",
      title: "2. Bantuan Makan & Penanganan Tersedak (Shokuji Kaijo)",
      tip: "Basahi mulut dengan teh di awal, suapkan dari depan bawah agar dagu lansia tidak mendongak (cegah aspirasi).",
      lines: [
        { speaker: "介護士 (Anda)", jp: "鈴木さん、昼食の準備ができました。最初にお茶で口を潤しましょうね。", romaji: "Suzuki-san, chuushoku no junbi ga dekimashita. Saisho ni ocha de kuchi o uruoshimashou ne.", id: "Pak Suzuki, makan siangnya sudah siap. Mari basahi mulut dengan teh dulu ya." },
        { speaker: "介護士 (Anda)", jp: "今日のおかずは柔らかい煮魚ですよ。一口召し上がってください。", romaji: "Kyou no okazu wa yawarakai nizakana desu yo. Hitokuchi meshiagatte kudasai.", id: "Lauk hari ini ikan rebus bumbu lembut. Silakan dinikmati satu suap." },
        { speaker: "鈴木様 (Lansia)", jp: "（ゴホッ、ゴホッ！）", romaji: "(Goho, goho!)", id: "(Batuk tersedak)" },
        { speaker: "介護士 (Anda)", jp: "慌てなくて大丈夫ですよ。少し前かがみになって咳を出しましょう。背中をさすりますね。", romaji: "Awatenakute daijoubu desu yo. Sukoshi maekagami ni natte seki o dashimashou. Senaka o sasurimasu ne.", id: "Tenang tidak perlu panik. Condongkan badan sedikit ke depan dan batukkan keluar ya. Saya usap punggungnya." }
      ]
    },
    {
      id: "sc_03", category: "adl", badge: "ADL Mandi",
      title: "3. Bantuan Mandi & Cek Suhu Air (Nyuuyoku Kaijo)",
      tip: "Selalu siramkan air hangat dari ujung kaki/tangan (jauh dari jantung) terlebih dahulu sebelum masuk ke bak mandi.",
      lines: [
        { speaker: "介護士 (Anda)", jp: "高橋さん、脱衣所は暖かくしてありますよ。ゆっくり服を脱ぎましょう。", romaji: "Takahashi-san, datsuijo wa atatakaku shite arimasu yo. Yukkuri fuku o nugimashou.", id: "Ibu Takahashi, ruang gantinya sudah dihangatkan. Mari lepas pakaian perlahan." },
        { speaker: "介護士 (Anda)", jp: "足元から先にお湯をかけますね。お湯加減はいかがですか。熱くないですか。", romaji: "Ashimoto kara saki ni oyu o kakemasu ne. O-yukagen wa ikaga desu ka? Atsukunai desu ka?", id: "Saya siram air hangat dari kaki dulu ya. Bagaimana suhu airnya, tidak terlalu panas?" },
        { speaker: "高橋様 (Lansia)", jp: "ちょうどいい湯加減だわ。気持ちいいわね。", romaji: "Choudo ii yukagen da wa. Kimochi ii wa ne.", id: "Suhu airnya pas sekali. Rasanya nyaman ya." },
        { speaker: "介護士 (Anda)", jp: "よかったです。手すりを持ってゆっくり湯船に入りましょう。", romaji: "Yokatta desu. Tesuri o motte yukkuri yubune ni hairimashou.", id: "Syukurlah. Pegang handrail dan mari masuk berendam perlahan." }
      ]
    },
    {
      id: "sc_04", category: "adl", badge: "ADL Transfer & Toilet",
      title: "4. Transfer Kursi Roda & Ekskresi (Haisetsu Kaijo)",
      tip: "Cek rem kursi roda, naikkan pijakan kaki, dan jaga privasi penuh serta akses tombol nurse call.",
      lines: [
        { speaker: "山田様 (Lansia)", jp: "すみません、お手洗いに行きたいんですが。", romaji: "Sumimasen, otearai ni ikitain desu ga.", id: "Permisi, saya ingin ke toilet." },
        { speaker: "介護士 (Anda)", jp: "かしこまりました。車椅子のブレーキはかかっています。フットサポートを上げますね。", romaji: "Kashikomarimashita. Kurumaisu no bureeki wa kakatte imasu. Futtosapooto o agemasu ne.", id: "Baik. Rem kursi roda sudah terkunci. Saya naikkan pijakan kakinya ya." },
        { speaker: "介護士 (Anda)", jp: "左手で手すりを持って、少しお辞儀をするように立ち上がりましょう。せーの！", romaji: "Hidarite de tesuri o motte, sukoshi ojigi o suru you ni tachiagarimashou. See-no!", id: "Tangan kiri pegang handrail, mari berdiri sambil sedikit membungkuk ke depan. Satu, dua, tiga!" },
        { speaker: "介護士 (Anda)", jp: "ドアの外で待っていますね。終わりましたらナースコールを押してください。", romaji: "Doa no soto de matte imasu ne. Owarimashitara naasukooru o oshite kudasai.", id: "Saya menunggu di luar pintu demi privasi. Bila sudah selesai silakan tekan nurse call." }
      ]
    },
    {
      id: "sc_05", category: "adl", badge: "ADL Ganti Pakaian",
      title: "5. Bantuan Ganti Baju Pasien Hemiplegia (Dakken Chakkan)",
      tip: "Ingat rumus ujian nasional: 脱健着患 (Lepas dari sisi sehat dulu, pakai dari sisi lumpuh/sakit dulu).",
      lines: [
        { speaker: "介護士 (Anda)", jp: "木村さん、汗をかきましたので新しいパジャマに着替えましょうか。", romaji: "Kimura-san, ase o kakimashita node atarashii pajama ni kigaemashou ka?", id: "Pak Kimura, karena berkeringat mari kita ganti ke piyama bersih ya?" },
        { speaker: "介護士 (Anda)", jp: "カーテンを閉めますね。まず動く左腕（健側）から袖を脱ぎましょう。", romaji: "Kaaten o shimemasu ne. Mazu ugoku hidariude (kensoku) kara sode o nugimashou.", id: "Saya tutup tirainya ya. Pertama mari lepas lengan baju dari tangan kiri yang sehat dulu." },
        { speaker: "介護士 (Anda)", jp: "新しい服は、麻痺がある右腕（患側）からゆっくり通しますね。痛みはありませんか。", romaji: "Atarashii fuku wa, mahi ga aru migiude (kansoku) kara yukkuri tooshimasu ne. Itami wa arimasen ka?", id: "Baju barunya kita masukkan perlahan dari lengan kanan yang lemah dulu ya. Apakah ada rasa nyeri?" },
        { speaker: "木村様 (Lansia)", jp: "痛くないよ。さっぱりした、ありがとう。", romaji: "Itakunai yo. Sappari shita, arigatou.", id: "Tidak sakit kok. Rasanya segar sekarang, terima kasih." }
      ]
    },
    {
      id: "sc_06", category: "moushiokuri", badge: "Operan Pagi",
      title: "6. Moushiokuri Shift Malam ke Shift Pagi (Yakin → Nikkin)",
      tip: "Sampaikan secara berurutan: Kamar/Nama → Tidur & TTV Pagi → Sarapan & Cairan → Eliminasi → Pesan Tindak Lanjut.",
      lines: [
        { speaker: "夜勤介護士 (Anda)", jp: "おはようございます。夜勤から日勤への申し送りを始めます。203号室の佐藤様について報告します。", romaji: "Ohayou gozaimasu. Yakin kara nikkin e no moushiokuri o hajimemasu. 203-goushitsu no Satou-sama ni tsuite houkoku shimasu.", id: "Selamat pagi. Saya mulai operan shift malam ke shift pagi. Melaporkan Ibu Sato kamar 203." },
        { speaker: "夜勤介護士 (Anda)", jp: "夜間は良眠されましたが、今朝6時に37度7分の微熱がありました。血圧は136の82です。", romaji: "Yakan wa ryoumin saremashita ga, kesa roku-ji ni 37-do 7-bu no binetsu ga arimashita. Ketsuatsu wa 136 no 82 desu.", id: "Malam tidur nyenyak, namun jam 6 pagi ada demam ringan 37,7°C. Tensi 136/82." },
        { speaker: "夜勤介護士 (Anda)", jp: "朝食は主食6割、お茶200mlを摂取されました。本日の入浴は清拭に変更し、10時の再検温をお願いします。", romaji: "Choushoku wa shushoku roku-wari, ocha 200ml o sesshu saremashita. Honjitsu no nyuuyoku wa seishiki ni henkou shi, juu-ji no saiken'on o onegaishimasu.", id: "Sarapan habis 60%, minum teh 200ml. Mandi hari ini diubah ke seka badan, mohon cek ulang suhu pukul 10." },
        { speaker: "日勤リーダー", jp: "承知しました。10時に再検温して看護師へも共有します。夜勤お疲れ様でした！", romaji: "Shouchi shimashita. Juu-ji ni saiken'on shite kangoshi emo kyouyuu shimasu. Yakin otsukaresama deshita!", id: "Baik dimengerti. Pukul 10 akan diukur ulang dan diinfokan ke perawat. Terima kasih kerja kerasnya!" }
      ]
    },
    {
      id: "sc_07", category: "moushiokuri", badge: "Operan Siang",
      title: "7. Moushiokuri Shift Pagi ke Shift Sore (Nikkin → Osoban)",
      tip: "Fokuskan operan siang-sore pada aktivitas rehabilitasi, porsi makan siang, BAB siang, dan perubahan suasana hati.",
      lines: [
        { speaker: "日勤介護士 (Anda)", jp: "お疲れ様です。遅番への申し送りです。301号室の鈴木様ですが、昼食時に軽いむせが2回見られました。", romaji: "Otsukaresama desu. Osoban e no moushiokuri desu. 301-goushitsu no Suzuki-sama desu ga, chuushoku-ji ni karui muse ga ni-kai miraremashita.", id: "Terima kasih kerja kerasnya. Operan untuk shift sore: Pak Suzuki kamar 301 saat makan siang terlihat tersedak ringan 2 kali." },
        { speaker: "日勤介護士 (Anda)", jp: "発熱やSpO2の低下はありません。夕食時は必ずとろみスプーン1杯と、顎を引いた姿勢の確認をお願いします。", romaji: "Hatsunetsu ya SpO2 no teika wa arimasen. Yuushoku-ji wa kanarazu toromi supuun ippai to, ago o hiita shisei no kakunin o onegaishimasu.", id: "Tidak ada demam maupun penurunan SpO2. Saat makan malam mohon pastikan 1 sendok pengental dan postur dagu menunduk." },
        { speaker: "遅番スタッフ", jp: "分かりました。夕食時の姿勢と嚥下状態をしっかり観察します。", romaji: "Wakarimashita. Yuushoku-ji no shisei to enge joutai o shikkari kansatsu shimasu.", id: "Dimengerti. Saya akan mengamati postur dan kondisi menelannya saat makan malam." }
      ]
    },
    {
      id: "sc_08", category: "moushiokuri", badge: "Operan Malam",
      title: "8. Moushiokuri Shift Sore ke Shift Malam (Osoban → Yakin)",
      tip: "Tekankan risiko jatuh malam hari, kecemasan sebelum tidur, obat tidur, dan lansia yang belum BAB.",
      lines: [
        { speaker: "遅番介護士 (Anda)", jp: "夜勤よろしくお願いします。105号室の山田様ですが、夕方から帰宅願望が強く落ち着かないご様子でした。", romaji: "Yakin yoroshiku onegaishimasu. 105-goushitsu no Yamada-sama desu ga, yuugata kara kitaku ganbou ga tsuyoku ochitsukanai go-yousu deshita.", id: "Mohon kerja samanya untuk shift malam. Ibu Yamada kamar 105 sejak sore keinginan pulangnya kuat dan tampak gelisah." },
        { speaker: "遅番介護士 (Anda)", jp: "温かい麦茶を飲んで20時に入眠されましたが、夜間覚醒時の転倒リスクが高いため、早めの訪室をお願いします。", romaji: "Atatakai mugicha o nonde 20-ji ni nyuumin saremashita ga, yakan kakusei-ji no tentou risuku ga takai tame, hayame no houshitsu o onegaishimasu.", id: "Setelah minum teh barley hangat beliau tidur pukul 20.00, namun risiko jatuh tinggi bila bangun malam, mohon sigap kunjungi kamar." }
      ]
    },
    {
      id: "sc_09", category: "klinis", badge: "Penanganan Jatuh",
      title: "9. Penanganan Darurat Pasien Terjatuh (Tentou & Hou-Ren-Sou)",
      tip: "Jangan langsung mengangkat tubuh lansia! Cek kesadaran, perdarahan kepala, dan nyeri panggul (dugaan fraktur femur), lalu panggil perawat.",
      lines: [
        { speaker: "介護士 (Anda)", jp: "木村さん！大丈夫ですか！私の声が聞こえますか！", romaji: "Kimura-san! Daijoubu desu ka! Watashi no koe ga kikoemasu ka!", id: "Pak Kimura! Apakah Anda tidak apa-apa?! Apakah suara saya terdengar?!" },
        { speaker: "木村様 (Lansia)", jp: "ああ…トイレに行こうとして滑って…右の腰が痛い…", romaji: "Aa... toire ni ikou to shite subette... migi no koshi ga itai...", id: "Aduh... tadi mau ke toilet lalu terpeleset... pinggul kanan saya sakit..." },
        { speaker: "介護士 (Anda)", jp: "無理に動かないでくださいね。今すぐ看護師を呼びます！（内線）田中看護師、緊急です！205号室の木村様が転倒し、右股関節痛を訴えています！", romaji: "Muri ni ugokanaide kudasai ne. Ima sugu kangoshi o yobimasu! Tanaka-kangoshi, kinkyuu desu! 205-goushitsu no Kimura-sama ga tentou shi, migi kokansetsutsuu o uttaete imasu!", id: "Tolong jangan bergerak dulu ya. Saya panggil perawat sekarang! Perawat Tanaka, darurat! Pak Kimura kamar 205 terjatuh dan mengeluh nyeri sendi panggul kanan!" }
      ]
    },
    {
      id: "sc_10", category: "klinis", badge: "Pasien Menolak Makan",
      title: "10. Pendekatan saat Lansia Tidak Mau Makan / Nafsu Makan Turun",
      tip: "Jangan memaksa! Cari tahu penyebabnya (sakit gigi palsu, mual, sembelit, atau menu kurang cocok).",
      lines: [
        { speaker: "佐藤様 (Lansia)", jp: "今日はなんだか食欲がないから、ごはんはいらないわ。", romaji: "Kyou wa nandaka shokuyoku ga nai kara, gohan wa iranai wa.", id: "Hari ini rasanya tidak nafsu makan, saya tidak usah makan saja." },
        { speaker: "介護士 (Anda)", jp: "食欲がないのですね。どこかお痛みや、気持ち悪さはありませんか。入れ歯は痛くないですか。", romaji: "Shokuyoku ga nai no desu ne. Dokoka o-itami ya, kimochi warusa wa arimasen ka? Ireba wa itakunai desu ka?", id: "Sedang tidak nafsu makan ya. Apakah ada nyeri, rasa mual, atau gigi palsunya terasa sakit?" },
        { speaker: "佐藤様 (Lansia)", jp: "ううん、痛くはないけど、固い物は食べづらくて…", romaji: "Uun, itaku wa nai kedo, katai mono wa tabedzurakute...", id: "Tidak sakit sih, tapi makanan yang keras agak sulit dimakan..." },
        { speaker: "介護士 (Anda)", jp: "そうだったのですね。では、温かいお味噌汁と柔らかい果物のゼリーだけでも少し召し上がってみませんか。", romaji: "Sou datta no desu ne. Dewa, atatakai omisoshiru to yawarakai kudamono no zerii dake demo sukoshi meshiagatte mimasen ka?", id: "Begitu rupanya. Kalau begitu, maukah mencoba sedikit saja sup miso hangat dan jeli buah yang lembut?" }
      ]
    },
    {
      id: "sc_11", category: "klinis", badge: "Demensia BPSD",
      title: "11. Komunikasi Empatik Lansia Demensia (Keinginan Pulang Sore)",
      tip: "Terapkan 受容 (penerimaan) & 傾聴 (mendengar aktif). Membantah fakta hanya meningkatkan kecemasan lansia.",
      lines: [
        { speaker: "山田様 (Lansia)", jp: "もう夕方だから帰らなきゃ！子どもが家で待っているのよ！", romaji: "Mou yuugata dakara kaeranakya! Kodomo ga ie de matte iru no yo!", id: "Sudah sore saya harus pulang! Anak saya menunggu di rumah!" },
        { speaker: "介護士 (Anda)", jp: "お子さんのことが心配なのですね。いつもご家族思いで素敵ですね。", romaji: "O-kosan no koto ga shinpai nano desu ne. Itsumo go-kazoku omoi de suteki desu ne.", id: "Ibu mengkhawatirkan putra/putri Ibu ya. Ibu selalu sayang keluarga, luar biasa sekali." },
        { speaker: "介護士 (Anda)", jp: "外はもう冷えますから、こちらで温かいお茶を飲みながらお子さんのお話を聞かせていただけませんか。", romaji: "Soto wa mou hiemasu kara, kochira de atatakai ocha o nominagara o-kosan no o-hanashi o kikasete itadakemasen ka?", id: "Karena di luar sudah dingin, maukah menceritakan tentang anak Ibu kepada saya sambil minum teh hangat di sini?" }
      ]
    },
    {
      id: "sc_12", category: "klinis", badge: "Bencana Gempa",
      title: "12. Tanggap Darurat Gempa Bumi di Panti Lansia (Bousai)",
      tip: "Tenangkan lansia dengan suara tegas namun hangat, lindungi kepala dengan bantal, dan buka pintu kamar agar kusen tidak macet.",
      lines: [
        { speaker: "介護士 (Anda)", jp: "地震です！皆さん、落ち着いてください！テーブルの下に入るか、枕で頭を守ってください！", romaji: "Jishin desu! Minasan, ochitsuite kudasai! Teeburu no shita ni hairu ka, makura de atama o mamotte kudasai!", id: "Ada gempa bumi! Semuanya harap tenang! Masuklah ke kolong meja atau lindungi kepala dengan bantal!" },
        { speaker: "介護士 (Anda)", jp: "私がそばにいますから大丈夫ですよ。今ドアを開けて避難経路を確保しました。", romaji: "Watashi ga soba ni imasu kara daijoubu desu yo. Ima doa o akete hinan keiro o kakuho shimashita.", id: "Saya ada di samping Anda jadi aman. Barusan saya sudah membuka pintu untuk mengamankan jalur evakuasi." },
        { speaker: "介護士 (Anda)", jp: "揺れが収まりました。エレベーターは使わず、スタッフの誘導で安全なホールへ移動しましょう。", romaji: "Yure ga osamarimashita. Erebeetaa wa tsukawazu, sutaffu no yuudou de anzenna hooru e idou shimashou.", id: "Guncangannya sudah berhenti. Jangan gunakan lift, mari pindah ke aula aman mengikuti panduan staf." }
      ]
    },
    {
      id: "sc_13", category: "gtog", badge: "Wawancara G to G #1",
      title: "13. Wawancara Matching G to G Jepang: Perkenalan & Motivasi",
      tip: "Sebutkan latar belakang pendidikan keperawatan, alasan memilih Jepang, dan tekad lulus Kokka Shiken!",
      lines: [
        { speaker: "面接官 (HRD)", jp: "自己紹介と、日本で介護福祉士として働きたい理由を教えてください。", romaji: "Jikoshoukai to, Nihon de kaigofukushishi toshite hatarakitai riyuu o oshiete kudasai.", id: "Silakan perkenalkan diri dan jelaskan alasan ingin bekerja sebagai Kaigofukushishi di Jepang." },
        { speaker: "候補者 (Anda)", jp: "初めまして。インドネシアから参りました看護卒業生です。高齢者の尊厳と自立を支える日本の介護技術に深く感動しました。", romaji: "Hajimemashite. Indoneshia kara mairimashita kango sotsugyousei desu. Koureisha no songen to jiritsu o sasaeru Nihon no kaigo gijutsu ni fukaku kandou shimashita.", id: "Perkenalkan, saya lulusan keperawatan dari Indonesia. Saya sangat terkesan dengan teknik Kaigo Jepang yang menjunjung martabat & kemandirian lansia." },
        { speaker: "候補者 (Anda)", jp: "毎日日本語と専門知識を勉強し、必ず国家試験に合格して貴施設に長く貢献したいと考えております。", romaji: "Mainichi nihongo to senmon chishiki o benkyou shi, kanarazu kokka shiken ni goukaku shite kishisetsu ni nagaku kouken shitai to kangaete orimasu.", id: "Saya belajar bahasa Jepang dan ilmu profesi setiap hari, bertekad lulus ujian nasional, dan berkontribusi lama di fasilitas Bapak/Ibu." }
      ]
    },
    {
      id: "sc_14", category: "gtog", badge: "Wawancara G to G #2",
      title: "14. Wawancara Matching G to G: Kerja Tim & Mengatasi Kesulitan",
      tip: "Pihak panti Jepang sangat menilai kemampuan Hou-Ren-Sou, kerendahan hati bertanya, dan manajemen stres.",
      lines: [
        { speaker: "面接官 (HRD)", jp: "仕事で分からないことや失敗があったとき、どう対応しますか。", romaji: "Shigoto de wakaranai koto ya shippai ga atta toki, dou taiou shimasu ka?", id: "Saat ada hal yang tidak dimengerti atau terjadi kesalahan dalam kerja, bagaimana sikap Anda?" },
        { speaker: "候補者 (Anda)", jp: "決して隠したり一人で判断したりせず、すぐに先輩やリーダーへ報連相を行います。", romaji: "Kesshite kakushitari hitori de handan shitari sezu, sugu ni senpai ya riidaa e hourensou o okonaimasu.", id: "Saya tidak akan pernah menyembunyikan atau memutuskan sendiri, melainkan segera melakukan Hou-Ren-Sou ke senior/leader." },
        { speaker: "候補者 (Anda)", jp: "教えていただいたことはいつも手帳にメモを取り、同じミスを繰り返さないように復習します。", romaji: "Oshiete itadaita koto wa itsumo techou ni memo o tori, onaji misu o kurikaesanai you ni fukushuu shimasu.", id: "Hal yang diajarkan selalu saya catat di buku saku dan saya ulas agar tidak mengulangi kesalahan yang sama." }
      ]
    },
    {
      id: "sc_15", category: "daily", badge: "Survival Konbini",
      title: "15. Kehidupan di Jepang: Belanja & Hangatkan Bento di Konbini",
      tip: "Pahami 3 pertanyaan kilat kasir: Kartu poin (ポイントカード), Hangatkan (温めますか), dan Kantong plastik (レジ袋).",
      lines: [
        { speaker: "店員 (Kasir)", jp: "いらっしゃいませ。お弁当は温めますか。レジ袋はご利用ですか。", romaji: "Irasshaimase. Obentou wa atatamemasu ka? Rejibukuro wa go-riyou desu ka?", id: "Selamat datang. Bentonya mau dihangatkan? Apakah perlu kantong plastik?" },
        { speaker: "あなた (Anda)", jp: "はい、温めをお願いします。マイバッグがあるので袋は大丈夫です。交通系ICカードで払います。", romaji: "Hai, atatame o onegaishimasu. Maibaggu ga aru node fukuro wa daijoubu desu. Koutsuukei IC kaado de haraimasu.", id: "Ya, tolong dihangatkan. Saya bawa tas sendiri jadi tidak perlu plastik. Saya bayar dengan kartu IC transportasi." }
      ]
    },
    {
      id: "sc_16", category: "daily", badge: "Survival Halal & Klinik",
      title: "16. Kehidupan di Jepang: Menanyakan Komposisi Makanan Halal",
      tip: "Gunakan kalimat sopan menyebut alasan agama agar pelayan restoran memeriksa kaldu & bahan di dapur.",
      lines: [
        { speaker: "あなた (Anda)", jp: "すみません、宗教の理由で豚肉とお酒が食べられません。このうどんのスープに豚肉エキスは入っていますか。", romaji: "Sumimasen, shuukyou no riyuu de butaniku to osake ga taberaremasen. Kono udon no suupu ni butaniku ekisu wa haitte imasu ka?", id: "Permisi, karena alasan agama saya tidak bisa mengonsumsi babi dan alkohol. Apakah kuah udon ini mengandung ekstrak babi?" },
        { speaker: "店員 (Pelayan)", jp: "こちらは昆布と鰹節の出汁だけですので、豚肉は一切入っておりませんよ。", romaji: "Kochira wa konbu to katsuobushi no dashi dake desu node, butaniku wa issai haitte orimasen yo.", id: "Kuah ini hanya dari kaldu rumput laut konbu dan ikan cakalang katsuobushi, sama sekali tidak mengandung babi." },
        { speaker: "あなた (Anda)", jp: "安心しました！では、そのうどんを一つお願いします。", romaji: "Anshin shimashita! Dewa, sono udon o hitotsu onegaishimasu.", id: "Saya lega mendengarnya! Kalau begitu saya pesan satu udon tersebut." }
      ]
    }
  ],

  // 4 Cerita Pendek Bertingkat dengan Furigana untuk Karaoke Reading & Shadowing
  shortStories: [
    {
      id: "st_01", level: "N5 Dasar", title_jp: "私の90分の習慣", title_id: "Kebiasaan 90 Menit Saya",
      sentences: [
        { jp: "私はインドネシアの看護師です。", ruby: "<ruby>私<rt>わたし</rt></ruby>はインドネシアの<ruby>看護師<rt>かんごし</rt></ruby>です。", romaji: "Watashi wa Indoneshia no kangoshi desu.", id: "Saya adalah perawat dari Indonesia." },
        { jp: "日本で介護福祉士として働くために、毎日90分勉強しています。", ruby: "<ruby>日本<rt>にほん</rt></ruby>で<ruby>介護福祉士<rt>かいごふくしし</rt></ruby>として<ruby>働<rt>はたら</rt></ruby>くために、<ruby>毎日<rt>まいにち</rt></ruby>90<ruby>分勉強<rt>ぷんべんきょう</rt></ruby>しています。", romaji: "Nihon de kaigofukushishi toshite hataraku tame ni, mainichi 90-pun benkyou shite imasu.", id: "Demi bekerja sebagai Kaigofukushishi di Jepang, setiap hari saya belajar 90 menit." },
        { jp: "朝はフラッシュカードで単語を覚えて、夜は声を出してシャドーイングをします。", ruby: "<ruby>朝<rt>あさ</rt></ruby>はフラッシュカードで<ruby>単語<rt>たんご</rt></ruby>を<ruby>覚<rt>おぼ</rt></ruby>えて、<ruby>夜<rt>よる</rt></ruby>は<ruby>声<rt>こえ</rt></ruby>を<ruby>出<rt>だ</rt></ruby>してシャドーイングをします。", romaji: "Asa wa furasshukaado de tango o oboete, yoru wa koe o dashite shadooingu o shimasu.", id: "Pagi hari menghafal kosakata dengan flashcard, malam hari bersuara lantang melakukan shadowing." },
        { jp: "少しずつ日本語が話せるようになって、毎日がとても楽しいです。", ruby: "<ruby>少<rt>すこ</rt></ruby>しずつ<ruby>日本語<rt>にほんご</rt></ruby>が<ruby>話<rt>はな</rt></ruby>せるようになって、<ruby>毎日<rt>まいにち</rt></ruby>がとても<ruby>楽<rt>たの</rt></ruby>しいです。", romaji: "Sukoshizutsu nihongo ga hanaseru you ni natte, mainichi ga totemo tanoshii desu.", id: "Sedikit demi sedikit menjadi bisa bicara bahasa Jepang, setiap hari terasa menyenangkan." }
      ]
    },
    {
      id: "st_02", level: "N4 Panti Lansia", title_jp: "佐藤さんの温かいお茶", title_id: "Teh Hangat Nenek Sato",
      sentences: [
        { jp: "203号室の佐藤さんは85歳で、少し耳が遠いです。", ruby: "203<ruby>号室<rt>ごうしつ</rt></ruby>の<ruby>佐藤<rt>さとう</rt></ruby>さんは85<ruby>歳<rt>さい</rt></ruby>で、<ruby>少<rt>すこ</rt></ruby>し<ruby>耳<rt>みみ</rt></ruby>が<ruby>遠<rt>とお</rt></ruby>いです。", romaji: "203-goushitsu no Satou-san wa 85-sai de, sukoshi mimi ga tooi desu.", id: "Nenek Sato di kamar 203 berusia 85 tahun dan pendengarannya agak berkurang." },
        { jp: "私はいつも佐藤さんの目線に合わせて、ゆっくりはっきり話します。", ruby: "<ruby>私<rt>わたし</rt></ruby>はいつも<ruby>佐藤<rt>さとう</rt></ruby>さんの<ruby>目線<rt>めせん</rt></ruby>に<ruby>合<rt>あ</rt></ruby>わせて、ゆっくりはっきり<ruby>話<rt>はな</rt></ruby>します。", romaji: "Watashi wa itsumo Satou-san no mesen ni awasete, yukkuri hakkiri hanashimasu.", id: "Saya selalu berbicara perlahan dan jelas sejajar dengan pandangan mata Nenek Sato." },
        { jp: "昨日、温かい緑茶を出しながら昔の家族の思い出を傾聴しました。", ruby: "<ruby>昨日<rt>きのう</rt></ruby>、<ruby>温<rt>あたた</rt></ruby>かい<ruby>緑茶<rt>りょくちゃ</rt></ruby>を<ruby>出<rt>だ</rt></ruby>しながら<ruby>昔<rt>むかし</rt></ruby>の<ruby>家族<rt>かぞく</rt></ruby>の<ruby>思<rt>おも</rt></ruby>い<ruby>出<rt>で</rt></ruby>を<ruby>傾聴<rt>けいちょう</rt></ruby>しました。", romaji: "Kinou, atatakai ryokucha o dashinagara mukashi no kazoku no omoide o keichou shimashita.", id: "Kemarin sambil menyajikan teh hijau hangat, saya mendengarkan kenangan masa lalu keluarganya." },
        { jp: "佐藤さんが笑顔で「ありがとう」とおっしゃって、私の心も温かくなりました。", ruby: "<ruby>佐藤<rt>さとう</rt></ruby>さんが<ruby>笑顔<rt>えがお</rt></ruby>で「ありがとう」とおっしゃって、<ruby>私<rt>わたし</rt></ruby>の<ruby>心<rt>こころ</rt></ruby>も<ruby>温<rt>あたた</rt></ruby>かくなりました。", romaji: "Satou-san ga egao de 'Arigatou' to osshatte, watashi no kokoro mo atatakaku narimashita.", id: "Nenek Sato tersenyum berkata 'Terima kasih', membuat hati saya pun ikut hangat." }
      ]
    },
    {
      id: "st_03", level: "N4 Klinis", title_jp: "冬の脱水予防", title_id: "Pencegahan Dehidrasi Musim Dingin",
      sentences: [
        { jp: "日本の冬は空気が乾燥し、高齢者は喉の渇きを感じにくくなります。", ruby: "<ruby>日本<rt>にほん</rt></ruby>の<ruby>冬<rt>ふゆ</rt></ruby>は<ruby>空気<rt>くうき</rt></ruby>が<ruby>乾燥<rt>かんそう</rt></ruby>し、<ruby>高齢者<rt>こうれいしゃ</rt></ruby>は<ruby>喉<rt>のど</rt></ruby>の<ruby>渇<rt>かわ</rt></ruby>きを<ruby>感<rt>かん</rt></ruby>じにくくなります。", romaji: "Nihon no fuyu wa kuuki ga kansou shi, koureisha wa nodo no kawaki o kanjinikuku narimasu.", id: "Musim dingin Jepang udaranya kering, dan lansia menjadi sulit merasakan rasa haus." },
        { jp: "今朝、鈴木さんの唇が乾いていて、尿の色も濃くなっていました。", ruby: "<ruby>今朝<rt>けさ</rt></ruby>、<ruby>鈴木<rt>すずき</rt></ruby>さんの<ruby>唇<rt>くちびる</rt></ruby>が<ruby>乾<rt>かわ</rt></ruby>いていて、<ruby>尿<rt>にょう</rt></ruby>の<ruby>色<rt>いろ</rt></ruby>も<ruby>濃<rt>こ</rt></ruby>くなっていました。", romaji: "Kesa, Suzuki-san no kuchibiru ga kawaite ite, nyou no iro mo koku natte imashita.", id: "Tadi pagi bibir Kakek Suzuki kering dan warna urinenya juga tampak pekat." },
        { jp: "すぐに看護師へ報告し、好きな温かい麦茶とゼリーをこまめに勧めました。", ruby: "すぐに<ruby>看護師<rt>かんごし</rt></ruby>へ<ruby>報告<rt>ほうこく</rt></ruby>し、<ruby>好<rt>す</rt></ruby>きな<ruby>温<rt>あたた</rt></ruby>かい<ruby>麦茶<rt>むぎちゃ</rt></ruby>とゼリーをこまめに<ruby>勧<rt>すす</rt></ruby>めました。", romaji: "Sugu ni kangoshi e houkoku shi, sukina atatakai mugicha to zerii o komame ni susumemashita.", id: "Saya segera melapor ke perawat dan sering menawarkan teh barley hangat serta jeli kesukaannya." },
        { jp: "水分摂取量を介護記録に正確に書いて、チーム全員で共有しました。", ruby: "<ruby>水分摂取量<rt>すいぶんせっしゅりょう</rt></ruby>を<ruby>介護記録<rt>かいごきろく</rt></ruby>に<ruby>正確<rt>せいかく</rt></ruby>に<ruby>書<rt>か</rt></ruby>いて、チーム<ruby>全員<rt>ぜんいん</rt></ruby>で<ruby>共有<rt>きょうゆう</rt></ruby>しました。", romaji: "Suibun sesshuryou o kaigo kiroku ni seikaku ni kaite, chiimu zen'in de kyouyuu shimashita.", id: "Jumlah asupan cairan saya tulis akurat di catatan kaigo dan dibagikan ke seluruh tim." }
      ]
    },
    {
      id: "st_04", level: "N3 Kokka Shiken", title_jp: "尊厳と自立支援", title_id: "Martabat & Dukungan Kemandirian",
      sentences: [
        { jp: "日本の介護で最も大切な基本は、利用者の尊厳の保持と自立支援です。", ruby: "<ruby>日本<rt>にほん</rt></ruby>の<ruby>介護<rt>かいご</rt></ruby>で<ruby>最<rt>もっと</rt></ruby>も<ruby>大切<rt>たいせつ</rt></ruby>な<ruby>基本<rt>きほん</rt></ruby>は、<ruby>利用者<rt>りようしゃ</rt></ruby>の<ruby>尊厳<rt>そんげん</rt></ruby>の<ruby>保持<rt>ほじ</rt></ruby>と<ruby>自立支援<rt>じりつしえん</rt></ruby>です。", romaji: "Nihon no kaigo de mottomo taisetsuna kihon wa, riyousha no songen no hoji to jiritsu shien desu.", id: "Prinsip paling mendasar dalam Kaigo Jepang adalah menjaga martabat lansia dan mendukung kemandirian." },
        { jp: "すべてを介護士が代わりにやるのではなく、残っている能力を活かします。", ruby: "すべてを<ruby>介護士<rt>かいごし</rt></ruby>が<ruby>代<rt>か</rt></ruby>わりにやるのではなく、<ruby>残<rt>のこ</rt></ruby>っている<ruby>能力<rt>のうりょく</rt></ruby>を<ruby>活<rt>い</rt></ruby>かします。", romaji: "Subete o kaigoshi ga kawari ni yaru no dewa naku, nokotte iru nouryoku o ikashimasu.", id: "Bukan diambil alih semuanya oleh careworker, melainkan memberdayakan kemampuan yang masih tersisa." },
        { jp: "自分でできることが増えると、高齢者も自信を持って笑顔になります。", ruby: "<ruby>自分<rt>じぶん</rt></ruby>でできることが<ruby>増<rt>ふ</rt></ruby>えると、<ruby>高齢者<rt>こうれいしゃ</rt></ruby>も<ruby>自信<rt>じしん</rt></ruby>を<ruby>持<rt>も</rt></ruby>って<ruby>笑顔<rt>えがお</rt></ruby>になります。", romaji: "Jibun de dekiru koto ga fueru to, koureisha mo jishin o motte egao ni narimasu.", id: "Ketika hal yang bisa dilakukan sendiri bertambah, lansia pun percaya diri dan tersenyum." },
        { jp: "私はこれからも専門知識を磨き、信頼される介護福祉士を目指します。", ruby: "<ruby>私<rt>わたし</rt></ruby>はこれからも<ruby>専門知識<rt>せんもんちしき</rt></ruby>を<ruby>磨<rt>みが</rt></ruby>き、<ruby>信頼<rt>しんらい</rt></ruby>される<ruby>介護福祉士<rt>かいごふくしし</rt></ruby>を<ruby>目指<rt>めざ</rt></ruby>します。", romaji: "Watashi wa korekara mo senmon chishiki o migaki, shinrai sareru kaigofukushishi o mezashimasu.", id: "Mulai sekarang pun saya akan terus mengasah ilmu profesi demi menjadi Kaigofukushishi yang dipercaya." }
      ]
    }
  ]
};
