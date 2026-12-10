export const zona3dBab3Kewenangan = {
  id: 'zona3d',
  group: 'Bab III — Kekuasaan Pemerintahan (4 Ruangan)',
  title: 'Zona 3D: Galeri Kewenangan Khusus',
  subtitle: 'Bab III — Panglima, Perang, Diplomat, Grasi & Dewan (Pasal 10–16)',
  nextZoneId: 'zona4',
  room: { width: 16, depth: 24, wallColor: '#8eb6ba', floorColor: '#75979b', accentColor: '#ca8a04' },
  spawn: { x: 0, z: 10.2, yaw: 0 },
  portal: { x: 0, z: -11.4, label: 'Masuk Balai Kabinet — Bab IV–V' },
  loci: [
    {
      id: 'pasal_10',
      order: 1,
      code: 'Pasal 10',
      title: 'Kekuasaan Tertinggi atas TNI (Tri Matra)',
      position: [-4.2, 0, 7.2],
      meshType: 'tri_matra_emblem',
      amendment: 'Naskah Asli',
      keyword: 'Presiden pegang kekuasaan tertinggi atas AD, AL, dan AU',
      visualMeaning: 'Tiga lencana matra (hijau Darat, biru Laut, biru langit Udara) menyatu pada poros komando emas melambangkan Presiden sebagai panglima tertinggi angkatan bersenjata.',
      summary: 'Menetapkan Presiden memegang kekuasaan yang tertinggi atas Angkatan Darat, Angkatan Laut, dan Angkatan Udara (naskah asli, tidak diamandemen).',
      verbatim: 'Presiden memegang kekuasaan yang tertinggi atas Angkatan Darat, Angkatan Laut dan Angkatan Udara.',
      twkTip: 'Pasal 10 tidak menyebut Kepolisian (Polri diatur di Pasal 30) dan merupakan kekuasaan Presiden sebagai kepala negara.'
    },
    {
      id: 'pasal_11',
      order: 2,
      code: 'Pasal 11',
      title: 'Perang, Perdamaian & Perjanjian Internasional',
      position: [4.2, 0, 4.6],
      meshType: 'war_peace_arch',
      amendment: 'Ayat (1) Amandemen IV; Ayat (2–3) Amandemen III',
      keyword: 'Perang, damai, & perjanjian berdampak luas wajib persetujuan DPR',
      visualMeaning: 'Meriam dan ranting damai berada seimbang di bawah lengkung persetujuan DPR melambangkan kontrol parlemen atas keputusan perang dan perjanjian penting.',
      summary: 'Presiden menyatakan perang, membuat perdamaian dan perjanjian dengan negara lain dengan persetujuan DPR, serta wajib memperoleh persetujuan DPR untuk perjanjian internasional yang berdampak luas bagi rakyat, beban keuangan negara, atau perubahan UU.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Presiden dengan persetujuan Dewan Perwakilan Rakyat menyatakan perang, membuat perdamaian dan perjanjian dengan negara lain.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Presiden dalam membuat perjanjian internasional lainnya yang menimbulkan akibat yang luas dan mendasar bagi kehidupan rakyat yang terkait dengan beban keuangan negara, dan/atau mengharuskan perubahan atau pembentukan undang-undang harus dengan persetujuan Dewan Perwakilan Rakyat.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Ketentuan lebih lanjut tentang perjanjian internasional diatur dengan undang-undang.'
        }
      ],
      verbatim: '(1) Presiden dengan persetujuan Dewan Perwakilan Rakyat menyatakan perang, membuat perdamaian dan perjanjian dengan negara lain. (2) Presiden dalam membuat perjanjian internasional lainnya yang menimbulkan akibat yang luas dan mendasar bagi kehidupan rakyat yang terkait dengan beban keuangan negara, dan/atau mengharuskan perubahan atau pembentukan undang-undang harus dengan persetujuan Dewan Perwakilan Rakyat. (3) Ketentuan lebih lanjut tentang perjanjian internasional diatur dengan undang-undang.',
      twkTip: 'Bedakan kata kuncinya: Pasal 11 memakai "dengan persetujuan DPR" (mengikat), berbeda dengan pengangkatan duta/amnesti di Pasal 13–14 yang memakai "memperhatikan pertimbangan DPR".'
    },
    {
      id: 'pasal_12',
      order: 3,
      code: 'Pasal 12',
      title: 'Pernyataan Keadaan Bahaya',
      position: [-4.2, 0, 2.0],
      meshType: 'danger_beacon',
      amendment: 'Naskah Asli',
      keyword: 'Presiden nyatakan keadaan bahaya; syarat & akibat diatur UU',
      visualMeaning: 'Menara suar darurat dengan lampu sirene merah-oranye berputar menandakan kewenangan deklarasi keadaan darurat oleh Presiden berdasarkan undang-undang.',
      summary: 'Menetapkan Presiden menyatakan keadaan bahaya, sedangkan syarat-syarat dan akibatnya ditetapkan dengan undang-undang (naskah asli).',
      verbatim: 'Presiden menyatakan keadaan bahaya. Syarat-syarat dan akibatnya keadaan bahaya ditetapkan dengan undang-undang.',
      twkTip: 'Bedakan Pasal 12 (keadaan bahaya → ditetapkan dengan UU) dengan Pasal 22 (kegentingan yang memaksa → Presiden menetapkan Perppu).'
    },
    {
      id: 'pasal_13',
      order: 4,
      code: 'Pasal 13',
      title: 'Pengangkatan Duta, Konsul & Penempatan Duta Asing',
      position: [4.2, 0, -0.6],
      meshType: 'diplomat_globe',
      amendment: 'Ayat (1) Naskah Asli; Ayat (2–3) Amandemen I',
      keyword: 'Angkat duta & konsul; angkat duta & terima duta asing perhatikan pertimbangan DPR',
      visualMeaning: 'Bola dunia berputar dengan dua bendera diplomatik melambangkan hubungan luar negeri serta pengawasan pertimbangan DPR dalam pengangkatan dan penerimaan duta.',
      summary: 'Presiden mengangkat duta dan konsul, serta wajib memperhatikan pertimbangan DPR baik saat mengangkat duta Indonesia maupun saat menerima penempatan duta negara lain.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Presiden mengangkat duta dan konsul.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Dalam hal mengangkat duta, Presiden memperhatikan pertimbangan Dewan Perwakilan Rakyat.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Presiden menerima penempatan duta negara lain dengan memperhatikan pertimbangan Dewan Perwakilan Rakyat.'
        }
      ],
      verbatim: '(1) Presiden mengangkat duta dan konsul. (2) Dalam hal mengangkat duta, Presiden memperhatikan pertimbangan Dewan Perwakilan Rakyat. (3) Presiden menerima penempatan duta negara lain dengan memperhatikan pertimbangan Dewan Perwakilan Rakyat.',
      twkTip: 'Perhatikan ketelitian ayat (1) vs (2): pada ayat (1) Presiden mengangkat "duta dan konsul", sedangkan kewajiban pertimbangan DPR di ayat (2) dan (3) secara eksplisit menyebut "duta" dan "duta negara lain".'
    },
    {
      id: 'pasal_14',
      order: 5,
      code: 'Pasal 14',
      title: 'Hak Prerogatif Grasi, Rehabilitasi, Amnesti & Abolisi',
      position: [-4.2, 0, -3.2],
      meshType: 'twin_pardon_doors',
      amendment: 'Amandemen I',
      keyword: 'Grasi & Rehabilitasi (pertimbangan MA) vs Amnesti & Abolisi (pertimbangan DPR)',
      visualMeaning: 'Dua gerbang kontras berdampingan: pintu kiri biru-emas (Grasi & Rehabilitasi bersama MA) dan pintu kanan hijau-merah (Amnesti & Abolisi bersama DPR).',
      summary: 'Membagi dua jalur kewenangan pengampunan Presiden pasca-Amandemen I: grasi dan rehabilitasi diberikan dengan memperhatikan pertimbangan Mahkamah Agung, sedangkan amnesti dan abolisi dengan memperhatikan pertimbangan DPR.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Presiden memberi grasi dan rehabilitasi dengan memperhatikan pertimbangan Mahkamah Agung.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Presiden memberi amnesti dan abolisi dengan memperhatikan pertimbangan Dewan Perwakilan Rakyat.'
        }
      ],
      verbatim: '(1) Presiden memberi grasi dan rehabilitasi dengan memperhatikan pertimbangan Mahkamah Agung. (2) Presiden memberi amnesti dan abolisi dengan memperhatikan pertimbangan Dewan Perwakilan Rakyat.',
      twkTip: 'Jebakan langganan TWK: GR-MA (Grasi & Rehabilitasi = pertimbangan Mahkamah Agung) vs AA-DPR (Amnesti & Abolisi = pertimbangan DPR). Jangan sampai tertukar!'
    },
    {
      id: 'pasal_15',
      order: 6,
      code: 'Pasal 15',
      title: 'Pemberian Gelar, Tanda Jasa & Kehormatan',
      position: [4.2, 0, -5.8],
      meshType: 'honor_medals',
      amendment: 'Amandemen I',
      keyword: 'Gelar, tanda jasa, & tanda kehormatan diatur dengan UU',
      visualMeaning: 'Bintang jasa emas bersudut dan pita merah-putih berputar perlahan melambangkan penghargaan negara yang kini berlandaskan undang-undang.',
      summary: 'Menegaskan Presiden memberi gelar, tanda jasa, dan lain-lain tanda kehormatan yang diatur dengan undang-undang (Amandemen I).',
      verbatim: 'Presiden memberi gelar, tanda jasa, dan lain-lain tanda kehormatan yang diatur dengan undang-undang.',
      twkTip: 'Tambahan frasa Amandemen I pada Pasal 15 adalah "yang diatur dengan undang-undang" (naskah asli tidak mencantumkannya).'
    },
    {
      id: 'pasal_16',
      order: 7,
      code: 'Pasal 16',
      title: 'Pembentukan Dewan Pertimbangan Presiden',
      position: [-4.2, 0, -8.4],
      meshType: 'advisory_roundtable',
      amendment: 'Amandemen IV',
      keyword: 'Presiden bentuk dewan pertimbangan pemberi nasihat; diatur dalam UU',
      visualMeaning: 'Meja bundar dewan dengan kursi melingkar di sekeliling lambang nasihat melambangkan badan penasihat yang langsung dibentuk oleh Presiden.',
      summary: 'Menggantikan posisi Dewan Pertimbangan Agung (Bab IV dihapus) dengan memberi kewenangan kepada Presiden membentuk suatu dewan pertimbangan penasihat yang diatur dalam undang-undang.',
      verbatim: 'Presiden membentuk suatu dewan pertimbangan yang bertugas memberikan nasihat dan pertimbangan kepada Presiden, yang selanjutnya diatur dalam undang-undang.',
      twkTip: 'Pasca-Amandemen IV, Dewan Pertimbangan Agung (DPA) sebagai lembaga tinggi negara di Bab IV dihapus, dan diganti Dewan Pertimbangan Presiden di bawah Presiden pada Pasal 16.'
    }
  ]
};
