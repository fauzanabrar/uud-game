export const zona6Bab7Dpr = {
  id: 'zona6',
  group: 'Bab VII — Dewan Perwakilan Rakyat',
  title: 'Zona 6: Gedung Legislatif (DPR)',
  subtitle: 'Bab VII — Legislasi, Hak Dewan & Perppu (Pasal 19–22B)',
  nextZoneId: 'zona7',
  room: { width: 16, depth: 24, wallColor: '#9aa4c4', floorColor: '#828aa6', accentColor: '#ca8a04' },
  spawn: { x: 0, z: 10.2, yaw: 0 },
  portal: { x: 0, z: -11.4, label: 'Masuk Ruang DPD & Pemilu — Bab VIIA–VIIB' },
  loci: [
    {
      id: 'pasal_19',
      order: 1,
      code: 'Pasal 19',
      title: 'Pemilihan, Susunan & Frekuensi Sidang DPR',
      position: [-4.2, 0, 7.2],
      meshType: 'dpr_hemicycle',
      amendment: 'Amandemen II',
      keyword: 'DPR dipilih lewat Pemilu; susunan UU; bersidang sedikitnya 1 kali setahun',
      visualMeaning: 'Lengkungan kursi sidang bertingkat menghadap mimbar parlemen menggambarkan Dewan Perwakilan Rakyat sebagai lembaga perwakilan hasil pemilu yang bersidang minimal setahun sekali.',
      summary: 'Menetapkan anggota DPR dipilih melalui pemilu, susunannya diatur undang-undang, dan DPR wajib bersidang sedikitnya sekali dalam setahun (Amandemen II).',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Anggota Dewan Perwakilan Rakyat dipilih melalui pemilihan umum.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Susunan Dewan Perwakilan Rakyat diatur dengan undang-undang.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Dewan Perwakilan Rakyat bersidang sedikitnya sekali dalam setahun.'
        }
      ],
      verbatim: '(1) Anggota Dewan Perwakilan Rakyat dipilih melalui pemilihan umum. (2) Susunan Dewan Perwakilan Rakyat diatur dengan undang-undang. (3) Dewan Perwakilan Rakyat bersidang sedikitnya sekali dalam setahun.',
      twkTip: 'Bandingkan frekuensi sidang wajib: MPR sedikitnya sekali dalam 5 tahun (Pasal 2 ayat 2), sedangkan DPR dan DPD bersidang sedikitnya sekali dalam setahun (Pasal 19 ayat 3 & Pasal 22C ayat 3).'
    },
    {
      id: 'pasal_20',
      order: 2,
      code: 'Pasal 20',
      title: 'Kekuasaan Membentuk UU & Batas Pengesahan 30 Hari',
      position: [4.2, 0, 4.6],
      meshType: 'law_assembly_belt',
      amendment: 'Ayat (1–4) Amandemen I; Ayat (5) Amandemen II',
      keyword: 'DPR pegang kekuasaan bentuk UU; persetujuan bersama; sah dalam 30 hari',
      visualMeaning: 'Gulungan RUU melintasi gerbang persetujuan bersama DPR–Presiden dengan segel jam 30 hari menandakan alur legislasi dan berlakunya UU secara otomatis jika lewat 30 hari.',
      summary: 'Mengatur peralihan kekuasaan membentuk undang-undang ke DPR, pembahasan persetujuan bersama DPR dan Presiden, larangan pengajuan ulang RUU yang ditolak pada masa sidang itu, pengesahan oleh Presiden, serta sahnya RUU menjadi UU apabila tidak disahkan dalam 30 hari.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Dewan Perwakilan Rakyat memegang kekuasaan membentuk undang-undang.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Setiap rancangan undang-undang dibahas oleh Dewan Perwakilan Rakyat dan Presiden untuk mendapat persetujuan bersama.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Jika rancangan undang-undang itu tidak mendapat persetujuan bersama, rancangan undang-undang itu tidak boleh diajukan lagi dalam persidangan Dewan Perwakilan Rakyat masa itu.'
        },
        {
          label: 'Ayat (4)',
          text: '(4) Presiden mengesahkan rancangan undang-undang yang telah disetujui bersama untuk menjadi undang-undang.'
        },
        {
          label: 'Ayat (5)',
          text: '(5) Dalam hal rancangan undang-undang yang telah disetujui bersama tersebut tidak disahkan oleh Presiden dalam waktu tiga puluh hari semenjak rancangan undang-undang tersebut disetujui, rancangan undang-undang tersebut sah menjadi undang-undang dan wajib diundangkan.'
        }
      ],
      verbatim: '(1) Dewan Perwakilan Rakyat memegang kekuasaan membentuk undang-undang. (2) Setiap rancangan undang-undang dibahas oleh Dewan Perwakilan Rakyat dan Presiden untuk mendapat persetujuan bersama. (3) Jika rancangan undang-undang itu tidak mendapat persetujuan bersama, rancangan undang-undang itu tidak boleh diajukan lagi dalam persidangan Dewan Perwakilan Rakyat masa itu. (4) Presiden mengesahkan rancangan undang-undang yang telah disetujui bersama untuk menjadi undang-undang. (5) Dalam hal rancangan undang-undang yang telah disetujui bersama tersebut tidak disahkan oleh Presiden dalam waktu tiga puluh hari semenjak rancangan undang-undang tersebut disetujui, rancangan undang-undang tersebut sah menjadi undang-undang dan wajib diundangkan.',
      twkTip: 'Angka kunci sering keluar TWK: batas waktu 30 hari di Pasal 20 ayat (5) (hasil Amandemen II)—jika RUU sudah disetujui bersama DPR & Presiden namun tidak ditandatangani Presiden dalam 30 hari, RUU otomatis sah menjadi UU dan wajib diundangkan!'
    },
    {
      id: 'pasal_20a',
      order: 3,
      code: 'Pasal 20A',
      title: 'Tiga Fungsi & Hak-Hak Konstitusional DPR',
      position: [-4.2, 0, 2.0],
      meshType: 'three_function_prism',
      isAmendmentBranch: true,
      amendment: 'Amandemen II',
      keyword: 'Legislasi, anggaran, pengawasan; hak interpelasi, angket, nyatakan pendapat & imunitas',
      visualMeaning: 'Prisma segitiga bercahaya mewakili 3 fungsi DPR yang dikelilingi 3 kristal hak dewan melambangkan alat kelengkapan check and balances parlemen.',
      summary: 'Merinci tiga fungsi DPR (legislasi, anggaran, pengawasan) serta hak-hak lembaga dan anggota DPR berupa hak interpelasi, hak angket, hak menyatakan pendapat, hak mengajukan pertanyaan, menyampaikan usul/pendapat, dan hak imunitas.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Dewan Perwakilan Rakyat memiliki fungsi legislasi, fungsi anggaran dan fungsi pengawasan.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Dalam melaksanakan fungsinya, selain hak yang diatur dalam pasal-pasal lain Undang-Undang Dasar ini, Dewan Perwakilan Rakyat mempunyai hak interpelasi, hak angket, dan hak menyatakan pendapat.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Selain hak yang diatur dalam pasal-pasal lain Undang-Undang Dasar ini, Dewan Perwakilan Rakyat mempunyai hak mengajukan pertanyaan, menyampaikan usul dan pendapat, serta hak imunitas.'
        },
        {
          label: 'Ayat (4)',
          text: '(4) Ketentuan lebih lanjut tentang hak Dewan Perwakilan Rakyat dan hak anggota Dewan Perwakilan Rakyat diatur dalam undang-undang.'
        }
      ],
      verbatim: '(1) Dewan Perwakilan Rakyat memiliki fungsi legislasi, fungsi anggaran dan fungsi pengawasan. (2) Dalam melaksanakan fungsinya, selain hak yang diatur dalam pasal-pasal lain Undang-Undang Dasar ini, Dewan Perwakilan Rakyat mempunyai hak interpelasi, hak angket, dan hak menyatakan pendapat. (3) Selain hak yang diatur dalam pasal-pasal lain Undang-Undang Dasar ini, Dewan Perwakilan Rakyat mempunyai hak mengajukan pertanyaan, menyampaikan usul dan pendapat, serta hak imunitas. (4) Ketentuan lebih lanjut tentang hak Dewan Perwakilan Rakyat dan hak anggota Dewan Perwakilan Rakyat diatur dalam undang-undang.',
      twkTip: 'Hafalkan perbedaan 3 hak utama DPR di ayat (2): Interpelasi (meminta keterangan kebijakan strategis), Angket (penyelidikan dugaan pelanggaran UU dalam kebijakan), dan Menyatakan Pendapat (termasuk pintu awal pemakzulan).'
    },
    {
      id: 'pasal_21',
      order: 4,
      code: 'Pasal 21',
      title: 'Hak Anggota DPR Mengajukan Usul RUU',
      position: [4.2, 0, -0.6],
      meshType: 'bill_proposal_scroll',
      amendment: 'Amandemen I',
      keyword: 'Anggota DPR berhak mengajukan usul rancangan undang-undang',
      visualMeaning: 'Gulungan usul RUU bersinar emas terangkat dari podium parlemen melambangkan hak inisiatif setiap anggota DPR untuk mengusulkan RUU.',
      summary: 'Memberikan hak konstitusional kepada anggota Dewan Perwakilan Rakyat untuk mengajukan usul rancangan undang-undang (Amandemen I).',
      verbatim: 'Anggota Dewan Perwakilan Rakyat berhak mengajukan usul rancangan undang-undang.',
      twkTip: 'Pasca-Amandemen I, hak mengusulkan RUU dimiliki baik oleh Presiden (Pasal 5 ayat 1), anggota DPR (Pasal 21), maupun DPD pada bidang kedaerahan tertentu (Pasal 22D ayat 1).'
    },
    {
      id: 'pasal_22',
      order: 5,
      code: 'Pasal 22',
      title: 'Peraturan Pemerintah Pengganti Undang-Undang (Perppu)',
      position: [-4.2, 0, -3.2],
      meshType: 'emergency_decree_siren',
      amendment: 'Naskah Asli',
      keyword: 'Kegentingan yang memaksa → Perppu; persetujuan DPR sidang berikut atau dicabut',
      visualMeaning: 'Dokumen Perppu di atas landasan darurat berkedip lembut menghadap palu DPR melambangkan kewenangan cepat Presiden saat genting yang tetap wajib diuji parlemen.',
      summary: 'Mengatur penetapan Perppu oleh Presiden dalam hal ihwal kegentingan yang memaksa, yang wajib memperoleh persetujuan DPR pada masa persidangan berikutnya atau harus dicabut bila tidak disetujui (naskah asli).',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Dalam hal ihwal kegentingan yang memaksa, Presiden berhak menetapkan peraturan pemerintah sebagai pengganti undang-undang.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Peraturan pemerintah itu harus mendapat persetujuan Dewan Perwakilan Rakyat dalam persidangan yang berikut.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Jika tidak mendapat persetujuan, maka peraturan pemerintah itu harus dicabut.'
        }
      ],
      verbatim: '(1) Dalam hal ihwal kegentingan yang memaksa, Presiden berhak menetapkan peraturan pemerintah sebagai pengganti undang-undang. (2) Peraturan pemerintah itu harus mendapat persetujuan Dewan Perwakilan Rakyat dalam persidangan yang berikut. (3) Jika tidak mendapat persetujuan, maka peraturan pemerintah itu harus dicabut.',
      twkTip: 'Bedakan tegas: Perppu (Pasal 22 — kegentingan memaksa, setingkat UU, harus disetujui/ditolak DPR di sidang berikut) vs Keadaan Bahaya (Pasal 12) vs Peraturan Pemerintah (Pasal 5 ayat 2).'
    },
    {
      id: 'pasal_22a',
      order: 6,
      code: 'Pasal 22A',
      title: 'Tata Cara Pembentukan Undang-Undang',
      position: [4.2, 0, -5.8],
      meshType: 'law_blueprint_gear',
      isAmendmentBranch: true,
      amendment: 'Amandemen II',
      keyword: 'Tata cara pembentukan UU diatur lebih lanjut dengan undang-undang',
      visualMeaning: 'Dua roda gigi mekanik berputar selaras di atas lembaran hukum melambangkan prosedur baku pembentukan peraturan perundang-undangan (UU PPP).',
      summary: 'Mengamanatkan pengaturan lebih lanjut tentang tata cara pembentukan undang-undang ke dalam suatu undang-undang tersendiri (Amandemen II).',
      verbatim: 'Ketentuan lebih lanjut tentang tata cara pembentukan undang-undang diatur dengan undang-undang.',
      twkTip: 'Pasal 22A merupakan dasar konstitusional lahirnya Undang-Undang tentang Pembentukan Peraturan Perundang-undangan (UU P3).'
    },
    {
      id: 'pasal_22b',
      order: 7,
      code: 'Pasal 22B',
      title: 'Pemberhentian Anggota DPR',
      position: [-4.2, 0, -8.4],
      meshType: 'recall_chair',
      isAmendmentBranch: true,
      amendment: 'Amandemen II',
      keyword: 'Anggota DPR dapat diberhentikan; syarat & tata cara diatur UU',
      visualMeaning: 'Kursi anggota dewan dengan cincin pemberhentian melayang di atasnya melambangkan mekanisme pemberhentian atau pergantian antarwaktu anggota DPR berdasarkan undang-undang.',
      summary: 'Menegaskan bahwa anggota Dewan Perwakilan Rakyat dapat diberhentikan dari jabatannya dengan syarat dan tata cara yang diatur dalam undang-undang (Amandemen II).',
      verbatim: 'Anggota Dewan Perwakilan Rakyat dapat diberhentikan dari jabatannya, yang syarat-syarat dan tata caranya diatur dalam undang-undang.',
      twkTip: 'Pasal 22B menjadi landasan hukum mekanisme pemberhentian dan Penggantian Antarwaktu (PAW) anggota DPR di dalam UU MD3.'
    }
  ]
};
