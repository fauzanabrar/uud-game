export const zona11Bab10Warganegara = {
  id: 'zona11',
  group: 'Bab X — Warga Negara & Penduduk',
  title: 'Zona 11: Balai Kewarganegaraan & Bela Negara',
  subtitle: 'Bab X — Warga Negara, Hukum & Bela Negara (Pasal 26–28)',
  nextZoneId: 'zona12a',
  room: { width: 12, depth: 16, wallColor: '#d4ad88', floorColor: '#ad8c6d', accentColor: '#b91c1c' },
  spawn: { x: 0, z: 6.2, yaw: 0 },
  portal: { x: 0, z: -7.4, label: 'Masuk Galeri HAM I — Pasal 28A–28E' },
  loci: [
    {
      id: 'pasal_26',
      order: 1,
      code: 'Pasal 26',
      title: 'Status Warga Negara & Penduduk Indonesia',
      position: [-3.4, 0, 3.2],
      meshType: 'citizen_resident_badge',
      amendment: 'Ayat (1) Naskah Asli; Ayat (2–3) Amandemen II',
      keyword: 'Warga negara (bangsa asli & bangsa lain sah UU) vs Penduduk (WNI & orang asing bertempat tinggal)',
      visualMeaning: 'Dua kartu identitas berdampingan (Warga Negara Indonesia dan Penduduk) di atas perisai merah-putih melambangkan pembedaan hukum antara status kewarganegaraan dan domisili kependudukan.',
      summary: 'Membedakan pengertian warga negara (orang-orang bangsa Indonesia asli dan orang-orang bangsa lain yang disahkan dengan UU sebagai warga negara) dari penduduk (WNI dan orang asing yang bertempat tinggal di Indonesia), serta pengaturan rincinya dalam undang-undang.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Yang menjadi warga negara ialah orang-orang bangsa Indonesia asli dan orang-orang bangsa lain yang disahkan dengan undang-undang sebagai warga negara.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Penduduk ialah warga negara Indonesia dan orang asing yang bertempat tinggal di Indonesia.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Hal-hal mengenai warga negara dan penduduk diatur dengan undang-undang.'
        }
      ],
      verbatim: '(1) Yang menjadi warga negara ialah orang-orang bangsa Indonesia asli dan orang-orang bangsa lain yang disahkan dengan undang-undang sebagai warga negara. (2) Penduduk ialah warga negara Indonesia dan orang asing yang bertempat tinggal di Indonesia. (3) Hal-hal mengenai warga negara dan penduduk diatur dengan undang-undang.',
      twkTip: 'Jebakan umum CPNS: setiap warga negara asing yang tinggal menetap di Indonesia masuk kategori "Penduduk" (Pasal 26 ayat 2), namun belum tentu menjadi "Warga Negara" jika belum disahkan dengan undang-undang.'
    },
    {
      id: 'pasal_27',
      order: 2,
      code: 'Pasal 27',
      title: 'Persamaan Hukum, Pekerjaan Layak & Bela Negara',
      position: [3.4, 0, -0.5],
      meshType: 'equal_law_shield',
      amendment: 'Ayat (1–2) Naskah Asli; Ayat (3) Amandemen II',
      keyword: 'Sama di hukum/pemerintahan; pekerjaan & penghidupan layak; hak & wajib bela negara',
      visualMeaning: 'Neraca hukum sejajar, roda kerja layak, dan perisai bela negara dalam satu kesatuan melambangkan keseimbangan hak dan kewajiban dasar setiap warga negara.',
      summary: 'Menjamin persamaan kedudukan warga negara di dalam hukum dan pemerintahan (serta kewajiban menjunjungnya tanpa kecuali), hak atas pekerjaan dan penghidupan yang layak bagi kemanusiaan, serta hak dan kewajiban ikut serta dalam upaya pembelaan negara.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Segala warga negara bersamaan kedudukannya di dalam hukum dan pemerintahan dan wajib menjunjung hukum dan pemerintahan itu dengan tidak ada kecualinya.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Tiap-tiap warga negara berhak atas pekerjaan dan penghidupan yang layak bagi kemanusiaan.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara.'
        }
      ],
      verbatim: '(1) Segala warga negara bersamaan kedudukannya di dalam hukum dan pemerintahan dan wajib menjunjung hukum dan pemerintahan itu dengan tidak ada kecualinya. (2) Tiap-tiap warga negara berhak atas pekerjaan dan penghidupan yang layak bagi kemanusiaan. (3) Setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara.',
      twkTip: 'Bedakan dengan cermat di TWK: Pasal 27 ayat (3) menyebut "upaya pembelaan negara" (Bab X), sedangkan Pasal 30 ayat (1)–(2) menyebut "usaha pertahanan dan keamanan negara" melalui Sishankamrata dengan TNI–Polri sebagai kekuatan utama dan rakyat sebagai kekuatan pendukung.'
    },
    {
      id: 'pasal_28',
      order: 3,
      code: 'Pasal 28',
      title: 'Kemerdekaan Berserikat, Berkumpul & Mengeluarkan Pikiran',
      position: [-3.4, 0, -4.2],
      meshType: 'assembly_speech_podium',
      amendment: 'Naskah Asli',
      keyword: 'Berserikat, berkumpul, mengeluarkan pikiran dengan lisan dan tulisan ditetapkan UU',
      visualMeaning: 'Mimbar pengeras suara bersama lingkaran simbol warga berkumpul melambangkan kebebasan berorganisasi dan berekspresi secara lisan maupun tulisan yang diatur undang-undang.',
      summary: 'Menjamin kemerdekaan berserikat dan berkumpul, mengeluarkan pikiran dengan lisan dan tulisan dan sebagainya yang ditetapkan dengan undang-undang (naskah asli, sebelum dilengkapi rincian HAM Bab XA).',
      verbatim: 'Kemerdekaan berserikat dan berkumpul, mengeluarkan pikiran dengan lisan dan tulisan dan sebagainya ditetapkan dengan undang-undang.',
      twkTip: 'Perhatikan batas babnya: Pasal 28 merupakan pasal penutup Bab X (naskah asli), sedangkan Pasal 28A sampai 28J berada di Bab XA Hak Asasi Manusia (hasil Amandemen II).'
    }
  ]
};
