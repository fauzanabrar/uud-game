export const zona1Bab1 = {
  id: 'zona1',
  title: 'Zona 1: Balai Kedaulatan',
  subtitle: 'Bab I — Bentuk dan Kedaulatan (Pasal 1)',
  nextZoneId: 'zona2',
  room: { width: 12, depth: 14, wallColor: '#d6b4b4', floorColor: '#b99696', accentColor: '#e11d48' },
  spawn: { x: 0, z: 5.5, yaw: 0 },
  portal: { x: 0, z: -6.4, label: 'Masuk Bab II (MPR)' },
  loci: [
    {
      id: 'pasal_1_1',
      order: 1,
      code: 'Pasal 1 (1)',
      title: 'Bentuk Negara & Pemerintahan',
      position: [-3.0, 0, 2.4],
      meshType: 'archipelago_podium',
      keyword: 'Negara Kesatuan — Bentuk Republik',
      visualMeaning: 'Podium tunggal berbentuk pulau utuh yang kokoh menandakan kesatuan tanpa sekat federal.',
      summary: 'Menetapkan Indonesia sebagai negara kesatuan dengan bentuk pemerintahan republik (naskah asli, tidak diamandemen).',
      verbatim: '(1) Negara Indonesia ialah Negara Kesatuan, yang berbentuk Republik.',
      twkTip: 'Jebakan umum CPNS: bentuk negara = Kesatuan, bentuk pemerintahan = Republik, sistem pemerintahan = Presidensial.'
    },
    {
      id: 'pasal_1_2',
      order: 2,
      code: 'Pasal 1 (2)',
      title: 'Kedaulatan Rakyat Menurut UUD',
      position: [3.0, 0, -0.4],
      meshType: 'ballot_book',
      keyword: 'Kedaulatan di tangan rakyat, dilaksanakan menurut UUD',
      visualMeaning: 'Kotak suara berada tepat di atas kitab konstitusi menunjukkan rakyat berdaulat melalui aturan UUD, bukan lagi diwakili sepenuhnya oleh MPR.',
      summary: 'Mengatur pergeseran prinsip kedaulatan rakyat hasil Amandemen III agar dilaksanakan langsung berdasarkan ketentuan UUD.',
      verbatim: '(2) Kedaulatan berada di tangan rakyat dan dilaksanakan menurut Undang-Undang Dasar.',
      twkTip: 'Perubahan penting Amandemen III: frasa lama "dilakukan sepenuhnya oleh MPR" dihapus dan diganti dengan pelaksanaan menurut UUD.'
    },
    {
      id: 'pasal_1_3',
      order: 3,
      code: 'Pasal 1 (3)',
      title: 'Negara Hukum',
      position: [-3.0, 0, -3.2],
      meshType: 'justice_scales',
      keyword: 'Indonesia adalah negara hukum',
      visualMeaning: 'Neraca keadilan berayun seimbang menandakan supremasi hukum di atas kekuasaan semata.',
      summary: 'Menegaskan secara eksplisit di dalam batang tubuh (hasil Amandemen III) bahwa Indonesia adalah negara hukum.',
      verbatim: '(3) Negara Indonesia adalah negara hukum.',
      twkTip: 'Sebelum Amandemen III, prinsip negara hukum (rechtsstaat) hanya tercantum di bagian Penjelasan UUD 1945.'
    }
  ]
};
