// Skenario Kegiatan Belajar Mengajar Sekolah (sistem/skenario/sekolah.js)
daftarSkenarioTambahan('sekolah', {
  id: 'skenario_kegiatan_sekolah',
  nama: 'Upacara Pagi, Kegiatan Belajar Kelas, UKS, & Kantor Sekolah',
  lokasi: 'Sekolah',
  fileModul: 'sistem/skenario/sekolah.js',
  peranTerlibat: ['kepala_sekolah', 'guru_sekolah', 'murid_sekolah'],
  waktuAktif: ['pagi', 'siang', 'sore'],
  jadwalFase: {
    pagi: 'upacara_dan_sapa_siswa',
    siang: 'belajar_mengajar_di_kelas',
    sore: 'ekstrakurikuler_dan_baca_buku',
    malam: 'gedung_istirahat_malam'
  },
  animasiUtama: ['mengajar', 'menulis_papan', 'kerja_kantor', 'belajar_kelas', 'istirahat_uks', 'bermain_halaman', 'hormat_upacara'],
  animasiPerWaktu: {
    pagi: 'hormat_upacara',
    siang: 'mengajar',
    sore: 'bermain_halaman',
    malam: 'diam'
  },
  reaksiHujan: {
    fase: 'kegiatan_dialihkan_ke_dalam_kelas',
    label: 'Murid halaman & upacara beralih ke aktivitas belajar di dalam ruangan.'
  },
  aturanUtama: [
    'Kepala Sekolah memantau administrasi sekolah membawa clipboardMedis di Ruang Kepsek.',
    'Guru mengajar multi-fase (menjelaskan, menulis papan, cek bukuSpidol) di depan kelas.',
    'Murid belajar di kursi kelas, beristirahat di ruang UKS bila lelah, dan bermain di halaman saat sore.'
  ]
});

