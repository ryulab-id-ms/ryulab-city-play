// Skenario Kendaraan Mobil Rusak & Antrian Resepsionis Bengkel Mobil
daftarSkenarioTambahan('bengkelMobilAntrian', {
  id: 'skenario_servis_antrian_bengkel_mobil',
  nama: 'Mobil Rusak, Antrian Resepsionis, & Perbaikan Lift Bengkel Mobil',
  lokasi: 'Bengkel mobil',
  fileModul: 'sistem/skenario/bengkel_mobil_antrian.js',
  fileSistem: 'sistem/bengkel_mobil.js',
  peranTerlibat: ['montir_mobil', 'resepsionis_bengkel', 'pengemudi_traffic'],
  waktuAktif: ['pagi', 'siang', 'sore'],
  ambangRusak: 35,
  durasiJenisKerusakan: {
    ganti_oli_tuneup: 6,
    rem_blong: 8,
    overheat_mesin: 10,
    kerusakan_bodi_laka: 14
  },
  jadwalFase: {
    pagi: 'pendaftaran_antrian_servis_mobil',
    siang: 'perbaikan_kap_mesin_dan_lift_hidrolik',
    sore: 'penyerahan_mobil_dan_pembayaran',
    malam: 'siaga_tutup_bengkel'
  },
  animasiUtama: ['daftar_resepsionis', 'layani_antrian_bengkel', 'perbaiki_mobil_kap', 'perbaiki_mobil_kolong'],
  aturanUtama: [
    'Mobil NPC rusak (kondisi <= 35%) mengeluarkan asap kap mesin & lampu hazard, melambat 45% menuju Bengkel mobil.',
    'Pengemudi turun masuk kantor kaca untuk mendaftar keluhan & mengambil nomor antrian pada Resepsionis Bengkel.',
    'Montir Mobil berjalan tepat ke moncong kap mesin atau bawah kolong lift hidrolik untuk memperbaiki hingga kondisi 100%.'
  ]
});

