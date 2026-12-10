export const zona8Bab8Keuangan = {
  id: 'zona8',
  group: 'Bab VIII — Hal Keuangan',
  title: 'Zona 8: Balai Keuangan Negara',
  subtitle: 'Bab VIII — APBN, Pajak, Mata Uang & Bank Sentral (Pasal 23–23D)',
  nextZoneId: 'zona9',
  room: { width: 14, depth: 18, wallColor: '#86b394', floorColor: '#6e9379', accentColor: '#b45309' },
  spawn: { x: 0, z: 7.4, yaw: 0 },
  portal: { x: 0, z: -8.4, label: 'Masuk Ruang Audit BPK — Bab VIIIA' },
  loci: [
    {
      id: 'pasal_23',
      order: 1,
      code: 'Pasal 23',
      title: 'APBN Tahunan, Pembahasan DPR & Klausul APBN Tahun Lalu',
      position: [-3.8, 0, 4.6],
      meshType: 'apbn_ledger_wheel',
      amendment: 'Amandemen III',
      keyword: 'APBN tiap tahun dengan UU; diajukan Presiden bahas DPR pertimbangan DPD; ditolak → APBN tahun lalu',
      visualMeaning: 'Buku anggaran APBN terbuka di atas roda kalender tahunan bersama batang pemasukan-belanja melambangkan siklus APBN tahunan yang transparan dan akuntabel.',
      summary: 'Menetapkan APBN ditetapkan setiap tahun dengan undang-undang secara terbuka dan bertanggung jawab; RAPBN diajukan Presiden untuk dibahas bersama DPR dengan memperhatikan pertimbangan DPD; dan bila DPR tidak menyetujui RAPBN, Pemerintah menjalankan APBN tahun yang lalu.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Anggaran pendapatan dan belanja negara sebagai wujud dari pengelolaan keuangan negara ditetapkan setiap tahun dengan undang-undang dan dilaksanakan secara terbuka dan bertanggung jawab untuk sebesar-besarnya kemakmuran rakyat.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Rancangan undang-undang anggaran pendapatan dan belanja negara diajukan oleh Presiden untuk dibahas bersama Dewan Perwakilan Rakyat dengan memperhatikan pertimbangan Dewan Perwakilan Daerah.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Apabila Dewan Perwakilan Rakyat tidak menyetujui rancangan anggaran pendapatan dan belanja negara yang diusulkan oleh Presiden, Pemerintah menjalankan Anggaran Pendapatan dan Belanja Negara tahun yang lalu.'
        }
      ],
      verbatim: '(1) Anggaran pendapatan dan belanja negara sebagai wujud dari pengelolaan keuangan negara ditetapkan setiap tahun dengan undang-undang dan dilaksanakan secara terbuka dan bertanggung jawab untuk sebesar-besarnya kemakmuran rakyat. (2) Rancangan undang-undang anggaran pendapatan dan belanja negara diajukan oleh Presiden untuk dibahas bersama Dewan Perwakilan Rakyat dengan memperhatikan pertimbangan Dewan Perwakilan Daerah. (3) Apabila Dewan Perwakilan Rakyat tidak menyetujui rancangan anggaran pendapatan dan belanja negara yang diusulkan oleh Presiden, Pemerintah menjalankan Anggaran Pendapatan dan Belanja Negara tahun yang lalu.',
      twkTip: 'Jebakan langganan CPNS: jika DPR tidak menyetujui RAPBN usulan Presiden, pemerintah TIDAK mengalami shutdown dan TIDAK menerbitkan Perppu, melainkan menjalankan APBN tahun yang lalu sesuai Pasal 23 ayat (3).'
    },
    {
      id: 'pasal_23a',
      order: 2,
      code: 'Pasal 23A',
      title: 'Pajak & Pungutan Memaksa Berdasarkan Undang-Undang',
      position: [3.8, 0, 2.1],
      meshType: 'tax_vault_seal',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: 'Pajak dan pungutan lain yang bersifat memaksa diatur dengan UU',
      visualMeaning: 'Brankas koin pajak bersegel undang-undang dengan koin emas berputar melambangkan asas no taxation without representation bahwa setiap pungutan memaksa wajib berlandaskan UU.',
      summary: 'Menegaskan bahwa pajak dan pungutan lain yang bersifat memaksa untuk keperluan negara diatur dengan undang-undang (Amandemen III, memindahkan ketentuan lama Pasal 23 ayat 2).',
      verbatim: 'Pajak dan pungutan lain yang bersifat memaksa untuk keperluan negara diatur dengan undang-undang.',
      twkTip: 'Pungutan memaksa seperti pajak atau bea tidak boleh ditetapkan hanya dengan Peraturan Presiden/Peraturan Menteri, melainkan wajib diatur dengan undang-undang (Pasal 23A).'
    },
    {
      id: 'pasal_23b',
      order: 3,
      code: 'Pasal 23B',
      title: 'Macam dan Harga Mata Uang',
      position: [-3.8, 0, -0.4],
      meshType: 'currency_coins',
      isAmendmentBranch: true,
      amendment: 'Amandemen IV',
      keyword: 'Macam dan harga mata uang ditetapkan dengan undang-undang',
      visualMeaning: 'Tiga keping koin emas, perak, dan lembaran mata uang bertingkat berputar serempak menandakan kedaulatan moneter atas macam serta nilai mata uang negara.',
      summary: 'Menetapkan bahwa macam dan harga mata uang ditetapkan dengan undang-undang (hasil Amandemen IV, sebelumnya berada di Pasal 23 ayat 3 naskah asli).',
      verbatim: 'Macam dan harga mata uang ditetapkan dengan undang-undang.',
      twkTip: 'Jangan tertukar: penetapan macam dan harga mata uang diatur di Pasal 23B, sedangkan susunan serta independensi bank sentral diatur di Pasal 23D.'
    },
    {
      id: 'pasal_23c',
      order: 4,
      code: 'Pasal 23C',
      title: 'Hal-Hal Lain Mengenai Keuangan Negara',
      position: [3.8, 0, -2.9],
      meshType: 'treasury_pillars',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: 'Hal-hal lain mengenai keuangan negara diatur dengan undang-undang',
      visualMeaning: 'Kotak perbendaharaan negara yang ditopang tiang-tiang regulasi hukum melambangkan pengaturan menyeluruh tata kelola keuangan negara berdasarkan undang-undang.',
      summary: 'Mengamanatkan pengaturan hal-hal lain mengenai keuangan negara—seperti perbendaharaan, kekayaan negara, dan pengelolaan fiskal—diatur dengan undang-undang (Amandemen III).',
      verbatim: 'Hal-hal lain mengenai keuangan negara diatur dengan undang-undang.',
      twkTip: 'Pasal 23C menjadi payung konstitusional lahirnya paket Undang-Undang Keuangan Negara dan Perbendaharaan Negara.'
    },
    {
      id: 'pasal_23d',
      order: 5,
      code: 'Pasal 23D',
      title: 'Bank Sentral & Jaminan Independensi',
      position: [-3.8, 0, -5.4],
      meshType: 'central_bank_dome',
      isAmendmentBranch: true,
      amendment: 'Amandemen IV',
      keyword: 'Bank sentral: susunan, kedudukan, kewenangan, tanggung jawab, independensi diatur UU',
      visualMeaning: 'Bangunan kubah bank sentral yang dilindungi cincin orbit emas melambangkan independensi kebijakan moneter dan stabilitas rupiah yang dijamin konstitusi.',
      summary: 'Menegaskan negara memiliki suatu bank sentral yang susunan, kedudukan, kewenangan, tanggung jawab, dan independensinya diatur dengan undang-undang (Amandemen IV).',
      verbatim: 'Negara memiliki suatu bank sentral yang susunan, kedudukan, kewenangan, tanggung jawab, dan independensinya diatur dengan undang-undang.',
      twkTip: 'Jebakan CPNS: UUD NRI 1945 di Pasal 23D menyebut "suatu bank sentral" (tidak menyebut nama "Bank Indonesia" secara eksplisit) namun menjamin eksplisit kata "independensinya".'
    }
  ]
};
