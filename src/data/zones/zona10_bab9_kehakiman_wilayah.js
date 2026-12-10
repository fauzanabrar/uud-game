export const zona10Bab9KehakimanWilayah = {
  id: 'zona10',
  group: 'Bab IX–IXA — Kekuasaan Kehakiman & Wilayah',
  title: 'Zona 10: Balai Kehakiman & Wilayah Nusantara',
  subtitle: 'Bab IX Kekuasaan Kehakiman & Bab IXA Wilayah (Pasal 24–25A)',
  nextZoneId: 'zona11',
  room: { width: 14, depth: 20, wallColor: '#bd8f84', floorColor: '#a97f75', accentColor: '#ca8a04' },
  spawn: { x: 0, z: 8.2, yaw: 0 },
  portal: { x: 0, z: -9.4, label: 'Masuk Balai Warga Negara — Bab X' },
  loci: [
    {
      id: 'pasal_24',
      order: 1,
      code: 'Pasal 24',
      title: 'Kekuasaan Kehakiman Merdeka & 4 Lingkungan Peradilan',
      position: [-3.8, 0, 5.2],
      meshType: 'four_courts_scales',
      amendment: 'Ayat (1–2) Amandemen III; Ayat (3) Amandemen IV',
      keyword: 'Merdeka; dilakukan MA + 4 peradilan (Umum, Agama, Militer, TUN) & sebuah MK',
      visualMeaning: 'Neraca keadilan berdiri di atas empat pilar lingkungan peradilan di bawah MA berdampingan dengan pilar Mahkamah Konstitusi melambangkan dua puncak peradilan yang merdeka.',
      summary: 'Menegaskan kekuasaan kehakiman adalah kekuasaan merdeka untuk menegakkan hukum dan keadilan yang dilakukan oleh Mahkamah Agung bersama empat lingkungan peradilan di bawahnya (umum, agama, militer, tata usaha negara) dan oleh sebuah Mahkamah Konstitusi.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Kekuasaan kehakiman merupakan kekuasaan yang merdeka untuk menyelenggarakan peradilan guna menegakkan hukum dan keadilan.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Kekuasaan kehakiman dilakukan oleh sebuah Mahkamah Agung dan badan peradilan yang berada di bawahnya dalam lingkungan peradilan umum, lingkungan peradilan agama, lingkungan peradilan militer, lingkungan peradilan tata usaha negara, dan oleh sebuah Mahkamah Konstitusi.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Badan-badan lain yang fungsinya berkaitan dengan kekuasaan kehakiman diatur dalam undang-undang.'
        }
      ],
      verbatim: '(1) Kekuasaan kehakiman merupakan kekuasaan yang merdeka untuk menyelenggarakan peradilan guna menegakkan hukum dan keadilan. (2) Kekuasaan kehakiman dilakukan oleh sebuah Mahkamah Agung dan badan peradilan yang berada di bawahnya dalam lingkungan peradilan umum, lingkungan peradilan agama, lingkungan peradilan militer, lingkungan peradilan tata usaha negara, dan oleh sebuah Mahkamah Konstitusi. (3) Badan-badan lain yang fungsinya berkaitan dengan kekuasaan kehakiman diatur dalam undang-undang.',
      twkTip: 'Catat: Komisi Yudisial (KY) bukan pelaku kekuasaan kehakiman di Pasal 24 ayat (2), melainkan lembaga pengusul hakim agung dan penjaga kehormatan hakim (Pasal 24B). Pelaku kekuasaan kehakiman hanya MA (+ 4 lingkungan peradilan) dan MK.'
    },
    {
      id: 'pasal_24a',
      order: 2,
      code: 'Pasal 24A',
      title: 'Mahkamah Agung: Kasasi, Uji Peraturan di Bawah UU & Hakim Agung',
      position: [3.8, 0, 3.0],
      meshType: 'ma_cassation_tower',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: 'Kasasi, uji peraturan di bawah UU terhadap UU; calon diusul KY → setuju DPR → tetap Presiden',
      visualMeaning: 'Menara Mahkamah Agung bertingkat dengan palu kasasi berayun di atas dua lembaran peraturan perundang-undangan menggambarkan kewenangan kasasi dan hak uji materi peraturan di bawah UU.',
      summary: 'Mengatur kewenangan Mahkamah Agung mengadili tingkat kasasi serta menguji peraturan perundang-undangan di bawah undang-undang terhadap undang-undang; syarat integritas hakim agung; alur pengangkatan calon hakim agung (diusulkan KY → disetujui DPR → ditetapkan Presiden); dan pemilihan pimpinan oleh hakim agung.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Mahkamah Agung berwenang mengadili pada tingkat kasasi, menguji peraturan perundang-undangan di bawah undang-undang terhadap undang-undang, dan mempunyai wewenang lainnya yang diberikan oleh undang-undang.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Hakim agung harus memiliki integritas dan kepribadian yang tidak tercela, adil, profesional, dan berpengalaman di bidang hukum.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Calon hakim agung diusulkan Komisi Yudisial kepada Dewan Perwakilan Rakyat untuk mendapatkan persetujuan dan selanjutnya ditetapkan sebagai hakim agung oleh Presiden.'
        },
        {
          label: 'Ayat (4)',
          text: '(4) Ketua dan wakil ketua Mahkamah Agung dipilih dari dan oleh hakim agung.'
        },
        {
          label: 'Ayat (5)',
          text: '(5) Susunan, kedudukan, keanggotaan, dan hukum acara Mahkamah Agung serta badan peradilan di bawahnya diatur dengan undang-undang.'
        }
      ],
      verbatim: '(1) Mahkamah Agung berwenang mengadili pada tingkat kasasi, menguji peraturan perundang-undangan di bawah undang-undang terhadap undang-undang, dan mempunyai wewenang lainnya yang diberikan oleh undang-undang. (2) Hakim agung harus memiliki integritas dan kepribadian yang tidak tercela, adil, profesional, dan berpengalaman di bidang hukum. (3) Calon hakim agung diusulkan Komisi Yudisial kepada Dewan Perwakilan Rakyat untuk mendapatkan persetujuan dan selanjutnya ditetapkan sebagai hakim agung oleh Presiden. (4) Ketua dan wakil ketua Mahkamah Agung dipilih dari dan oleh hakim agung. (5) Susunan, kedudukan, keanggotaan, dan hukum acara Mahkamah Agung serta badan peradilan di bawahnya diatur dengan undang-undang.',
      twkTip: 'Jebakan paling sering di TWK: uji PP/Perpres/Perda terhadap UU adalah wewenang MA (Pasal 24A ayat 1), sedangkan uji UU terhadap UUD adalah wewenang MK (Pasal 24C ayat 1). Alur hakim agung: usul KY → persetujuan DPR → ditetapkan Presiden.'
    },
    {
      id: 'pasal_24b',
      order: 3,
      code: 'Pasal 24B',
      title: 'Komisi Yudisial (KY) Mandiri & Etika Hakim',
      position: [-3.8, 0, 0.8],
      meshType: 'ky_ethics_shield',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: 'Mandiri; usul hakim agung & jaga kehormatan hakim; diangkat/diberhentikan Presiden setuju DPR',
      visualMeaning: 'Perisai etika emas dan merah dengan bintang pengawasan berputar tenang melambangkan lembaga mandiri penjaga kehormatan, keluhuran martabat, dan perilaku hakim.',
      summary: 'Membentuk Komisi Yudisial yang bersifat mandiri untuk mengusulkan pengangkatan hakim agung serta menjaga dan menegakkan kehormatan, keluhuran martabat, dan perilaku hakim; anggotanya diangkat dan diberhentikan oleh Presiden dengan persetujuan DPR.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Komisi Yudisial bersifat mandiri yang berwenang mengusulkan pengangkatan hakim agung dan mempunyai wewenang lain dalam rangka menjaga dan menegakkan kehormatan, keluhuran martabat, serta perilaku hakim.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Anggota Komisi Yudisial harus mempunyai pengetahuan dan pengalaman di bidang hukum serta memiliki integritas dan kepribadian yang tidak tercela.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Anggota Komisi Yudisial diangkat dan diberhentikan oleh Presiden dengan persetujuan Dewan Perwakilan Rakyat.'
        },
        {
          label: 'Ayat (4)',
          text: '(4) Susunan, kedudukan, dan keanggotaan Komisi Yudisial diatur dengan undang-undang.'
        }
      ],
      verbatim: '(1) Komisi Yudisial bersifat mandiri yang berwenang mengusulkan pengangkatan hakim agung dan mempunyai wewenang lain dalam rangka menjaga dan menegakkan kehormatan, keluhuran martabat, serta perilaku hakim. (2) Anggota Komisi Yudisial harus mempunyai pengetahuan dan pengalaman di bidang hukum serta memiliki integritas dan kepribadian yang tidak tercela. (3) Anggota Komisi Yudisial diangkat dan diberhentikan oleh Presiden dengan persetujuan Dewan Perwakilan Rakyat. (4) Susunan, kedudukan, dan keanggotaan Komisi Yudisial diatur dengan undang-undang.',
      twkTip: 'Pasal 24B ayat (1) menyebut KY "mengusulkan pengangkatan hakim agung" (bukan hakim konstitusi) dan menjaga perilaku hakim. Pengangkatan & pemberhentian anggota KY dilakukan Presiden dengan persetujuan DPR (ayat 3).'
    },
    {
      id: 'pasal_24c',
      order: 4,
      code: 'Pasal 24C',
      title: 'Mahkamah Konstitusi (4 Wewenang, 1 Kewajiban & 9 Hakim 3-3-3)',
      position: [3.8, 0, -1.4],
      meshType: 'mk_nine_pillars',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: 'Final: uji UU vs UUD, sengketa lembaga, bubar parpol, PHPU; wajib putus pemakzulan; 9 hakim (3 MA, 3 DPR, 3 Presiden)',
      visualMeaning: 'Kitab UUD di tengah dikelilingi sembilan pilar hakim konstitusi yang terbagi dalam tiga kelompok warna (3 MA, 3 DPR, 3 Presiden) dengan stempel putusan final melambangkan pengawal konstitusi.',
      summary: 'Menetapkan 4 kewenangan tingkat pertama dan terakhir bersifat final MK (uji UU terhadap UUD, sengketa kewenangan lembaga negara yang kewenangannya diberikan UUD, pembubaran parpol, dan perselisihan hasil pemilu), 1 kewajiban memutus pendapat DPR soal pelanggaran Presiden/Wapres, serta susunan 9 hakim konstitusi (3 MA, 3 DPR, 3 Presiden).',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Mahkamah Konstitusi berwenang mengadili pada tingkat pertama dan terakhir yang putusannya bersifat final untuk menguji undang-undang terhadap Undang-Undang Dasar, memutus sengketa kewenangan lembaga negara yang kewenangannya diberikan oleh Undang-Undang Dasar, memutus pembubaran partai politik, dan memutus perselisihan tentang hasil pemilihan umum.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Mahkamah Konstitusi wajib memberikan putusan atas pendapat Dewan Perwakilan Rakyat mengenai dugaan pelanggaran oleh Presiden dan/atau Wakil Presiden menurut Undang-Undang Dasar.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Mahkamah Konstitusi mempunyai sembilan orang anggota hakim konstitusi yang ditetapkan oleh Presiden, yang diajukan masing-masing tiga orang oleh Mahkamah Agung, tiga orang oleh Dewan Perwakilan Rakyat, dan tiga orang oleh Presiden.'
        },
        {
          label: 'Ayat (4)',
          text: '(4) Ketua dan Wakil Ketua Mahkamah Konstitusi dipilih dari dan oleh hakim konstitusi.'
        },
        {
          label: 'Ayat (5)',
          text: '(5) Hakim konstitusi harus memiliki integritas dan kepribadian yang tidak tercela, adil, negarawan yang menguasai konstitusi dan ketatanegaraan, serta tidak merangkap sebagai pejabat negara.'
        },
        {
          label: 'Ayat (6)',
          text: '(6) Pengangkatan dan pemberhentian hakim konstitusi, hukum acara serta ketentuan lainnya tentang Mahkamah Konstitusi diatur dengan undang-undang.'
        }
      ],
      verbatim: '(1) Mahkamah Konstitusi berwenang mengadili pada tingkat pertama dan terakhir yang putusannya bersifat final untuk menguji undang-undang terhadap Undang-Undang Dasar, memutus sengketa kewenangan lembaga negara yang kewenangannya diberikan oleh Undang-Undang Dasar, memutus pembubaran partai politik, dan memutus perselisihan tentang hasil pemilihan umum. (2) Mahkamah Konstitusi wajib memberikan putusan atas pendapat Dewan Perwakilan Rakyat mengenai dugaan pelanggaran oleh Presiden dan/atau Wakil Presiden menurut Undang-Undang Dasar. (3) Mahkamah Konstitusi mempunyai sembilan orang anggota hakim konstitusi yang ditetapkan oleh Presiden, yang diajukan masing-masing tiga orang oleh Mahkamah Agung, tiga orang oleh Dewan Perwakilan Rakyat, dan tiga orang oleh Presiden. (4) Ketua dan Wakil Ketua Mahkamah Konstitusi dipilih dari dan oleh hakim konstitusi. (5) Hakim konstitusi harus memiliki integritas dan kepribadian yang tidak tercela, adil, negarawan yang menguasai konstitusi dan ketatanegaraan, serta tidak merangkap sebagai pejabat negara. (6) Pengangkatan dan pemberhentian hakim konstitusi, hukum acara serta ketentuan lainnya tentang Mahkamah Konstitusi diatur dengan undang-undang.',
      twkTip: 'Hafalkan rumus MK di Pasal 24C: 4 Wewenang Final (Uji UU vs UUD, Sengketa Lembaga Negara, Pembubaran Parpol, PHPU) + 1 Kewajiban (Putus Pemakzulan DPR) + Komposisi 9 Hakim 3-3-3 (3 MA, 3 DPR, 3 Presiden; syarat harus "negarawan").'
    },
    {
      id: 'pasal_25',
      order: 5,
      code: 'Pasal 25',
      title: 'Syarat Pengangkatan & Pemberhentian Hakim',
      position: [-3.8, 0, -3.6],
      meshType: 'judge_robe_badge',
      amendment: 'Naskah Asli',
      keyword: 'Syarat menjadi dan diperhentikan sebagai hakim ditetapkan undang-undang',
      visualMeaning: 'Simbol toga dan lencana yudisial yang berputar perlahan melambangkan kepastian hukum bagi syarat pengangkatan serta pemberhentian hakim.',
      summary: 'Menegaskan bahwa syarat-syarat untuk menjadi dan untuk diberhentikan/diperhentikan sebagai hakim ditetapkan dengan undang-undang (naskah asli, tidak diamandemen).',
      verbatim: 'Syarat-syarat untuk menjadi dan untuk diperhentikan sebagai hakim ditetapkan dengan undang-undang.',
      twkTip: 'Perhatikan ejaan asli pada Pasal 25 yang tidak diamandemen: tertulis kata "diperhentikan" dan merupakan pasal penutup Bab IX Kekuasaan Kehakiman.'
    },
    {
      id: 'pasal_25a',
      order: 6,
      code: 'Pasal 25A',
      title: 'Bab IXA: Negara Kepulauan Berciri Nusantara',
      position: [3.8, 0, -5.8],
      meshType: 'nusantara_archipelago',
      isAmendmentBranch: true,
      amendment: 'Amandemen II',
      keyword: 'NKRI negara kepulauan berciri Nusantara; batas & hak ditetapkan UU',
      visualMeaning: 'Gugusan pulau-pulau Nusantara di atas cakram biru samudra dengan cincin batas wilayah negara melambangkan kedaulatan wilayah NKRI sebagai negara kepulauan (Archipelagic State).',
      summary: 'Memuat Bab IXA tentang Wilayah Negara: menegaskan NKRI adalah sebuah negara kepulauan yang berciri Nusantara dengan wilayah yang batas-batas dan hak-haknya ditetapkan dengan undang-undang (Amandemen II).',
      verbatim: 'Negara Kesatuan Republik Indonesia adalah sebuah negara kepulauan yang berciri Nusantara dengan wilayah yang batas-batas dan hak-haknya ditetapkan dengan undang-undang.',
      twkTip: 'Pasal 25A (Bab IXA hasil Amandemen II) adalah afirmasi konstitusional Wawasan Nusantara dan prinsip Negara Kepulauan (UNCLOS 1982) sehingga laut antar-pulau merupakan pemersatu, bukan pemisah.'
    }
  ]
};
