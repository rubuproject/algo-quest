/* ============================================================
   ALGO QUEST — DATA (sprites, materials, quests, bosses, config)
   ============================================================ */
window.AQ_DATA = (function () {

  const SPRITES = {
    heroIdle: {
      palette: { K: '#3f2a18', S: '#f6c99a', W: '#ffffff', E: '#1e293b', B: '#2563eb', b: '#1d4ed8', Y: '#facc15', G: '#7c4a21', R: '#ef4444' },
      frames: [
        [
          '....KKKK....',
          '...KKKKKK...',
          '..KKSSSSKK..',
          '..KSSSSSSK..',
          '..KSESSSESK.',
          '..KSSSSSSK..',
          '...SKKKKS...',
          '..RBBBBBBR..',
          '.RRBYYYYBRR.',
          '.RRBYYYYBRR.',
          '..bBBBBBBb..',
          '..bB....Bb..',
          '..bB....Bb..',
          '..GG....GG..'
        ],
        [
          '....KKKK....',
          '...KKKKKK...',
          '..KKSSSSKK..',
          '..KSSSSSSK..',
          '..KSEESSSK..',
          '..KSSSSSSK..',
          '...SKKKKS...',
          '..RBBBBBBR..',
          '.RRBYYYYBRR.',
          '.RRBYYYYBRR.',
          '..bBBBBBBb..',
          '..bB....Bb..',
          '..bB....Bb..',
          '..GG....GG..'
        ]
      ]
    },
    heroAlt: {
      palette: { K: '#4c1d95', S: '#f6c99a', W: '#ffffff', E: '#1e293b', B: '#7c3aed', b: '#5b21b6', Y: '#facc15', G: '#7c4a21', R: '#ec4899' },
      frames: [[
        '....KKKK....', '...KKKKKK...', '..KKSSSSKK..', '..KSSSSSSK..', '..KSESSSESK.',
        '..KSSSSSSK..', '...SKKKKS...', '..RBBBBBBR..', '.RRBYYYYBRR.', '.RRBYYYYBRR.',
        '..bBBBBBBb..', '..bB....Bb..', '..bB....Bb..', '..GG....GG..'
      ]]
    },
    heroBlue: {
      palette: { K: '#0f172a', S: '#f6c99a', W: '#ffffff', E: '#1e293b', B: '#38bdf8', b: '#0284c7', Y: '#facc15', G: '#7c4a21', R: '#22c55e' },
      frames: [[
        '....KKKK....', '...KKKKKK...', '..KKSSSSKK..', '..KSSSSSSK..', '..KSESSSESK.',
        '..KSSSSSSK..', '...SKKKKS...', '..RBBBBBBR..', '.RRBYYYYBRR.', '.RRBYYYYBRR.',
        '..bBBBBBBb..', '..bB....Bb..', '..bB....Bb..', '..GG....GG..'
      ]]
    },
    slime: {
      palette: { G: '#22c55e', g: '#16a34a', W: '#ffffff', E: '#14532d', D: '#86efac' },
      frames: [[
        '............', '....GGGG....', '..GGGGGGGG..', '.GGgGGGGgGG.',
        'GGGGGGGGGGGG', 'GGWEGGGGEWGG', 'GGGGGGGGGGGG', 'GGGGDDDDGGGG',
        'GGGGGGGGGGGG', '.gggggggggg.', '..gg....gg..', '............'
      ]]
    },
    goblin: {
      palette: { G: '#4ade80', g: '#16a34a', E: '#dc2626', W: '#ffffff', D: '#14532d', B: '#78350f' },
      frames: [[
        '..g......g..', '..gG....Gg..', '...GGGGGG...', '..GGGGGGGG..',
        '.GGWEGGEWGG.', '.GGGGGGGGGG.', '..GGDDDDGG..', '...GGGGGG...',
        '..BGGGGGGBB.', '.BGGGGGGBBB.', '..ggg..ggg..', '..gg....gg..'
      ]]
    },
    guardian: {
      palette: { S: '#94a3b8', s: '#475569', W: '#ffffff', E: '#38bdf8', G: '#facc15', D: '#1e293b' },
      frames: [[
        '...SSSSSS...', '..SSSSSSSS..', '.SSsSSSSsSS.', '.SSSSSSSSSS.',
        '.SWEsSSsEWS.', '.SSSSSSSSSS.', '..SSGGGGSS..', '.sSSSSSSSSs.',
        'sSSSSSSSSSSs', 'sSSSSSSSSSSs', '..ss....ss..', '..DD....DD..'
      ]]
    },
    sorcerer: {
      palette: { P: '#8b5cf6', p: '#6d28d9', W: '#ffffff', E: '#facc15', D: '#4c1d95', S: '#f6c99a' },
      frames: [[
        '.....PP.....', '....PPPP....', '...PPPPPP...', '..ppPPPPpp..',
        '..pSWPPWSp..', '..ppPPPPpp..', '...pSSSSp...', '..pPPPPPPp..',
        '.pPPPEEPPPPp', '.pPPPPPPPPp.', '..pPPPPPPp..', '...DD..DD...'
      ]]
    },
    dragon: {
      palette: { R: '#ef4444', r: '#b91c1c', O: '#f97316', W: '#ffffff', E: '#facc15', D: '#7f1d1d' },
      frames: [[
        '..R......R..', '..RR....RR..', '...RRRRRR...', '..RRRRRRRR..',
        '.RRWEGGEWWRR', '.RRRRRRRRRR.', '..RROOOORR..', '.RRRRRRRRRR.',
        'RRRRRRRRRRRR', 'rRRRRRRRRRRr', '..rr....rr..', '..DD....DD..'
      ]]
    },
    king: {
      palette: { Y: '#facc15', y: '#ca8a04', W: '#ffffff', E: '#dc2626', P: '#7c3aed', R: '#ef4444', D: '#854d0e' },
      frames: [[
        '..Y..Y..Y...', '.YYYYYYYYY..', '.YyYyYyYyY..', '..WWWWWWW...',
        '..WEPWWPEWW.', '..WWWWWWW...', '...PPYPP....', '..PPYYYPP...',
        '.PPPPPPPPP..', '.PPPPPPPPP..',         '..yPPPPPyy..', '..DD....DD..'
      ]]
    },
    castle: {
      palette: { S: '#94a3b8', s: '#64748b', D: '#475569', W: '#facc15', B: '#1e293b' },
      frames: [[
        '....S....S....', '...SSS..SSS...', '...SSS..SSS...', '..SSSSSSSSSS..',
        '.SSsSSSSSSsSS.', '.SSsSSSSSSsSS.', '.SSsSSBBSSsSS.', '.SSsSSBBSSsSS.',
        '.SSssssssssSS.', '.SSSSSSSSSSSS.', '.SSSSSSSSSSSS.', '..DDDDDDDDDD..'
      ]]
    },
    village: {
      palette: { W: '#fef08a', R: '#b91c1c', G: '#16a34a', D: '#854d0e', B: '#38bdf8' },
      frames: [[
        '.....RR.....', '....RRRR....', '...RRRRRR...', '..RRRRRRRR..',
        '.DDDDDDDDDD.', '.DWWDDDDWWD.', '.DWWDDDDWWD.', '.DDDDDDDDDD.',
        '.GGDDDDDDGG.', 'GGGGGGGGGGGG', '..GG....GG..', '............'
      ]]
    },
    forest: {
      palette: { G: '#16a34a', g: '#14532d', D: '#78350f', B: '#22c55e' },
      frames: [[
        '.....g......', '....ggg.....', '...ggBgg....', '..gBBBBBg...',
        '.gBBBBBBBg..', '..gBBBBBg...', '...gBBBg....', '....gDg.....',
        '.....D......', '.....D......', '...DDDDD....', '............'
      ]]
    },
    desert: {
      palette: { Y: '#facc15', y: '#ca8a04', O: '#f59e0b', D: '#78350f' },
      frames: [[
        '....yy......', '...yYYy.....', '..yYYYYy....', '..YYYYYY....',
        '...yYYy.....', '...yDDy.....', '...yDDy.....', '..DDDDDD....',
        '.DDDDDDDD...', 'DDDDDDDDDD..', 'yyyyyyyyyy..', '............'
      ]]
    },
    mountain: {
      palette: { S: '#e2e8f0', s: '#94a3b8', D: '#475569', W: '#ffffff', B: '#38bdf8' },
      frames: [[
        '......S.....', '.....SSS....', '....SSWSS...', '...SSWWWSS..',
        '..SSWWWWWSS.', '.SSsWWWWWsSS',         'SSssWWWWssSS', 'ssssssssssss',
        '..ssssssss..', '...ssddss...', '..dd....dd..', '............'
      ]]
    },
    chest: {
      palette: { B: '#78350f', b: '#92400e', Y: '#facc15', D: '#451a03' },
      frames: [[
        '............', '.BBBBBBBBBB.', '.BYYYYYYYYB.', '.BBBBBBBBBB.',
        '.BBBBYYBBBB.', '.BBBBYYBBBB.', '.BBBBBBBBBB.', '.BBBBBBBBBB.',
        '.BBBBBBBBBB.', '.BBYBBBBYBB.', '.BBBBBBBBBB.', '..DDDDDDDD..'
      ]]
    },
    trophy: {
      palette: { Y: '#facc15', y: '#ca8a04', W: '#fff7e6', D: '#854d0e' },
      frames: [[
        '.YYYYYYYYYY.', 'YYWYYYYYYWYY', 'YYYYYYYYYYYY', '.YYYYYYYYYY.',
        '..YYYYYYYY..', '...YYYYYY...', '....YYYY....', '.....YY.....',
        '.....YY.....', '....YYYY....', '...YYYYYY...', '..DDDDDDDD..'
      ]]
    },
    potion: {
      palette: { R: '#ef4444', W: '#ffffff', G: '#94a3b8', D: '#7f1d1d' },
      frames: [[
        '....GGGG....', '....G..G....', '....GGGG....', '...GGWWGG...',
        '..GGRRRRGG..', '..GRRRRRRG..', '..GRRRRRRG..', '..GRWRRRRG..',
        '..GRRRRRRG..', '..GGRRRRGG..', '...GGGGGG...', '....DDDD....'
      ]]
    }
  };

  const LEVELS = [
    { level: 1, title: 'Beginner', min: 0 },
    { level: 2, title: 'Logic Explorer', min: 300 },
    { level: 3, title: 'Algorithm Apprentice', min: 700 },
    { level: 4, title: 'Flowchart Master', min: 1200 },
    { level: 5, title: 'Code Adventurer', min: 1800 },
    { level: 6, title: 'Algorithm Hero', min: 2500 }
  ];

  const ACHIEVEMENTS = [
    { id: 'first_step', name: 'First Step', icon: '🥾', desc: 'Selesaikan materi pertama di Algorithm Village.' },
    { id: 'logic_master', name: 'Logic Master', icon: '🧠', desc: 'Kuasai seluruh materi Logic Forest.' },
    { id: 'flowchart_explorer', name: 'Flowchart Explorer', icon: '🔷', desc: 'Selesaikan Flowchart Castle.' },
    { id: 'loop_survivor', name: 'Loop Survivor', icon: '🌀', desc: 'Selamatkan diri dari Loop Mountain.' },
    { id: 'boss_slayer', name: 'Boss Slayer', icon: '⚔️', desc: 'Kalahkan 3 bos sekaligus.' },
    { id: 'algorithm_legend', name: 'Algorithm Legend', icon: '👑', desc: 'Selesaikan seluruh ALGO QUEST.' }
  ];

  const SHOP = [
    { id: 'hat_red', name: 'Topeng Merah', icon: '🎩', price: 80, slot: 'hat', color: '#ef4444' },
    { id: 'hat_blue', name: 'Topi Biru', icon: '🧢', price: 100, slot: 'hat', color: '#38bdf8' },
    { id: 'hat_gold', name: 'Mahkota Emas', icon: '👑', price: 250, slot: 'hat', color: '#facc15' },
    { id: 'outfit_green', name: 'Jubah Hutan', icon: '🥋', price: 120, slot: 'outfit', color: '#16a34a' },
    { id: 'outfit_purple', name: 'Jubah Sihir', icon: '🧥', price: 160, slot: 'outfit', color: '#8b5cf6' },
    { id: 'pet_slime', name: 'Slime Peliharaan', icon: '🟢', price: 200, slot: 'pet', color: '#22c55e' }
  ];

  const AVATARS = ['heroIdle', 'heroAlt', 'heroBlue'];
  const COLORS = ['#facc15', '#38bdf8', '#16a34a', '#8b5cf6', '#ef4444', '#f472b6'];

  const STAGES = [
    {
      id: 1,
      name: 'Algorithm Village',
      indo: 'Desa Algoritma',
      art: 'village',
      color: '#22c55e',
      desc: 'Desa kecil tempat segalanya dimulai. Pelajari langkah-langkah yang teratur untuk memecahkan masalah.',
      difficulty: 1,
      story: {
        sprite: 'village',
        text: 'Seorang penjaga desa kehilangan jalan menuju kastil. Ia panic dan berlari ke sana ke mari. "Tenang," kata si bijak, "jika kamu tahu LANGKAH yang benar dan URUTANNYA, kamu pasti sampai juga." Bantulah penjaga itu menyusun langkahnya dengan tepat!'
      },
      material: [
        { type: 'text', title: 'Apa Itu Algoritma?', body: 'Algoritma adalah <b>deretan langkah yang jelas dan berurutan</b> untuk menyelesaikan sebuah masalah. Bayangkan resep masakan: kalau langkahnya diikuti dengan benar, hasilnya enak. Kalau diacak, bisa gagal.' },
        { type: 'list', title: 'Karakteristik Algoritma', items: [
          '<b>Finite</b> — harus berakhir, tidak berhenti di tengah jalan.',
          '<b>Jelas</b> — setiap langkah punya arti tunggal, tidak ambigu.',
          '<b>Urutan</b> — langkah punya ketertiban yang logis.',
          '<b>Input & Output</b> — menerima sesuatu dan menghasilkan sesuatu.'
        ] },
        { type: 'text', title: 'Contoh Sehari-hari', body: 'Langkah membuat teh hangat: (1) Didihkan air, (2) Siapkan cangkir, (3) Masukkan teh, (4) Tuang air panas, (5) Diamkan 3 menit, (6) Sajikan. Perhatikan: langkah 3 tidak boleh terjadi sebelum langkah 1 selesai.' },
        { type: 'code', title: 'Algoritma Tulisan', code: 'ALGORITMA BuatTeh\nINPUT  : air, teh, cangkir\nOUTPUT : teh hangat\n\n1. Didihkan air\n2. Letakkan teh ke cangkir\n3. Tuang air ke cangkir\n4. Tunggu 3 menit\n5. Sajikan' },
        { type: 'tip', text: '<b>Tips Petualang:</b> Sebelum menulis kode, tulis dulu langkahnya dengan bahasa manusia. Ini disebut berpikir algoritmik.' }
      ],
      simulation: {
        type: 'sequence',
        title: 'Simulasi: Susun Langkah Si Penjaga',
        intro: 'Seret langkah-langkah di bawah ke kotak urutan yang benar agar penjaga sampai ke kastil!',
        items: ['Buka pintu gerbang desa', 'Berjalan mengikuti jalan utama', 'Belok kiri di pohon besar', 'Masuki pintu kastil'],
        correct: [0, 1, 2, 3],
        success: 'Pass! Urutannya tepat. Penjaga berhasil tiba di kastil!'
      },
      quests: [
        { type: 'mcq', q: 'Apa yang dimaksud dengan algoritma?', options: ['Deretan langkah berurutan untuk menyelesaikan masalah', 'Jenis bahasa pemrograman', 'Sebuah tombol di keyboard', 'Gambar dalam komputer'], answer: 0, hint: 'Pikirkan tentang resep masakan yang diikuti langkah demi langkah.' },
        { type: 'tf', q: 'Algoritma boleh berlangsung selama-lamanya tanpa berhenti.', answer: false, hint: 'Karakteristik algoritma yang pertama adalah finite, artinya harus berakhir.' },
        { type: 'order', q: 'Susun urutan langkah mencuci tangan yang benar!', items: ['Bilas dengan air bersih', 'Basahi tangan', 'Gosok dengan sabun', 'Keringkan dengan handuk'], answer: [1, 2, 0, 3], hint: 'Mulai dari tangan basah, lalu sabun, bilas, baru keringkan.' },
        { type: 'mcq', q: 'Manakah yang BUKAN karakteristik algoritma?', options: ['Memiliki akhir yang jelas', 'Setiap langkah mudah dipahami', 'Langkahnya tidak berurutan', 'Menghasilkan keluaran'], answer: 2, hint: 'Algoritma harus memiliki urutan yang logis, tidak boleh kacau.' }
      ],
      boss: {
        name: 'Algorithm Slime',
        sprite: 'slime',
        intro: 'Slimy menghalangi jalanmu! Ia hanya bisa dikalahkan jika kamu menyusun logika dengan benar.',
        questions: [
          { q: 'Algoritma harus memiliki sifat "finite". Apa artinya?', options: ['Berhenti setelah langkah tertentu', 'Bisa diulang selamanya', 'Tidak punya input', 'Selalu menggunakan angka'], answer: 0, hint: 'Finite berarti berujung / ada akhirnya.' },
          { q: 'Urutan yang benar dari algoritma membuat nasi adalah...', options: ['Masak → Cuci beras → Ambil beras', 'Ambil beras → Cuci beras → Masak', 'Cuci beras → Ambil beras → Masak', 'Masak → Ambil beras → Cuci beras'], answer: 1, hint: 'Ambil dulu bahannya, baru dicuci, lalu dimasak.' },
          { q: 'Langkah algoritma yang kabur dan punya dua arti disebut...', options: ['Jelas', 'Ambigu', 'Finite', 'Input'], answer: 1, hint: 'Kata "kabur" dan "dua arti" mengarah pada lawan kata dari jelas.' }
        ]
      }
    },
    {
      id: 2,
      name: 'Logic Forest',
      indo: 'Hutan Logika',
      art: 'forest',
      color: '#16a34a',
      desc: 'Hutan penuh teka-teki. Kuasai perbandingan, operator logika, dan percabangan sederhana.',
      difficulty: 1,
      story: {
        sprite: 'goblin',
        text: 'Di tengah hutan, seekor Goblin penjaga bertanya: "Hanya aku yang boleh lewat jika kamu menjawab TEKA-TEKIKU dengan logika yang tepat!" Gerbang hutan pun terbuka hanya bagi mereka yang bisa membedakan benar dan salah.'
      },
      material: [
        { type: 'text', title: 'Logika Dasar', body: 'Logika adalah cara berpikir untuk menentukan suatu pernyataan <b>benar (true)</b> atau <b>salah (false)</b>. Komputer hanya mengerti dua keadaan ini.' },
        { type: 'list', title: 'Operator Perbandingan', items: [
          '<b>==</b> sama dengan &nbsp; <b>!=</b> tidak sama dengan',
          '<b>></b> lebih besar &nbsp; <b><</b> lebih kecil',
          '<b>>=</b> lebih besar atau sama &nbsp; <b><=</b> lebih kecil atau sama'
        ] },
        { type: 'list', title: 'Operator Logika', items: [
          '<b>AND</b> — benar jika <em>keduanya</em> benar.',
          '<b>OR</b> — benar jika <em>minimal salah satu</em> benar.',
          '<b>NOT</b> — membalik nilai: benar jadi salah, salah jadi benar.'
        ] },
        { type: 'code', title: 'Contoh Percabangan', code: 'JIKA umur >= 17 DAN punya_kartu == benar\n    MULAI\n        Tampilkan "Boleh masuk"\n    SELESAI\nLAINNYA\n    Tampilkan "Maaf, tidak boleh"' },
        { type: 'tip', text: '<b>Tips:</b> AND itu seperti gerbang yang butuh <b>dua kunci</b>. OR cukup <b>satu kunci</b>. NOT membalik kunci.' }
      ],
      simulation: {
        type: 'logic',
        title: 'Simulasi: Gerbang Logika Goblin',
        intro: 'Pilih operator logika yang paling tepat untuk setiap kondisi. Goblin akan membuka gerbang jika semua jawabanmu benar!',
        cases: [
          { q: 'Umur 20 DAN punya tiket. Hasilnya?', options: [{ label: 'Benar (AND)', correct: true, explain: 'Kedua kondisi benar, maka AND menghasilkan benar.' }, { label: 'Salah (AND)', correct: false, explain: 'AND hanya salah jika salah satu kondisi salah.' }, { label: 'Tergantung cuaca', correct: false, explain: 'Logika tidak bergantung cuaca.' }] },
          { q: 'Hujan ATAU cerah. Jika hujan = salah, cerah = benar. Hasilnya?', options: [{ label: 'Benar (OR)', correct: true, explain: 'OR cukup satu kondisi benar.' }, { label: 'Salah (OR)', correct: false, explain: 'Salah hanya jika keduanya salah.' }, { label: 'Tidak bisa ditentukan', correct: false, explain: 'OR selalu bisa ditentukan dari dua nilai.' }] },
          { q: 'NOT (Nilai = benar). Hasilnya?', options: [{ label: 'Salah', correct: true, explain: 'NOT membalik benar menjadi salah.' }, { label: 'Benar', correct: false, explain: 'NOT selalu membalik nilai.' }, { label: 'Sama seperti sebelumnya', correct: false, explain: 'NOT mengubah nilai.' }] }
        ],
        success: 'Gerbang terbuka! Goblin mengangguk hormat pada logikamu.'
      },
      quests: [
        { type: 'mcq', q: 'Hasil dari 5 > 3 adalah ...', options: ['Benar', 'Salah', '5', '3'], answer: 0, hint: '5 lebih besar dari 3, jadi pernyataan itu benar.' },
        { type: 'mcq', q: 'Kapan ekspresi A AND B bernilai benar?', options: ['Jika A benar dan B benar', 'Jika A atau B benar', 'Jika keduanya salah', 'Selalu benar'], answer: 0, hint: 'AND butuh keduanya benar.' },
        { type: 'tf', q: 'NOT (salah) = benar.', answer: true, hint: 'NOT membalik nilai.' },
        { type: 'mcq', q: 'Umur >= 17 berarti ...', options: ['Lebih dari 17 saja', '17 atau lebih', 'Kurang dari 17', 'Sama dengan 17 saja'], answer: 1, hint: 'Simbol ≥ berarti lebih besar ATAU sama dengan.' }
      ],
      boss: {
        name: 'Logic Goblin',
        sprite: 'goblin',
        intro: 'Goblin menantangmu teka-teki logika. Jawab dengan yakin!',
        questions: [
          { q: 'A = benar, B = salah. A OR B = ?', options: ['Benar', 'Salah', 'Tidak diketahui', '0'], answer: 0, hint: 'OR cukup satu benar.' },
          { q: '10 <= 10 bernilai ...', options: ['Benar', 'Salah', 'Error', '10'], answer: 0, hint: '≤ berarti kurang dari ATAU sama dengan.' },
          { q: 'NOT (A AND B) jika A dan B keduanya benar = ?', options: ['Benar', 'Salah', 'A', 'B'], answer: 1, hint: 'A AND B benar, lalu NOT membaliknya jadi salah.' }
        ]
      }
    },
    {
      id: 3,
      name: 'Flowchart Castle',
      indo: 'Kastil Flowchart',
      art: 'castle',
      color: '#38bdf8',
      desc: 'Kastil kuno dengan peta simbol. Pelajari flowchart dan alur berpikir visual.',
      difficulty: 2,
      story: {
        sprite: 'guardian',
        text: 'Penjaga Kastil memegang sebuah peta aneh berisi kotak, belah ketupat, dan oval. "Tanpa peta ini, kamu akan tersesat di koridor kastil," katanya. Pahami simbolnya, dan kastil akan terbuka untukmu.'
      },
      material: [
        { type: 'text', title: 'Apa Itu Flowchart?', body: 'Flowchart adalah <b>diagram visual</b> yang menggambarkan alur langkah suatu proses dengan simbol-simbol khusus dan panah penghubung.' },
        { type: 'list', title: 'Simbol Penting', items: [
          '<b>Oval (Start/End)</b> — awal dan akhir proses.',
          '<b>Persegi panjang (Process)</b> — langkah atau tindakan.',
          '<b>Belah ketupat (Decision)</b> — kondisi dengan cabang Ya/Tidak.',
          '<b>Jajar genjang (Input/Output)</b> — menerima data atau menampilkan hasil.',
          '<b>Panah</b> — arah alur/langkah berikutnya.'
        ] },
        { type: 'text', title: 'Struktur Sequence', body: 'Sequence adalah alur lurus: Start → Input → Proses → Output → End. Tidak ada cabang, semua langkah dijalankan berurutan dari atas ke bawah.' },
        { type: 'code', title: 'Contoh Flowchart Sederhana', code: '[Start]\n   |\n[Input: nilai ujian]\n   |\n<Apakah >= 75?> --Ya--> [Tampil "Lulus"]\n   |Tidak\n[Tampil "Belajar lagi"]\n   |\n[End]' },
        { type: 'tip', text: '<b>Tips:</b> Belah ketupat selalu punya dua jalur: Ya dan Tidak. Jangan lupa keduanya!' }
      ],
      simulation: {
        type: 'flowchart',
        title: 'Simulasi: Susun Simbol Flowchart',
        intro: 'Tarik simbol yang tepat ke setiap kotak alur. Susun flowchart penentuan kelulusan!',
        slots: ['1. Awal', '2. Masukkan nilai', '3. Cek syarat', '4. Tampil hasil', '5. Akhir'],
        symbols: [
          { id: 'start', label: 'Start', type: 'start' },
          { id: 'input', label: 'Input', type: 'io' },
          { id: 'decision', label: 'Nilai >= 75?', type: 'decision' },
          { id: 'process', label: 'Cetak hasil', type: 'process' },
          { id: 'end', label: 'End', type: 'end' }
        ],
        correct: ['start', 'input', 'decision', 'process', 'end'],
        success: 'Flowchart sempurna! Penjaga kastil membuka gerbang utama.'
      },
      quests: [
        { type: 'mcq', q: 'Simbol belah ketupat dalam flowchart digunakan untuk ...', options: ['Keputusan / kondisi', 'Awal proses', 'Input data', 'Langkah biasa'], answer: 0, hint: 'Bentuknya runcing mengarah ke dua kemungkinan.' },
        { type: 'mcq', q: 'Simbol Oval menunjukkan ...', options: ['Start dan End', 'Proses', 'Percabangan', 'Output'], answer: 0, hint: 'Oval melambangkan permulaan dan akhir.' },
        { type: 'tf', q: 'Panah dalam flowchart menunjukkan arah alur langkah.', answer: true, hint: 'Panah menghubungkan satu simbol ke simbol berikutnya.' },
        { type: 'mcq', q: 'Struktur sequence adalah ...', options: ['Alur lurus tanpa cabang', 'Perulangan', 'Percabangan', 'Semua benar'], answer: 0, hint: 'Sequence artinya berurutan, bukan bercabang.' }
      ],
      boss: {
        name: 'Flowchart Guardian',
        sprite: 'guardian',
        intro: 'Penjaga kastil menguji pemahamanmu tentang simbol-simbol flowchart.',
        questions: [
          { q: 'Simbol jajar genjang dipakai untuk ...', options: ['Input / Output', 'Keputusan', 'Akhir', 'Proses'], answer: 0, hint: 'Bentuk miring untuk data masuk dan keluar.' },
          { q: 'Di flowchart, keputusan memiliki ... jalur keluar.', options: ['Dua (Ya / Tidak)', 'Satu', 'Tiga', 'Empat'], answer: 0, hint: 'Setiap kondisi punya dua kemungkinan.' },
          { q: 'Urutan flowchart yang benar adalah ...', options: ['Start → Proses → End', 'End → Start → Proses', 'Proses → End → Start', 'Start → End → Proses'], answer: 0, hint: 'Mulai dari Start, jalankan proses, akhiri dengan End.' }
        ]
      }
    },
    {
      id: 4,
      name: 'Pseudocode Desert',
      indo: 'Gurun Pseudocode',
      art: 'desert',
      color: '#facc15',
      desc: 'Gurun yang menyimpan naskah kuno. Ubah algoritma menjadi pseudocode yang rapi.',
      difficulty: 2,
      story: {
        sprite: 'sorcerer',
        text: 'Seorang penyihir gurun menyimpan naskah kuno berisi langkah-langkah dalam bahasa manusia. "Ubahlah menjadi pseudocode," bisiknya, "maka pasir akan menyingkap jalanmu."'
      },
      material: [
        { type: 'text', title: 'Apa Itu Pseudocode?', body: 'Pseudocode adalah <b>tulisan algoritma menggunakan bahasa manusia</b> yang menyerupai kode program. Tidak mengikuti aturan sintaks bahasa pemrograman tertentu, jadi mudah dibaca siapa saja.' },
        { type: 'list', title: 'Aturan Penulisan', items: [
          'Gunakan kata kunci sederhana: INPUT, OUTPUT, IF, ELSE, FOR, WHILE.',
          'Tulis satu langkah per baris.',
          'Gunakan indentasi untuk menunjukkan blok.',
          'Huruf besar untuk kata kunci agar mudah dikenali.'
        ] },
        { type: 'code', title: 'Contoh Pseudocode', code: 'INPUT  nama\nOUTPUT "Halo, ", nama\n\nIF umur >= 17 THEN\n    OUTPUT "Boleh masuk"\nELSE\n    OUTPUT "Maaf, belum cukup umur"\nEND IF' },
        { type: 'text', title: 'Variabel, Input & Output', body: '<b>Variabel</b> adalah kotak penyimpanan nilai. <b>INPUT</b> mengambil nilai dari pengguna, <b>OUTPUT</b> menampilkan hasil. Contoh: <code>nilai ← 85</code> berarti kita menyimpan 85 ke variabel nilai.' },
        { type: 'tip', text: '<b>Tips:</b> Pseudocode adalah jembatan sebelum kamu menulis kode asli. Jangan khawatir salah sintaks — yang penting logikanya benar.' }
      ],
      simulation: {
        type: 'sequence',
        title: 'Simulasi: Susun Pseudocode',
        intro: 'Seret baris pseudocode ke urutan yang benar agar program menampilkan salam!',
        items: ['OUTPUT "Halo, " + nama', 'IF umur >= 17 THEN', 'INPUT nama, umur', 'ELSE OUTPUT "Belum cukup umur"', 'END IF'],
        correct: [2, 1, 0, 3, 4],
        success: 'Tepat! Naskah kuno terbaca dan pasir pun menyingkap jalan.'
      },
      quests: [
        { type: 'mcq', q: 'Pseudocode ditulis menggunakan ...', options: ['Bahasa manusia yang menyerupai kode', 'Bahasa mesin biner', 'HTML', 'Gambar flowchart'], answer: 0, hint: 'Pseudocode tidak terikat aturan sintaks bahasa tertentu.' },
        { type: 'tf', q: 'Pseudocode harus mengikuti sintaks Python dengan tepat.', answer: false, hint: 'Pseudocode bebas, tidak terikat sintaks bahasa pemrograman.' },
        { type: 'mcq', q: 'Kata kunci untuk mengambil data dari pengguna adalah ...', options: ['INPUT', 'OUTPUT', 'END', 'IF'], answer: 0, hint: 'Kebalikan dari OUTPUT.' },
        { type: 'mcq', q: 'Variabel berfungsi untuk ...', options: ['Menyimpan nilai', 'Menghapus file', 'Menampilkan gambar', 'Mengakhiri program'], answer: 0, hint: 'Anggap variabel seperti kotak penyimpanan.' }
      ],
      boss: {
        name: 'Pseudocode Sorcerer',
        sprite: 'sorcerer',
        intro: 'Penyihir gurun menguji logika pseudocode-mu. Tunjukkan bahwa kamu menguasai naskah kuno!',
        questions: [
          { q: 'Baris yang benar untuk meminta input umur adalah ...', options: ['OUTPUT umur', 'INPUT umur', 'IF umur', 'END umur'], answer: 1, hint: 'Kata kunci untuk meminta data adalah INPUT.' },
          { q: 'Blok IF di pseudocode ditutup dengan ...', options: ['END IF', 'STOP', 'CLOSE', 'FINISH'], answer: 0, hint: 'Pasangan dari IF adalah END IF.' },
          { q: 'Indentasi pada pseudocode berfungsi untuk ...', options: ['Menunjukkan blok / baris yang termasuk kondisi', 'Menghias tulisan', 'Menambah Baris', 'Mengubah warna'], answer: 0, hint: 'Indentasi menandai baris-baris di dalam blok.' }
        ]
      }
    },
    {
      id: 5,
      name: 'Loop Mountain',
      indo: 'Gunung Perulangan',
      art: 'mountain',
      color: '#94a3b8',
      desc: 'Gunung tinggi tempat kamu belajar mengulang langkah tanpa lelah: For, While, dan Do While.',
      difficulty: 3,
      story: {
        sprite: 'dragon',
        text: 'Naga penjaga gunung tertawa. "Kamu harus mendaki 100 anak tangga. Apakah kamu akan menulis 100 langkah?" Untungnya, ada sihir bernama <b>perulangan</b> yang bisa mengulang langkah berkali-kali dengan satu baris!'
      },
      material: [
        { type: 'text', title: 'Konsep Perulangan', body: 'Perulangan (loop) mengeksekusi sekumpulan langkah <b>berkali-kali</b> selama kondisi tertentu terpenuhi. Ini menghemat penulisan dan membuat kode lebih rapi.' },
        { type: 'list', title: 'Jenis-jenis Loop', items: [
          '<b>For</b> — jumlah pengulangan sudah diketahui sejak awal.',
          '<b>While</b> — mengulang selama kondisi benar, dicek <em>sebelum</em> langkah dijalankan.',
          '<b>Do While</b> — langkah dijalankan <em>minimal sekali</em>, kondisi dicek setelahnya.'
        ] },
        { type: 'code', title: 'Contoh For & While', code: 'FOR i = 1 TO 5\n    OUTPUT "Anak tangga ", i\nNEXT i\n\nSET i = 1\nWHILE i <= 5 DO\n    OUTPUT "Anak tangga ", i\n    i = i + 1\nEND WHILE' },
        { type: 'text', title: 'Simulasi Perulangan', body: 'Perhatikan variabel <b>penghitung (i)</b>. Nilainya berubah setiap putaran. Jika lupa menambah nilai i pada While, loop akan berjalan selamanya — ini disebut <b>infinite loop</b>.' },
        { type: 'tip', text: '<b>Tips:</b> Gunakan For jika kamu tahu jumlah putarannya. Gunakan While jika kamu hanya tahu <em>kapan harus berhenti</em>.' }
      ],
      simulation: {
        type: 'loop',
        title: 'Simulasi: Mesin Perulangan',
        intro: 'Atur jenis loop dan jumlah putaran, lalu jalankan untuk melihat bagaimana komputer mengeksekusi langkah satu per satu!',
        success: 'Kamu berhasil mengendalikan mesin perulangan! Naga pun mengalah.'
      },
      quests: [
        { type: 'mcq', q: 'Loop yang paling tepat jika jumlah pengulangan sudah diketahui adalah ...', options: ['For', 'While', 'Do While', 'IF'], answer: 0, hint: 'For memakai penghitung dengan batas jelas.' },
        { type: 'tf', q: 'Do While menjamin blok dijalankan minimal satu kali.', answer: true, hint: 'Kondisi dicek setelah blok dijalankan.' },
        { type: 'mcq', q: 'Apa yang terjadi jika variabel penghitung pada While tidak pernah diubah?', options: ['Infinite loop', 'Program berhenti', 'Error sintaks', 'Loop berjalan sekali'], answer: 0, hint: 'Kondisi tidak akan pernah menjadi salah.' },
        { type: 'mcq', q: 'While i <= 5 dengan i = 1, berapa kali loop berjalan jika i selalu +1?', options: ['5 kali', '4 kali', '6 kali', '1 kali'], answer: 0, hint: 'i = 1,2,3,4,5 → lima nilai.' }
      ],
      boss: {
        name: 'Loop Dragon',
        sprite: 'dragon',
        intro: 'Naga gunung menghembuskan api! Kalahkan ia dengan menguasai perulangan.',
        questions: [
          { q: 'FOR i = 1 TO 4 akan berjalan sebanyak ...', options: ['4 kali', '3 kali', '5 kali', '1 kali'], answer: 0, hint: 'Dari 1 sampai 4 termasuk.' },
          { q: 'WHILE i < 3, jika i = 3 sejak awal, blok akan dijalankan ...', options: ['0 kali', '1 kali', '2 kali', '3 kali'], answer: 0, hint: 'Kondisi langsung salah.' },
          { q: 'Do While berbeda dengan While karena ...', options: ['Blok dijalankan minimal sekali', 'Tidak pakai kondisi', 'Selalu lebih cepat', 'Hanya untuk angka'], answer: 0, hint: 'Cek kondisi dilakukan di akhir.' }
        ]
      }
    },
    {
      id: 6,
      name: 'Final Boss Kingdom',
      indo: 'Kerajaan Boss Akhir',
      art: 'king',
      color: '#ef4444',
      desc: 'Kerajaan terakhir. Gabungkan sequence, percabangan, dan perulangan untuk menyelamatkan ALGO Kingdom!',
      difficulty: 3,
      story: {
        sprite: 'king',
        text: 'Raja Algoritma menantimu di takhta. "Kamu telah melewati seluruh kerajaan. Sekarang gabungkan semua yang kamu pelajari — urutan, keputusan, dan perulangan — untuk mengembalikan ketenaran Algorithm Kingdom!"'
      },
      material: [
        { type: 'text', title: 'Menggabungkan Semua Konsep', body: 'Algoritma dunia nyata hampir selalu menggabungkan <b>sequence</b> (langkah berurutan), <b>percabangan</b> (keputusan), dan <b>perulangan</b> (pengulangan). Memahami cara menyusunnya adalah kunci penyelesaian masalah.' },
        { type: 'list', title: 'Langkah Menyelesaikan Masalah', items: [
          '<b>Pahami masalah</b> — apa input dan output yang diinginkan?',
          '<b>Rencanakan</b> — tulis langkah dalam pseudocode atau flowchart.',
          '<b>Implementasi</b> — ubah rencana menjadi kode.',
          '<b>Uji</b> — coba dengan beberapa contoh input, perbaiki jika salah.'
        ] },
        { type: 'code', title: 'Contoh Algoritma Lengkap', code: 'INPUT jumlah_siswa\nSET total = 0\nFOR i = 1 TO jumlah_siswa\n    INPUT nilai\n    IF nilai >= 75 THEN\n        total = total + 1\n    END IF\nNEXT i\nOUTPUT "Lulus: ", total' },
        { type: 'text', title: 'Final Challenge', body: 'Pada mini quest dan boss terakhir, kamu akan diminta menggabungkan ketiga konsep sekaligus. Jangan terburu-buru — baca setiap langkah dengan teliti, seperti yang sudah kamu latih di seluruh petualangan.' },
        { type: 'tip', text: '<b>Tips terakhir:</b> Algoritma yang baik bukan yang paling pendek, tapi yang <b>jelas, benar, dan bisa dipahami orang lain</b>.' }
      ],
      simulation: {
        type: 'sequence',
        title: 'Simulasi: Algoritma Penjumlahan',
        intro: 'Susun langkah algoritma menghitung rata-rata nilai agar Raja Algoritma terpuas!',
        items: ['OUTPUT rata_rata', 'INPUT nilai1, nilai2, nilai3', 'total ← nilai1 + nilai2 + nilai3', 'rata_rata ← total / 3'],
        correct: [1, 2, 3, 0],
        success: 'Sempurna! Raja Algoritma tersenyum dan kerajaan kembali damai.'
      },
      quests: [
        { type: 'mcq', q: 'Langkah pertama dalam menyelesaikan masalah adalah ...', options: ['Memahami masalah', 'Menulis kode', 'Menghapus data', 'Menebak jawaban'], answer: 0, hint: 'Sebelum membuat solusi, pahami dulu masalahnya.' },
        { type: 'mcq', q: 'Algoritma di bawah ini memakai konsep apa? "FOR i=1 TO 10 ... IF nilai>80 THEN ..."', options: ['Perulangan dan percabangan', 'Hanya sequence', 'Hanya input', 'Tidak ada'], answer: 0, hint: 'Ada FOR dan IF dalam algoritma.' },
        { type: 'tf', q: 'Menguji algoritma dengan beberapa input berbeda adalah langkah yang penting.', answer: true, hint: 'Pengujian memastikan algoritma benar dalam berbagai kondisi.' },
        { type: 'order', q: 'Susun tahapan problem solving yang benar!', items: ['Implementasi kode', 'Pahami masalah', 'Uji coba', 'Rencanakan algoritma'], answer: [1, 3, 0, 2], hint: 'Pahami → Rencanakan → Implementasi → Uji.' }
      ],
      boss: {
        name: 'Algorithm King',
        sprite: 'king',
        intro: 'Raja Algoritma menghadirkan ujian terakhir. Kalahkan dia dan jadilah Algorithm Hero!',
        questions: [
          { q: 'Algoritma yang baik harus ...', options: ['Jelas, urut, dan berakhir', 'Singkat tapi kabur', 'Tanpa input', 'Berulang selamanya'], answer: 0, hint: 'Kembali ke karakteristik algoritma di Stage 1.' },
          { q: 'Kombinasi FOR dan IF dalam algoritma berarti ...', options: ['Perulangan dengan keputusan di dalamnya', 'Dua percabangan', 'Input dan output', 'Flowchart saja'], answer: 0, hint: 'FOR = perulangan, IF = keputusan.' },
          { q: 'Setelah algoritma dibuat, langkah penting berikutnya adalah ...', options: ['Diuji dengan berbagai input', 'Dihapus', 'Diabaikan', 'Ditutup'], answer: 0, hint: 'Uji coba memastikan solusi benar.' }
        ]
      }
    }
  ];

  const DAILY_QUESTS = [
    'Selesaikan 1 simulasi interaktif',
    'Jawab 3 pertanyaan mini quest dengan benar',
    'Kalahkan 1 boss',
    'Buka 1 halaman materi',
    'Kumpulkan 50 koin hari ini'
  ];

  return { SPRITES, LEVELS, ACHIEVEMENTS, SHOP, AVATARS, COLORS, STAGES, DAILY_QUESTS };
})();
