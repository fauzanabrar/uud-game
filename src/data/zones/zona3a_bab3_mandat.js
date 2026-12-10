export const zona3aBab3Mandat = {
  id: 'zona3a',
  group: 'Bab III — Kekuasaan Pemerintahan (4 Ruangan)',
  title: 'Zona 3A: Ruang Mandat Eksekutif',
  subtitle: 'Bab III — Kekuasaan Pemerintahan (Pasal 4 & 5)',
  nextZoneId: 'zona3b',
  room: { width: 12, depth: 14, wallColor: '#9db4c8', floorColor: '#8397aa', accentColor: '#d97706' },
  spawn: { x: 0, z: 5.2, yaw: 0 },
  portal: { x: 0, z: -6.4, label: 'Masuk Ruang Pemilu — Pasal 6–7' },
  loci: [
    {
      id: 'pasal_4',
      order: 1,
      code: 'Pasal 4',
      title: 'Kekuasaan Pemerintahan Presiden & Wakil Presiden',
      position: [-3.2, 0, 1.6],
      meshType: 'presidential_desk',
      amendment: 'Naskah Asli',
      keyword: 'Presiden pegang kekuasaan pemerintahan; dibantu 1 Wapres',
      visualMeaning: 'Meja komando kepresidenan dengan kursi pendamping Wakil Presiden di sisi kanan melambangkan presiden sebagai pemegang kekuasaan eksekutif tunggal yang dibantu satu wakil.',
      summary: 'Menetapkan Presiden sebagai pemegang kekuasaan pemerintahan menurut UUD dan dibantu oleh satu orang Wakil Presiden dalam menjalankan kewajibannya.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Presiden Republik Indonesia memegang kekuasaan pemerintahan menurut Undang-Undang Dasar.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Dalam melakukan kewajibannya Presiden dibantu oleh satu orang Wakil Presiden.'
        }
      ],
      verbatim: '(1) Presiden Republik Indonesia memegang kekuasaan pemerintahan menurut Undang-Undang Dasar. (2) Dalam melakukan kewajibannya Presiden dibantu oleh satu orang Wakil Presiden.',
      twkTip: 'Sering diuji di TWK sebagai dasar sistem pemerintahan presidensial: Presiden adalah kepala negara sekaligus kepala pemerintahan, dan jumlah Wakil Presiden dibatasi tegas satu orang.'
    },
    {
      id: 'pasal_5',
      order: 2,
      code: 'Pasal 5',
      title: 'Hak Mengajukan RUU & Menetapkan PP',
      position: [3.2, 0, -1.6],
      meshType: 'bill_stamp',
      amendment: 'Ayat (1) Amandemen I; Ayat (2) Naskah Asli',
      keyword: 'Ajukan RUU ke DPR & tetapkan Peraturan Pemerintah',
      visualMeaning: 'Dokumen RUU melayang di samping stempel Peraturan Pemerintah menandakan pergeseran fungsi legislasi Presiden menjadi pengusul RUU dan pelaksana UU melalui PP.',
      summary: 'Pasca-Amandemen I, kekuasaan membentuk undang-undang beralih ke DPR, sedangkan Presiden berhak mengajukan RUU dan menetapkan Peraturan Pemerintah untuk menjalankan undang-undang.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Presiden berhak mengajukan rancangan undang-undang kepada Dewan Perwakilan Rakyat.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Presiden menetapkan peraturan pemerintah untuk menjalankan undang-undang sebagaimana mestinya.'
        }
      ],
      verbatim: '(1) Presiden berhak mengajukan rancangan undang-undang kepada Dewan Perwakilan Rakyat. (2) Presiden menetapkan peraturan pemerintah untuk menjalankan undang-undang sebagaimana mestinya.',
      twkTip: 'Jebakan klasik Amandemen I: sebelum amandemen Pasal 5 ayat (1) menyatakan Presiden memegang kekuasaan membentuk UU, kini menjadi "berhak mengajukan RUU" (kekuasaan legislatif di Pasal 20 ayat 1).'
    }
  ]
};
