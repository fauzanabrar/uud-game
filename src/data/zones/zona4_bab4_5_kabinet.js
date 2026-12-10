export const zona4Bab45Kabinet = {
  id: 'zona4',
  group: 'Bab IV–V — DPA & Kementerian',
  title: 'Zona 4: Balai Kabinet & Monumen DPA',
  subtitle: 'Bab IV (Dihapus) & Bab V Kementerian Negara (Pasal 17)',
  nextZoneId: 'zona5',
  room: { width: 12, depth: 14, wallColor: '#c5a88e', floorColor: '#a18976', accentColor: '#d97706' },
  spawn: { x: 0, z: 5.2, yaw: 0 },
  portal: { x: 0, z: -6.4, label: 'Masuk Balai Pemda — Bab VI' },
  loci: [
    {
      id: 'bab4_dpa',
      order: 1,
      code: 'Bab IV (Dihapus)',
      title: 'Penghapusan Dewan Pertimbangan Agung',
      position: [-3.2, 0, 1.6],
      meshType: 'sealed_dpa_monument',
      isAbolished: true,
      amendment: 'Dihapus pada Perubahan IV (2002)',
      keyword: 'Bab IV DPA dihapus; fungsi penasihat pindah ke Pasal 16 Wantimpres',
      visualMeaning: 'Pilar batu terpotong yang disegel palang silang merah-emas menandakan Bab IV tentang Dewan Pertimbangan Agung (DPA) telah dihapus pada Amandemen IV.',
      summary: 'Pada naskah asli UUD 1945, Bab IV mengatur Dewan Pertimbangan Agung (DPA) sebagai lembaga tinggi negara yang berdiri sendiri. Melalui Perubahan Keempat tahun 2002, Bab IV seluruhnya dihapus dan fungsi pemberian nasihat kepada Presiden dialihkan ke dewan pertimbangan di bawah Presiden pada Pasal 16.',
      verbatim: 'Bab IV tentang Dewan Pertimbangan Agung telah dihapus pada Perubahan Keempat Undang-Undang Dasar Negara Republik Indonesia Tahun 1945, dan tugas memberikan nasihat kepada Presiden beralih ke dewan pertimbangan pada Pasal 16.',
      twkTip: 'Jebakan klasik CPNS: DPA bukan lagi lembaga tinggi negara, melainkan dihapus pada Amandemen IV (2002) dan posisinya digantikan oleh Dewan Pertimbangan Presiden (Wantimpres) berdasarkan Pasal 16.'
    },
    {
      id: 'pasal_17',
      order: 2,
      code: 'Pasal 17',
      title: 'Kementerian Negara & Hak Prerogatif Menteri',
      position: [3.2, 0, -1.6],
      meshType: 'cabinet_briefcases',
      amendment: 'Ayat (1) Naskah Asli; Ayat (2–3) Amandemen I; Ayat (4) Amandemen III',
      keyword: 'Presiden dibantu menteri; diangkat & diberhentikan Presiden; diatur UU',
      visualMeaning: 'Tiga tas kerja kementerian mengorbit meja kabinet pusat melambangkan menteri-menteri negara yang membantu Presiden pada bidang urusan tertentu.',
      summary: 'Mengatur posisi menteri negara sebagai pembantu Presiden yang diangkat dan diberhentikan langsung oleh Presiden (hak prerogatif), membidangi urusan tertentu, serta pengaturan pembentukan, pengubahan, dan pembubarannya dalam undang-undang.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Presiden dibantu oleh menteri-menteri negara.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Menteri-menteri itu diangkat dan diberhentikan oleh Presiden.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Setiap menteri membidangi urusan tertentu dalam pemerintahan.'
        },
        {
          label: 'Ayat (4)',
          text: '(4) Pembentukan, pengubahan, dan pembubaran kementerian negara diatur dalam undang-undang.'
        }
      ],
      verbatim: '(1) Presiden dibantu oleh menteri-menteri negara. (2) Menteri-menteri itu diangkat dan diberhentikan oleh Presiden. (3) Setiap menteri membidangi urusan tertentu dalam pemerintahan. (4) Pembentukan, pengubahan, dan pembubaran kementerian negara diatur dalam undang-undang.',
      twkTip: 'Ingat ciri sistem presidensial di Pasal 17: menteri bertanggung jawab kepada Presiden (bukan DPR), namun pembentukan, pengubahan, dan pembubaran kementerian negara wajib berpedoman pada undang-undang (UU Kementerian Negara).'
    }
  ]
};
