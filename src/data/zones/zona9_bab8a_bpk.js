export const zona9Bab8aBpk = {
  id: 'zona9',
  group: 'Bab VIIIA — Badan Pemeriksa Keuangan',
  title: 'Zona 9: Ruang Audit BPK',
  subtitle: 'Bab VIIIA — Pemeriksaan Keuangan Negara (Pasal 23E–23G)',
  nextZoneId: 'zona10',
  room: { width: 12, depth: 16, wallColor: '#a3adb5', floorColor: '#848e95', accentColor: '#d97706' },
  spawn: { x: 0, z: 6.2, yaw: 0 },
  portal: { x: 0, z: -7.4, label: 'Masuk Balai Kehakiman & Wilayah — Bab IX–IXA' },
  loci: [
    {
      id: 'pasal_23e',
      order: 1,
      code: 'Pasal 23E',
      title: 'BPK Bebas Mandiri & Penyerahan Hasil Pemeriksaan',
      position: [-3.4, 0, 3.2],
      meshType: 'bpk_audit_lens',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: '1 BPK bebas dan mandiri; serahkan hasil ke DPR, DPD, DPRD sesuai kewenangan',
      visualMeaning: 'Kaca pembesar pemeriksaan melintas di atas laporan keuangan dengan tiga jalur penyerahan hasil ke DPR, DPD, dan DPRD melambangkan audit keuangan negara yang independen.',
      summary: 'Membentuk satu Badan Pemeriksa Keuangan (BPK) yang bebas dan mandiri untuk memeriksa pengelolaan dan tanggung jawab keuangan negara, serta mewajibkan hasil pemeriksaan diserahkan kepada DPR, DPD, dan DPRD sesuai kewenangannya untuk ditindaklanjuti.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Untuk memeriksa pengelolaan dan tanggung jawab tentang keuangan negara diadakan satu Badan Pemeriksa Keuangan yang bebas dan mandiri.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Hasil pemeriksaan keuangan negara diserahkan kepada Dewan Perwakilan Rakyat, Dewan Perwakilan Daerah, dan Dewan Perwakilan Rakyat Daerah, sesuai dengan kewenangannya.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Hasil pemeriksaan tersebut ditindaklanjuti oleh lembaga perwakilan dan/atau badan sesuai dengan undang-undang.'
        }
      ],
      verbatim: '(1) Untuk memeriksa pengelolaan dan tanggung jawab tentang keuangan negara diadakan satu Badan Pemeriksa Keuangan yang bebas dan mandiri. (2) Hasil pemeriksaan keuangan negara diserahkan kepada Dewan Perwakilan Rakyat, Dewan Perwakilan Daerah, dan Dewan Perwakilan Rakyat Daerah, sesuai dengan kewenangannya. (3) Hasil pemeriksaan tersebut ditindaklanjuti oleh lembaga perwakilan dan/atau badan sesuai dengan undang-undang.',
      twkTip: 'Catat tiga penerima hasil pemeriksaan BPK di Pasal 23E ayat (2): DPR, DPD, DAN DPRD sesuai kewenangannya—bukan diserahkan kepada Presiden.'
    },
    {
      id: 'pasal_23f',
      order: 2,
      code: 'Pasal 23F',
      title: 'Pemilihan Anggota & Pimpinan BPK',
      position: [3.4, 0, -0.5],
      meshType: 'bpk_selection_ring',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: 'Anggota BPK dipilih DPR perhatikan pertimbangan DPD, diresmikan Presiden; pimpinan oleh anggota',
      visualMeaning: 'Lingkaran anggota pemeriksa mengelilingi satu kursi pimpinan di tengah dengan jalur DPR–DPD–Presiden menandakan legitimasi pemilihan anggota dan kemandirian penentuan pimpinan internal.',
      summary: 'Mengatur mekanisme pengisian keanggotaan BPK yang dipilih oleh DPR dengan memperhatikan pertimbangan DPD lalu diresmikan oleh Presiden, sedangkan pimpinan BPK dipilih dari dan oleh anggota.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Anggota Badan Pemeriksa Keuangan dipilih oleh Dewan Perwakilan Rakyat dengan memperhatikan pertimbangan Dewan Perwakilan Daerah dan diresmikan oleh Presiden.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Pimpinan Badan Pemeriksa Keuangan dipilih dari dan oleh anggota.'
        }
      ],
      verbatim: '(1) Anggota Badan Pemeriksa Keuangan dipilih oleh Dewan Perwakilan Rakyat dengan memperhatikan pertimbangan Dewan Perwakilan Daerah dan diresmikan oleh Presiden. (2) Pimpinan Badan Pemeriksa Keuangan dipilih dari dan oleh anggota.',
      twkTip: 'Perhatikan alur pengisian BPK pada Pasal 23F: dipilih oleh DPR → memperhatikan pertimbangan DPD → diresmikan Presiden; dan pimpinannya dipilih dari dan oleh anggota BPK (sama seperti pimpinan MA dan MK).'
    },
    {
      id: 'pasal_23g',
      order: 3,
      code: 'Pasal 23G',
      title: 'Kedudukan BPK di Ibu Kota & Perwakilan Tiap Provinsi',
      position: [-3.4, 0, -4.2],
      meshType: 'bpk_province_map',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: 'BPK berkedudukan di ibu kota negara; memiliki perwakilan di setiap provinsi',
      visualMeaning: 'Menara pusat BPK di ibu kota yang memancarkan garis penghubung ke node perwakilan provinsi di sekelilingnya melambangkan jangkauan pemeriksaan keuangan dari pusat hingga daerah.',
      summary: 'Menetapkan BPK berkedudukan di ibu kota negara dan wajib memiliki perwakilan di setiap provinsi, dengan ketentuan lebih lanjut diatur undang-undang (Amandemen III).',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Badan Pemeriksa Keuangan berkedudukan di ibu kota negara, dan memiliki perwakilan di setiap provinsi.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Ketentuan lebih lanjut mengenai Badan Pemeriksa Keuangan diatur dengan undang-undang.'
        }
      ],
      verbatim: '(1) Badan Pemeriksa Keuangan berkedudukan di ibu kota negara, dan memiliki perwakilan di setiap provinsi. (2) Ketentuan lebih lanjut mengenai Badan Pemeriksa Keuangan diatur dengan undang-undang.',
      twkTip: 'Berbeda dengan MK yang hanya berkedudukan di ibu kota negara, BPK diwajibkan oleh Pasal 23G ayat (1) untuk memiliki perwakilan di setiap provinsi.'
    }
  ]
};
