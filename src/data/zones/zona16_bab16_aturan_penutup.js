export const zona16Bab16AturanPenutup = {
  id: 'zona16',
  group: 'Bab XVI & Aturan Penutup — Perubahan UUD, Peralihan & Tambahan',
  title: 'Zona 16: Ruang Konstitusi & Arsip Penutup',
  subtitle: 'Bab XVI (Pasal 37), Aturan Peralihan (I–III) & Aturan Tambahan (I–II)',
  nextZoneId: 'zona0',
  room: { width: 14, depth: 20, wallColor: '#b89b8c', floorColor: '#a18679', accentColor: '#7f1d1d' },
  spawn: { x: 0, z: 8.2, yaw: 0 },
  portal: { x: 0, z: -9.4, label: 'Kembali ke Gerbang Proklamasi' },
  loci: [
    {
      id: 'pasal_37',
      order: 1,
      code: 'Pasal 37',
      title: 'Syarat Perubahan UUD & Klausul Abadi NKRI',
      position: [-3.8, 0, 5.2],
      meshType: 'amendment_lock_pillars',
      amendment: 'Amandemen IV',
      keyword: 'Usul 1/3 MPR tertulis + alasan; sidang hadir 2/3; setuju 50%+1 seluruh MPR; bentuk NKRI tak dapat diubah',
      visualMeaning: 'Kitab UUD di atas tiga jenjang kuorum (1/3 pengusul, 2/3 hadir, 50%+1 persetujuan seluruh MPR) dengan gembok abadi NKRI di puncaknya melambangkan ketatnya prosedur amandemen.',
      summary: 'Mengatur prosedur ketat perubahan pasal-pasal UUD oleh MPR: diusulkan minimal 1/3 anggota MPR secara tertulis dan jelas alasan/bagian yang diubah; sidang dihadiri minimal 2/3 anggota MPR; putusan disetujui minimal 50% + 1 dari seluruh anggota MPR; serta menegaskan bentuk Negara Kesatuan Republik Indonesia tidak dapat diubah.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Usul perubahan pasal-pasal Undang-Undang Dasar dapat diagendakan dalam sidang Majelis Permusyawaratan Rakyat apabila diajukan oleh sekurang-kurangnya 1/3 dari jumlah anggota Majelis Permusyawaratan Rakyat.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Setiap usul perubahan pasal-pasal Undang-Undang Dasar diajukan secara tertulis dan ditunjukkan dengan jelas bagian yang diusulkan untuk diubah beserta alasannya.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Untuk mengubah pasal-pasal Undang-Undang Dasar, sidang Majelis Permusyawaratan Rakyat dihadiri sekurang-kurangnya 2/3 dari jumlah anggota Majelis Permusyawaratan Rakyat.'
        },
        {
          label: 'Ayat (4)',
          text: '(4) Putusan untuk mengubah pasal-pasal Undang-Undang Dasar dilakukan dengan persetujuan sekurang-kurangnya lima puluh persen ditambah satu anggota dari seluruh anggota Majelis Permusyawaratan Rakyat.'
        },
        {
          label: 'Ayat (5)',
          text: '(5) Khusus mengenai bentuk Negara Kesatuan Republik Indonesia tidak dapat dilakukan perubahan.'
        }
      ],
      verbatim: '(1) Usul perubahan pasal-pasal Undang-Undang Dasar dapat diagendakan dalam sidang Majelis Permusyawaratan Rakyat apabila diajukan oleh sekurang-kurangnya 1/3 dari jumlah anggota Majelis Permusyawaratan Rakyat. (2) Setiap usul perubahan pasal-pasal Undang-Undang Dasar diajukan secara tertulis dan ditunjukkan dengan jelas bagian yang diusulkan untuk diubah beserta alasannya. (3) Untuk mengubah pasal-pasal Undang-Undang Dasar, sidang Majelis Permusyawaratan Rakyat dihadiri sekurang-kurangnya 2/3 dari jumlah anggota Majelis Permusyawaratan Rakyat. (4) Putusan untuk mengubah pasal-pasal Undang-Undang Dasar dilakukan dengan persetujuan sekurang-kurangnya lima puluh persen ditambah satu anggota dari seluruh anggota Majelis Permusyawaratan Rakyat. (5) Khusus mengenai bentuk Negara Kesatuan Republik Indonesia tidak dapat dilakukan perubahan.',
      twkTip: 'Perhatikan jebakan halus ayat (4) vs Pasal 7B ayat (7): untuk mengubah UUD, persetujuan minimal adalah 50% + 1 dari SELURUH anggota MPR (bukan hanya dari anggota yang hadir!), dengan kuorum hadir 2/3 dan pengusul minimal 1/3.'
    },
    {
      id: 'aturan_peralihan_1',
      order: 2,
      code: 'Aturan Peralihan I',
      title: 'Keberlakuan Peraturan Lama Selama Masa Transisi',
      position: [3.8, 0, 3.0],
      meshType: 'transition_law_bridge',
      amendment: 'Amandemen IV',
      keyword: 'Peraturan perundang-undangan yang ada tetap berlaku selama belum diadakan yang baru',
      visualMeaning: 'Jembatan yang menghubungkan regulasi lama menuju hukum baru melambangkan asas kontinuitas hukum agar tidak terjadi kekosongan aturan saat UUD diamandemen.',
      summary: 'Menjamin bahwa segala peraturan perundang-undangan yang ada masih tetap berlaku selama belum diadakan yang baru menurut Undang-Undang Dasar hasil amandemen.',
      verbatim: 'Segala peraturan perundang-undangan yang ada masih tetap berlaku selama belum diadakan yang baru menurut Undang-Undang Dasar ini.',
      twkTip: 'Aturan Peralihan Pasal I berfungsi mencegah kekosongan hukum (rechtsvacuum) sehingga peraturan lama tetap sah hingga dicabut/diganti undang-undang baru.'
    },
    {
      id: 'aturan_peralihan_2',
      order: 3,
      code: 'Aturan Peralihan II',
      title: 'Keberlanjutan Fungsi Lembaga Negara Masa Transisi',
      position: [-3.8, 0, 0.8],
      meshType: 'transition_institution_gear',
      amendment: 'Amandemen IV',
      keyword: 'Semua lembaga negara tetap berfungsi sepanjang laksanakan UUD & belum ada yang baru',
      visualMeaning: 'Roda penggerak lembaga negara yang tetap berputar berkesinambungan melambangkan stabilitas jalannya pemerintahan selama masa penyesuaian kelembagaan baru.',
      summary: 'Menetapkan semua lembaga negara yang ada masih tetap berfungsi sepanjang untuk melaksanakan ketentuan UUD dan belum diadakan yang baru menurut UUD hasil perubahan.',
      verbatim: 'Semua lembaga negara yang ada masih tetap berfungsi sepanjang untuk melaksanakan ketentuan Undang-Undang Dasar dan belum diadakan yang baru menurut Undang-Undang Dasar ini.',
      twkTip: 'Bedakan tegas: Aturan Peralihan I mengatur keberlakuan PERATURAN perundang-undangan, sedangkan Aturan Peralihan II mengatur keberlanjutan fungsi LEMBAGA negara.'
    },
    {
      id: 'aturan_peralihan_3',
      order: 4,
      code: 'Aturan Peralihan III',
      title: 'Tenggat Pembentukan MK & Pelaksana Sementara MA',
      position: [3.8, 0, -1.4],
      meshType: 'mk_founding_clock',
      amendment: 'Amandemen IV',
      keyword: 'MK dibentuk paling lambat 17 Agustus 2003; sebelum dibentuk dilakukan MA',
      visualMeaning: 'Jam penanda batas 17 Agustus 2003 di antara pilar Mahkamah Agung dan Mahkamah Konstitusi melambangkan masa transisi kewenangan MK oleh MA sebelum resmi terbentuk.',
      summary: 'Menetapkan pembentukan Mahkamah Konstitusi selambat-lambatnya pada 17 Agustus 2003, dan sebelum dibentuk segala kewenangannya dijalankan oleh Mahkamah Agung.',
      verbatim: 'Mahkamah Konstitusi dibentuk selambat-lambatnya pada 17 Agustus 2003 dan sebelum dibentuk segala kewenangannya dilakukan oleh Mahkamah Agung.',
      twkTip: 'Tanggal wajib ingat di TWK: 17 Agustus 2003 adalah tenggat maksimal pembentukan Mahkamah Konstitusi dalam Aturan Peralihan Pasal III (sebelumnya wewenang MK diemban sementara oleh MA).'
    },
    {
      id: 'aturan_tambahan_1',
      order: 5,
      code: 'Aturan Tambahan I',
      title: 'Peninjauan Status Hukum Tap MPRS & Tap MPR',
      position: [-3.8, 0, -3.6],
      meshType: 'tap_mpr_review_desk',
      amendment: 'Amandemen IV',
      keyword: 'MPR tinjau materi & status hukum Tap MPRS dan Tap MPR pada sidang MPR tahun 2003',
      visualMeaning: 'Meja arsip dengan gulungan Ketetapan MPRS dan MPR menuju palu sidang tahun 2003 melambangkan penataan ulang hierarki hukum ketetapan MPR pasca-amandemen.',
      summary: 'Menugasi MPR untuk melakukan peninjauan terhadap materi dan status hukum Ketetapan MPRS dan Ketetapan MPR guna diambil putusan pada sidang MPR tahun 2003.',
      verbatim: 'Majelis Permusyawaratan Rakyat ditugasi untuk melakukan peninjauan terhadap materi dan status hukum Ketetapan Majelis Permusyawaratan Rakyat Sementara dan Ketetapan Majelis Permusyawaratan Rakyat untuk diambil putusan pada sidang Majelis Permusyawaratan Rakyat tahun 2003.',
      twkTip: 'Aturan Tambahan Pasal I dilaksanakan melalui lahirnya Ketetapan MPR RI Nomor I/MPR/2003 tentang Peninjauan Terhadap Materi dan Status Hukum Ketetapan MPRS dan Tap MPR 1960–2002.'
    },
    {
      id: 'aturan_tambahan_2',
      order: 6,
      code: 'Aturan Tambahan II',
      title: 'Sistematika Resmi Naskah UUD NRI 1945 (Tanpa Penjelasan)',
      position: [3.8, 0, -5.8],
      meshType: 'complete_constitution_monolith',
      amendment: 'Amandemen IV',
      keyword: 'UUD NRI Tahun 1945 terdiri atas Pembukaan dan pasal-pasal',
      visualMeaning: 'Monolit dua bagian utuh (Pembukaan dan Pasal-Pasal) bersinar emas melambangkan kesatuan final sistematika UUD NRI Tahun 1945 pasca-Amandemen IV.',
      summary: 'Menegaskan secara resmi bahwa dengan ditetapkannya perubahan UUD ini, UUD Negara Republik Indonesia Tahun 1945 terdiri atas Pembukaan dan pasal-pasal (menggantikan sistematika lama Pembukaan, Batang Tubuh, dan Penjelasan).',
      verbatim: 'Dengan ditetapkannya perubahan Undang-Undang Dasar ini, Undang-Undang Dasar Negara Republik Indonesia Tahun 1945 terdiri atas Pembukaan dan pasal-pasal.',
      twkTip: 'Jebakan paling klasik di TWK: sebelum Amandemen IV, UUD 1945 terdiri dari Pembukaan, Batang Tubuh, dan Penjelasan; sedangkan pasca-Amandemen IV menurut Aturan Tambahan Pasal II hanya terdiri atas Pembukaan dan pasal-pasal.'
    }
  ]
};
