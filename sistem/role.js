// ============================================================================
// DEFINISI ROLE & TUGAS MASING-MASING KARAKTER (sistem/role.js)
// Mendefinisikan peran fungsional, lokasi dinas, jam aktif, dan daftar tugas
// seluruh tokoh di dalam peta (Polisi, Hansip, Penjahat, Medis, Staf, & Warga).
// ============================================================================

const DAFTAR_ROLE = {
  hansip: {
    idRole: 'hansip',
    namaRole: 'Petugas Keamanan Pos Ronda (Hansip)',
    tokoh: ['Hansip'],
    lokasiTugas: 'Pos ronda',
    jamAktif: '24_jam',
    prioritas: 'tinggi',
    tugasUtama: [
      'Duduk santai di bangku dalam Pos Ronda sambil meniup & meminum cangkir kopi saat kota aman.',
      'Mencari lintasan terdekat lintas medan (tidak wajib lewat jalan raya) dan berenang menyeberangi sungai untuk membantu Polisi mengejar Penjahat.',
      'Jika berhasil mendekati titik kolisi terdekat Penjahat (termasuk saat mengejar dari belakang), langsung menangkap dan memborgol Penjahat lalu menyerahkannya saat Polisi datang mendekat untuk dibawa Polisi masuk ke Mobil Polisi.',
      'Jika Polisi masuk Hutan mengejar Penjahat dan Mobil Polisi masih tertinggal jauh, dapat membantu membawakan Mobil Polisi mendekati pinggiran Hutan agar evakuasi lebih cepat.',
      'DILARANG mengejar atau memborgol Penjahat yang sudah pingsan, tewas, atau sedang ditangani Tim Medis karena kewenangan berpindah ke Tim Medis (constraints.js).',
      'Jika Hansip sendiri pingsan/tewas saat mengejar, wajib terkapar diam (tugas di-PAUSE menunggu Tim Medis RS), lalu kembali melanjutkan pengejaran setelah sembuh sehat (constraints.js).',
      'Setelah Penjahat berhasil diborgol/diserahkan atau ditangani Tim Medis, memeriksa apakah ada motor atau mobil curian tertinggal di hutan/jalan, mengembalikannya ke parkir asal, lalu kembali ngopi di Pos Ronda.',
      'Pos Ronda dijaga 2 Hansip dengan 1 Motor Patroli Hansip standby: saat ada keadaan darurat keduanya langsung menaiki Motor Hansip bersama — Hansip 1 bertugas membantu Polisi mengejar Penjahat / mengembalikan kendaraan curian, sedangkan Hansip 2 selalu berkendara mengiringi sebagai support pengejaran, mengikuti dari belakang saat pengembalian curian, menemani ke Rumah Sakit bila Hansip 1 celaka, lalu memboncengnya kembali ke Pos Ronda atau kembali membantu Polisi setelah sembuh; dan bila Hansip 2 kecelakaan saat berkendara, Polisi Lalu Lintas mengamankan Motor Hansip ke Kantor Polisi hingga Hansip 2 sembuh mengambil motornya kembali & menyelesaikan tugas sampai pulang ke Pos Ronda.'
    ]
  },
  polisi_lalulintas: {
    idRole: 'polisi_lalulintas',
    namaRole: 'Petugas Polisi Lalu Lintas (Pengangkut Laka)',
    tokoh: ['Polisi Lalu Lintas'],
    lokasiTugas: 'Kantor polisi & Jaringan Jalan Raya',
    jamAktif: '24_jam',
    prioritas: 'kritis',
    tugasUtama: [
      'Siaga di Kantor Polisi memantau laporan kecelakaan lalu lintas di seluruh persimpangan dan jalan raya.',
      'Mengemudikan Mobil Polisi Lalu Lintas (mobilPolisiLaluLintas) berbodi carrier flatbed & ramp hidrolik menuju TKP kecelakaan dengan sirine menyala.',
      'Mencatat laporan kronologi kecelakaan di TKP, menurunkan ramp hidrolik, memuat kendaraan kecelakaan ke atas bak angkut mobil pengangkut, membawanya ke Kantor Polisi, dan menurunkan ke parkir barang bukti kecelakaan.'
    ]
  },
  polisi: {
    idRole: 'polisi',
    namaRole: 'Petugas Kepolisian Patroli',
    tokoh: ['Polisi'],
    lokasiTugas: 'Kantor polisi',
    jamAktif: '24_jam',
    prioritas: 'kritis',
    tugasUtama: [
      'Bersiaga di lobi piket Kantor Polisi memantau laporan gangguan keamanan kota.',
      'Mencari jalur terpendek langsung lintas medan (tidak selalu lewat jalan raya) dan berenang menyeberangi sungai saat mengejar Penjahat.',
      'Apabila mendekati titik kolisi terdekat dengan Penjahat (termasuk saat mengejar dari belakang), langsung menangkap dan memborgolnya; apabila Penjahat sudah ditangkap oleh Hansip, segera berlari mendekati Hansip untuk menerima serahan lalu membawa Penjahat masuk ke Mobil Polisi.',
      'Tidak mengejar atau menahan Penjahat yang sedang pingsan/tewas dan sedang dalam penanganan Tim Medis (constraints.js).',
      'Jika Polisi sendiri pingsan/tewas saat bertugas, wajib terkapar diam (tugas di-PAUSE menunggu Tim Medis RS), lalu melanjutkan tugas pengejaran setelah diobati hingga sehat kembali (constraints.js).',
      'Membawa Penjahat ke Kantor Polisi dan memasukkannya langsung ke Sel Penjara (30d korban pingsan, 60d tewas, 35d curi motor, 45d curi mobil).',
      'Menuju lokasi kecelakaan lalu lintas (TKP Laka) bersama Mobil Polisi, mencatat kronologi dan kondisi korban ke laporan resmi Kepolisian, mengamankan kendaraan kecelakaan (motor) ke Kantor Polisi hingga diambil kembali oleh pemilik yang sudah sembuh, lalu kembali siaga.'
    ]
  },
  pengemudi_traffic: {
    idRole: 'pengemudi_traffic',
    namaRole: 'Pengemudi Lalu Lintas Kota (NPC AI)',
    tokoh: ['Pengemudi Mobil', 'Pengendara Motor', 'Pengendara Skuter'],
    lokasiTugas: 'Jaringan Jalan Raya 2 Jalur & Tol',
    jamAktif: '24_jam',
    prioritas: 'normal',
    tugasUtama: [
      'Mengendarai mobil maupun sepeda motor di lajur kanan jalan raya 2 jalur yang dilengkapi pembatas jalan, trotoar, dan jembatan penyeberangan.',
      'Mematuhi siklus Lampu Lalu Lintas (merah berhenti sebelum zebra cross, oranye melambat, hijau melaju) dan menghindari benturan kendaraan/pejalan kaki secara adaptif tanpa stuck.',
      'Jika tertabrak mobil secara tidak sengaja, motor & pengendara jatuh: Tim Medis mengevakuasi ke RS, Polisi mengamankan motor di Kantor Polisi sebagai kendaraan kecelakaan, dan setelah sembuh pengendara mengambil motornya di Kantor Polisi lalu kembali beraktivitas.'
    ]
  },
  penjahat: {
    idRole: 'penjahat',
    namaRole: 'Penjahat Jalanan',
    tokoh: ['Penjahat'],
    lokasiTugas: 'Sel Penjara -> Pasar / Hutan',
    jamAktif: '24_jam',
    prioritas: 'tinggi',
    tugasUtama: [
      'Spawn awal berada di dalam Sel Penjara Kantor Polisi lalu berjalan keluar seakan-akan baru bebas dari penjara sebelum memulai aksi patroli ke Kota.',
      'Mencari target NPC terdekat tanpa memaksakan rute masuk ke lapak Pasar agar tidak stuck/berputar-putar, lalu langsung menyerang NPC manapun yang menyentuh kolisinya baik dari depan maupun dari belakang.',
      'Setelah bebas dari hukuman penjara atau keluar sembuh dari perawatan Rumah Sakit (langsung beraktivitas dari depan RS tanpa kembali ke titik spawn sel penjara bila tidak ada kasus penangkapan), melanjutkan aksi mencuri motor/mobil maupun beraksi kembali di kota.',
      'Tunduk pada prosedur medis Rumah Sakit apabila berhasil dilumpuhkan oleh NPC maupun pemain (tombol X) hingga sembuh.'
    ]
  },
  tim_medis: {
    idRole: 'tim_medis',
    namaRole: 'Tim Evakuasi Medis Darurat',
    tokoh: ['Tim Medis'],
    lokasiTugas: 'Rumah sakit',
    jamAktif: '24_jam',
    prioritas: 'kritis',
    tugasUtama: [
      'Menunggu siaga di Ruang Tim Medis Rumah Sakit sampai Mobil Ambulan siap di Rumah Sakit (tidak berpindah/terjebak bila Ambulan sedang dicari atau di-respawn Supir).',
      'Berangkat bersama Mobil Ambulan membawa tandu medis ke lokasi korban pingsan/tewas.',
      'Mengangkat korban ke tandu, memuat masuk ambulan secara realistis, menurunkan ke blankar RS, dan memulangkan tandu.'
    ]
  },
  supir_ambulan: {
    idRole: 'supir_ambulan',
    namaRole: 'Pengemudi Ambulan Gawat Darurat',
    tokoh: ['Supir Ambulan'],
    lokasiTugas: 'Rumah sakit',
    jamAktif: '24_jam',
    prioritas: 'kritis',
    tugasUtama: [
      'Standby duduk di Kursi Standby luar Rumah Sakit (anti tumpang tindih dengan pemain).',
      'Saat darurat medis dan Ambulan tidak berada di Rumah Sakit, berlari mencari Mobil Ambulan terlebih dahulu; jika posisi mobil tidak wajar (di sungai/danau/terbalik/stuck), me-respawn Ambulan ke jalan raya terdekat lalu mengendarainya ke Rumah Sakit untuk membawa Tim Medis.',
      'Mengemudikan Mobil Ambulan menuju TKP dengan sirine darurat lalu kembali mengantar pasien ke Rumah Sakit.'
    ]
  },
  resepsionis: {
    idRole: 'resepsionis',
    namaRole: 'Resepsionis Rumah Sakit',
    tokoh: ['Resepsionis'],
    lokasiTugas: 'Rumah sakit',
    jamAktif: '24_jam',
    prioritas: 'tinggi',
    tugasUtama: [
      'Menjaga meja lobi pendaftaran Rumah Sakit.',
      'Menjemput pasien dari tandu di halaman dengan blankar dorong menuju Kamar Periksa Dokter.'
    ]
  },
  dokter: {
    idRole: 'dokter',
    namaRole: 'Dokter Pemeriksa Rumah Sakit',
    tokoh: ['Dokter'],
    lokasiTugas: 'Rumah sakit',
    jamAktif: '24_jam',
    prioritas: 'kritis',
    tugasUtama: [
      'Menangani pasien di ranjang Kamar Periksa Rumah Sakit memakai stetoskop hingga pulih.'
    ]
  },
  perawat: {
    idRole: 'perawat',
    namaRole: 'Perawat Medis Rumah Sakit',
    tokoh: ['Perawat'],
    lokasiTugas: 'Rumah sakit',
    jamAktif: '24_jam',
    prioritas: 'kritis',
    tugasUtama: [
      'Membantu pemindahan pasien ke ranjang periksa dan memasang infus perawatan bersama Dokter.'
    ]
  },
  tukang_cukur: {
    idRole: 'tukang_cukur',
    namaRole: 'Tukang Cukur Barbershop',
    tokoh: ['Tukang Cukur'],
    lokasiTugas: 'Barbershop',
    jamAktif: 'siang',
    prioritas: 'sedang',
    tugasUtama: [
      'Melayani potong rambut pelanggan di Kursi Cukur Barbershop.',
      'Menyapu sisa potongan rambut di lantai lalu menuangkannya ke wadah Bank Rambut.'
    ]
  },
  kasir: {
    idRole: 'kasir',
    namaRole: 'Kasir Supermarket',
    tokoh: ['Kasir'],
    lokasiTugas: 'Supermarket',
    jamAktif: 'siang',
    prioritas: 'sedang',
    tugasUtama: [
      'Melayani pembayaran pengunjung di meja kasir POS Supermarket.'
    ]
  },
  pedagang_pasar: {
    idRole: 'pedagang_pasar',
    namaRole: 'Pedagang Lapak Pasar Spesialis',
    tokoh: [
      'Pedagang Ikan',
      'Pedagang Ayam Potong',
      'Pedagang Sayur & Buah',
      'Pedagang Tahu & Tempe',
      'Pedagang Kelapa',
      'Pedagang Beras & Telur'
    ],
    lokasiTugas: 'Pasar',
    jamAktif: 'siang',
    prioritas: 'sedang',
    daftarLapak: [
      { id: 'ikan', tokoh: 'Pedagang Ikan', label: 'Lapak Ikan', item: ['ikanSegar', 'timbanganPasar'] },
      { id: 'ayam', tokoh: 'Pedagang Ayam Potong', label: 'Ayam Potong', item: ['ayamPotong', 'timbanganPasar'] },
      { id: 'sayur_buah', tokoh: 'Pedagang Sayur & Buah', label: 'Sayur & Buah', item: ['sayuranSegar', 'apel', 'jeruk', 'pisang', 'semangka', 'melon', 'timbanganPasar'] },
      { id: 'tahu_tempe', tokoh: 'Pedagang Tahu & Tempe', label: 'Tahu & Tempe', item: ['tahuTempe', 'timbanganPasar'] },
      { id: 'kelapa', tokoh: 'Pedagang Kelapa', label: 'Kelapa Segar', item: ['kelapaSegar', 'timbanganPasar'] },
      { id: 'beras_telur', tokoh: 'Pedagang Beras & Telur', label: 'Beras & Telur', item: ['berasKarung', 'telurTray', 'timbanganPasar'] }
    ],
    tugasUtama: [
      'Menjaga masing-masing los komoditas spesifik di Pasar Tradisional (Ikan, Ayam Potong, Sayur & Buah, Tahu & Tempe, Kelapa, serta Beras & Telur).',
      'Menata barang dagangan spesifik (ikanSegar, ayamPotong, sayuranSegar, buah-buahan, tahuTempe, kelapaSegar, berasKarung, telurTray, timbanganPasar) pada koridor Pasar yang lega dan bebas macet.',
      'Melayani warga kota yang berbelanja di Pasar dengan jarak antar lapak yang lapang agar lalu lintas Hansip dan NPC lancar.'
    ]
  },
  ustadz: {
    idRole: 'ustadz',
    namaRole: 'Ustadz / Imam Masjid',
    tokoh: ['Ustadz'],
    lokasiTugas: 'Masjid',
    jamAktif: '5_waktu',
    prioritas: 'tinggi',
    tugasUtama: [
      'Memimpin sholat berjamaah dan menyampaikan tausiah/khutbah di mimbar Masjid.'
    ]
  },
  haji: {
    idRole: 'haji',
    namaRole: 'Tokoh Masyarakat / Haji',
    tokoh: ['Haji'],
    lokasiTugas: 'Masjid',
    jamAktif: '5_waktu',
    prioritas: 'sedang',
    tugasUtama: [
      'Menghadiri sholat berjamaah di shaf depan Masjid dan membina kegiatan warga sekitar.'
    ]
  },
  muadzin: {
    idRole: 'muadzin',
    namaRole: 'Muadzin Masjid',
    tokoh: ['Muadzin'],
    lokasiTugas: 'Masjid',
    jamAktif: '5_waktu',
    prioritas: 'tinggi',
    tugasUtama: [
      'Menabuh bedug penanda waktu sholat serta mengumandangkan adzan & iqamah di Masjid.'
    ]
  },
  marbot: {
    idRole: 'marbot',
    namaRole: 'Marbot / Pengurus Masjid',
    tokoh: ['Marbot'],
    lokasiTugas: 'Masjid',
    jamAktif: '24_jam',
    prioritas: 'sedang',
    tugasUtama: [
      'Menjaga kebersihan ruang sholat, karpet sajadah, serambi, dan area tempat wudhu Masjid.'
    ]
  },
  jamaah: {
    idRole: 'jamaah',
    namaRole: 'Jamaah Masjid',
    tokoh: ['Jamaah'],
    lokasiTugas: 'Masjid',
    jamAktif: '5_waktu',
    prioritas: 'normal',
    tugasUtama: [
      'Berwudhu di tempat wudhu dan melaksanakan sholat berjamaah serta pengajian di Masjid.'
    ]
  },
  pengunjung_pantai_berjemur: {
    idRole: 'pengunjung_pantai_berjemur',
    namaRole: 'Pengunjung Pantai (Berjemur)',
    tokoh: [
      'Budi (Berjemur)', 'Sinta (Berjemur)', 'Dika (Anak Berjemur)', 'Kakek Darma (Lansia Berjemur)',
      'Rina (Berjemur)', 'Lala (Anak Berjemur)', 'Nenek Sari (Lansia Berjemur)', 'Andi (Berjemur)',
      'Fajar (Anak Berjemur)', 'Kakek Slamet (Lansia Berjemur)'
    ],
    lokasiTugas: 'Pantai',
    jamAktif: 'siang',
    prioritas: 'normal',
    tugasUtama: [
      'Bersantai berjemur di kursi pantai di bawah payung warna-warni menikmati angin laut dan pemandangan Pantai Pasir Putih.'
    ]
  },
  pengunjung_pantai_berenang: {
    idRole: 'pengunjung_pantai_berenang',
    namaRole: 'Pengunjung Pantai (Berenang)',
    tokoh: [
      'Agus (Berenang)', 'Dewi (Berenang)', 'Bimo (Anak Berenang)', 'Kakek Hasan (Lansia Berenang)',
      'Caca (Anak Berenang)', 'Tono (Berenang)', 'Nenek Murni (Lansia Berenang)', 'Maya (Berenang)',
      'Rafi (Anak Berenang)'
    ],
    lokasiTugas: 'Pantai',
    jamAktif: 'siang',
    prioritas: 'normal',
    tugasUtama: [
      'Berenang dan mengambang santai di perairan dangkal berombak kecil Pantai Pasir Putih.'
    ]
  },
  peselancar: {
    idRole: 'peselancar',
    namaRole: 'Peselancar Pantai',
    tokoh: ['Peselancar', 'Raka (Peselancar)', 'Gita (Peselancar)', 'Bintang (Peselancar)', 'Vina (Peselancar)'],
    lokasiTugas: 'Pantai',
    jamAktif: 'siang',
    prioritas: 'normal',
    tugasUtama: [
      'Menaiki papan selancar dan meluncur membelah ombak kecil di perairan Pantai Pasir Putih.'
    ]
  },
  penjaga_pantai: {
    idRole: 'penjaga_pantai',
    namaRole: 'Penjaga Pantai (Lifeguard)',
    tokoh: ['Penjaga Pantai', 'Pak Teguh (Penjaga Pantai)', 'Bang Dimas (Penjaga Pantai)'],
    lokasiTugas: 'Pantai',
    jamAktif: 'siang',
    prioritas: 'tinggi',
    tugasUtama: [
      'Memantau keselamatan pengunjung berenang & peselancar dari Menara Penjaga Pantai serta berpatroli di tepi pasir putih.'
    ]
  },
  pemancing_danau: {
    idRole: 'pemancing_danau',
    namaRole: 'Pemancing Tepi Danau',
    tokoh: [
      'Pak Herman (Pemancing)', 'Mas Arif (Pemancing)', 'Pak Jono (Pemancing)', 'Kang Ujang (Pemancing)',
      'Mas Bagas (Pemancing)', 'Pak Bambang (Pemancing)', 'Bu Wati (Pemancing)', 'Mas Rizky (Pemancing)',
      'Kakek Maman (Pemancing)', 'Mbak Nisa (Pemancing)'
    ],
    lokasiTugas: 'Danau',
    jamAktif: 'siang',
    prioritas: 'normal',
    tugasUtama: [
      'Duduk santai di atas tikar di bawah payung tepi Danau sambil memegang joran memancing ikan.'
    ]
  },
  hantu: {
    idRole: 'hantu',
    namaRole: 'Penghuni Gaib Hutan Keramat',
    tokoh: [
      'Pocong', 'Kuntilanak', 'Tuyul', 'Genderewo', 'Sundel Bolong',
      'Lampor', 'Banaspati', 'Kuyang', 'Tengkorak', 'Hantu Suster Ngesot'
    ],
    lokasiTugas: 'Hutan Keramat',
    jamAktif: 'malam_dan_hutan_lebat',
    prioritas: 'tinggi',
    tugasUtama: [
      'Menghuni dan berpatroli di hutan belakang Pemakaman hingga hutan lebat lereng Gunung dekat Curug dengan animasi khas masing-masing hantu.'
    ]
  },
  kepala_sekolah: {
    idRole: 'kepala_sekolah',
    namaRole: 'Kepala Sekolah',
    tokoh: ['Kepala Sekolah'],
    lokasiTugas: 'Sekolah',
    jamAktif: 'siang',
    prioritas: 'tinggi',
    tugasUtama: [
      'Memimpin manajemen pendidikan, membina guru serta seluruh murid, dan bertugas di Ruangan Kepala Sekolah.'
    ]
  },
  tukang_tambal_ban: {
    idRole: 'tukang_tambal_ban',
    namaRole: 'Tukang Tambal Ban',
    tokoh: ['Tukang Tambal Ban'],
    lokasiTugas: 'Tambal ban',
    jamAktif: 'siang_sore',
    prioritas: 'sedang',
    tugasUtama: [
      'Menambal ban bocor, mengisi tekanan angin dengan kompresor, serta merawat peralatan tambal ban di lapak Tambal Ban.'
    ]
  },
  montir_motor: {
    idRole: 'montir_motor',
    namaRole: 'Montir Bengkel Motor',
    tokoh: ['Montir Motor'],
    lokasiTugas: 'Bengkel motor',
    jamAktif: 'siang_sore',
    prioritas: 'sedang',
    tugasUtama: [
      'Melakukan servis rutin, ganti oli, dan perbaikan mesin sepeda motor maupun skuter di Bengkel Motor.'
    ]
  },
  montir_mobil: {
    idRole: 'montir_mobil',
    namaRole: 'Montir Bengkel Mobil',
    tokoh: ['Montir Mobil'],
    lokasiTugas: 'Bengkel mobil',
    jamAktif: 'siang_sore',
    prioritas: 'sedang',
    tugasUtama: [
      'Memeriksa kolong kendaraan di lift hidrolik, menyetel mesin, serta memperbaiki mobil di Bengkel Mobil.'
    ]
  },
  pegawai_pom_bensin: {
    idRole: 'pegawai_pom_bensin',
    namaRole: 'Operator Pegawai Pom Bensin',
    tokoh: ['Pegawai Pom Bensin'],
    lokasiTugas: 'Pom bensin',
    jamAktif: '24_jam',
    prioritas: 'tinggi',
    tugasUtama: [
      'Melayani pengisian bahan bakar kendaraan (Pertalite, Pertamax, Solar) di pulau dispenser SPBU Pom Bensin.'
    ]
  },
  ibu_warung: {
    idRole: 'ibu_warung',
    namaRole: 'Ibu Penjaga Warung Kopi',
    tokoh: ['Ibu Warung'],
    lokasiTugas: 'Warung',
    jamAktif: 'siang_malam',
    prioritas: 'sedang',
    tugasUtama: [
      'Menyeduh kopi panas, menyiapkan mie rebus dan gorengan di etalase kaca, serta melayani pengunjung Warung Kopi.'
    ]
  },
  petani: {
    idRole: 'petani',
    namaRole: 'Petani & Peternak',
    tokoh: ['Petani'],
    lokasiTugas: 'Sawah & kebun sayur',
    jamAktif: 'pagi_siang',
    prioritas: 'sedang',
    tugasUtama: [
      'Merawat tanaman padi, sayur, jagung, serta memberi pakan ternak kambing dan sapi.'
    ]
  },
  pemadam: {
    idRole: 'pemadam',
    namaRole: 'Petugas Pemadam Kebakaran',
    tokoh: ['Pemadam'],
    lokasiTugas: 'Pemadam kebakaran',
    jamAktif: '24_jam',
    prioritas: 'tinggi',
    tugasUtama: [
      'Bersiaga di markas Pemadam Kebakaran serta memeriksa selang dan armada mobil damkar 113.'
    ]
  },
  tim_sar: {
    idRole: 'tim_sar',
    namaRole: 'Anggota Tim SAR',
    tokoh: ['Tim SAR'],
    lokasiTugas: 'Posko Tim SAR',
    jamAktif: '24_jam',
    prioritas: 'tinggi',
    tugasUtama: [
      'Memantau menara pantau dan bersiaga misi penyelamatan darurat di Posko Tim SAR.'
    ]
  },
  pemetik_teh: {
    idRole: 'pemetik_teh',
    namaRole: 'Pemetik Daun Teh',
    tokoh: ['Pemetik teh'],
    lokasiTugas: 'Kebun teh',
    jamAktif: 'pagi_siang',
    prioritas: 'sedang',
    tugasUtama: [
      'Memetik pucuk daun teh segar di perbukitan Kebun Teh.'
    ]
  },
  pendaki: {
    idRole: 'pendaki',
    namaRole: 'Pendaki Gunung',
    tokoh: ['Pendaki'],
    lokasiTugas: 'Gunung',
    jamAktif: 'pagi_sore',
    prioritas: 'normal',
    tugasUtama: [
      'Menjelajahi jalur pendakian menuju lereng Gunung dan area Camping Ground.'
    ]
  },
  guru_sekolah: {
    idRole: 'guru_sekolah',
    namaRole: 'Guru Pengajar Sekolah',
    tokoh: ['Guru'],
    lokasiTugas: 'Sekolah',
    jamAktif: 'siang',
    prioritas: 'tinggi',
    tugasUtama: [
      'Mengajar siswa di ruang kelas dan menyiapkan materi pelajaran di Ruang Guru Sekolah.'
    ]
  },
  murid_sekolah: {
    idRole: 'murid_sekolah',
    namaRole: 'Murid Sekolah',
    tokoh: [
      'Adit (Murid)', 'Alya (Murid)', 'Bayu (Murid)', 'Citra (Murid)', 'Dani (Murid)',
      'Elsa (Murid)', 'Farhan (Murid)', 'Hana (Murid)', 'Ilham (Murid)', 'Intan (Murid)',
      'Kevin (Murid)', 'Kirana (Murid)', 'Lukman (Murid)', 'Melati (Murid)', 'Naufal (Murid)',
      'Putri (Murid)', 'Rendi (Murid)', 'Salma (Murid)', 'Tegar (Murid)', 'Zahra (Murid)'
    ],
    lokasiTugas: 'Sekolah',
    jamAktif: 'siang',
    prioritas: 'normal',
    tugasUtama: [
      'Mengikuti kegiatan belajar di ruang kelas Sekolah, upacara di lapangan bendera, membaca di perpustakaan, serta beristirahat di UKS bila sakit.'
    ]
  },
  ryulab_tower: {
    idRole: 'ryulab_tower',
    namaRole: 'Eksekutif & Staf RYULAB CITY TOWER',
    tokoh: ['Boss Raden', 'Bodyguard', 'Security', 'Receptionist'],
    lokasiTugas: 'Pusat kota (RYULAB CITY TOWER)',
    jamAktif: '24_jam',
    prioritas: 'tinggi',
    subRole: {
      'Boss Raden': {
        jabatan: 'CEO & Pimpinan RYULAB',
        lokasi: 'Ruangan Boss Penthouse (Lantai Puncak)',
        tugas: [
          'Memimpin strategi perusahaan dari Ruangan Boss Penthouse RYULAB CITY TOWER.',
          'Menerima laporan rapat, panggilan bisnis, dan memantau panorama kota.'
        ]
      },
      'Bodyguard': {
        jabatan: 'Pengawal VIP Boss Raden',
        lokasi: 'Ruangan Boss Penthouse (Lantai Puncak)',
        tugas: [
          'Mengawal ketat Boss Raden dari sisi kiri dan kanan meja eksekutif.',
          'Memindai area lift dan berkomunikasi melalui earpiece saat tamu naik ke Penthouse.'
        ]
      },
      'Security': {
        jabatan: 'Petugas Keamanan Pintu Utama',
        lokasi: 'Pintu Utama RYULAB CITY TOWER & Gerbang Pabrik',
        tugas: [
          'Menjaga keamanan pintu masuk dan memberi hormat ramah kepada tamu yang mendekat.',
          'Berkoordinasi melalui radio HT jika ada keadaan mencurigakan.'
        ]
      },
      'Receptionist': {
        jabatan: 'Resepsionis Lobi Korporat',
        lokasi: 'Meja Resepsionis Lobi RYULAB CITY TOWER',
        tugas: [
          'Standby menyambut tamu yang masuk lobi dan mencatat kunjungan.',
          'Mengarahkan tamu ke Lift menuju Ruangan Boss di Penthouse.'
        ]
      }
    },
    tugasUtama: [
      'Security berjaga di depan pintu utama RYULAB CITY TOWER mengamankan keluar masuk tamu & kendaraan.',
      'Receptionist standby di meja resepsionis lobi menyambut tamu serta mengarahkan ke Lift menuju Ruangan Boss.',
      'Boss Raden memimpin perusahaan dari Ruangan Boss Penthouse lantai puncak RYULAB CITY TOWER dengan pengawalan ketat 2 Bodyguard.'
    ]
  },
  pekerja_pabrik: {
    idRole: 'pekerja_pabrik',
    namaRole: 'Pekerja Pabrik & Logistik',
    tokoh: ['Pekerja Pabrik'],
    lokasiTugas: 'Pabrik',
    jamAktif: 'pagi_sore',
    prioritas: 'sedang',
    tugasUtama: [
      'Mengawasi mesin konveyor pengolahan daun teh di ruang produksi Pabrik.',
      'Menata, memeriksa, dan memindahkan kardus hasil panen pada rak palet gudang logistik.'
    ]
  },
  penjaga_makam: {
    idRole: 'penjaga_makam',
    namaRole: 'Penjaga & Perawat Makam',
    tokoh: ['Penjaga Makam'],
    lokasiTugas: 'Pemakaman',
    jamAktif: 'pagi_sore',
    prioritas: 'normal',
    tugasUtama: [
      'Membersihkan dedaunan kamboja dan merawat lorong area Pemakaman menggunakan sapu lidi.',
      'Standby di pos penjaga Pemakaman menyambut dan mengarahkan peziarah pada siang hari.'
    ]
  },
  kru_bandara: {
    idRole: 'kru_bandara',
    namaRole: 'Kru & Petugas Bandara',
    tokoh: ['Pilot', 'Petugas Bandara'],
    lokasiTugas: 'Bandara',
    jamAktif: '24_jam',
    prioritas: 'tinggi',
    subRole: {
      'Pilot': {
        jabatan: 'Kapten Pilot Maskapai',
        lokasi: 'Apron & Terminal Bandara',
        tugas: [
          'Melakukan inspeksi pra-terbang pesawat di apron Bandara.',
          'Berkoordinasi dengan menara ATC dan kru darat sebelum keberangkatan.'
        ]
      },
      'Petugas Bandara': {
        jabatan: 'Petugas Check-In & Ground Staff',
        lokasi: 'Meja Check-In Terminal & Apron Bandara',
        tugas: [
          'Melayani check-in tiket & pemeriksaan bagasi penumpang di Terminal Bandara.',
          'Mengarahkan penumpang menuju gate dan memantau pergerakan apron melalui radio HT.'
        ]
      }
    },
    tugasUtama: [
      'Melayani check-in penumpang di Terminal Bandara dan mengawasi keselamatan apron.',
      'Pilot memeriksa kesiapan pesawat sebelum lepas landas di landasan pacu.'
    ]
  },
  tukang_parkir: {
    idRole: 'tukang_parkir',
    namaRole: 'Petugas Tukang Parkir',
    tokoh: ['Tukang Parkir'],
    lokasiTugas: 'Supermarket, Pasar, Barbershop, & Pusat kota',
    jamAktif: 'pagi_malam',
    prioritas: 'normal',
    tugasUtama: [
      'Mengatur alur masuk dan keluar mobil serta motor pada area parkir menggunakan stikParkir LED & peluit.',
      'Memberikan aba-aba interaktif (maju, belok, stop) ketika kendaraan pemain atau NPC mendekat.'
    ]
  },
  tukang_bangunan: {
    idRole: 'tukang_bangunan',
    namaRole: 'Tukang Bangunan & Renovasi',
    tokoh: ['Tukang Bangunan'],
    lokasiTugas: 'Kantor tukang bangunan (CV Karya Konstruksi) & Proyek Renovasi Kota',
    jamAktif: '24_jam',
    prioritas: 'tinggi',
    tugasUtama: [
      'Siaga di Kantor tukang bangunan beserta armada mobilMolen (Truk Ready-Mix pengecoran yang juga dapat dikendarai pemain).',
      'Saat bangunan hangus pasca-kebakaran, kru naik mobilMolen lewat pintu kabin realistis, melaju via jalan raya, memasang perancahBangunan, melakukan pengecoran struktur, mengecat ulang hingga pulih 100%, lalu naik mobilMolen pulang ke kantor.'
    ]
  },
  resepsionis_bengkel: {
    idRole: 'resepsionis_bengkel',
    namaRole: 'Resepsionis & Service Advisor Bengkel',
    tokoh: ['Resepsionis Bengkel'],
    lokasiTugas: 'Bengkel mobil & Bengkel motor',
    jamAktif: 'pagi_sore',
    prioritas: 'sedang',
    tugasUtama: [
      'Mencatat keluhan kerusakan kendaraan NPC di ruang kantor bengkel dan menerbitkan nomor antrian servis.',
      'Memanggil antrian saat bay/pit lift kosong serta melayani pembayaran setelah montir selesai memperbaiki.'
    ]
  },
  supir_damkar: {
    idRole: 'supir_damkar',
    namaRole: 'Supir Armada Pemadam Kebakaran 113',
    tokoh: ['Supir Damkar'],
    lokasiTugas: 'Pemadam kebakaran',
    jamAktif: '24_jam',
    prioritas: 'darurat',
    tugasUtama: [
      'Mengemudikan mobilPemadam bersama kru Pemadam (naik/turun pintu kabin realistis) lewat jalan raya ke Sungai/Danau terdekat untuk mengisi penuh tangki air sebelum menuju TKP kebakaran.',
      'Mengoperasikan meriam air (water cannon) atap truk, lalu setelah api padam seluruh kru naik kembali ke dalam mobilPemadam dan mengemudi pulang ke markas.'
    ]
  },
  pengurus_jenazah: {
    idRole: 'pengurus_jenazah',
    namaRole: 'Tim Pengurus Jenazah (Modin / Pemulasaraan)',
    tokoh: ['Pengurus Jenazah'],
    lokasiTugas: 'Rumah Duka (Perumahan), Masjid, & Pemakaman',
    jamAktif: '24_jam',
    prioritas: 'tinggi',
    tugasUtama: [
      'Memandikan jenazah secara sopan dan syar\'i menggunakan air wangi di bilik mejaMandikanJenazah.',
      'Memakaikan kain kafan 3 lapis, memasukkan ke keranda berkain hijau & bunga, serta ikut menggotong keranda ke Masjid dan Pemakaman.'
    ]
  },
  pak_rt: {
    idRole: 'pak_rt',
    namaRole: 'Ketua RT (Koordinator Warga & Duka Cita)',
    tokoh: ['Pak RT'],
    lokasiTugas: 'Perumahan (Rumah Duka)',
    jamAktif: '24_jam',
    prioritas: 'tinggi',
    tugasUtama: [
      'Mengumumkan kabar duka kepada warga sekitar dan memasang bendera kuning di depan Rumah Duka.',
      'Menugaskan Tukang Gali Kubur & Tukang Ukir Nisan di Pemakaman serta memimpin sambutan pelepasan jenazah.'
    ]
  },
  tukang_gali_kubur: {
    idRole: 'tukang_gali_kubur',
    namaRole: 'Tukang Gali Kubur Pemakaman',
    tokoh: ['Tukang Gali Kubur'],
    lokasiTugas: 'Pemakaman',
    jamAktif: '24_jam',
    prioritas: 'tinggi',
    tugasUtama: [
      'Menggali lubang liang lahat baru di area Pemakaman begitu mendapat tugas dari Pak RT saat ada warga tewas.',
      'Menutup liang lahat dengan papan kayu (papanLiangLahat) lalu menimbun kembali tanah hingga terbentuk gundukan makam rapi.'
    ]
  },
  tukang_ukir_nisan: {
    idRole: 'tukang_ukir_nisan',
    namaRole: 'Tukang Ukir Batu & Kayu Nisan',
    tokoh: ['Tukang Ukir Nisan'],
    lokasiTugas: 'Pemakaman',
    jamAktif: '24_jam',
    prioritas: 'normal',
    tugasUtama: [
      'Memahat dan mengukir nama almarhum pada nisan kayu/batu (nisanUkiran) di pos kerja Pemakaman.',
      'Memasang nisan yang telah selesai di atas gundukan makam baru sebelum prosesi tabur bunga.'
    ]
  },
  supir_jenazah: {
    idRole: 'supir_jenazah',
    namaRole: 'Supir Mobil Jenazah Khusus RS',
    tokoh: ['Supir Mobil Jenazah'],
    lokasiTugas: 'Rumah sakit (Ruang Jenazah)',
    jamAktif: '24_jam',
    prioritas: 'tinggi',
    tugasUtama: [
      'Mengemudikan mobilJenazah khusus dari Ruang Jenazah RS menuju Rumah Duka di Perumahan.',
      'Memimpin iring-iringan pengantaran keranda jenazah menuju area Pemakaman lalu kembali siaga ke RS.'
    ]
  },
  warga_kota: {
    idRole: 'warga_kota',
    namaRole: 'Warga Sipil Aktif Kota',
    tokoh: ['Pemuda', 'Pemudi', 'Ibu', 'Mahasiswi', 'Kakek', 'Nenek', 'Anak', 'Pedagang'],
    lokasiTugas: 'Kota & Perumahan',
    jamAktif: 'siang_aktif_malam_istirahat',
    prioritas: 'normal',
    profilHarian: {
      Ibu: { peran: 'Warga Belanja Pagi', prioritasLokasi: ['pasar', 'supermarket', 'warung', 'perumahan'] },
      Mahasiswi: { peran: 'Mahasiswi Aktif', prioritasLokasi: ['warung', 'pusatKota', 'barbershop', 'supermarket', 'pasar', 'perumahan'] },
      Kakek: { peran: 'Warga Lansia', prioritasLokasi: ['masjid', 'warung', 'tamanBermain', 'pasar', 'supermarket', 'perumahan'] },
      Nenek: { peran: 'Warga Lansia', prioritasLokasi: ['tamanBermain', 'masjid', 'pasar', 'supermarket', 'warung', 'perumahan'] },
      Pemuda: { peran: 'Pemuda Olahragawan', prioritasLokasi: ['lapangan', 'warung', 'pusatKota', 'supermarket', 'pasar', 'perumahan'] },
      Pemudi: { peran: 'Warga Muda Kota', prioritasLokasi: ['barbershop', 'supermarket', 'pusatKota', 'warung', 'pasar', 'perumahan'] },
      Anak: { peran: 'Anak Bermain Taman', prioritasLokasi: ['tamanBermain', 'lapangan', 'warung', 'pasar', 'supermarket', 'perumahan'] },
      Pedagang: { peran: 'Warga Kulakan', prioritasLokasi: ['pasar', 'supermarket', 'warung', 'perumahan'] }
    },
    tugasUtama: [
      'Aktif berjalan mengunjungi Supermarket, Pasar, Barbershop, Warung, Masjid, Lapangan, Taman Bermain, RYULAB Tower, dan Perumahan sepanjang waktu Pagi/Siang/Sore.',
      'Menjalankan aktivitas kontekstual nyata saat tiba di tujuan (menawar di Pasar, memilih rak & bayar di Supermarket, ngopi di Warung, berolahraga, bermain taman, menelpon/smartphone).',
      'Melawan balik Penjahat dan membantu NPC lain yang sedang diserang oleh Penjahat hingga Penjahat berpeluang kalah (pingsan atau tewas) dan ditangani Tim Medis.',
      'Mematuhi pintu depan bangunan, aturan tanpa alas kaki di dalam Masjid, & penghindaran kolisi 3D A* agar tidak stuck/mematung, sekaligus tetap dinamis bisa diserang (tombol X).',
      'Pulang menuju Perumahan dan beristirahat santai ketika waktu berubah ke Malam hari.'
    ]
  }
};

function ambilRoleKarakter(namaTokoh) {
  if (!namaTokoh) return DAFTAR_ROLE.warga_kota;
  const target = String(namaTokoh).toLowerCase();
  const semua = Object.values(DAFTAR_ROLE);
  for (let i = 0; i < semua.length; i++) {
    const r = semua[i];
    if (Array.isArray(r.tokoh) && r.tokoh.some(t => String(t).toLowerCase() === target)) {
      return r;
    }
  }
  return DAFTAR_ROLE.warga_kota;
}

function ambilSubRoleKarakter(namaTokoh) {
  const role = ambilRoleKarakter(namaTokoh);
  if (!role || !role.subRole || !namaTokoh) return null;
  if (role.subRole[namaTokoh]) return role.subRole[namaTokoh];
  const target = String(namaTokoh).toLowerCase();
  for (const [k, v] of Object.entries(role.subRole)) {
    if (k.toLowerCase() === target) return v;
  }
  return null;
}

function ambilDaftarTugasRole(namaTokoh) {
  const sub = ambilSubRoleKarakter(namaTokoh);
  if (sub && Array.isArray(sub.tugas) && sub.tugas.length) return sub.tugas.slice();
  const role = ambilRoleKarakter(namaTokoh);
  return role && Array.isArray(role.tugasUtama) ? role.tugasUtama.slice() : [];
}

function ambilDaftarPedagangPasar() {
  return (DAFTAR_ROLE.pedagang_pasar && Array.isArray(DAFTAR_ROLE.pedagang_pasar.daftarLapak))
    ? DAFTAR_ROLE.pedagang_pasar.daftarLapak.slice()
    : [];
}

function ambilSemuaRole() {
  return Object.values(DAFTAR_ROLE);
}

