// Skenario Pertanian, Peternakan, Kebun Teh, & Pendakian (sistem/skenario/pertanian_alam.js)
daftarSkenarioTambahan('pertanianPeternakan', {
  id: 'skenario_pertanian_peternakan',
  nama: 'Olah Sawah, Panen Kebun Jagung, & Pakan Peternakan',
  lokasi: 'Sawah & kebun sayur',
  fileModul: 'sistem/skenario/pertanian_alam.js',
  peranTerlibat: ['petani'],
  waktuAktif: ['pagi', 'siang', 'sore'],
  jadwalFase: {
    pagi: 'mencangkul_dan_beri_pakan_pagi',
    siang: 'merawat_tanaman_dan_irigasi',
    sore: 'panen_dan_istirahat_saung',
    malam: 'istirahat_malam'
  },
  animasiUtama: ['bertani', 'beri_pakan_ternak'],
  animasiPerWaktu: {
    pagi: 'bertani',
    siang: 'bertani',
    sore: 'beri_pakan_ternak',
    malam: 'diam'
  },
  reaksiHujan: {
    fase: 'cek_saluran_air_dan_berteduh_saung',
    animasi: 'lindungi_hujan',
    label: 'Petani memeriksa irigasi lalu berteduh saat hujan deras.'
  }
});

daftarSkenarioTambahan('kebunTeh', {
  id: 'skenario_panen_kebun_teh',
  nama: 'Panen Pucuk Daun Teh Perbukitan',
  lokasi: 'Kebun teh',
  fileModul: 'sistem/skenario/pertanian_alam.js',
  peranTerlibat: ['pemetik_teh'],
  waktuAktif: ['pagi', 'siang', 'sore'],
  jadwalFase: {
    pagi: 'petik_pucuk_embun_pagi',
    siang: 'panen_dan_kumpulkan_keranjang_teh',
    sore: 'timbang_dan_kirim_ke_pabrik',
    malam: 'istirahat_malam'
  },
  animasiUtama: ['metik_teh'],
  reaksiHujan: {
    fase: 'lindungi_keranjang_saat_hujan',
    animasi: 'lindungi_hujan',
    label: 'Pemetik teh melindungi pucuk teh saat hujan.'
  }
});

daftarSkenarioTambahan('pendakianCamping', {
  id: 'skenario_pendakian_gunung_camping',
  nama: 'Pendakian Jalur Gunung & Api Unggun Camping Ground',
  lokasi: 'Camping ground',
  fileModul: 'sistem/skenario/pertanian_alam.js',
  peranTerlibat: ['pendaki'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  jadwalFase: {
    pagi: 'eksplorasi_jalur_pendakian',
    siang: 'trekking_dan_pantau_pemandangan',
    sore: 'siapkan_tenda_dan_api_unggun',
    malam: 'hangatkan_tangan_di_api_unggun'
  },
  animasiUtama: ['mendaki', 'hangatkan_tangan_api'],
  animasiPerWaktu: {
    pagi: 'mendaki',
    siang: 'mendaki',
    sore: 'hangatkan_tangan_api',
    malam: 'hangatkan_tangan_api'
  },
  reaksiHujan: {
    fase: 'berteduh_dekat_tenda',
    animasi: 'lindungi_hujan',
    label: 'Pendaki menunda pendakian dan berlindung di dekat tenda.'
  }
});

