// Skenario Layanan Supermarket Modern (sistem/skenario/supermarket.js)
daftarSkenarioTambahan('supermarket', {
  id: 'skenario_layanan_supermarket',
  nama: 'Layanan Belanja Rak Gondola & Pembayaran Kasir Supermarket',
  lokasi: 'Supermarket',
  fileModul: 'sistem/skenario/supermarket.js',
  peranTerlibat: ['kasir', 'warga_kota'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  jadwalFase: {
    pagi: 'buka_toko_dan_tata_rak',
    siang: 'layanan_belanja_dan_kasir_ramai',
    sore: 'layanan_belanja_sore',
    malam: 'rekap_kasir_dan_jaga_shift_malam'
  },
  animasiUtama: ['kasir_pos', 'pilih_barang_rak', 'bayar_kasir'],
  animasiPerWaktu: {
    pagi: 'kasir_pos',
    siang: 'kasir_pos',
    sore: 'kasir_pos',
    malam: 'kasir_pos'
  },
  reaksiHujan: {
    fase: 'ramai_pembeli_indoor',
    label: 'Pengunjung kota banyak berbelanja di dalam Supermarket saat hujan.'
  },
  aturanUtama: [
    'Kasir memegang scannerKasir dan menjalankan siklus multi-fase: scan barcode -> input POS -> serahkan tasBelanja.',
    'NPC warga yang tiba di Supermarket memilih barang di rak gondola lalu antre bayar di kasir selama 4-8 detik.'
  ]
});

