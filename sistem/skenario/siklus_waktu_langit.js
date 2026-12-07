// ============================================================================
// SKENARIO SIKLUS LANGIT 7 FASE (AWAN, MATAHARI, BULAN) & CONSTRAINT WAKTU
// (sistem/skenario/siklus_waktu_langit.js)
// ============================================================================
daftarSkenarioTambahan('siklusWaktuLangit', {
  id: 'skenario_siklus_waktu_langit_7_fase',
  nama: 'Siklus 7 Fase Langit (Awan, Matahari, Bulan) & Batasan Jam Kota',
  lokasi: 'Seluruh Peta Kota & Langit',
  fileModul: 'sistem/skenario/siklus_waktu_langit.js',
  fileSistem: 'sistem/waktu.js',
  peranTerlibat: ['warga_kota', 'pelajar', 'pekerja_kantor', 'jamaah', 'polisi', 'hansip', 'pemadam', 'hantu'],
  waktuAktif: ['dini_hari', 'sunrise', 'pagi', 'siang', 'sore', 'sunset', 'malam'],
  jadwalFase: {
    dini_hari: 'bulan_turun_bintang_penuh_warga_tidur',
    sunrise: 'matahari_terbit_timur_awan_fajar_subuh',
    pagi: 'matahari_naik_kota_sekolah_kantor_buka',
    siang: 'matahari_zenit_aktivitas_puncak_lampu_padam',
    sore: 'matahari_barat_jam_pulang_awan_emas',
    sunset: 'matahari_terbenam_senja_merah_bulan_muncul',
    malam: 'bulan_tinggi_bintang_lampu_kota_penuh_istirahat'
  },
  animasiUtama: ['diam', 'jalan', 'duduk_santai', 'shalat', 'olahraga_jogging'],
  reaksiHujan: {
    fase: 'awan_mendung_gelap_angin_kencang_lampu_nyala',
    label: 'Awan menebal gelap & melaju 2x lebih cepat, matahari/bulan meredup, dan lampu jalan menyala otomatis.'
  },
  aturanUtama: [
    'dunia/matahari.js menggerakkan matahari realistis dari ufuk timur saat Sunrise (05:15) -> Pagi -> zenit Siang -> Sore -> terbenam barat saat Sunset (18:27).',
    'dunia/bulan.js menampilkan bulan bertekstur kawah + 110 bintang berkedip sejak Sunset -> puncak Malam -> turun saat Dini Hari -> menghilang saat Sunrise.',
    'dunia/awan.js mengatur lapisan awan Cumulus & Cirrus yang terbawa angin, berwarna jingga-merah saat sunrise/sunset, dan menebal gelap saat hujan.',
    'CONSTRAINT_WAKTU_HARIAN membatasi operasional sekolah (pagi-siang), kantor (pagi-sore), niaga/rekreasi (sunrise-sore), jam istirahat warga (malam & dini_hari), serta unit darurat 24 jam.'
  ]
});

