// Skenario Penjahat Tebar Ranjau Paku & Tambal Ban (1 Lubang = 5 Detik!)
daftarSkenarioTambahan('ranjauPakuTambalBan', {
  id: 'skenario_ranjau_paku_dan_tambal_ban',
  nama: 'Sabotase Ranjau Paku Penjahat & Tambal Ban (5 Detik / Lubang)',
  lokasi: 'Tambal ban',
  fileModul: 'sistem/skenario/ranjau_paku_tambal_ban.js',
  fileSistem: 'sistem/tambal_ban.js',
  peranTerlibat: ['penjahat', 'tukang_tambal_ban', 'pengemudi_traffic', 'polisi', 'hansip'],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  detikPerLubang: 5.0,
  tahapDetik: {
    lepas_ban: 2.5,
    celup_bak_air: 3.0,
    press_per_lubang: 5.0,
    pasang_ban: 2.5,
    isi_angin: 3.0
  },
  maksRanjauAktif: 3,
  jadwalFase: {
    pagi: 'siaga_tambal_ban_dan_pantau_jalan',
    siang: 'waspada_ranjau_paku_dan_tambal_ban',
    sore: 'servis_ban_bocor_sore',
    malam: 'waspada_paku_malam'
  },
  animasiUtama: ['tebar_paku', 'dorong_motor_bocor', 'tambal_ban_detail'],
  aturanUtama: [
    'Penjahat menebar ranjauPaku 3D di jalan raya utama (maks 3 titik aktif).',
    'Kendaraan yang melindas paku mengalami ban bocor 1-4 lubang (motor 1-3, mobil 1-4) dan melaju oleng/dituntun ke Tambal ban.',
    'Proses tambal 5 tahap realistis: lepas ban (2.5d) -> celup bak air bergelembung (3d) -> press panas (jumlahLubang x 5 detik!) -> pasang ban (2.5d) -> isi angin kompresor (3d).'
  ]
});

