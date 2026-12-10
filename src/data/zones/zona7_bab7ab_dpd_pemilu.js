export const zona7Bab7abDpdPemilu = {
  id: 'zona7',
  group: 'Bab VIIA–VIIB — DPD & Pemilu',
  title: 'Zona 7: Ruang Daerah & Pemilu',
  subtitle: 'Bab VIIA DPD & Bab VIIB Pemilu (Pasal 22C–22E)',
  nextZoneId: 'zona8',
  room: { width: 12, depth: 16, wallColor: '#c9a0ab', floorColor: '#a5818b', accentColor: '#0284c7' },
  spawn: { x: 0, z: 6.2, yaw: 0 },
  portal: { x: 0, z: -7.4, label: 'Masuk Balai Keuangan — Bab VIII' },
  loci: [
    {
      id: 'pasal_22c',
      order: 1,
      code: 'Pasal 22C',
      title: 'Pemilihan, Kuota & Sidang DPD',
      position: [-3.4, 0, 3.2],
      meshType: 'province_pillars_dpd',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: 'DPD dari tiap provinsi jumlah sama; total ≤ 1/3 jumlah DPR; sidang 1x/tahun',
      visualMeaning: 'Lingkaran pilar perwakilan provinsi dengan tinggi yang sama mengelilingi tiang tengah melambangkan kesetaraan wakil tiap provinsi di DPD dan batas proporsi maksimal 1/3 jumlah DPR.',
      summary: 'Mengatur pemilihan anggota DPD dari setiap provinsi melalui pemilu dengan jumlah sama per provinsi, total seluruh anggota maksimal 1/3 jumlah anggota DPR, kewajiban sidang sedikitnya sekali setahun, serta susunan dan kedudukan diatur dengan undang-undang.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Anggota Dewan Perwakilan Daerah dipilih dari setiap provinsi melalui pemilihan umum.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Anggota Dewan Perwakilan Daerah dari setiap provinsi jumlahnya sama dan jumlah seluruh anggota Dewan Perwakilan Daerah itu tidak lebih dari sepertiga jumlah anggota Dewan Perwakilan Rakyat.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Dewan Perwakilan Daerah bersidang sedikitnya sekali dalam setahun.'
        },
        {
          label: 'Ayat (4)',
          text: '(4) Susunan dan kedudukan Dewan Perwakilan Daerah diatur dengan undang-undang.'
        }
      ],
      verbatim: '(1) Anggota Dewan Perwakilan Daerah dipilih dari setiap provinsi melalui pemilihan umum. (2) Anggota Dewan Perwakilan Daerah dari setiap provinsi jumlahnya sama dan jumlah seluruh anggota Dewan Perwakilan Daerah itu tidak lebih dari sepertiga jumlah anggota Dewan Perwakilan Rakyat. (3) Dewan Perwakilan Daerah bersidang sedikitnya sekali dalam setahun. (4) Susunan dan kedudukan Dewan Perwakilan Daerah diatur dengan undang-undang.',
      twkTip: 'Angka wajib hafal TWK: setiap provinsi mengirim jumlah anggota DPD yang sama (kini 4 per provinsi), dan jumlah seluruh anggota DPD tidak boleh lebih dari 1/3 jumlah anggota DPR!'
    },
    {
      id: 'pasal_22d',
      order: 2,
      code: 'Pasal 22D',
      title: 'Kewenangan Legislasi Terbatas, Pertimbangan & Pengawasan DPD',
      position: [3.4, 0, -0.5],
      meshType: 'regional_bill_bridge',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: 'Ajukan & ikut bahas RUU daerah; pertimbangan RAPBN/pajak/pendidikan/agama; awasi pelaksanaan',
      visualMeaning: 'Dokumen otonomi daerah melintas di atas lengkung pengawasan dengan lensa pengawas melambangkan peran DPD mengajukan, ikut membahas, memberi pertimbangan, dan mengawasi isu daerah.',
      summary: 'Merinci kewenangan DPD: mengajukan dan ikut membahas RUU terkait otonomi daerah, hubungan pusat–daerah, pemekaran/penggabungan daerah, SDA/ekonomi, serta perimbangan keuangan; memberi pertimbangan atas RAPBN, pajak, pendidikan, dan agama; melakukan pengawasan dan menyampaikannya ke DPR; serta aturan pemberhentian anggotanya.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Dewan Perwakilan Daerah dapat mengajukan kepada Dewan Perwakilan Rakyat rancangan undang-undang yang berkaitan dengan otonomi daerah, hubungan pusat dan daerah, pembentukan dan pemekaran serta penggabungan daerah, pengelolaan sumber daya alam dan sumber daya ekonomi lainnya, serta yang berkaitan dengan perimbangan keuangan pusat dan daerah.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Dewan Perwakilan Daerah ikut membahas rancangan undang-undang yang berkaitan dengan otonomi daerah; hubungan pusat dan daerah; pembentukan, pemekaran, dan penggabungan daerah; pengelolaan sumber daya alam dan sumber daya ekonomi lainnya, serta perimbangan keuangan pusat dan daerah; serta memberikan pertimbangan kepada Dewan Perwakilan Rakyat atas rancangan undang-undang anggaran pendapatan dan belanja negara dan rancangan undang-undang yang berkaitan dengan pajak, pendidikan, dan agama.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Dewan Perwakilan Daerah dapat melakukan pengawasan atas pelaksanaan undang-undang mengenai: otonomi daerah, pembentukan, pemekaran dan penggabungan daerah, hubungan pusat dan daerah, pengelolaan sumber daya alam dan sumber daya ekonomi lainnya, pelaksanaan anggaran pendapatan dan belanja negara, pajak, pendidikan, dan agama serta menyampaikan hasil pengawasannya itu kepada Dewan Perwakilan Rakyat sebagai bahan pertimbangan untuk ditindaklanjuti.'
        },
        {
          label: 'Ayat (4)',
          text: '(4) Anggota Dewan Perwakilan Daerah dapat diberhentikan dari jabatannya, yang syarat-syarat dan tata caranya diatur dalam undang-undang.'
        }
      ],
      verbatim: '(1) Dewan Perwakilan Daerah dapat mengajukan kepada Dewan Perwakilan Rakyat rancangan undang-undang yang berkaitan dengan otonomi daerah, hubungan pusat dan daerah, pembentukan dan pemekaran serta penggabungan daerah, pengelolaan sumber daya alam dan sumber daya ekonomi lainnya, serta yang berkaitan dengan perimbangan keuangan pusat dan daerah. (2) Dewan Perwakilan Daerah ikut membahas rancangan undang-undang yang berkaitan dengan otonomi daerah; hubungan pusat dan daerah; pembentukan, pemekaran, dan penggabungan daerah; pengelolaan sumber daya alam dan sumber daya ekonomi lainnya, serta perimbangan keuangan pusat dan daerah; serta memberikan pertimbangan kepada Dewan Perwakilan Rakyat atas rancangan undang-undang anggaran pendapatan dan belanja negara dan rancangan undang-undang yang berkaitan dengan pajak, pendidikan, dan agama. (3) Dewan Perwakilan Daerah dapat melakukan pengawasan atas pelaksanaan undang-undang mengenai: otonomi daerah, pembentukan, pemekaran dan penggabungan daerah, hubungan pusat dan daerah, pengelolaan sumber daya alam dan sumber daya ekonomi lainnya, pelaksanaan anggaran pendapatan dan belanja negara, pajak, pendidikan, dan agama serta menyampaikan hasil pengawasannya itu kepada Dewan Perwakilan Rakyat sebagai bahan pertimbangan untuk ditindaklanjuti. (4) Anggota Dewan Perwakilan Daerah dapat diberhentikan dari jabatannya, yang syarat-syarat dan tata caranya diatur dalam undang-undang.',
      twkTip: 'Jebakan langganan TWK: DPD "ikut membahas" RUU daerah dan "memberi pertimbangan" atas RAPBN/pajak/pendidikan/agama, tetapi DPD TIDAK ikut memberikan persetujuan akhir pengesahan UU (kewenangan persetujuan tetap di DPR & Presiden).'
    },
    {
      id: 'pasal_22e',
      order: 3,
      code: 'Pasal 22E',
      title: 'Asas Pemilu Luber Jurdil, Peserta & KPU Mandiri',
      position: [-3.4, 0, -4.2],
      meshType: 'luber_jurdil_urn',
      isAmendmentBranch: true,
      amendment: 'Amandemen III',
      keyword: 'Luber Jurdil 5 tahun sekali; Parpol (DPR/DPRD) vs Perseorangan (DPD); KPU nasional tetap mandiri',
      visualMeaning: 'Kotak suara pemilu lima tahunan yang dikelilingi enam permata asas Luber Jurdil bersama menara KPU mandiri melambangkan pilar demokrasi elektoral konstitusional.',
      summary: 'Menetapkan pemilu 5 tahunan berasaskan langsung, umum, bebas, rahasia, jujur, dan adil (Luber Jurdil) untuk memilih DPR, DPD, Presiden/Wapres, dan DPRD; membedakan peserta pemilu DPR/DPRD (partai politik) vs DPD (perseorangan); serta membentuk komisi pemilihan umum yang bersifat nasional, tetap, dan mandiri.',
      verses: [
        {
          label: 'Ayat (1)',
          text: '(1) Pemilihan umum dilaksanakan secara langsung, umum, bebas, rahasia, jujur, dan adil setiap lima tahun sekali.'
        },
        {
          label: 'Ayat (2)',
          text: '(2) Pemilihan umum diselenggarakan untuk memilih anggota Dewan Perwakilan Rakyat, Dewan Perwakilan Daerah, Presiden dan Wakil Presiden dan Dewan Perwakilan Rakyat Daerah.'
        },
        {
          label: 'Ayat (3)',
          text: '(3) Peserta pemilihan umum untuk memilih anggota Dewan Perwakilan Rakyat dan anggota Dewan Perwakilan Rakyat Daerah adalah partai politik.'
        },
        {
          label: 'Ayat (4)',
          text: '(4) Peserta pemilihan umum untuk memilih anggota Dewan Perwakilan Daerah adalah perseorangan.'
        },
        {
          label: 'Ayat (5)',
          text: '(5) Pemilihan umum diselenggarakan oleh suatu komisi pemilihan umum yang bersifat nasional, tetap, dan mandiri.'
        },
        {
          label: 'Ayat (6)',
          text: '(6) Ketentuan lebih lanjut tentang pemilihan umum diatur dengan undang-undang.'
        }
      ],
      verbatim: '(1) Pemilihan umum dilaksanakan secara langsung, umum, bebas, rahasia, jujur, dan adil setiap lima tahun sekali. (2) Pemilihan umum diselenggarakan untuk memilih anggota Dewan Perwakilan Rakyat, Dewan Perwakilan Daerah, Presiden dan Wakil Presiden dan Dewan Perwakilan Rakyat Daerah. (3) Peserta pemilihan umum untuk memilih anggota Dewan Perwakilan Rakyat dan anggota Dewan Perwakilan Rakyat Daerah adalah partai politik. (4) Peserta pemilihan umum untuk memilih anggota Dewan Perwakilan Daerah adalah perseorangan. (5) Pemilihan umum diselenggarakan oleh suatu komisi pemilihan umum yang bersifat nasional, tetap, dan mandiri. (6) Ketentuan lebih lanjut tentang pemilihan umum diatur dengan undang-undang.',
      twkTip: 'Catat pembedaan peserta pemilu & 3 sifat KPU di Pasal 22E: DPR & DPRD = partai politik (ayat 3), DPD = perseorangan (ayat 4), sedangkan sifat penyelenggara pemilu di ayat (5) adalah nasional, tetap, dan mandiri (tidak menyebut nama resmi lembaga KPU, hanya komisi pemilihan umum).'
    }
  ]
};
