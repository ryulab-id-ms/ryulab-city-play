// Skenario Evakuasi Penghuni & Pemilik Bangunan Saat Kebakaran
daftarSkenarioTambahan('evakuasiKebakaran', {
  id: 'skenario_evakuasi_penghuni_kebakaran',
  nama: 'Evakuasi Penghuni & Pemilik Saat Kebakaran',
  lokasi: 'Warung',
  fileModul: 'sistem/skenario/evakuasi_kebakaran.js',
  fileSistem: 'sistem/evakuasi_kebakaran.js',
  peranTerlibat: ['ibu_warung', 'kasir', 'pedagang_ikan', 'pedagang_ayam', 'tukang_cukur', 'warga_kota', 'security', 'receptionist'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  jadwalFase: {
    pagi: 'siaga_evakuasi_pagi',
    siang: 'siaga_evakuasi_siang',
    sore: 'siaga_evakuasi_sore',
    malam: 'siaga_evakuasi_malam'
  },
  animasiUtama: ['lari', 'panik_kebakaran', 'menangis_duka'],
  reaksiHujan: {
    fase: 'evakuasi_tetap_berjalan_saat_hujan',
    label: 'Penghuni tetap berlari keluar melewati pintu fungsional saat terjadi kebakaran meski hujan.'
  },
  aturanUtama: [
    'Material karakter tidak pernah ikut hangus atau menghitam saat bangunannya terbakar.',
    'Seluruh penunggu bangunan yang terbakar wajib segera berlari keluar melewati pintu fungsional ke titik aman luar.',
    'Pemilik/penghuni menonton proses pemadaman dari luar dengan animasi panik atau menangis (face_rig panik/menangis).',
    'Setelah api padam dan Tukang Bangunan selesai merenovasi, seluruh penghuni berjalan kembali masuk ke pos kerja semula.'
  ]
});
