// Skenario Warung Kopi & Nongkrong Warga (sistem/skenario/warung_kopi.js)
daftarSkenarioTambahan('warungKopi', {
  id: 'skenario_warung_kopi',
  nama: 'Racik Kopi, Sajian Gorengan, & Nongkrong Warung Kopi',
  lokasi: 'Warung',
  fileModul: 'sistem/skenario/warung_kopi.js',
  peranTerlibat: ['ibu_warung', 'warga_kota'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  jadwalFase: {
    pagi: 'seduh_kopi_pagi_dan_sarapan',
    siang: 'layani_makan_siang_dan_minuman',
    sore: 'ngopi_sore_warga_teras',
    malam: 'wedang_hangat_malam'
  },
  animasiUtama: ['racik_kopi', 'sajikan_pesanan', 'duduk_ngopi', 'ngobrol_santai'],
  animasiPerWaktu: {
    pagi: 'racik_kopi',
    siang: 'sajikan_pesanan',
    sore: 'racik_kopi',
    malam: 'racik_kopi'
  },
  intensitasHujan: 'ramai',
  reaksiHujan: {
    fase: 'ramai_berteduh_ngopi_hangat',
    animasi: 'sajikan_pesanan',
    label: 'Warga ramai berteduh memesan kopi hangat saat hujan.'
  },
  aturanUtama: [
    'Ibu Warung membawa nampanKopi / cangkirKopi, bergantian menyeduh kopi, menata gorengan, dan menyajikan pesanan.',
    'NPC warga yang mampir melakukan animasi duduk_ngopi / ngobrol_santai sebelum melanjutkan rute.'
  ]
});

