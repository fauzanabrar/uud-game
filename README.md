# Istana Memori UUD 1945 (3D)

Aplikasi game edukasi 3D *Memory Palace* (WebGL / Three.js + PWA Offline) untuk menghafal naskah UUD NRI 1945 (Pembukaan, Pasal-Pasal, Aturan Peralihan, & Aturan Tambahan) serta latihan soal studi kasus TWK CPNS.

---

## Menjalankan Proyek

Pastikan **Node.js (>= 20)** dan **pnpm** sudah terpasang.

```bash
pnpm install      # Memasang dependensi (Three.js, Vite, VitePWA)
pnpm dev          # Menjalankan server pengembangan lokal
pnpm test         # Menjalankan unit test & validasi integritas data (21 zona, 89 lokus, 114 kasus TWK)
pnpm build        # Membuild bundle produksi + Service Worker PWA ke folder dist/
pnpm preview      # Mempratinjau hasil build produksi
```

---

## Struktur Folder (`src/`)

Kode dipecah berdasarkan tanggung jawab agar mudah dicari, diperbaiki, dan dikembangkan oleh programmer pemula sekalipun:

```text
src/
├── main.js                     # Titik masuk utama: inisialisasi Three.js, menyambungkan modul, & loop animasi
├── style.css                   # Entry CSS (mengimpor modul CSS di src/styles/)
│
├── styles/                     # Stylesheet terpisah per bagian UI
│   ├── tokens.css              # Variabel warna kaca/emas, reset dasar, & scrollbar
│   ├── hud.css                 # HUD atas, minimap, toast, reticle, label podium 3D, joystick, kartu tur
│   ├── sheet.css               # Modal detail pasal (Eksplorasi, tab ayat, TTS, Cloze, Kuis Patroli)
│   ├── zone-modal.css          # Modal Peta Istana, pencarian pasal, pengingat backup, & Mode Hemat Baterai
│   ├── twk-cat.css             # Kartu kasus TWK, Hub TWK, & Modal Simulasi CAT
│   └── responsive.css          # Aturan layar HP (portrait/landscape) & Mode Hemat Baterai (.low-power-ui)
│
├── state/
│   └── appState.js             # Seluruh state runtime aplikasi di satu tempat
│
├── utils/
│   ├── array.js                # shuffleArray() (Fisher-Yates)
│   ├── math.js                 # Normalisasi sudut, interpolasi sudut, format durasi & kecepatan TTS
│   └── dom.js                  # Helper DOM aman & getUIElements()
│
├── engine/                     # Logika murni (mudah dites tanpa UI/3D)
│   ├── storage.js              # Simpan/muat progres SRS, statistik TWK, cache memori, & ekspor/impor JSON
│   ├── cloze.js                # Tokenisasi teks UUD, rumpang Eksplorasi, & kuis Patroli 2 langkah
│   ├── twkCat.js               # Generator soal pilihan ganda CAT (A–E) & pengecoh zona serumpun
│   ├── controls.js             # Kontrol sentuh joystick HP, drag mouse, keyboard WASD, & tabrakan dinding
│   └── audio.js                # Efek suara Web Audio API & pembacaan suara bahasa Indonesia (Web Speech API)
│
├── data/
│   ├── zones/                  # 21 file zona ruangan (1 file = 1 ruangan istana) + index.js
│   ├── cases/                  # 114 studi kasus TWK dibagi menjadi 5 file kelompok bab
│   └── twkCases.js             # Penggabung & pencari O(1) kasus TWK
│
├── features/                   # Alur gameplay lintas UI & 3D
│   ├── palaceNavigation.js     # Muat ruangan, pindah mode (Eksplorasi/Patroli/TWK), teleportasi ke lokus
│   └── autoWalk.js             # Tur Otomatis (Auto-Walk) antar podium + narasi suara otomatis
│
├── ui/                         # Pengendali tiap panel/modal antarmuka
│   ├── toast.js                # Notifikasi singkat di atas layar
│   ├── hud.js                  # Pembaruan bar progres, tombol mode/audio, & pengingat backup
│   ├── minimap.js              # Radar minimap 2D pada canvas pojok kanan atas
│   ├── podiumLabels.js         # Proyeksi label mengambang di atas podium & reticle tengah
│   ├── sheetManager.js         # Buka/tutup bottom-sheet, gestur geser ke bawah, & pindah tab
│   ├── exploreSheet.js         # Isi tab Makna Visual, Ringkasan & Teks (TTS + Cloze), dan Poin TWK
│   ├── patrolSheet.js          # Alur kuis Patroli 2 langkah (Identifikasi + Bank Kata Cloze)
│   ├── twkSpatial.js           # Mode Kasus TWK 3D di ruangan + Modal Pemilih Mode TWK
│   ├── twkCatModal.js          # Modal Simulasi CAT (A–E) + timer + Mistake Drill
│   └── zoneModal.js            # Modal Peta Istana, pencarian instan, filter, backup JSON, & PWA install
│
└── world/                      # Pembangunan dunia 3D Three.js
    ├── themes.js               # Pemetaan templat arsitektur & warna pencahayaan per zona
    ├── textures.js             # Tekstur marmer, kayu jati, kuningan, plakat, & cache tekstur global
    ├── podiums.js              # Podium oktagonal, jalur panduan lantai, & gerbang portal lengkung
    ├── roomBuilder.js          # Kelas RoomBuilder (membangun ruangan, kabut Patroli, & bersihkan memori GPU)
    ├── templates/              # 5 templat arsitektur ruangan (heritageHall, domedRotunda, dll.)
    ├── objectFactory.js        # Registri gabungan 89 objek 3D mnemonik
    └── objects/                # 89 builder benda 3D dibagi ke 7 file kelompok bab + helpers.js
```

---

## Panduan Cepat untuk Developer Baru

### 1. Menambah atau Mengedit Pasal / Materi UUD
1. Buka file zona terkait di `src/data/zones/` (misal `zona3c_bab3_krisis.js`).
2. Ubah teks `summary`, `verbatim`, `verses`, `visualMeaning`, atau `twkTip`.
3. Jika menambah lokus baru, pastikan `id` dan `meshType` unik serta posisi `[x, 0, z]` berada di dalam ukuran `room`.
4. Jalankan `pnpm test` untuk memastikan seluruh data valid.

### 2. Mengubah atau Menambah Benda 3D Mnemonik
1. Cari nama `meshType` di file zona (misal `broken_chain`).
2. Buka file kelompok bab yang sesuai di `src/world/objects/` (misal `preambleAndState.js`).
3. Gunakan helper `stdMat()`, `createNumeralTexture()`, atau `buildGear()` dari `src/world/objects/helpers.js`.
4. Jika membuat `meshType` baru, daftarkan di objek kelompoknya lalu jalankan `pnpm test` untuk memastikan `objectFactory.js` mengenalinya.

### 3. Menambah Soal Kasus TWK CPNS
1. Buka file kelompok bab di `src/data/cases/` (misal `cases_10_12.js`).
2. Tambahkan objek kasus dengan `id` unik (misal `twk_115`), `zoneId`, dan `targetLocusId` yang sudah ada.
3. Jalankan `pnpm test` — tes akan otomatis memverifikasi `zoneId` dan `targetLocusId` cocok dan valid.

### 4. Memperbaiki Tampilan atau CSS
- Gaya HUD/minimap/kartu tur ada di `src/styles/hud.css`.
- Gaya modal detail pasal & kuis patroli ada di `src/styles/sheet.css`.
- Gaya modal Peta Zona ada di `src/styles/zone-modal.css`.
- Gaya Hub TWK & Simulasi CAT ada di `src/styles/twk-cat.css`.
- Gaya layar sempit HP & Mode Hemat Baterai ada di `src/styles/responsive.css`.
