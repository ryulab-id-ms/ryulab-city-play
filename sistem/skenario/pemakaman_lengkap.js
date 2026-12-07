// Skenario Prosesi Kematian & Pemakaman Indonesia Lengkap (14 Fase + Global Constraint)
daftarSkenarioTambahan('pemakamanLengkap', {
  id: 'skenario_prosesi_pemakaman_lengkap',
  nama: 'Prosesi Kematian & Pemakaman Lengkap (14 Fase)',
  lokasi: 'Pemakaman',
  fileModul: 'sistem/skenario/pemakaman_lengkap.js',
  fileSistem: 'sistem/pemakaman.js',
  peranTerlibat: [
    'pengurus_jenazah', 'pak_rt', 'tukang_gali_kubur', 'tukang_ukir_nisan', 'supir_jenazah',
    'ustadz', 'haji', 'muadzin', 'marbot', 'jamaah', 'penjaga_makam', 'warga_kota', 'medis'
  ],
  waktuAktif: ['pagi', 'siang', 'sore', 'malam'],
  durasiStandarDetik: 95,
  jadwalFase: {
    pagi: 'siaga_layanan_pemakaman',
    siang: 'siaga_layanan_pemakaman',
    sore: 'siaga_layanan_pemakaman',
    malam: 'siaga_layanan_pemakaman_24_jam'
  },
  animasiUtama: [
    'menangis_duka', 'menenangkan_duka', 'pegang_payung_hitam',
    'mandikan_jenazah', 'kafani_jenazah', 'sholat_jenazah',
    'kibar_bendera_kuning', 'gotong_keranda', 'gali_kubur',
    'ukir_nisan', 'tabur_bunga'
  ],
  reaksiHujan: {
    fase: 'prosesi_khidmat_dengan_payung_hitam',
    label: 'Seluruh pelayat tetap melanjutkan pemakaman secara khidmat sambil memegang payung hitam.'
  },
  aturanUtama: [
    'Constraint duka global: saat ada warga tewas & pemakaman aktif, seluruh NPC menghentikan aktivitas rutin dan fokus menghadiri pemakaman.',
    'Jenazah disemayamkan di Ruang Jenazah RS -> dijemput keluarga -> diantar mobilJenazah ke Rumah Duka (Perumahan) berbendera kuning.',
    'Tim Pengurus Jenazah memandikan & memakaikan kain kafan -> disholatkan di Masjid oleh Ustadz -> kembali ke Rumah Duka menunggu warga & pelepasan Pak RT.',
    'Pak RT menugaskan Tukang Gali Kubur & Tukang Ukir Nisan menyiapkan lubang kuburan & batu nisan nama almarhum di Pemakaman.',
    'Iring-iringan mobilJenazah, mobil, & motor NPC dengan pembonceng mengibarkan bendera kuning sepanjang perjalanan ke Pemakaman.',
    'Keranda berkain hijau & bunga digotong 4 orang ke liang lahat -> papan kayu -> timbun tanah -> nisan & tabur bunga.',
    'Seluruh NPC pelayat mengenakan outfit serba hitam terisolasi, kacamata hitam, dan sebagian membawa payung hitam; keluarga menangis & ditenangkan.',
    'Setelah selesai, seluruh NPC kembali ke Perumahan untuk berganti pakaian biasa dan aktivitas kota kembali normal.'
  ]
});

