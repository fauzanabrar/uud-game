export const zona2Bab2 = {
  id: 'zona2',
  title: 'Zona 2: Gedung Paripurna',
  subtitle: 'Bab II — MPR (Pasal 2 & 3)',
  nextZoneId: 'zona3a',
  room: { width: 14, depth: 18, wallColor: '#a9c2b4', floorColor: '#8ba898', accentColor: '#10b981' },
  spawn: { x: 0, z: 7.5, yaw: 0 },
  portal: { x: 0, z: -8.4, label: 'Masuk Bab III (Mandat)' },
  loci: [
    {
      id: 'pasal_2_1',
      order: 1,
      code: 'Pasal 2 (1)',
      title: 'Susunan Keanggotaan MPR',
      position: [-3.8, 0, 4.7],
      meshType: 'twin_assembly',
      keyword: 'Anggota DPR + Anggota DPD dipilih lewat Pemilu',
      visualMeaning: 'Dua lengkungan kursi kembar yang menyatu menggambarkan gabungan anggota DPR dan DPD.',
      summary: 'Menetapkan keanggotaan MPR terdiri atas seluruh anggota DPR dan anggota DPD hasil pemilihan umum (Amandemen IV).',
      verbatim: '(1) Majelis Permusyawaratan Rakyat terdiri atas anggota Dewan Perwakilan Rakyat dan anggota Dewan Perwakilan Daerah yang dipilih melalui pemilihan umum dan diatur lebih lanjut dengan undang-undang.',
      twkTip: 'Pasca-Amandemen IV, unsur Utusan Daerah dan Utusan Golongan tidak lagi ada di MPR.'
    },
    {
      id: 'pasal_2_2',
      order: 2,
      code: 'Pasal 2 (2)',
      title: 'Frekuensi Sidang MPR',
      position: [3.8, 0, 2.6],
      meshType: 'hourglass_five',
      keyword: 'Bersidang sedikitnya 1 kali dalam 5 tahun di ibu kota',
      visualMeaning: 'Jam pasir bertanda angka lima melambangkan kewajiban sidang minimal sekali setiap periode lima tahun.',
      summary: 'Mewajibkan MPR bersidang sekurang-kurangnya satu kali dalam lima tahun di ibu kota negara (naskah asli).',
      verbatim: '(2) Majelis Permusyawaratan Rakyat bersidang sedikitnya sekali dalam lima tahun di ibu kota negara.',
      twkTip: 'Pasal 2 ayat (2) dan ayat (3) tidak mengalami perubahan sepanjang empat kali amandemen.'
    },
    {
      id: 'pasal_2_3',
      order: 3,
      code: 'Pasal 2 (3)',
      title: 'Pengambilan Putusan MPR',
      position: [-3.8, 0, 0.5],
      meshType: 'majority_cube',
      keyword: 'Putusan ditetapkan dengan suara terbanyak',
      visualMeaning: 'Tumpukan blok mayoritas mengangkat palu sidang menandakan asas suara terbanyak.',
      summary: 'Menentukan bahwa putusan MPR ditetapkan berdasarkan mekanisme suara terbanyak (dengan pengecualian kuorum khusus di pasal lain).',
      verbatim: '(3) Segala putusan Majelis Permusyawaratan Rakyat ditetapkan dengan suara yang terbanyak.',
      twkTip: 'Untuk perubahan UUD dan pemakzulan berlaku syarat kuorum lebih ketat (Pasal 37 dan Pasal 7B).'
    },
    {
      id: 'pasal_3_1',
      order: 4,
      code: 'Pasal 3 (1)',
      title: 'Wewenang Mengubah & Menetapkan UUD',
      position: [3.8, 0, -1.6],
      meshType: 'constitution_pen',
      keyword: 'MPR berwenang mengubah dan menetapkan UUD',
      visualMeaning: 'Pena raksasa melayang di atas kitab konstitusi melambangkan wewenang amandemen UUD.',
      summary: 'Memberikan kewenangan konstitusional kepada MPR untuk mengubah dan menetapkan UUD (Amandemen III).',
      verbatim: '(1) Majelis Permusyawaratan Rakyat berwenang mengubah dan menetapkan Undang-Undang Dasar.',
      twkTip: 'Kewenangan lama MPR menetapkan GBHN telah dihapus pasca-amandemen.'
    },
    {
      id: 'pasal_3_2',
      order: 5,
      code: 'Pasal 3 (2)',
      title: 'Wewenang Pelantikan Presiden & Wapres',
      position: [-3.8, 0, -3.7],
      meshType: 'inauguration_sash',
      keyword: 'Melantik Presiden dan/atau Wakil Presiden',
      visualMeaning: 'Dua cincin selempang berputar sejajar melambangkan pelantikan kepala negara dan wakilnya.',
      summary: 'MPR bertugas melantik Presiden dan/atau Wakil Presiden hasil pemilihan umum secara langsung (Amandemen III).',
      verbatim: '(2) Majelis Permusyawaratan Rakyat melantik Presiden dan/atau Wakil Presiden.',
      twkTip: 'MPR kini hanya melantik, bukan memilih Presiden—kecuali dalam kondisi kekosongan jabatan tertentu (Pasal 8).'
    },
    {
      id: 'pasal_3_3',
      order: 6,
      code: 'Pasal 3 (3)',
      title: 'Wewenang Pemberhentian dalam Masa Jabatan',
      position: [3.8, 0, -5.8],
      meshType: 'gavel_stop',
      keyword: 'Memberhentikan Presiden/Wapres hanya menurut UUD',
      visualMeaning: 'Palu sidang merah mengetuk perisai konstitusi menandakan pemberhentian wajib mengikuti prosedur ketat UUD.',
      summary: 'MPR hanya dapat memberhentikan Presiden dan/atau Wakil Presiden dalam masa jabatannya berdasarkan mekanisme yang diatur UUD (Amandemen III).',
      verbatim: '(3) Majelis Permusyawaratan Rakyat hanya dapat memberhentikan Presiden dan/atau Wakil Presiden dalam masa jabatannya menurut Undang-Undang Dasar.',
      twkTip: 'Mekanisme detail pemberhentiannya terhubung langsung ke Pasal 7A dan 7B di Bab III.'
    }
  ]
};
