export const zona3cBab3Krisis = {
  id: 'zona3c',
  group: 'Bab III — Kekuasaan Pemerintahan (4 Ruangan)',
  title: 'Zona 3C: Ruang Pemakzulan, Suksesi & Sumpah',
  subtitle: 'Bab III — Pemberhentian, Kekosongan, & Sumpah (Pasal 7A–9)',
  nextZoneId: 'zona3d',
  room: { width: 14, depth: 18, wallColor: '#b8a4bc', floorColor: '#97859b', accentColor: '#991b1b' },
  spawn: { x: 0, z: 7.4, yaw: 0 },
  portal: { x: 0, z: -8.4, label: 'Masuk Galeri Kewenangan — Pasal 10–16' },
  loci: [
    {
      id: 'pasal_7a',
      order: 1,
      code: 'Pasal 7A',
      title: 'Alasan Pemberhentian Presiden/Wapres',
      position: [-3.8, 0, 4.6],
      meshType: 'impeachment_list',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: '5 pelanggaran hukum + tidak lagi memenuhi syarat',
      visualMeaning: 'Papan dakwaan dengan lima segel merah menyala melambangkan lima pelanggaran berat yang dapat menjadi dasar pemakzulan oleh MPR atas usul DPR.',
      summary: 'Menetapkan alasan konstitusional pemberhentian Presiden dan/atau Wakil Presiden dalam masa jabatannya: terbukti melakukan pengkhianatan terhadap negara, korupsi, penyuapan, tindak pidana berat lainnya, perbuatan tercela, atau tidak lagi memenuhi syarat.',
      verbatim: 'Presiden dan/atau Wakil Presiden dapat diberhentikan dalam masa jabatannya oleh Majelis Permusyawaratan Rakyat atas usul Dewan Perwakilan Rakyat, baik apabila terbukti telah melakukan pelanggaran hukum berupa pengkhianatan terhadap negara, korupsi, penyuapan, tindak pidana berat lainnya, atau perbuatan tercela maupun apabila terbukti tidak lagi memenuhi syarat sebagai Presiden dan/atau Wakil Presiden.',
      twkTip: 'Hafalkan 5 alasan pelanggaran hukum di Pasal 7A: pengkhianatan terhadap negara, korupsi, penyuapan, tindak pidana berat lainnya, atau perbuatan tercela (+ tidak lagi memenuhi syarat).'
    },
    {
      id: 'pasal_7b',
      order: 2,
      code: 'Pasal 7B',
      title: 'Mekanisme & Kuorum Pemakzulan (DPR → MK → MPR)',
      position: [3.8, 0, 2.1],
      meshType: 'three_stage_relay',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: 'DPR (2/3 hadir, 2/3 setuju) → MK (maks 90 hari) → MPR (maks 30 hari, 3/4 hadir, 2/3 setuju)',
      visualMeaning: 'Tiga pos estafet berurutan dari DPR ke Mahkamah Konstitusi lalu ke MPR dengan bola cahaya melaju menandakan alur hukum-politik pemakzulan yang ketat.',
      summary: 'Mengatur tujuh ayat prosedur pemakzulan bertingkat: pengajuan pendapat DPR (kuorum 2/3 & persetujuan 2/3), pemeriksaan dan putusan Mahkamah Konstitusi paling lama 90 hari, penerusan usul oleh DPR, serta sidang keputusan MPR paling lambat 30 hari (kuorum 3/4 & persetujuan 2/3).',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Usul pemberhentian Presiden dan/atau Wakil Presiden dapat diajukan oleh Dewan Perwakilan Rakyat kepada Majelis Permusyawaratan Rakyat hanya dengan terlebih dahulu mengajukan permintaan kepada Mahkamah Konstitusi untuk memeriksa, mengadili, dan memutus pendapat Dewan Perwakilan Rakyat bahwa Presiden dan/atau Wakil Presiden telah melakukan pelanggaran hukum berupa pengkhianatan terhadap negara, korupsi, penyuapan, tindak pidana berat lainnya, atau perbuatan tercela; dan/atau pendapat bahwa Presiden dan/atau Wakil Presiden tidak lagi memenuhi syarat sebagai Presiden dan/atau Wakil Presiden.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Pendapat Dewan Perwakilan Rakyat bahwa Presiden dan/atau Wakil Presiden telah melakukan pelanggaran hukum tersebut ataupun telah tidak lagi memenuhi syarat sebagai Presiden dan/atau Wakil Presiden adalah dalam rangka pelaksanaan fungsi pengawasan Dewan Perwakilan Rakyat.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Pengajuan permintaan Dewan Perwakilan Rakyat kepada Mahkamah Konstitusi hanya dapat dilakukan dengan dukungan sekurang-kurangnya 2/3 dari jumlah anggota Dewan Perwakilan Rakyat yang hadir dalam sidang paripurna yang dihadiri oleh sekurang-kurangnya 2/3 dari jumlah anggota Dewan Perwakilan Rakyat.'
        },
        {
          label: 'Ayat (4)',
          text: '(4) Mahkamah Konstitusi wajib memeriksa, mengadili, dan memutus dengan seadil-adilnya terhadap pendapat Dewan Perwakilan Rakyat tersebut paling lama sembilan puluh hari setelah permintaan Dewan Perwakilan Rakyat itu diterima oleh Mahkamah Konstitusi.'
        },
        {
          label: 'Ayat (5)',
          text: '(5) Apabila Mahkamah Konstitusi memutuskan bahwa Presiden dan/atau Wakil Presiden terbukti melakukan pelanggaran hukum berupa pengkhianatan terhadap negara, korupsi, penyuapan, tindak pidana berat lainnya, atau perbuatan tercela; dan/atau terbukti bahwa Presiden dan/atau Wakil Presiden tidak lagi memenuhi syarat sebagai Presiden dan/atau Wakil Presiden, Dewan Perwakilan Rakyat menyelenggarakan sidang paripurna untuk meneruskan usul pemberhentian Presiden dan/atau Wakil Presiden kepada Majelis Permusyawaratan Rakyat.'
        },
        {
          label: 'Ayat (6)',
          text: '(6) Majelis Permusyawaratan Rakyat wajib menyelenggarakan sidang untuk memutuskan usul Dewan Perwakilan Rakyat tersebut paling lambat tiga puluh hari sejak Majelis Permusyawaratan Rakyat menerima usul tersebut.'
        },
        {
          label: 'Ayat (7)',
          text: '(7) Keputusan Majelis Permusyawaratan Rakyat atas usul pemberhentian Presiden dan/atau Wakil Presiden harus diambil dalam rapat paripurna Majelis Permusyawaratan Rakyat yang dihadiri oleh sekurang-kurangnya 3/4 dari jumlah anggota dan disetujui oleh sekurang-kurangnya 2/3 dari jumlah anggota yang hadir, setelah Presiden dan/atau Wakil Presiden diberi kesempatan menyampaikan penjelasan dalam rapat paripurna Majelis Permusyawaratan Rakyat.'
        }
      ],
      verbatim: '(1) Usul pemberhentian Presiden dan/atau Wakil Presiden dapat diajukan oleh Dewan Perwakilan Rakyat kepada Majelis Permusyawaratan Rakyat hanya dengan terlebih dahulu mengajukan permintaan kepada Mahkamah Konstitusi untuk memeriksa, mengadili, dan memutus pendapat Dewan Perwakilan Rakyat bahwa Presiden dan/atau Wakil Presiden telah melakukan pelanggaran hukum berupa pengkhianatan terhadap negara, korupsi, penyuapan, tindak pidana berat lainnya, atau perbuatan tercela; dan/atau pendapat bahwa Presiden dan/atau Wakil Presiden tidak lagi memenuhi syarat sebagai Presiden dan/atau Wakil Presiden. (2) Pendapat Dewan Perwakilan Rakyat bahwa Presiden dan/atau Wakil Presiden telah melakukan pelanggaran hukum tersebut ataupun telah tidak lagi memenuhi syarat sebagai Presiden dan/atau Wakil Presiden adalah dalam rangka pelaksanaan fungsi pengawasan Dewan Perwakilan Rakyat. (3) Pengajuan permintaan Dewan Perwakilan Rakyat kepada Mahkamah Konstitusi hanya dapat dilakukan dengan dukungan sekurang-kurangnya 2/3 dari jumlah anggota Dewan Perwakilan Rakyat yang hadir dalam sidang paripurna yang dihadiri oleh sekurang-kurangnya 2/3 dari jumlah anggota Dewan Perwakilan Rakyat. (4) Mahkamah Konstitusi wajib memeriksa, mengadili, dan memutus dengan seadil-adilnya terhadap pendapat Dewan Perwakilan Rakyat tersebut paling lama sembilan puluh hari setelah permintaan Dewan Perwakilan Rakyat itu diterima oleh Mahkamah Konstitusi. (5) Apabila Mahkamah Konstitusi memutuskan bahwa Presiden dan/atau Wakil Presiden terbukti melakukan pelanggaran hukum berupa pengkhianatan terhadap negara, korupsi, penyuapan, tindak pidana berat lainnya, atau perbuatan tercela; dan/atau terbukti bahwa Presiden dan/atau Wakil Presiden tidak lagi memenuhi syarat sebagai Presiden dan/atau Wakil Presiden, Dewan Perwakilan Rakyat menyelenggarakan sidang paripurna untuk meneruskan usul pemberhentian Presiden dan/atau Wakil Presiden kepada Majelis Permusyawaratan Rakyat. (6) Majelis Permusyawaratan Rakyat wajib menyelenggarakan sidang untuk memutuskan usul Dewan Perwakilan Rakyat tersebut paling lambat tiga puluh hari sejak Majelis Permusyawaratan Rakyat menerima usul tersebut. (7) Keputusan Majelis Permusyawaratan Rakyat atas usul pemberhentian Presiden dan/atau Wakil Presiden harus diambil dalam rapat paripurna Majelis Permusyawaratan Rakyat yang dihadiri oleh sekurang-kurangnya 3/4 dari jumlah anggota dan disetujui oleh sekurang-kurangnya 2/3 dari jumlah anggota yang hadir, setelah Presiden dan/atau Wakil Presiden diberi kesempatan menyampaikan penjelasan dalam rapat paripurna Majelis Permusyawaratan Rakyat.',
      twkTip: 'Angka wajib hafal TWK: DPR (hadir ≥2/3, setuju ≥2/3, dalam fungsi pengawasan) → MK putus paling lama 90 hari → MPR sidang paling lambat 30 hari (hadir ≥3/4, setuju ≥2/3 setelah Presiden/Wapres beri penjelasan).'
    },
    {
      id: 'pasal_7c',
      order: 3,
      code: 'Pasal 7C',
      title: 'Larangan Pembekuan & Pembubaran DPR',
      position: [-3.8, 0, -0.4],
      meshType: 'dpr_shield',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: 'Presiden tidak dapat membekukan dan/atau membubarkan DPR',
      visualMeaning: 'Perisai konstitusi biru-emas kokoh berdiri melindungi ruang sidang DPR menandakan kesejajaran kedudukan antara Presiden dan parlemen.',
      summary: 'Menegaskan secara mutlak bahwa Presiden tidak dapat membekukan dan/atau membubarkan Dewan Perwakilan Rakyat sebagai wujud prinsip checks and balances sistem presidensial.',
      verbatim: 'Presiden tidak dapat membekukan dan/atau membubarkan Dewan Perwakilan Rakyat.',
      twkTip: 'Pasal 7C lahir pada Amandemen III untuk menjamin stabilitas parlemen dalam sistem presidensial, sehingga eksekutif dan legislatif tidak saling menjatuhkan secara sewenang-wenang.'
    },
    {
      id: 'pasal_8',
      order: 4,
      code: 'Pasal 8',
      title: 'Suksesi & Kekosongan Kepemimpinan',
      position: [3.8, 0, -2.9],
      meshType: 'triumvirate_chairs',
      amendment: 'Ayat (1–2) Amandemen III; Ayat (3) Amandemen IV',
      keyword: 'Wapres gantikan Presiden; Wapres kosong → MPR 60 hari; keduanya kosong → Menlu, Mendagri, Menhan → MPR 30 hari',
      visualMeaning: 'Tiga kursi pilar triumvirat (Menlu, Mendagri, Menhan) melingkari kursi kepresidenan menggambarkan mekanisme darurat jika Presiden dan Wapres berhalangan bersamaan.',
      summary: 'Mengatur suksesi kepresidenan: Wakil Presiden menggantikan Presiden hingga habis masa jabatan; kekosongan Wakil Presiden diisi MPR dalam 60 hari dari 2 calon usulan Presiden; dan jika keduanya kosong bersamaan, pelaksana tugas kepresidenan adalah Menlu, Mendagri, serta Menhan hingga MPR memilih dalam 30 hari.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Jika Presiden mangkat, berhenti, diberhentikan, atau tidak dapat melakukan kewajibannya dalam masa jabatannya, ia digantikan oleh Wakil Presiden sampai habis masa jabatannya.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Dalam hal terjadi kekosongan Wakil Presiden, selambat-lambatnya dalam waktu enam puluh hari, Majelis Permusyawaratan Rakyat menyelenggarakan sidang untuk memilih Wakil Presiden dari dua calon yang diusulkan oleh Presiden.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Jika Presiden dan Wakil Presiden mangkat, berhenti, diberhentikan atau tidak dapat melakukan kewajibannya dalam masa jabatannya secara bersamaan, pelaksana tugas kepresidenan adalah Menteri Luar Negeri, Menteri Dalam Negeri, dan Menteri Pertahanan secara bersama-sama. Selambat-lambatnya tiga puluh hari setelah itu, Majelis Permusyawaratan Rakyat menyelenggarakan sidang untuk memilih Presiden dan Wakil Presiden dari dua pasangan calon Presiden dan Wakil Presiden yang diusulkan oleh partai politik yang pasangan calon Presiden dan Wakil Presidennya meraih suara terbanyak pertama dan kedua dalam pemilihan umum sebelumnya, sampai akhir masa jabatannya.'
        }
      ],
      verbatim: '(1) Jika Presiden mangkat, berhenti, diberhentikan, atau tidak dapat melakukan kewajibannya dalam masa jabatannya, ia digantikan oleh Wakil Presiden sampai habis masa jabatannya. (2) Dalam hal terjadi kekosongan Wakil Presiden, selambat-lambatnya dalam waktu enam puluh hari, Majelis Permusyawaratan Rakyat menyelenggarakan sidang untuk memilih Wakil Presiden dari dua calon yang diusulkan oleh Presiden. (3) Jika Presiden dan Wakil Presiden mangkat, berhenti, diberhentikan atau tidak dapat melakukan kewajibannya dalam masa jabatannya secara bersamaan, pelaksana tugas kepresidenan adalah Menteri Luar Negeri, Menteri Dalam Negeri, dan Menteri Pertahanan secara bersama-sama. Selambat-lambatnya tiga puluh hari setelah itu, Majelis Permusyawaratan Rakyat menyelenggarakan sidang untuk memilih Presiden dan Wakil Presiden dari dua pasangan calon Presiden dan Wakil Presiden yang diusulkan oleh partai politik yang pasangan calon Presiden dan Wakil Presidennya meraih suara terbanyak pertama dan kedua dalam pemilihan umum sebelumnya, sampai akhir masa jabatannya.',
      twkTip: 'Jebakan umum TWK: hafalkan tiga menteri pelaksana tugas di ayat (3) yaitu Menlu, Mendagri, dan Menhan (bukan Menko/Mensesneg), serta bedakan batas waktu 60 hari untuk Wapres vs 30 hari untuk Presiden+Wapres.'
    },
    {
      id: 'pasal_9',
      order: 5,
      code: 'Pasal 9',
      title: 'Sumpah & Janji Presiden / Wakil Presiden',
      position: [-3.8, 0, -5.4],
      meshType: 'oath_pedestal',
      amendment: 'Amandemen I',
      keyword: 'Sumpah/janji di hadapan MPR/DPR, atau pimpinan MPR disaksikan MA',
      visualMeaning: 'Kitab sumpah terbuka di atas mimbar upacara dengan cincin cahaya vertikal melambangkan ikrar sakral sebelum memangku jabatan.',
      summary: 'Memuat naskah resmi Sumpah dan Janji Presiden/Wakil Presiden di hadapan MPR atau DPR, serta ketentuan darurat di hadapan pimpinan MPR dengan disaksikan pimpinan Mahkamah Agung bila MPR/DPR tidak dapat bersidang.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Sebelum memangku jabatannya, Presiden dan Wakil Presiden bersumpah menurut agama, atau berjanji dengan sungguh-sungguh di hadapan Majelis Permusyawaratan Rakyat atau Dewan Perwakilan Rakyat sebagai berikut: Sumpah Presiden (Wakil Presiden): "Demi Allah, saya bersumpah akan memenuhi kewajiban Presiden Republik Indonesia (Wakil Presiden Republik Indonesia) dengan sebaik-baiknya dan seadil-adilnya, memegang teguh Undang-Undang Dasar dan menjalankan segala undang-undang dan peraturannya dengan selurus-lurusnya serta berbakti kepada Nusa dan Bangsa". Janji Presiden (Wakil Presiden): "Saya berjanji dengan sungguh-sungguh akan memenuhi kewajiban Presiden Republik Indonesia (Wakil Presiden Republik Indonesia) dengan sebaik-baiknya dan seadil-adilnya, memegang teguh Undang-Undang Dasar dan menjalankan segala undang-undang dan peraturannya dengan selurus-lurusnya serta berbakti kepada Nusa dan Bangsa".'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Jika Majelis Permusyawaratan Rakyat atau Dewan Perwakilan Rakyat tidak dapat mengadakan sidang, Presiden dan Wakil Presiden bersumpah menurut agama, atau berjanji dengan sungguh-sungguh di hadapan pimpinan Majelis Permusyawaratan Rakyat dengan disaksikan oleh pimpinan Mahkamah Agung.'
        }
      ],
      verbatim: '(1) Sebelum memangku jabatannya, Presiden dan Wakil Presiden bersumpah menurut agama, atau berjanji dengan sungguh-sungguh di hadapan Majelis Permusyawaratan Rakyat atau Dewan Perwakilan Rakyat sebagai berikut: Sumpah Presiden (Wakil Presiden): "Demi Allah, saya bersumpah akan memenuhi kewajiban Presiden Republik Indonesia (Wakil Presiden Republik Indonesia) dengan sebaik-baiknya dan seadil-adilnya, memegang teguh Undang-Undang Dasar dan menjalankan segala undang-undang dan peraturannya dengan selurus-lurusnya serta berbakti kepada Nusa dan Bangsa". Janji Presiden (Wakil Presiden): "Saya berjanji dengan sungguh-sungguh akan memenuhi kewajiban Presiden Republik Indonesia (Wakil Presiden Republik Indonesia) dengan sebaik-baiknya dan seadil-adilnya, memegang teguh Undang-Undang Dasar dan menjalankan segala undang-undang dan peraturannya dengan selurus-lurusnya serta berbakti kepada Nusa dan Bangsa". (2) Jika Majelis Permusyawaratan Rakyat atau Dewan Perwakilan Rakyat tidak dapat mengadakan sidang, Presiden dan Wakil Presiden bersumpah menurut agama, atau berjanji dengan sungguh-sungguh di hadapan pimpinan Majelis Permusyawaratan Rakyat dengan disaksikan oleh pimpinan Mahkamah Agung.',
      twkTip: 'Perhatikan ayat (2) hasil Amandemen I: jika MPR/DPR tidak dapat mengadakan sidang, sumpah diucapkan di hadapan pimpinan MPR dengan disaksikan pimpinan Mahkamah Agung (bukan Mahkamah Konstitusi).'
    }
  ]
};
