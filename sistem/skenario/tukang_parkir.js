// Skenario Tukang Parkir Interaktif (sistem/skenario/tukang_parkir.js)
daftarSkenarioTambahan('tukangParkir', {
  id: 'skenario_pengaturan_tukang_parkir',
  nama: 'Pengaturan Parkir Kendaraan oleh Tukang Parkir (4 Lokasi)',
  lokasi: 'Supermarket',
  fileModul: 'sistem/skenario/tukang_parkir.js',
  fileSistem: 'sistem/tukang_parkir.js',
  peranTerlibat: ['tukang_parkir', 'pengemudi_traffic', 'warga_kota'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  lokasiPos: ['Supermarket', 'Pasar', 'Barbershop', 'Pusat kota'],
  radiusDeteksiKendaraan: 14.0,
  jadwalFase: {
    pagi: 'atur_parkir_belanja_pagi',
    siang: 'atur_parkir_ramai_siang',
    sore: 'atur_parkir_sore',
    malam: 'atur_parkir_stik_led_malam'
  },
  animasiUtama: ['atur_parkir'],
  reaksiHujan: {
    fase: 'atur_parkir_waspada_hujan',
    label: 'Tukang parkir tetap menyalakan stikParkir LED agar kendaraan aman saat hujan.'
  }
});

