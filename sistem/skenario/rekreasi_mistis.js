// Skenario Rekreasi Pantai, Danau, Taman/Lapangan, & Hutan Keramat (sistem/skenario/rekreasi_mistis.js)
daftarSkenarioTambahan('pantai', {
  id: 'skenario_rekreasi_pantai',
  nama: 'Wisata Pantai, Berjemur, Renang, Selancar, & Penjaga Pantai',
  lokasi: 'Pantai',
  fileModul: 'sistem/skenario/rekreasi_mistis.js',
  peranTerlibat: ['pengunjung_pantai_berjemur', 'pengunjung_pantai_berenang', 'peselancar', 'penjaga_pantai'],
  waktuAktif: ['pagi', 'siang', 'sore'],
  jadwalFase: {
    pagi: 'wisata_pagi_dan_selancar',
    siang: 'berjemur_dan_renang_ramai',
    sore: 'menikmati_senja_pantai',
    malam: 'pantai_tenang_malam'
  },
  animasiUtama: ['berjemur', 'berenang', 'berselancar', 'jaga_pantai'],
  reaksiHujan: {
    fase: 'pantau_ombak_waspada_hujan',
    label: 'Penjaga pantai meningkatkan pengawasan dengan teropong saat hujan.'
  }
});

daftarSkenarioTambahan('danau', {
  id: 'skenario_memancing_danau',
  nama: 'Memancing Ikan Air Tawar & Panen Koja di Danau',
  lokasi: 'Danau',
  fileModul: 'sistem/skenario/rekreasi_mistis.js',
  peranTerlibat: ['pemancing_danau'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  jadwalFase: {
    pagi: 'lempar_umpan_pagi_potensial',
    siang: 'menunggu_dan_strike_ikan',
    sore: 'mancing_sore_santai',
    malam: 'mancing_malam_tenang'
  },
  animasiUtama: ['memancing_ikan', 'strike_fish'],
  reaksiHujan: {
    fase: 'mancing_bawah_payung_danau',
    label: 'Pemancing tetap memancing di bawah tikarPayungMancing.'
  }
});

daftarSkenarioTambahan('hantu', {
  id: 'skenario_mistis_hutan_keramat',
  nama: 'Patroli Gaib 10 Hantu Nusantara di Hutan Keramat',
  lokasi: 'Hutan Keramat',
  fileModul: 'sistem/skenario/rekreasi_mistis.js',
  peranTerlibat: ['hantu'],
  waktuAktif: ['malam', 'sore'],
  jadwalFase: {
    pagi: 'bersembunyi_redup_di_pepohonan',
    siang: 'patroli_pelan_hutan_rimbun',
    sore: 'mulai_bermunculan_menjelang_maghrib',
    malam: 'aktif_intens_patroli_hutan_keramat'
  },
  animasiUtama: ['hantu_pocong', 'hantu_kuntilanak', 'hantu_genderewo'],
  intensitasHujan: 'mencekam',
  reaksiHujan: {
    fase: 'aura_mistis_hujan_malam',
    label: 'Kabut & hujan menambah keaktifan patroli Hutan Keramat.'
  }
});

daftarSkenarioTambahan('tamanLapangan', {
  id: 'skenario_olahraga_dan_taman_bermain',
  nama: 'Olahraga Lapangan & Rekreasi Keluarga Taman Bermain',
  lokasi: 'Lapangan',
  fileModul: 'sistem/skenario/rekreasi_mistis.js',
  peranTerlibat: ['warga_kota'],
  waktuAktif: ['pagi', 'siang', 'sore'],
  jadwalFase: {
    pagi: 'jogging_dan_senam_pagi',
    siang: 'bermain_santai_dan_teduh_gazebo',
    sore: 'ramai_olahraga_dan_bermain_taman',
    malam: 'taman_lampu_tenang'
  },
  animasiUtama: ['olahraga_jogging', 'senam_peregangan', 'bermain_taman'],
  animasiPerWaktu: {
    pagi: 'senam_peregangan',
    siang: 'bermain_taman',
    sore: 'olahraga_jogging',
    malam: 'diam'
  },
  reaksiHujan: {
    fase: 'berteduh_di_gazebo_dan_tribun',
    animasi: 'lindungi_hujan',
    label: 'Warga & anak-anak berteduh di gazeboTaman / tribunPenonton.'
  }
});

