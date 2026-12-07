// Skenario Operasional Bandara Kota (sistem/skenario/bandara.js)
daftarSkenarioTambahan('bandara', {
  id: 'skenario_operasional_bandara',
  nama: 'Check-In Terminal, Menara ATC, & Inspeksi Pesawat Bandara',
  lokasi: 'Bandara',
  fileModul: 'sistem/skenario/bandara.js',
  peranTerlibat: ['kru_bandara', 'warga_kota'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  jadwalFase: {
    pagi: 'boarding_dan_inspeksi_penerbangan_pagi',
    siang: 'layanan_checkin_dan_operasional_apron',
    sore: 'persiapan_penerbangan_sore',
    malam: 'lampu_runway_dan_piket_atc_malam'
  },
  animasiUtama: ['terima_tamu', 'lapor_radio_ht', 'jaga_security'],
  reaksiHujan: {
    fase: 'pantau_jarak_pandang_runway_atc',
    animasi: 'lapor_radio_ht',
    label: 'Pilot & Petugas Bandara berkoordinasi ketat soal cuaca & runway basah.'
  }
});

