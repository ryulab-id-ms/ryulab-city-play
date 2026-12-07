// Skenario Layanan Otomotif & SPBU (sistem/skenario/otomotif_spbu.js)
daftarSkenarioTambahan('tambalBan', {
  id: 'skenario_layanan_tambal_ban',
  nama: 'Layanan Tambal Ban, Uji Kebocoran, & Isi Angin',
  lokasi: 'Tambal ban',
  fileModul: 'sistem/skenario/otomotif_spbu.js',
  peranTerlibat: ['tukang_tambal_ban', 'pengemudi_traffic'],
  waktuAktif: ['pagi', 'siang', 'sore'],
  jadwalFase: {
    pagi: 'cek_kompresor_dan_buka_kios',
    siang: 'tambal_ban_dan_isi_angin',
    sore: 'servis_ban_sore',
    malam: 'beres_perkakas_istirahat'
  },
  animasiUtama: ['tambal_ban'],
  reaksiHujan: {
    fase: 'kerja_di_bawah_kanopi_seng',
    label: 'Tukang tambal ban bekerja di bawah atap kanopi pelindung hujan.'
  }
});

daftarSkenarioTambahan('bengkelMotor', {
  id: 'skenario_servis_bengkel_motor',
  nama: 'Servis Rutin, Ganti Oli, & Tune-Up Bengkel Motor',
  lokasi: 'Bengkel motor',
  fileModul: 'sistem/skenario/otomotif_spbu.js',
  peranTerlibat: ['montir_motor', 'pengemudi_traffic'],
  waktuAktif: ['pagi', 'siang', 'sore'],
  jadwalFase: {
    pagi: 'siapkan_pit_bike_lift',
    siang: 'bongkar_dan_setel_mesin_motor',
    sore: 'uji_stang_dan_penyerahan',
    malam: 'tutup_bengkel_siaga'
  },
  animasiUtama: ['servis_motor'],
  reaksiHujan: {
    fase: 'servis_indoor_pit_motor',
    label: 'Servis motor berlangsung aman di dalam pit beratap.'
  }
});

daftarSkenarioTambahan('bengkelMobil', {
  id: 'skenario_servis_bengkel_mobil',
  nama: 'Inspeksi Lift Hidrolik & Perawatan Bengkel Mobil',
  lokasi: 'Bengkel mobil',
  fileModul: 'sistem/skenario/otomotif_spbu.js',
  peranTerlibat: ['montir_mobil', 'pengemudi_traffic'],
  waktuAktif: ['pagi', 'siang', 'sore'],
  jadwalFase: {
    pagi: 'inspeksi_lift_hidrolik',
    siang: 'periksa_kolong_dan_kencangkan_baut',
    sore: 'uji_mesin_dan_catatan_servis',
    malam: 'tutup_garasi_siaga'
  },
  animasiUtama: ['servis_mobil'],
  reaksiHujan: {
    fase: 'servis_indoor_garasi_mobil',
    label: 'Montir bekerja di bawah atap garasi hidrolik.'
  }
});

daftarSkenarioTambahan('pomBensin', {
  id: 'skenario_spbu_pom_bensin',
  nama: 'Pengisian BBM 24 Jam & Minimarket SPBU',
  lokasi: 'Pom bensin',
  fileModul: 'sistem/skenario/otomotif_spbu.js',
  peranTerlibat: ['pegawai_pom_bensin', 'pengemudi_traffic'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  jadwalFase: {
    pagi: 'shift_pagi_pengisian_bbm',
    siang: 'layanan_bbm_siang_ramai',
    sore: 'shift_sore_pengisian_bbm',
    malam: 'shift_malam_spbu_24_jam'
  },
  animasiUtama: ['isi_bensin'],
  reaksiHujan: {
    fase: 'layani_bbm_bawah_kanopi_spbu',
    label: 'Pengisian BBM tetap berjalan dengan nozzleBbm di bawah kanopi SPBU.'
  }
});

