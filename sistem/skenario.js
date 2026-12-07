// ============================================================================
// ATURAN SKENARIO DUNIA ANTAR-ROLE KARAKTER (sistem/skenario.js)
// Mendefinisikan aturan interaksi terkoordinasi untuk seluruh karakter
// sesuai masing-masing rolenya (Polisi, Hansip, Penjahat, Tim Medis, Warga).
// ============================================================================

const ATURAN_SKENARIO = {
  // Aturan keamanan: Penjahat <-> Polisi <-> Hansip <-> Kendaraan Curian
  keamanan: {
    id: 'skenario_keamanan_kota',
    nama: 'Keamanan Kota, Penangkapan Penjahat, & Pengembalian Curanmor',
    peranTerlibat: ['polisi', 'hansip', 'penjahat', 'warga_kota', 'pedagang_pasar'],
    pemicuBantuHansip: ['lari_ke_mobil', 'naik_ke_tkp', 'kejar_hutan'],
    pemicuPenjahatDiborgol: ['tangkap_borgol', 'jemput_tangkapan_hansip', 'giring_ke_mobil', 'masukkan_ke_mobil', 'bawa_ke_kantor', 'keluar_mobil_kantor', 'antar_ke_sel'],
    faseHansipTangkap: ['tangkap_borgol_hansip', 'serahkan_ke_polisi'],
    faseSelesaiBorgol: ['tertangkap', 'di_mobil', 'antar_sel', 'penjara'],
    jalurPintasanTerdekat: true,
    bisaBerenangSungai: true,
    spawnAwalPenjahatDiPenjara: true,
    npcBisaMelawanPenjahat: true,
    jarakTangkapLangsung: 2.45,
    jarakBantuNPCMaks: 12.5,
    maksPenolongNPC: 2,
    penjahatPingsanTewasKewenanganMedis: true,
    petugasPingsanTewasPauseTugas: true,
    kewenanganFile: 'sistem/constraints.js',
    hukumanDetik: {
      pingsan: 30,
      tewas: 60,
      curi_motor: 35,
      curi_mobil: 45,
      tebar_paku: 25,
      pembakaran: 50
    },
    parkirPolisiDiBahuJalan: true,
    jarakMinimalAmbulanPolisi: 8.5,
    prosedurPengejaranTerdekat: [
      'Hansip dan Polisi selalu memilih jalur lintasan terdekat ke Penjahat (tidak wajib memutar lewat jalan raya) dan berenang menyeberangi sungai jika rute melewati perairan.',
      'Saat Hansip atau Polisi mengejar dari belakang dan mendekati titik kolisi terdekat dengan Penjahat, penangkapan langsung dieksekusi tanpa terhalang/berputar menjauh.',
      'Jika Hansip menangkap lebih dulu, Polisi segera mendekati Hansip & Penjahat, Hansip menyerahkannya langsung kepada Polisi, lalu Polisi mengawal dan memasukkannya ke dalam Mobil Polisi menuju Kantor Polisi.',
      'Jika Polisi yang mendekati titik kolisi terdekat dengan Penjahat (termasuk dari belakang), Polisi langsung menangkapnya sendiri, lalu memuatnya ke Mobil Polisi dan memenjarakannya.',
      'Jika Polisi atau Hansip pingsan/tewas saat bertugas (constraints.js), status tugas mereka di-PAUSE dan terkapar diam di lokasi menunggu penanganan Tim Medis RS, lalu melanjutkan pengejaran setelah sehat kembali.'
    ],
    belaDiriNPC: [
      'Penjahat memilih target NPC sehat terdekat (tanpa selalu masuk ke lapak Pasar agar tidak terjebak) dan langsung menyerang NPC yang bersentuhan kolisi baik dari depan maupun belakang.',
      'NPC korban maupun NPC warga sekitar dalam radius <= 16.0m dapat melawan balik Penjahat dan membantu NPC lain yang diserang.',
      'Dalam bentrokan perlawanan warga, Penjahat bisa kalah (pingsan atau tewas) sehingga Tim Medis RS datang mengevakuasi Penjahat ke Rumah Sakit.'
    ],
    spawnPenjahat: [
      'Spawn awal Penjahat berada di dalam Sel Tahanan Kantor Polisi (bebas_keluar) lalu berjalan keluar seakan baru bebas dari penjara.',
      'Jika Penjahat dirawat di Rumah Sakit karena pingsan/tewas tanpa ada kasus kejahatan tertangkap, sepulang dari RS ia langsung beraktivitas di kota dari depan Rumah Sakit dan tidak berjalan kembali ke sel penjara.'
    ],
    prioritasHansipSaatKejarHutan: [
      'Hansip langsung mengambil jalur terpendek & berenang menyeberangi sungai menuju Penjahat untuk menangkapnya dan menyerahkan ke Polisi; bila Polisi sudah jauh ke dalam hutan sementara Mobil Polisi tertinggal, Hansip juga dapat membawakan Mobil Polisi mendekat.'
    ],
    prioritasHansipSetelahPenjahatDiborgol: [
      'Serahkan Penjahat ke Polisi bila masih dalam kawalan Hansip, lalu periksa keberadaan motor atau mobil curian di kawasan Hutan maupun pinggir jalan.',
      'Jika ada kendaraan curian tertinggal, wajib kembalikan dulu ke titik parkir asalnya.',
      'Jika sudah bersih atau tidak ada curian, langsung kembali ke Pos Ronda dan duduk santai menikmati kopi (meniup & meminum kopi).'
    ]
  },

  pasar: {
    id: 'skenario_pasar_tradisional',
    nama: 'Tata Letak Pasar Realistis, Pedagang Spesialis, & Jalur Bebas Macet',
    peranTerlibat: ['pedagang_pasar', 'warga_kota', 'hansip', 'polisi', 'penjahat'],
    lebarKoridorTengahMin: 16.0,
    jarakAntarBarisLapakMin: 8.5,
    jenisPedagang: ['ikan', 'ayam', 'sayur_buah', 'tahu_tempe', 'kelapa', 'beras_telur'],
    aturanJalurPasar: [
      'Lapak Pasar ditata berjarak lebar di sayap kiri dan kanan sehingga menyisakan koridor tengah utama selebar >16m tanpa lapak penghalang di tengah.',
      'Hansip, Polisi, maupun NPC yang melintasi kawasan Pasar menuju lokasi lain secara otomatis diarahkan mengitari tepi lapak atau melewati koridor utama agar tidak kebingungan atau berputar-putar.',
      'Setiap lapak dijaga oleh role khusus (Pedagang Ikan, Pedagang Ayam Potong, Pedagang Sayur & Buah, Pedagang Tahu & Tempe, Pedagang Kelapa, dan Pedagang Beras & Telur) lengkap dengan komoditas 3D spesifiknya.'
    ]
  },

  // Aturan gawat darurat medis: Korban/Penjahat <-> Tim Medis + Supir + Resepsionis + Dokter + Perawat
  medis: {
    id: 'skenario_evakuasi_medis',
    nama: 'Evakuasi Darurat Ambulan, Pemulihan Ambulan, & Perawatan Rumah Sakit',
    peranTerlibat: ['tim_medis', 'supir_ambulan', 'resepsionis', 'dokter', 'perawat', 'warga_kota', 'penjahat'],
    pauseAiSaatDirawat: true,
    parkirAmbulanDiSisiBerlawanan: true,
    kursiStandbyEksklusif: true,
    supirCariAmbulanJikaHilang: true,
    respawnAmbulanKeJalanJikaTidakWajar: true,
    batasKemiringanTidakWajar: 0.38,
    batasBawahPermukaanTidakWajar: -0.35,
    penjahatPulangRSTidakBalikPenjara: true,
    urutanProsedur: [
      'Jika Ambulan tidak ada di Rumah Sakit saat ada darurat: Tim Medis tetap menunggu di RS sementara Supir berlari mencari Ambulan terlebih dahulu.',
      'Jika Ambulan tenggelam di sungai/danau, terbalik, atau terjebak tidak wajar: Ambulan di-respawn tegak ke jalan raya terdekat lalu Supir mengendarainya kembali ke Rumah Sakit menjemput Tim Medis.',
      'Ambulan berangkat bersama Supir + 3 Tim Medis + Perawat, angkat korban ke tandu -> muat ke Mobil Ambulan -> antarkan pasien ke kamar dokter RS.',
      'Dokter memeriksa dengan stetoskop & Perawat memasang infus hingga sembuh, lalu pasien keluar pintu depan RS.'
    ]
  },

  // Aturan pos ronda: 2 Hansip terkoordinasi naik Motor Patroli Hansip saat darurat, kawal curian, temani RS, & pulang bersama
  posRonda: {
    id: 'skenario_jaga_pos_ronda',
    nama: 'Tugas Jaga 2 Hansip & Koordinasi Darurat Motor Patroli di Pos Ronda',
    peranTerlibat: ['hansip'],
    jumlahPetugasPosRonda: 2,
    kendaraanPatroli: 'motorHansip',
    daruratNaikMotorBerdua: true,
    dukunganSupportKejar: true,
    kawalPengembalianCurian: true,
    temaniKeRumahSakit: true,
    hansip2LakaAmankanPolantas: true,
    idTempatDuduk: 'pos_ronda_utama',
    animasiSantai: 'duduk_ngopi',
    animasiTiup: 'meniup_kopi',
    animasiMinum: 'minum_kopi',
    propertiCangkir: 'cangkirKopi',
    aturanKursi: 'Pilih bangku kosong di dalam Pos Ronda (1 untuk Hansip utama & 1 untuk Hansip 2 pengendara Motor Patroli) tanpa menimpa pemain.'
  },

  // Aturan kecelakaan lalu lintas khusus Polisi Lalu Lintas & mobil angkut
  laluLintasLaka: {
    id: 'skenario_polisi_lalulintas_laka',
    nama: 'Penanganan TKP & Pengangkutan Kendaraan Kecelakaan oleh Polisi Lalu Lintas',
    peranTerlibat: ['polisi_lalulintas', 'pengemudi_traffic', 'tim_medis', 'hansip', 'penjahat'],
    kendaraanAngkut: 'mobilPolisiLaluLintas',
    angkutanFlatbed: true,
    impoundKantorPolisi: true,
    aturanMotorCurianPemilikLaka: {
      wajibTungguDiKantorPolisi: true,
      wajibMotorTibaDiKantorPolisi: true,
      wajibLaporPolisiLaluLintas: true,
      prosedur: [
        'Jika motor milik pengendara NPC dicuri oleh pencuri sementara pemiliknya mengalami kecelakaan, NPC pemilik setelah sembuh wajib datang dan menunggu di dalam Kantor Polisi.',
        'Pemilik tidak boleh mengambil motornya sebelum motor tersebut benar-benar sudah diamankan/dikembalikan berada di area Kantor Polisi.',
        'Setelah motor berada di Kantor Polisi, pemilik wajib melapor terlebih dahulu ke meja Polisi Lalu Lintas untuk verifikasi persetujuan sebelum mengambil dan mengendarai motornya kembali.'
      ]
    }
  },

  // Aturan keseharian siang-malam & anti-stuck seluruh warga kota
  aktivitasWarga: {
    id: 'skenario_aktivitas_warga_siang_malam',
    nama: 'Keseharian Aktif Siang Hari & Istirahat Malam Hari',
    peranTerlibat: ['warga_kota', 'tukang_cukur', 'kasir'],
    waktuAktif: ['siang', 'pagi', 'sore'],
    waktuIstirahat: ['malam'],
    lokasiIstirahatMalam: 'perumahan',
    bebasParkirDiTengahJalan: true,
    wajibDapatDiserangX: true
  },

  // Aturan barbershop: layanan cukur & kebersihan Bank Rambut
  barbershop: {
    id: 'skenario_layanan_barbershop',
    nama: 'Layanan Cukur & Kebersihan Bank Rambut',
    peranTerlibat: ['tukang_cukur', 'warga_kota']
  },

  // Aturan lalu lintas adaptif 2 jalur, lampu lalu lintas, & kecelakaan lalu lintas
  laluLintas: {
    id: 'skenario_lalu_lintas_kota_adaptif',
    nama: 'Lalu Lintas 2 Jalur Adaptif, Lampu Lalu Lintas, & Penanganan Laka TKP',
    peranTerlibat: ['pengemudi_traffic', 'warga_kota', 'tim_medis', 'polisi'],
    fileSistem: 'sistem/traffic.js',
    siklusLampu: ['merah', 'oranye', 'hijau'],
    aturanUtama: [
      'Jalan raya dan tol diperlebar menjadi 2 jalur kiri-kanan dengan pembatas jalan tengah serta jalan khusus pejalan kaki (trotoar) dan jembatan penyeberangan (JPO).',
      'Kendaraan NPC AI mematuhi lampu merah/oranye/hijau di simpangan zebra cross dan melakukan manuver menghindar adaptif tanpa stuck.',
      'Pejalan kaki NPC berbelok mulus menghindar saat berpapasan dekat agar lalu lintas pejalan kaki di trotoar dan pasar tetap lancar.',
      'Jika kendaraan bertabrakan keras, kendaraan terpental realistis; jika pengendara motor tertabrak mobil secara tidak sengaja, motor & pengendaranya jatuh, Tim Medis mengevakuasi korban hingga sembuh, Polisi mengamankan motor di Kantor Polisi sebagai kendaraan kecelakaan, dan setelah sembuh pengendara mengambil motornya di Kantor Polisi lalu kembali beraktivitas.'
    ]
  }
};

const DAFTAR_SKENARIO = Object.values(ATURAN_SKENARIO);

// Registri modular untuk file skenario individual di sistem/skenario/*.js
function daftarSkenarioTambahan(kunci, definisi) {
  if (!kunci || !definisi || !definisi.id) return null;
  ATURAN_SKENARIO[kunci] = definisi;
  const idx = DAFTAR_SKENARIO.findIndex(s => s && s.id === definisi.id);
  if (idx >= 0) DAFTAR_SKENARIO[idx] = definisi;
  else DAFTAR_SKENARIO.push(definisi);
  return definisi;
}

function _normalisasiWaktuHari(w) {
  const s = String(w || 'siang').toLowerCase();
  if (s === 'dini_hari' || s === 'sunrise' || s === 'pagi' || s === 'siang' || s === 'sore' || s === 'sunset' || s === 'malam') {
    return s;
  }
  return 'siang';
}

function _waktuDasarEmpatFase(w) {
  if (w === 'dini_hari') return 'malam';
  if (w === 'sunrise') return 'pagi';
  if (w === 'sunset') return 'sore';
  return w;
}

function _normalisasiCuaca(c) {
  return String(c || 'cerah').toLowerCase() === 'hujan' ? 'hujan' : 'cerah';
}

function evaluasiStatusSatuSkenario(sk, konteks = {}) {
  if (!sk) return null;
  const waktuHari = _normalisasiWaktuHari(konteks.waktuHari);
  const waktuEmpat = _waktuDasarEmpatFase(waktuHari);
  const cuaca = _normalisasiCuaca(konteks.cuaca);
  const jamAktif = Array.isArray(sk.waktuAktif) && sk.waktuAktif.length ? sk.waktuAktif : ['pagi', 'siang', 'sore', 'malam'];
  const sedangAktifWaktu = jamAktif.includes(waktuHari) || (jamAktif.length <= 4 && jamAktif.includes(waktuEmpat));
  const faseMap = sk.jadwalFase || null;
  const faseWaktu = faseMap ? (faseMap[waktuHari] || faseMap[waktuEmpat] || faseMap.default || 'aktif') : (sedangAktifWaktu ? 'aktif' : 'istirahat');
  const catatanHujan = cuaca === 'hujan' && sk.reaksiHujan ? sk.reaksiHujan : null;
  return {
    id: sk.id,
    nama: sk.nama,
    lokasi: sk.lokasi || 'Kota',
    fileModul: sk.fileModul || 'sistem/skenario.js',
    peranTerlibat: Array.isArray(sk.peranTerlibat) ? sk.peranTerlibat.slice() : [],
    status: sedangAktifWaktu ? (cuaca === 'hujan' && sk.intensitasHujan ? sk.intensitasHujan : 'aktif') : 'siaga',
    aktif: sedangAktifWaktu,
    fase: (catatanHujan && catatanHujan.fase) ? catatanHujan.fase : faseWaktu,
    animasiUtama: (catatanHujan && catatanHujan.animasi)
      ? catatanHujan.animasi
      : (sk.animasiPerWaktu && (sk.animasiPerWaktu[waktuHari] || sk.animasiPerWaktu[waktuEmpat])) || (Array.isArray(sk.animasiUtama) ? sk.animasiUtama[0] : 'diam'),
    reaksiHujan: catatanHujan ? (catatanHujan.label || catatanHujan) : null,
    waktuHari,
    cuaca
  };
}

function evaluasiSkenarioUntukRole(idRole, konteks = {}) {
  const target = String(idRole || '').toLowerCase();
  const cocok = DAFTAR_SKENARIO.filter(sk =>
    sk && Array.isArray(sk.peranTerlibat) && sk.peranTerlibat.some(p => String(p).toLowerCase() === target)
  );
  return cocok.map(sk => evaluasiStatusSatuSkenario(sk, konteks));
}

function ambilTugasKontekstualAktor(namaTokoh, konteks = {}) {
  const role = typeof ambilRoleKarakter === 'function' ? ambilRoleKarakter(namaTokoh) : { idRole: 'warga_kota', namaRole: 'Warga Sipil Aktif Kota' };
  const daftar = evaluasiSkenarioUntukRole(role.idRole, konteks);
  const utama = daftar.find(d => d.aktif) || daftar[0] || null;
  const sub = typeof ambilSubRoleKarakter === 'function' ? ambilSubRoleKarakter(namaTokoh) : null;
  return {
    namaTokoh: namaTokoh || '',
    idRole: role.idRole,
    namaRole: sub ? sub.jabatan : role.namaRole,
    lokasi: (sub && sub.lokasi) || (utama && utama.lokasi) || role.lokasiTugas || 'Kota',
    skenarioId: utama ? utama.id : 'skenario_aktivitas_warga_siang_malam',
    skenarioNama: utama ? utama.nama : 'Aktivitas Harian',
    fase: utama ? utama.fase : 'aktif',
    status: utama ? utama.status : 'aktif',
    animasiSaran: utama ? utama.animasiUtama : null,
    reaksiHujan: utama ? utama.reaksiHujan : null,
    totalSkenario: daftar.length
  };
}

function tentukanTindakanHansip(kondisi = {}) {
  const unitPol = kondisi.unitPolisi || null;
  const adaKendaraanCurian = !!kondisi.adaKendaraanCurian;
  const fasePol = unitPol ? unitPol.fasePol : 'siaga';
  const faseJah = unitPol ? unitPol.faseJah : 'patroli';
  const faseHan = unitPol ? unitPol.faseHan : 'jaga_pos';
  const ditangkapOleh = unitPol ? unitPol.ditangkapOleh : null;

  // Batas kewenangan (constraints.js): jika Penjahat sudah pingsan/tewas/ditangani Tim Medis,
  // Hansip tidak berwenang mengejar atau memborgolnya — kembalikan curian bila ada lalu pulang ke Pos Ronda!
  const statusJah = kondisi.penjahatStatus ||
    (unitPol && unitPol.statusPertarunganJah) ||
    (typeof ambilStatusTargetPertarungan === 'function' ? ambilStatusTargetPertarungan(kondisi.penjahat || (unitPol && unitPol.penjahat)) : 'sehat');
  if (typeof cekKewenanganKejarPenjahat === 'function') {
    const wewenang = cekKewenanganKejarPenjahat('hansip', {
      unitPolisi: unitPol,
      penjahat: kondisi.penjahat || (unitPol && unitPol.penjahat),
      penjahatStatus: statusJah
    });
    if (!wewenang.bolehKejar && wewenang.dialihkanKe === 'tim_medis') {
      return adaKendaraanCurian ? 'kembalikan_curian' : 'kembali_pos_ronda';
    }
  } else if (['pingsan', 'tewas', 'ditangani_medis', 'sembuh_pulang'].includes(statusJah)) {
    return adaKendaraanCurian ? 'kembalikan_curian' : 'kembali_pos_ronda';
  }

  // 0. Jika Hansip sudah menangkap/memborgol Penjahat lebih dulu -> serahkan ke Polisi
  if (
    ATURAN_SKENARIO.keamanan.faseHansipTangkap.includes(faseHan) ||
    (ditangkapOleh === 'hansip' && !['di_mobil', 'antar_sel', 'penjara'].includes(faseJah) && !['masukkan_ke_mobil', 'bawa_ke_kantor', 'keluar_mobil_kantor', 'antar_ke_sel'].includes(fasePol))
  ) {
    return 'serahkan_penjahat_ke_polisi';
  }

  // 1. Jika Penjahat sudah diborgol (atau sudah di mobil/sel), kembalikan curian dulu bila ada, lalu ke Pos Ronda
  const sudahDiborgol = ATURAN_SKENARIO.keamanan.pemicuPenjahatDiborgol.includes(fasePol) ||
    ATURAN_SKENARIO.keamanan.faseSelesaiBorgol.includes(faseJah);
  if (sudahDiborgol) {
    return adaKendaraanCurian ? 'kembalikan_curian' : 'kembali_pos_ronda';
  }

  // 2. Jika Polisi sedang mengejar Penjahat yang belum tertangkap
  // - Hansip mencari jalur terpendek & menyeberangi sungai untuk langsung menangkap Penjahat;
  //   atau membawakan Mobil Polisi ke Hutan bila mobil tertinggal & Penjahat terlalu jauh dari Hansip.
  const polisiSedangKejar = ATURAN_SKENARIO.keamanan.pemicuBantuHansip.includes(fasePol) ||
    ['serang', 'membobol_kendaraan', 'kabur_curian', 'kabur_hutan', 'sembunyi_hutan'].includes(faseJah);
  if (polisiSedangKejar) {
    const bolehAntarMob = kondisi.utamakanAntarMobilHutan !== undefined ? !!kondisi.utamakanAntarMobilHutan : true;
    const perluAntarMobilHutan = fasePol === 'kejar_hutan' &&
      !unitPol.mobilSudahDibawaHansip &&
      bolehAntarMob &&
      faseJah !== 'kabur_curian' &&
      faseJah !== 'membobol_kendaraan';
    return perluAntarMobilHutan ? 'antar_mobil_polisi_hutan' : 'bantu_kejar_penjahat';
  }

  // 3. Jika ada kendaraan curian tertinggal padahal Polisi sudah kembali siaga
  if (adaKendaraanCurian) return 'kembalikan_curian';

  // 4. Kondisi aman -> kembali / bersantai minum kopi di dalam Pos Ronda
  return 'santai_ngopi_pos_ronda';
}

function apakahKendaraanTidakWajar(kendaraan, opsi = {}) {
  if (!kendaraan || !kendaraan.position) return true;
  const x = kendaraan.position.x, y = kendaraan.position.y, z = kendaraan.position.z;
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return true;
  if (Math.abs(x) > 360 || Math.abs(z) > 360) return true;
  if (y < ATURAN_SKENARIO.medis.batasBawahPermukaanTidakWajar) return true;
  if (typeof opsi.pijakanDasar === 'function') {
    const py = opsi.pijakanDasar(x, z);
    if (py === null || py === undefined || py < ATURAN_SKENARIO.medis.batasBawahPermukaanTidakWajar) return true;
  } else if (typeof diAir === 'function' && diAir(x, z)) {
    return true;
  }
  const rot = kendaraan.rotation || {};
  const kd = (kendaraan.userData && kendaraan.userData.kendaraan) || {};
  const batas = ATURAN_SKENARIO.medis.batasKemiringanTidakWajar;
  if (Math.abs(rot.x || 0) > batas || Math.abs(rot.z || 0) > batas) return true;
  if (Math.abs(kd.rollJatuh || 0) > batas || Math.abs(kd.sudutWheelie || 0) > 0.48) return true;
  return false;
}

function tentukanTindakanSupirAmbulan(kondisi = {}) {
  const amb = kondisi.ambulan || null;
  const posRS = kondisi.posRumahSakit || { x: 139, z: -82 };
  const jKeRS = (amb && amb.position)
    ? Math.hypot((amb.position.x || 0) - posRS.x, (amb.position.z || 0) - posRS.z)
    : 999;
  const diRumahSakit = kondisi.diRumahSakit !== undefined ? !!kondisi.diRumahSakit : jKeRS <= 10.5;
  const tidakWajar = kondisi.tidakWajar !== undefined ? !!kondisi.tidakWajar : apakahKendaraanTidakWajar(amb, kondisi);

  if (diRumahSakit && !tidakWajar) return 'berangkat_dari_rs';
  if (tidakWajar) {
    return kondisi.sudahDekatAmbulan ? 'respawn_jalan_dan_bawa_rs' : 'cari_ambulan_dulu';
  }
  return kondisi.sudahDekatAmbulan ? 'bawa_ambulan_ke_rs' : 'cari_ambulan_dulu';
}

function tentukanPenangkapTerdekat(kondisi = {}) {
  const jPol = Number.isFinite(kondisi.jarakPolisi) ? kondisi.jarakPolisi : Infinity;
  const jHan = Number.isFinite(kondisi.jarakHansip) ? kondisi.jarakHansip : Infinity;
  const ambang = ATURAN_SKENARIO.keamanan.jarakTangkapLangsung || 2.45;
  if (jPol <= ambang) return 'polisi';
  if (jHan <= ambang) return 'hansip';
  return jPol <= jHan ? 'menunggu_polisi' : 'menunggu_hansip';
}

function evaluasiSkenarioDunia(opsi = {}) {
  const waktuHari = _normalisasiWaktuHari(opsi.waktuHari);
  const cuaca = _normalisasiCuaca(opsi.cuaca);
  const sedangMalam = waktuHari === 'malam' || waktuHari === 'dini_hari' || ATURAN_SKENARIO.aktivitasWarga.waktuIstirahat.includes(waktuHari);
  const unitPol = Array.isArray(opsi.daftarPolisi) && opsi.daftarPolisi.length ? opsi.daftarPolisi[0] : null;
  const hansipAksi = tentukanTindakanHansip({
    unitPolisi: unitPol,
    adaKendaraanCurian: !!opsi.adaKendaraanCurian
  });
  const unitMedis = Array.isArray(opsi.daftarMedis) && opsi.daftarMedis.length ? opsi.daftarMedis[0] : null;
  const supirMedisAksi = unitMedis
    ? tentukanTindakanSupirAmbulan({ ambulan: unitMedis.ambulan, posRumahSakit: unitMedis.posRumahSakit, pijakanDasar: opsi.pijakanDasar })
    : 'berangkat_dari_rs';
  const ringkasanSkenario = DAFTAR_SKENARIO.map(sk => evaluasiStatusSatuSkenario(sk, { waktuHari, cuaca }));
  return {
    waktuHari,
    cuaca,
    modeWarga: sedangMalam
      ? 'istirahat_malam_perumahan'
      : (cuaca === 'hujan' ? 'berteduh_dan_aktivitas_indoor' : 'aktif_berkeliling_kota'),
    hansipRekomendasi: hansipAksi,
    supirMedisRekomendasi: supirMedisAksi,
    jalurPintasanTerdekat: !!ATURAN_SKENARIO.keamanan.jalurPintasanTerdekat,
    bisaBerenangSungai: !!ATURAN_SKENARIO.keamanan.bisaBerenangSungai,
    npcBisaMelawanPenjahat: !!ATURAN_SKENARIO.keamanan.npcBisaMelawanPenjahat,
    kewenanganKejarHansip: typeof cekKewenanganKejarPenjahat === 'function' ? cekKewenanganKejarPenjahat('hansip', { unitPolisi: unitPol }) : null,
    skenarioAktif: DAFTAR_SKENARIO.map(s => s.id),
    ringkasanSkenario,
    totalAktifSekarang: ringkasanSkenario.filter(r => r && r.aktif).length
  };
}

function ambilSkenarioAktif(id) {
  if (!id) return DAFTAR_SKENARIO.slice();
  return DAFTAR_SKENARIO.find(s => s.id === id) || null;
}

