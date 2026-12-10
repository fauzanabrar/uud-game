export const zona0Pembukaan = {
  id: 'zona0',
  title: 'Zona 0: Gerbang Proklamasi',
  subtitle: 'Pembukaan (4 Alinea)',
  nextZoneId: 'zona1',
  room: { width: 10, depth: 20, wallColor: '#dfd5c3', floorColor: '#c9bba3', accentColor: '#f59e0b' },
  spawn: { x: 0, z: 8, yaw: 0 },
  portal: { x: 0, z: -9.4, label: 'Masuk Bab I' },
  loci: [
    {
      id: 'pembukaan_a1',
      order: 1,
      code: 'Alinea 1',
      title: 'Hak Kemerdekaan & Anti-Penjajahan',
      position: [-2.6, 0, 4.8],
      meshType: 'broken_chain',
      keyword: 'Kemerdekaan hak segala bangsa; penjajahan dihapuskan',
      visualMeaning: 'Rantai besi emas yang terputus di udara melambangkan penolakan mutlak atas segala bentuk penjajahan.',
      summary: 'Menegaskan dalil objektif bahwa kemerdekaan adalah hak setiap bangsa dan kolonialisme bertentangan dengan nilai kemanusiaan serta keadilan.',
      verbatim: 'Bahwa sesungguhnya kemerdekaan itu ialah hak segala bangsa dan oleh sebab itu, maka penjajahan di atas dunia harus dihapuskan, karena tidak sesuai dengan peri-kemanusiaan dan peri-keadilan.',
      twkTip: 'Sering diuji sebagai landasan politik luar negeri bebas aktif dan dalil objektif kemerdekaan.'
    },
    {
      id: 'pembukaan_a2',
      order: 2,
      code: 'Alinea 2',
      title: 'Cita-Cita Negara Merdeka',
      position: [2.6, 0, 1.4],
      meshType: 'golden_gate',
      keyword: 'Merdeka, bersatu, berdaulat, adil, makmur',
      visualMeaning: 'Gerbang emas terbuka dengan lima pilar kecil merepresentasikan lima cita-cita nasional.',
      summary: 'Menyatakan perjuangan pergerakan kemerdekaan telah mengantarkan rakyat menuju gerbang negara merdeka yang bersatu, berdaulat, adil, dan makmur.',
      verbatim: 'Dan perjuangan pergerakan kemerdekaan Indonesia telah sampailah kepada saat yang berbahagia dengan selamat sentausa mengantarkan rakyat Indonesia ke depan pintu gerbang kemerdekaan Negara Indonesia, yang merdeka, bersatu, berdaulat, adil dan makmur.',
      twkTip: 'Bedakan lima cita-cita nasional di Alinea 2 dengan empat tujuan negara di Alinea 4.'
    },
    {
      id: 'pembukaan_a3',
      order: 3,
      code: 'Alinea 3',
      title: 'Motivasi Spiritual & Pernyataan Merdeka',
      position: [-2.6, 0, -2.0],
      meshType: 'flag_light',
      keyword: 'Rahmat Allah Yang Maha Kuasa & keinginan luhur',
      visualMeaning: 'Berkas cahaya vertikal menyinari bendera berkibar menandakan pengakuan dimensi spiritual kemerdekaan.',
      summary: 'Memuat pernyataan kembali kemerdekaan Indonesia sebagai hasil perjuangan luhur sekaligus berkat rahmat Tuhan Yang Maha Esa.',
      verbatim: 'Atas berkat rakhmat Allah Yang Maha Kuasa dan dengan didorongkan oleh keinginan luhur, supaya berkehidupan kebangsaan yang bebas, maka rakyat Indonesia menyatakan dengan ini kemerdekaannya.',
      twkTip: 'Dikenal sebagai pengakuan religius dan pernyataan subjektif bangsa Indonesia.'
    },
    {
      id: 'pembukaan_a4',
      order: 4,
      code: 'Alinea 4',
      title: 'Tujuan Negara, UUD, & Dasar Pancasila',
      position: [2.6, 0, -5.4],
      meshType: 'four_pillars_shield',
      keyword: '4 tujuan negara, susunan UUD, Republik berkedaulatan rakyat, Pancasila',
      visualMeaning: 'Empat pilar menopang perisai segi lima melambangkan empat tujuan negara yang berdiri di atas lima sila.',
      summary: 'Merumuskan empat fungsi/tujuan pemerintahan negara, pembentukan konstitusi, bentuk republik berkedaulatan rakyat, dan rumusan sila-sila Pancasila.',
      verbatim: 'Kemudian dari pada itu untuk membentuk suatu Pemerintah Negara Indonesia yang melindungi segenap bangsa Indonesia dan seluruh tumpah darah Indonesia dan untuk memajukan kesejahteraan umum, mencerdaskan kehidupan bangsa, dan ikut melaksanakan ketertiban dunia yang berdasarkan kemerdekaan, perdamaian abadi dan keadilan sosial, maka disusunlah Kemerdekaan Kebangsaan Indonesia itu dalam suatu Undang-Undang Dasar Negara Indonesia, yang terbentuk dalam suatu susunan Negara Republik Indonesia yang berkedaulatan rakyat dengan berdasarkan kepada Ketuhanan Yang Maha Esa, Kemanusiaan Yang Adil dan Beradab, Persatuan Indonesia dan Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam Permusyawaratan/Perwakilan, serta dengan mewujudkan suatu Keadilan sosial bagi seluruh rakyat Indonesia.',
      twkTip: 'Perhatikan urutan empat tujuan negara: melindungi segenap bangsa, memajukan kesejahteraan umum, mencerdaskan kehidupan bangsa, dan ikut ketertiban dunia.'
    }
  ]
};
