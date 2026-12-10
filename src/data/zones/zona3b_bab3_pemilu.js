export const zona3bBab3Pemilu = {
  id: 'zona3b',
  group: 'Bab III — Kekuasaan Pemerintahan (4 Ruangan)',
  title: 'Zona 3B: Ruang Pemilu & Masa Jabatan',
  subtitle: 'Bab III — Syarat, Pilpres, & Masa Jabatan (Pasal 6–7)',
  nextZoneId: 'zona3c',
  room: { width: 12, depth: 16, wallColor: '#d4c294', floorColor: '#af9f78', accentColor: '#c2410c' },
  spawn: { x: 0, z: 6.2, yaw: 0 },
  portal: { x: 0, z: -7.4, label: 'Masuk Ruang Krisis & Sumpah — Pasal 7A–9' },
  loci: [
    {
      id: 'pasal_6',
      order: 1,
      code: 'Pasal 6',
      title: 'Syarat Calon Presiden & Wakil Presiden',
      position: [-3.4, 0, 3.2],
      meshType: 'citizen_passport',
      amendment: 'Amandemen III',
      keyword: 'WNI sejak lahir, tak pernah terima WN lain/khianat, sehat rohani jasmani',
      visualMeaning: 'Paspor WNI berlambang merah-putih berpasangan dengan kristal keseimbangan rohani dan jasmani menegaskan syarat kewarganegaraan dan integritas calon pemimpin.',
      summary: 'Mengatur syarat konstitusional calon Presiden dan Wakil Presiden pasca-Amandemen III (mengganti syarat lama "orang Indonesia asli") dengan rincian lebih lanjut di undang-undang.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Calon Presiden dan calon Wakil Presiden harus seorang warga negara Indonesia sejak kelahirannya dan tidak pernah menerima kewarganegaraan lain karena kehendaknya sendiri, tidak pernah mengkhianati negara, serta mampu secara rohani dan jasmani untuk melaksanakan tugas dan kewajiban sebagai Presiden dan Wakil Presiden.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Syarat-syarat untuk menjadi Presiden dan Wakil Presiden diatur lebih lanjut dengan undang-undang.'
        }
      ],
      verbatim: '(1) Calon Presiden dan calon Wakil Presiden harus seorang warga negara Indonesia sejak kelahirannya dan tidak pernah menerima kewarganegaraan lain karena kehendaknya sendiri, tidak pernah mengkhianati negara, serta mampu secara rohani dan jasmani untuk melaksanakan tugas dan kewajiban sebagai Presiden dan Wakil Presiden. (2) Syarat-syarat untuk menjadi Presiden dan Wakil Presiden diatur lebih lanjut dengan undang-undang.',
      twkTip: 'Perhatikan perubahan Amandemen III: frasa "orang Indonesia asli" dihapus dan diganti dengan "warga negara Indonesia sejak kelahirannya dan tidak pernah menerima kewarganegaraan lain karena kehendaknya sendiri".'
    },
    {
      id: 'pasal_6a',
      order: 2,
      code: 'Pasal 6A',
      title: 'Pemilihan Langsung Presiden & Wakil Presiden',
      position: [3.4, 0, -0.5],
      meshType: 'election_ballot_chart',
      isAmendmentBranch: true,
      amendment: 'Ayat (1–3, 5) Amandemen III; Ayat (4) Amandemen IV',
      keyword: 'Dipilih langsung 1 pasangan, usulan parpol, ambang >50% + ≥20% di >1/2 provinsi, putaran kedua',
      visualMeaning: 'Kotak suara pasangan calon bersama tiga batang grafik bertingkat melambangkan pemilihan langsung oleh rakyat serta ambang batas sebaran provinsi dan mekanisme putaran kedua.',
      summary: 'Mengatur mekanisme lengkap Pilpres langsung dalam satu pasangan, pengusulan oleh partai politik/gabungan parpol, syarat kemenangan putaran pertama (>50% suara nasional + ≥20% di lebih dari setengah provinsi), dan putaran kedua.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Presiden dan Wakil Presiden dipilih dalam satu pasangan secara langsung oleh rakyat.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Pasangan calon Presiden dan Wakil Presiden diusulkan oleh partai politik atau gabungan partai politik peserta pemilihan umum sebelum pelaksanaan pemilihan umum.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Pasangan calon Presiden dan Wakil Presiden yang mendapatkan suara lebih dari lima puluh persen dari jumlah suara dalam pemilihan umum dengan sedikitnya dua puluh persen suara di setiap provinsi yang tersebar di lebih dari setengah jumlah provinsi di Indonesia, dilantik menjadi Presiden dan Wakil Presiden.'
        },
        {
          label: 'Ayat (4)',
          text: '(4) Dalam hal tidak ada pasangan calon Presiden dan Wakil Presiden terpilih dua pasangan calon yang memperoleh suara terbanyak pertama dan kedua dalam pemilihan umum dipilih oleh rakyat secara langsung dan pasangan yang memperoleh suara rakyat terbanyak dilantik sebagai Presiden dan Wakil Presiden.'
        },
        {
          label: 'Ayat (5)',
          text: '(5) Tata cara pelaksanaan pemilihan Presiden dan Wakil Presiden lebih lanjut diatur dalam undang-undang.'
        }
      ],
      verbatim: '(1) Presiden dan Wakil Presiden dipilih dalam satu pasangan secara langsung oleh rakyat. (2) Pasangan calon Presiden dan Wakil Presiden diusulkan oleh partai politik atau gabungan partai politik peserta pemilihan umum sebelum pelaksanaan pemilihan umum. (3) Pasangan calon Presiden dan Wakil Presiden yang mendapatkan suara lebih dari lima puluh persen dari jumlah suara dalam pemilihan umum dengan sedikitnya dua puluh persen suara di setiap provinsi yang tersebar di lebih dari setengah jumlah provinsi di Indonesia, dilantik menjadi Presiden dan Wakil Presiden. (4) Dalam hal tidak ada pasangan calon Presiden dan Wakil Presiden terpilih dua pasangan calon yang memperoleh suara terbanyak pertama dan kedua dalam pemilihan umum dipilih oleh rakyat secara langsung dan pasangan yang memperoleh suara rakyat terbanyak dilantik sebagai Presiden dan Wakil Presiden. (5) Tata cara pelaksanaan pemilihan Presiden dan Wakil Presiden lebih lanjut diatur dalam undang-undang.',
      twkTip: 'Hafalkan angka kunci Pasal 6A ayat (3): >50% suara nasional DAN sedikitnya 20% suara di setiap provinsi pada >1/2 jumlah provinsi. Ayat (4) putaran kedua disahkan pada Amandemen IV (bukan III) agar tidak dipilih MPR.'
    },
    {
      id: 'pasal_7',
      order: 3,
      code: 'Pasal 7',
      title: 'Masa Jabatan Presiden & Wakil Presiden',
      position: [-3.4, 0, -4.2],
      meshType: 'five_year_dial',
      amendment: 'Amandemen I',
      keyword: 'Masa jabatan 5 tahun, dipilih kembali maksimal 1 kali',
      visualMeaning: 'Cincin jam lima tahun dengan lengkung putaran kedua tunggal melambangkan batas konstitusional maksimal dua periode masa jabatan.',
      summary: 'Membatasi masa jabatan Presiden dan Wakil Presiden selama lima tahun dan hanya dapat dipilih kembali dalam jabatan yang sama untuk satu kali masa jabatan (Amandemen I).',
      verbatim: 'Presiden dan Wakil Presiden memegang jabatan selama lima tahun, dan sesudahnya dapat dipilih kembali dalam jabatan yang sama, hanya untuk satu kali masa jabatan.',
      twkTip: 'Pasal 7 adalah salah satu pasal paling penting pada Amandemen I (1999) untuk mengakhiri kekuasaan tanpa batas: naskah asli dahulu hanya berbunyi "sesudahnya dapat dipilih kembali" tanpa kata "hanya untuk satu kali masa jabatan".'
    }
  ]
};
