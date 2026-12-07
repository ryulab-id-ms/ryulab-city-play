// Skenario Operasional RYULAB CITY TOWER (sistem/skenario/ryulab_tower.js)
daftarSkenarioTambahan('ryulabTower', {
  id: 'skenario_operasional_ryulab_tower',
  nama: 'Operasional Korporat & Pengawalan VIP RYULAB CITY TOWER',
  lokasi: 'Pusat kota',
  fileModul: 'sistem/skenario/ryulab_tower.js',
  peranTerlibat: ['ryulab_tower'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  radiusReaksiSecurity: 4.8,
  radiusReaksiReceptionist: 5.2,
  jadwalFase: {
    pagi: 'penerimaan_tamu_dan_briefing_pagi',
    siang: 'rapat_eksekutif_penthouse',
    sore: 'evaluasi_bisnis_dan_pantau_kota',
    malam: 'jaga_malam_vip_24_jam'
  },
  animasiUtama: ['jaga_security', 'terima_tamu', 'bos_eksekutif', 'kawal_bodyguard', 'menelepon'],
  animasiPerWaktu: {
    pagi: 'jaga_security',
    siang: 'bos_eksekutif',
    sore: 'terima_tamu',
    malam: 'kawal_bodyguard'
  },
  reaksiHujan: {
    fase: 'sambut_tamu_kanopi_lobi',
    label: 'Security & Receptionist tetap siaga menyambut tamu di bawah kanopi & lobi kaca.'
  },
  aturanUtama: [
    'Security berdiri menjaga pintu kaca geser dengan radioHt dan langsung memberi hormat saat tamu mendekat <= 4.8m.',
    'Receptionist standby di meja lobi dan menyapa hangat mengarahkan tamu menuju Lift (<= 5.2m).',
    'Boss Raden memimpin dari Ruangan Boss Penthouse (y=31m) dikawal 2 Bodyguard berkacamata hitam & earpiece.'
  ]
});

