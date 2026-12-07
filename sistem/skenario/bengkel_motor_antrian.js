// Skenario Motor Rusak & Antrian Resepsionis Bengkel Motor
daftarSkenarioTambahan('bengkelMotorAntrian', {
  id: 'skenario_servis_antrian_bengkel_motor',
  nama: 'Motor Rusak, Antrian Resepsionis, & Pit Bike Lift Bengkel Motor',
  lokasi: 'Bengkel motor',
  fileModul: 'sistem/skenario/bengkel_motor_antrian.js',
  fileSistem: 'sistem/bengkel_motor.js',
  peranTerlibat: ['montir_motor', 'resepsionis_bengkel', 'pengemudi_traffic'],
  waktuAktif: ['pagi', 'siang', 'sore'],
  ambangRusak: 35,
  durasiJenisKerusakan: {
    ganti_oli_servis: 5,
    mesin_brebet: 8,
    rantai_putus_cvt: 9,
    kerusakan_laka: 12
  },
  jadwalFase: {
    pagi: 'pendaftaran_servis_motor_pagi',
    siang: 'servis_3_pit_bike_lift_aktif',
    sore: 'uji_mesin_dan_pembayaran_motor',
    malam: 'siaga_tutup_bengkel_motor'
  },
  animasiUtama: ['daftar_resepsionis', 'layani_antrian_bengkel', 'perbaiki_motor_mesin'],
  aturanUtama: [
    'Motor & skuter NPC rusak (kondisi <= 35%) berasap & melambat menuju Bengkel motor.',
    'Pengemudi wajib daftar antrian melalui Resepsionis Bengkel di ruang tunggu kaca sebelum naik pit bike lift.',
    'Montir Motor berjalan dan berjongkok tepat di samping mesin/roda motor memakai kunciPas hingga pulih 100%.'
  ]
});

