// Skenario Pabrik Pengolahan Teh & Area Pemakaman (sistem/skenario/pabrik_makam.js)
daftarSkenarioTambahan('pabrik', {
  id: 'skenario_produksi_pabrik_logistik',
  nama: 'Pengolahan Daun Teh, Mesin Konveyor, & Gudang Logistik Pabrik',
  lokasi: 'Pabrik',
  fileModul: 'sistem/skenario/pabrik_makam.js',
  peranTerlibat: ['pekerja_pabrik', 'ryulab_tower'],
  waktuAktif: ['pagi', 'siang', 'sore'],
  jadwalFase: {
    pagi: 'penerimaan_daun_teh_dan_nyalakan_konveyor',
    siang: 'produksi_dan_pengepakan_kardus_logistik',
    sore: 'susun_rak_palet_dan_audit_stok',
    malam: 'jaga_gerbang_malam_security'
  },
  animasiUtama: ['kerja_logistik', 'jaga_security'],
  reaksiHujan: {
    fase: 'produksi_dan_bongkar_muat_indoor',
    label: 'Pekerja Pabrik memfokuskan logistik di dalam ruang produksi beratap.'
  }
});

daftarSkenarioTambahan('pemakaman', {
  id: 'skenario_perawatan_dan_ziarah_pemakaman',
  nama: 'Perawatan Area Makam & Ziarah Doa Siang Hari',
  lokasi: 'Pemakaman',
  fileModul: 'sistem/skenario/pabrik_makam.js',
  peranTerlibat: ['penjaga_makam', 'jamaah'],
  waktuAktif: ['pagi', 'siang', 'sore'],
  jadwalFase: {
    pagi: 'sapu_daun_kamboja_dan_bersihkan_lorong',
    siang: 'ziarah_doa_dan_layani_peziarah',
    sore: 'rapikan_alat_di_pos_penjaga',
    malam: 'sepi_peziarah_pulang_malam'
  },
  animasiUtama: ['menyapu_makam', 'ziarah_doa'],
  reaksiHujan: {
    fase: 'berteduh_di_gazebo_dan_pos_penjaga',
    label: 'Penjaga makam & peziarah berteduh di gazeboTaman / pos penjaga.'
  }
});

