// Skenario Kebakaran Gedung, Damkar Isi Air Sungai/Danau, & Renovasi Tukang Bangunan
daftarSkenarioTambahan('kebakaranRenovasi', {
  id: 'skenario_kebakaran_damkar_dan_renovasi',
  nama: 'Kebakaran Realistis, Damkar Isi Air Sungai/Danau, & Renovasi Tukang Bangunan',
  lokasi: 'Pemadam kebakaran',
  fileModul: 'sistem/skenario/kebakaran_dan_renovasi.js',
  fileSistem: 'sistem/kebakaran.js',
  peranTerlibat: ['pemadam', 'supir_damkar', 'tukang_bangunan', 'polisi', 'penjahat', 'warga_kota'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  lokasiTerlarang: [
    'Masjid', 'Pemakaman', 'Danau', 'Pantai', 'Air terjun',
    'Jembatan', 'Jembatan pemakaman', 'Sawah & kebun sayur', 'Pemadam kebakaran', 'Kantor tukang bangunan'
  ],
  penyebabValid: [
    'korsleting_listrik', 'kompor_gas_bocor', 'percikan_bensin',
    'mesin_overheat', 'api_unggun_merembet', 'pembakaran_penjahat', 'petir_cuaca'
  ],
  durasiRenovasiDetik: 24,
  wajibIsiAirSungaiDanau: true,
  jadwalFase: {
    pagi: 'siaga_kebakaran_dan_cek_pompa',
    siang: 'siaga_kebakaran_suhu_siang',
    sore: 'siaga_kebakaran_sore',
    malam: 'siaga_kebakaran_24_jam'
  },
  animasiUtama: ['sedot_air_damkar', 'semprot_api_damkar', 'renovasi_bangunan'],
  reaksiHujan: {
    fase: 'laju_api_melambat_saat_hujan',
    label: 'Hujan memperlambat penyebaran api; unit Damkar tetap siaga penuh.'
  },
  aturanUtama: [
    'Kebakaran dapat terjadi di semua lokasi darat kering, KECUALI Masjid, Pemakaman, dan seluruh lokasi berair (Danau, Pantai, Air terjun, Jembatan, Sawah, & sungai diAir).',
    'Saat terjadi kebakaran, mobilPemadam + Supir Damkar + 2 Pemadam WAJIB mengisi air dulu di Sungai atau Danau terdekat jika tangki belum penuh (100%).',
    'Api dipadamkan dengan semprotan air 3D (2 selang petugas + water cannon truk) + uap putih tebal; bila air habis sebelum padam, truk mengisi ulang lagi.',
    'Bangunan terbakar berubah hangus gosong terisolasi (tanpa menghitamkan gedung lain) + muncul puingKebakaran.',
    'Tim Tukang Bangunan memasang perancahBangunan dan merenovasi dalam 3 tahap (24 detik: bersihkan puing -> perbaikan struktur -> cat ulang) hingga pulih 100%.'
  ]
});

