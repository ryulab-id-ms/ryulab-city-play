// Skenario Ibadah & Kebersihan Masjid (sistem/skenario/masjid.js)
daftarSkenarioTambahan('masjid', {
  id: 'skenario_ibadah_masjid',
  nama: 'Ibadah Shalat Berjamaah, Adzan Bedug, & Kebersihan Masjid',
  lokasi: 'Masjid',
  fileModul: 'sistem/skenario/masjid.js',
  peranTerlibat: ['ustadz', 'haji', 'muadzin', 'marbot', 'jamaah'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  wajibTanpaAlasKaki: true,
  jadwalFase: {
    pagi: 'dzikir_dan_bersih_masjid',
    siang: 'shalat_berjamaah_dzuhur',
    sore: 'shalat_ashar_dan_tausiah',
    malam: 'shalat_maghrib_isya_dzikir'
  },
  animasiUtama: ['shalat', 'bersih_kemoceng', 'tabuh_bedug', 'dzikir_duduk', 'tausiah_imam'],
  animasiPerWaktu: {
    pagi: 'dzikir_duduk',
    siang: 'shalat',
    sore: 'tausiah_imam',
    malam: 'shalat'
  },
  reaksiHujan: {
    fase: 'ibadah_khusyuk_dalam_masjid',
    label: 'Jamaah & warga berteduh tenang di serambi/ruang sholat (wajib lepas alas kaki).'
  },
  aturanUtama: [
    'Seluruh karakter dan pemain wajib melepas alas kaki di dalam ruang sholat Masjid (rakSepatuMasjid tersedia di serambi).',
    'Marbot rutin membersihkan interior Masjid memakai kemoceng.',
    'Muadzin menabuh bedug sebelum shalat berjamaah di atas sajadah yang dipimpin Ustadz.'
  ]
});

