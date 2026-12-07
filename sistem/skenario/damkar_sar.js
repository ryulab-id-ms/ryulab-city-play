// Skenario Siaga Darurat Pemadam Kebakaran & Tim SAR (sistem/skenario/damkar_sar.js)
daftarSkenarioTambahan('damkarSar', {
  id: 'skenario_siaga_damkar_sar',
  nama: 'Siaga Darurat Pemadam Kebakaran 113 & Operasi Tim SAR',
  lokasi: 'Pemadam kebakaran',
  fileModul: 'sistem/skenario/damkar_sar.js',
  peranTerlibat: ['pemadam', 'tim_sar'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  jadwalFase: {
    pagi: 'apel_dan_cek_armada_selang',
    siang: 'pantau_menara_dan_siaga_komando',
    sore: 'koordinasi_radio_ht_dan_peralatan',
    malam: 'piket_darurat_24_jam'
  },
  animasiUtama: ['siaga_damkar', 'pantau_sar', 'lapor_radio_ht'],
  animasiPerWaktu: {
    pagi: 'siaga_damkar',
    siang: 'pantau_sar',
    sore: 'lapor_radio_ht',
    malam: 'lapor_radio_ht'
  },
  intensitasHujan: 'siaga_tinggi',
  reaksiHujan: {
    fase: 'siaga_banjir_dan_longsor_aktif',
    animasi: 'lapor_radio_ht',
    label: 'Status SIAGA BANJIR/LONGSOR meningkat! Koordinasi radio HT intensif.'
  },
  aturanUtama: [
    'Pemadam memeriksa mobilPemadam, rakSelangDamkar, dan berkoordinasi via radioHt di Ruang Komando 113.',
    'Tim SAR memantau horizon memakai teropong dan mengawasi kesiapan perahuSar serta rakPeralatanSar.'
  ]
});

