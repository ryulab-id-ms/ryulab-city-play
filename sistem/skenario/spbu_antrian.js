// Skenario Antrian & Pengisian BBM SPBU NPC (sistem/skenario/spbu_antrian.js)
daftarSkenarioTambahan('spbuAntrian', {
  id: 'skenario_antrian_isi_bensin_spbu',
  nama: 'Antrian & Pengisian Bensin NPC (3 Dispenser SPBU)',
  lokasi: 'Pom bensin',
  fileModul: 'sistem/skenario/spbu_antrian.js',
  fileSistem: 'sistem/spbu.js',
  peranTerlibat: ['pegawai_pom_bensin', 'pengemudi_traffic'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  ambangBbmMasuk: 22,
  lajuIsiPerDetik: 18,
  jadwalFase: {
    pagi: 'antrian_isi_bbm_pagi',
    siang: 'layanan_3_dispenser_aktif',
    sore: 'antrian_isi_bbm_pulang_kerja',
    malam: 'layanan_spbu_24_jam'
  },
  animasiUtama: ['antri_bensin', 'buka_tangki_bensin', 'isi_bensin_nozzle', 'bayar_bensin'],
  reaksiHujan: {
    fase: 'isi_bbm_bawah_kanopi_spbu',
    label: 'Kendaraan NPC tetap antri rapi dan mengisi BBM di bawah kanopi SPBU.'
  },
  aturanUtama: [
    'Setiap kendaraan NPC memiliki tangki BBM 0-100%; jika <= 22% otomatis menuju Pom bensin.',
    'Antrian FIFO tertata di 3 pulau dispenser (x=309, 315, 321) tanpa saling menabrak.',
    'Pegawai SPBU berjalan tepat ke tangki kendaraan, menyambungkan selang nozzle 3D, mengisi hingga 100%, lalu menerima pembayaran.'
  ]
});

