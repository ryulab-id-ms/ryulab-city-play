// ============================================================================
// ATURAN BATASAN KEWENANGAN ANTAR-PERAN KARAKTER (sistem/constraints.js)
// Mendefinisikan batas wewenang, larangan aksi, serta pengalihan tanggung jawab
// antar-peran (Hansip, Polisi, Tim Medis/RS, Warga, & Penjahat) agar tidak
// terjadi tumpang tindih kewenangan saat kondisi darurat di dunia permainan.
// ============================================================================

const STATUS_MEDIS_TERLARANG_KEJAR = ['pingsan', 'tewas', 'ditangani_medis', 'sembuh_pulang'];
const STATUS_NONAKTIF_TUGAS = ['terjatuh', 'bangkit_berdiri', 'pingsan', 'tewas', 'ditangani_medis', 'sembuh_pulang'];

const BATASAN_KEWENANGAN = {
  hansip: {
    idRole: 'hansip',
    namaRole: 'Petugas Keamanan Pos Ronda (Hansip)',
    berwenang: [
      'patroli_pos_ronda',
      'bantu_kejar_penjahat',
      'berenang_pengejaran',
      'tangkap_borgol_hansip',
      'serahkan_ke_polisi',
      'antar_mobil_polisi_hutan',
      'kembalikan_curian'
    ],
    dilarang: [
      'kejar_penjahat_pingsan_tewas',
      'tangkap_penjahat_dirawat_medis',
      'masukkan_tahanan_ke_sel_sendiri',
      'evakuasi_medis_ambulan',
      'menjalankan_tugas_saat_pingsan_tewas'
    ],
    statusTargetDilarangKejar: STATUS_MEDIS_TERLARANG_KEJAR.slice(),
    statusDiriPauseTugas: STATUS_NONAKTIF_TUGAS.slice(),
    aturanTeks: [
      'Hansip hanya berwenang mengejar, berenang menyeberangi sungai, dan memborgol Penjahat yang masih aktif/sehat.',
      'Apabila Hansip sendiri berstatus terjatuh, pingsan, tewas, ditangani_medis, atau sembuh_pulang, semua tugas pengejaran wajib di-PAUSE, Hansip tetap terkapar diam menunggu Tim Medis, dan baru melanjutkan pengejaran setelah sembuh sehat kembali.',
      'Apabila Penjahat sudah berstatus pingsan, tewas, ditangani_medis, atau sembuh_pulang, Hansip DILARANG mengejar atau memborgolnya karena sudah menjadi kewenangan penuh Tim Medis.',
      'Jika sedang dalam pengejaran lalu Penjahat tumbang pingsan/tewas (misalnya kalah oleh warga atau pemain), Hansip wajib langsung menghentikan pengejaran, mengembalikan kendaraan curian bila ada, lalu kembali ke Pos Ronda.',
      'Hansip tidak berwenang memasukkan Penjahat langsung ke Sel Penjara sendirian; Penjahat tangkapan Hansip wajib diserahkan ke Polisi / Mobil Polisi.'
    ]
  },
  polisi: {
    idRole: 'polisi',
    namaRole: 'Petugas Kepolisian Patroli',
    berwenang: [
      'patroli_kantor',
      'kejar_penjahat',
      'berenang_pengejaran',
      'tangkap_borgol',
      'jemput_tangkapan_hansip',
      'masukkan_ke_mobil',
      'bawa_ke_kantor',
      'antar_ke_sel'
    ],
    dilarang: [
      'kejar_penjahat_pingsan_tewas',
      'tangkap_penjahat_dirawat_medis',
      'evakuasi_pasien_rs',
      'menjalankan_tugas_saat_pingsan_tewas'
    ],
    statusTargetDilarangKejar: STATUS_MEDIS_TERLARANG_KEJAR.slice(),
    statusDiriPauseTugas: STATUS_NONAKTIF_TUGAS.slice(),
    aturanTeks: [
      'Polisi berwenang mengejar lewat lintasan terdekat, berenang, memborgol, memuat ke Mobil Polisi, dan menahan Penjahat aktif di Sel Penjara.',
      'Apabila Polisi sendiri berstatus terjatuh, pingsan, tewas, ditangani_medis, atau sembuh_pulang, semua tugas pengejaran/pengawalan wajib di-PAUSE, Polisi tetap terkapar diam di lokasi menunggu Tim Medis, dan melanjutkan tugasnya kembali setelah diobati hingga sehat.',
      'Apabila Penjahat berstatus pingsan, tewas, ditangani_medis, atau sembuh_pulang, penanganan dialihkan penuh kepada Tim Medis Rumah Sakit sebelum penindakan ulang sesudah pulih.'
    ]
  },
  polisi_lalulintas: {
    idRole: 'polisi_lalulintas',
    namaRole: 'Petugas Polisi Lalu Lintas (Pengangkut Laka)',
    berwenang: [
      'patroli_kantor',
      'kelola_tkp_laka',
      'catat_laporan_laka',
      'angkut_kendaraan_kecelakaan',
      'kembali_ke_kantor_polisi'
    ],
    dilarang: [
      'evakuasi_pasien_rs',
      'menjalankan_tugas_saat_pingsan_tewas',
      'masukkan_tahanan_ke_sel_sendiri'
    ],
    statusTargetDilarangKejar: STATUS_MEDIS_TERLARANG_KEJAR.slice(),
    statusDiriPauseTugas: STATUS_NONAKTIF_TUGAS.slice(),
    aturanTeks: [
      'Polisi Lalu Lintas berwenang penuh menangani TKP kecelakaan lalu lintas, mencatat kronologi resmi, dan mengangkut kendaraan kecelakaan memakai Mobil Polisi Lalu Lintas ke Kantor Polisi.',
      'Evakuasi korban luka/pingsan tetap menjadi kewenangan penuh Tim Medis Rumah Sakit.'
    ]
  },
  medis: {
    idRole: 'medis',
    namaRole: 'Tim Medis & Rumah Sakit (Tim Medis, Supir Ambulan, Resepsionis, Dokter, Perawat)',
    tokoh: ['Tim Medis', 'Supir Ambulan', 'Resepsionis', 'Dokter', 'Perawat'],
    berwenang: [
      'cari_dan_pulihkan_ambulan',
      'evakuasi_korban_pingsan_tewas',
      'evakuasi_penjahat_pingsan_tewas',
      'perawatan_rs'
    ],
    dilarang: [
      'kejar_penjahat_sehat',
      'tangkap_borgol',
      'tahan_penjara'
    ],
    aturanTeks: [
      'Tim Medis berwenang penuh mengevakuasi dan merawat semua karakter (warga maupun Penjahat) yang berstatus pingsan atau tewas.',
      'Tim Medis tidak berwenang mengejar atau menahan Penjahat yang masih sehat.'
    ]
  },
  warga_kota: {
    idRole: 'warga_kota',
    namaRole: 'Warga Sipil Kota',
    berwenang: [
      'aktivitas_kota',
      'bela_diri_serangan',
      'bantu_warga_diserang'
    ],
    dilarang: [
      'serang_penjahat_pingsan_tewas',
      'tangkap_borgol',
      'tahan_penjara'
    ],
    statusTargetDilarangSerang: STATUS_MEDIS_TERLARANG_KEJAR.slice(),
    aturanTeks: [
      'Warga berwenang membela diri dan membantu sesama NPC yang sedang diserang Penjahat aktif.',
      'Begitu Penjahat kalah hingga pingsan/tewas, warga berhenti menyerang dan menyerahkan penanganan ke Tim Medis.'
    ]
  },
  penjahat: {
    idRole: 'penjahat',
    namaRole: 'Penjahat Jalanan',
    berwenang: [
      'keluar_sel_penjara',
      'patroli_kejahatan',
      'serang_warga',
      'curi_kendaraan',
      'kabur_hutan'
    ],
    dilarang: [
      'bergerak_saat_pingsan_tewas',
      'keluar_paksa_dari_sel_saat_ditahan',
      'kembali_ke_penjara_tanpa_kasus_setelah_rs'
    ],
    aturanTeks: [
      'Saat berstatus pingsan, tewas, ditangani_medis, atau sembuh_pulang, Penjahat tidak berwenang menjalankan AI kejahatan dan sepenuhnya tunduk pada proses medis.',
      'Ketika baru sembuh & pulang dari Rumah Sakit tanpa ada kasus penangkapan Polisi, Penjahat langsung beraktivitas kembali di kota dari depan Rumah Sakit dan TIDAK kembali ke titik spawn awal Sel Penjara.'
    ]
  }
};

function ambilInfoPertarunganKarakter(karakter) {
  if (!karakter) return null;
  if (typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined' && Array.isArray(DAFTAR_TARGET_PERTARUNGAN)) {
    return DAFTAR_TARGET_PERTARUNGAN.find(t => t && t.karakter === karakter) || null;
  }
  return null;
}

function ambilStatusTargetPertarungan(karakter) {
  if (!karakter) return 'sehat';
  const info = ambilInfoPertarunganKarakter(karakter);
  if (info && info.status) return info.status;
  if (karakter.userData && karakter.userData.statusPertarungan) {
    return karakter.userData.statusPertarungan;
  }
  return 'sehat';
}

function apakahKarakterTakBerdayaTugas(karakter, opsi = {}) {
  const status = opsi.statusEksplisit || ambilStatusTargetPertarungan(karakter);
  const info = ambilInfoPertarunganKarakter(karakter);
  const flinch = !!(info && info.timerFlinch > 0 && !opsi.abaikanFlinch);
  const nonaktif = STATUS_NONAKTIF_TUGAS.includes(status) || flinch;
  const menungguMedis = STATUS_MEDIS_TERLARANG_KEJAR.includes(status);
  return {
    takBerdaya: nonaktif,
    status,
    flinch,
    menungguMedis
  };
}

function cekKewenanganMenjalankanTugas(idRole, kondisi = {}) {
  const peran = String(idRole || '').toLowerCase();
  const aktor = kondisi.karakter || null;
  const infoDiri = apakahKarakterTakBerdayaTugas(aktor, {
    statusEksplisit: kondisi.statusKarakter,
    abaikanFlinch: !!kondisi.abaikanFlinch
  });
  if (infoDiri.takBerdaya) {
    return {
      bolehJalanTugas: false,
      statusTugas: infoDiri.menungguMedis ? 'pause_menunggu_medis' : 'pause_terjatuh',
      alasan: infoDiri.menungguMedis ? 'karakter_pingsan_atau_tewas_menunggu_medis' : 'karakter_terjatuh_atau_flinch',
      statusKarakter: infoDiri.status,
      menungguMedis: infoDiri.menungguMedis
    };
  }
  if (kondisi.namaAksi && ['bantu_kejar_penjahat', 'kejar_penjahat', 'tangkap_borgol', 'tangkap_borgol_hansip', 'antar_mobil_polisi_hutan'].includes(kondisi.namaAksi)) {
    const kwTarget = cekKewenanganKejarPenjahat(peran, kondisi);
    if (!kwTarget.bolehKejar) {
      return {
        bolehJalanTugas: false,
        statusTugas: 'dialihkan',
        alasan: kwTarget.alasan,
        dialihkanKe: kwTarget.dialihkanKe,
        statusKarakter: infoDiri.status,
        menungguMedis: false
      };
    }
  }
  return {
    bolehJalanTugas: true,
    statusTugas: 'aktif',
    alasan: 'sehat_dan_berwenang',
    statusKarakter: infoDiri.status,
    menungguMedis: false
  };
}

function apakahPenjahatTakBerdayaMedis(penjahat, unitPolisi = null, statusEksplisit = null) {
  const status = statusEksplisit ||
    (unitPolisi && unitPolisi.statusPertarunganJah) ||
    ambilStatusTargetPertarungan(penjahat);
  return STATUS_MEDIS_TERLARANG_KEJAR.includes(status);
}

function cekKewenanganKejarPenjahat(idRole, kondisi = {}) {
  const peran = String(idRole || '').toLowerCase();
  const unitPol = kondisi.unitPolisi || null;
  const penjahat = kondisi.penjahat || (unitPol ? unitPol.penjahat : null);
  const statusPenjahat = kondisi.penjahatStatus ||
    (unitPol && unitPol.statusPertarunganJah) ||
    ambilStatusTargetPertarungan(penjahat);
  const faseJah = unitPol ? unitPol.faseJah : 'patroli';

  if (STATUS_MEDIS_TERLARANG_KEJAR.includes(statusPenjahat)) {
    return {
      bolehKejar: false,
      bolehTangkap: false,
      dialihkanKe: 'tim_medis',
      alasan: 'penjahat_tak_berdaya_ditangani_medis',
      statusPenjahat
    };
  }

  if (peran === 'medis' || peran === 'tim_medis' || peran === 'supir_ambulan' || peran === 'dokter' || peran === 'perawat' || peran === 'resepsionis') {
    return {
      bolehKejar: false,
      bolehTangkap: false,
      dialihkanKe: 'polisi',
      alasan: 'medis_tidak_berwenang_mengejar_kriminal_sehat',
      statusPenjahat
    };
  }

  if (peran === 'hansip') {
    const sudahDiProsesPolisi = ['di_mobil', 'antar_sel', 'penjara', 'bebas_keluar'].includes(faseJah);
    if (sudahDiProsesPolisi) {
      return {
        bolehKejar: false,
        bolehTangkap: false,
        dialihkanKe: 'polisi',
        alasan: 'sudah_dalam_pengawalan_atau_sel_polisi',
        statusPenjahat
      };
    }
  }

  return {
    bolehKejar: peran === 'hansip' || peran === 'polisi',
    bolehTangkap: peran === 'hansip' || peran === 'polisi',
    dialihkanKe: null,
    alasan: 'penjahat_aktif_sehat',
    statusPenjahat
  };
}

function ambilBatasanKewenangan(idRole) {
  if (!idRole) return null;
  const kunci = String(idRole).toLowerCase();
  if (BATASAN_KEWENANGAN[kunci]) return BATASAN_KEWENANGAN[kunci];
  if (['tim_medis', 'supir_ambulan', 'dokter', 'perawat', 'resepsionis'].includes(kunci)) {
    return BATASAN_KEWENANGAN.medis;
  }
  return BATASAN_KEWENANGAN.warga_kota;
}

function validasiAksiKewenangan(idRole, namaAksi, kondisi = {}) {
  const batas = ambilBatasanKewenangan(idRole);
  if (!batas) return { diizinkan: false, alasan: 'peran_tidak_dikenal' };
  const cekDiri = cekKewenanganMenjalankanTugas(idRole, { ...kondisi, namaAksi });
  if (!cekDiri.bolehJalanTugas) {
    return {
      diizinkan: false,
      statusTugas: cekDiri.statusTugas,
      alasan: cekDiri.alasan,
      dialihkanKe: cekDiri.dialihkanKe || null
    };
  }
  if (Array.isArray(batas.dilarang) && batas.dilarang.includes(namaAksi)) {
    return { diizinkan: false, alasan: `aksi_${namaAksi}_dilarang_untuk_${batas.idRole}` };
  }
  const izinEksplisit = Array.isArray(batas.berwenang) ? batas.berwenang.includes(namaAksi) : true;
  return {
    diizinkan: izinEksplisit,
    statusTugas: izinEksplisit ? 'aktif' : 'ditolak',
    alasan: izinEksplisit ? 'diizinkan' : `aksi_${namaAksi}_di_luar_wewenang_${batas.idRole}`
  };
}

// ----------------------------------------------------------------------------
// GLOBAL MOURNING CONSTRAINT (ATURAN DUKA CITA SAAT ADA ORANG TEWAS)
// Saat prosesi pemakaman aktif, seluruh NPC menghentikan aktivitas rutin kota
// (belanja, nongkrong, rekreasi, patroli kriminal Penjahat) & fokus melayat.
// ----------------------------------------------------------------------------
const CONSTRAINT_DUKA_CITA = {
  id: 'constraint_duka_pemakaman',
  nama: 'Larangan Aktivitas Rutin NPC Saat Ada Orang Tewas / Pemakaman',
  pauseJadwalNPC: true,
  pauseRekreasiAlam: true,
  pauseAksiPenjahat: true,
  pauseAntrianLayananBaru: true,
  wajibOutfitHitamPelayat: true,
  aturanTeks: [
    'Saat ada warga tewas dan prosesi pemakaman berlangsung, tidak ada NPC yang menjalankan aktivitas rutin kota.',
    'Seluruh NPC wajib mengenakan pakaian serba hitam + kacamata hitam (sebagian memegang payung hitam) dan fokus mengikuti prosesi pemakaman.',
    'Setelah pemakaman selesai, seluruh NPC kembali ke Perumahan untuk berganti ke baju semula sebelum aktivitas rutin dibuka lagi.'
  ]
};

function apakahSedangProsesPemakaman() {
  if (typeof SISTEM_PEMAKAMAN !== 'undefined' && SISTEM_PEMAKAMAN) {
    return Boolean(SISTEM_PEMAKAMAN.aktif && SISTEM_PEMAKAMAN.fase && SISTEM_PEMAKAMAN.fase !== 'siaga');
  }
  return false;
}

function apakahAktivitasNPCDipauseDuka() {
  return CONSTRAINT_DUKA_CITA.pauseJadwalNPC && apakahSedangProsesPemakaman();
}

// ----------------------------------------------------------------------------
// CONSTRAINT LARANGAN NPC MASUK AREA KEBAKARAN & RENOVASI
// Saat bangunan sedang terbakar, hangus, atau direnovasi Tukang Bangunan,
// SELURUH NPC (kecuali Damkar & Tukang Bangunan bertugas) dilarang masuk dan
// wajib mengevakuasi diri keluar perimeter aman!
// ----------------------------------------------------------------------------
const CONSTRAINT_LARANGAN_AREA_KEBAKARAN = {
  id: 'constraint_larangan_area_kebakaran',
  nama: 'Larangan NPC Memasuki Area Kebakaran & Renovasi',
  marginAmanEkstra: 6.5,
  berlakuHinggaRenovasiSelesai: true,
  aturanTeks: [
    'Saat terjadi kebakaran hingga seluruh tahap renovasi Tukang Bangunan selesai, semua NPC dilarang memilih atau memasuki area bangunan tersebut.',
    'NPC yang terlanjur berada di dalam atau dekat area kebakaran segera berlari keluar ke zona aman lalu dialihkan ke tujuan lain yang aman.'
  ]
};

function apakahNPCDilarangMasukArea(idAtauNama = null, x = null, z = null) {
  if (idAtauNama && typeof apakahLokasiSedangKebakaran === 'function' && apakahLokasiSedangKebakaran(idAtauNama)) {
    return true;
  }
  if (typeof x === 'number' && typeof z === 'number' && typeof apakahTitikDiAreaKebakaran === 'function') {
    return Boolean(apakahTitikDiAreaKebakaran(x, z, 0));
  }
  return false;
}

// ----------------------------------------------------------------------------
// CONSTRAINT WAKTU HARIAN 7 FASE (dini_hari, sunrise, pagi, siang, sore, sunset, malam)
// Membatasi jam operasional realistis sekolah, kantor, pasar, rekreasi, masjid,
// unit darurat 24 jam, aktivitas hantu malam, penerangan jalan, & jam tidur NPC!
// ----------------------------------------------------------------------------
const CONSTRAINT_WAKTU_HARIAN = {
  id: 'constraint_waktu_harian_7_fase',
  nama: 'Batasan Aktivitas & Operasional Kota Berdasarkan 7 Fase Waktu',
  urutanFase: ['dini_hari', 'sunrise', 'pagi', 'siang', 'sore', 'sunset', 'malam'],
  faseIstirahatWarga: ['malam', 'dini_hari'],
  faseLampuJalanNyala: ['dini_hari', 'sunrise', 'sore', 'sunset', 'malam'],
  jamOperasional: {
    sekolah: ['pagi', 'siang'],
    kantor: ['pagi', 'siang', 'sore'],
    niaga_harian: ['sunrise', 'pagi', 'siang', 'sore'],
    rekreasi_alam: ['sunrise', 'pagi', 'siang', 'sore'],
    ibadah_masjid: ['dini_hari', 'sunrise', 'pagi', 'siang', 'sore', 'sunset', 'malam'],
    darurat_24_jam: ['dini_hari', 'sunrise', 'pagi', 'siang', 'sore', 'sunset', 'malam'],
    mistis_malam: ['sunset', 'malam', 'dini_hari']
  },
  petaLokasiKategori: {
    sekolah: 'sekolah',
    pusatkota: 'kantor',
    pabrik: 'kantor',
    pasar: 'niaga_harian',
    supermarket: 'niaga_harian',
    barbershop: 'niaga_harian',
    warung: 'niaga_harian',
    bengkelmobil: 'niaga_harian',
    bengkelmotor: 'niaga_harian',
    tambalban: 'niaga_harian',
    pantai: 'rekreasi_alam',
    danau: 'rekreasi_alam',
    tamanbermain: 'rekreasi_alam',
    lapangan: 'rekreasi_alam',
    kebunteh: 'rekreasi_alam',
    sawah: 'rekreasi_alam',
    peternakan: 'rekreasi_alam',
    masjid: 'ibadah_masjid',
    rumahsakit: 'darurat_24_jam',
    kantorpolisi: 'darurat_24_jam',
    posronda: 'darurat_24_jam',
    pemadamkebakaran: 'darurat_24_jam',
    kantortukangbangunan: 'darurat_24_jam',
    pombensin: 'darurat_24_jam',
    perumahan: 'darurat_24_jam',
    hutankeramat: 'mistis_malam'
  },
  deskripsiFase: {
    dini_hari: 'Warga tidur di Perumahan; sekolah/toko/kantor tutup; bulan turun barat & bintang terang; hanya layanan darurat 24 jam & masjid tahajud aktif.',
    sunrise: 'Matahari terbit di timur; awan jingga fajar; jamaah Subuh di Masjid; pasar & warung mulai persiapan buka; sekolah & kantor masih tutup.',
    pagi: 'Matahari naik timur; langit biru segar; seluruh sekolah, kantor, pasar, bengkel, & rekreasi buka penuh; hantu malam nonaktif.',
    siang: 'Matahari puncak zenit; aktivitas kota maksimal; shalat Dzuhur di Masjid; lampu jalan padam otomatis.',
    sore: 'Matahari turun barat; jam pulang sekolah & kantor; taman bermain & warung ramai; lampu jalan mulai menyala lembut.',
    sunset: 'Matahari terbenam jingga-merah di barat; bulan mulai tampak timur; sekolah/rekreasi tutup; warga bersiap Maghrib & pulang ke Perumahan.',
    malam: 'Bulan bersinar tinggi & bintang penuh; lampu jalan & interior menyala penuh; warga istirahat di Perumahan; hanya darurat 24 jam & Hutan Keramat aktif.'
  }
};

function _selesaikanFaseWaktuConstraint(faseAtauJam) {
  if (typeof faseAtauJam === 'number' && Number.isFinite(faseAtauJam)) {
    if (typeof tentukanFaseDariJam === 'function') return tentukanFaseDariJam(faseAtauJam);
    const j = ((faseAtauJam % 24) + 24) % 24;
    if (j < 5) return 'dini_hari';
    if (j < 6.5) return 'sunrise';
    if (j < 11) return 'pagi';
    if (j < 15) return 'siang';
    if (j < 17.25) return 'sore';
    if (j < 18.75) return 'sunset';
    return 'malam';
  }
  const s = String(faseAtauJam || 'siang').toLowerCase().trim();
  if (CONSTRAINT_WAKTU_HARIAN.urutanFase.includes(s)) return s;
  return 'siang';
}

function apakahWaktuIstirahatWarga(faseAtauJam) {
  const fase = _selesaikanFaseWaktuConstraint(faseAtauJam);
  return CONSTRAINT_WAKTU_HARIAN.faseIstirahatWarga.includes(fase);
}

function apakahLampuJalanWajibNyala(faseAtauJam, cuaca = 'cerah') {
  if (String(cuaca || '').toLowerCase() === 'hujan') return true;
  const fase = _selesaikanFaseWaktuConstraint(faseAtauJam);
  return CONSTRAINT_WAKTU_HARIAN.faseLampuJalanNyala.includes(fase);
}

function ambilAturanWaktuHarian(faseAtauJam = 'siang') {
  const fase = _selesaikanFaseWaktuConstraint(faseAtauJam);
  const preset = typeof ATURAN_WAKTU !== 'undefined' && ATURAN_WAKTU[fase] ? ATURAN_WAKTU[fase] : null;
  return {
    fase,
    nama: preset ? preset.nama : fase,
    jamDefault: preset ? preset.jamDefault : 12.25,
    matahariAktif: preset ? Boolean(preset.matahariAktif) : (fase !== 'malam' && fase !== 'dini_hari'),
    bulanAktif: preset ? Boolean(preset.bulanAktif) : (fase === 'malam' || fase === 'dini_hari' || fase === 'sunset' || fase === 'sunrise'),
    bintangAktif: preset ? Boolean(preset.bintangAktif) : (fase === 'malam' || fase === 'dini_hari'),
    wargaWajibIstirahat: apakahWaktuIstirahatWarga(fase),
    lampuJalanWajibNyala: apakahLampuJalanWajibNyala(fase),
    sekolahBuka: CONSTRAINT_WAKTU_HARIAN.jamOperasional.sekolah.includes(fase),
    kantorBuka: CONSTRAINT_WAKTU_HARIAN.jamOperasional.kantor.includes(fase),
    niagaBuka: CONSTRAINT_WAKTU_HARIAN.jamOperasional.niaga_harian.includes(fase),
    rekreasiBuka: CONSTRAINT_WAKTU_HARIAN.jamOperasional.rekreasi_alam.includes(fase),
    mistisAktif: CONSTRAINT_WAKTU_HARIAN.jamOperasional.mistis_malam.includes(fase),
    daruratAktif: true,
    deskripsi: CONSTRAINT_WAKTU_HARIAN.deskripsiFase[fase] || ''
  };
}

function cekConstraintWaktuAktivitas(lokasiAtauKategori, faseAtauJam = 'siang') {
  const fase = _selesaikanFaseWaktuConstraint(faseAtauJam);
  const kunci = String(lokasiAtauKategori || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
  const kategori = CONSTRAINT_WAKTU_HARIAN.jamOperasional[kunci]
    ? kunci
    : (CONSTRAINT_WAKTU_HARIAN.petaLokasiKategori[kunci.replace(/_/g, '')] || 'niaga_harian');
  const daftarBuka = CONSTRAINT_WAKTU_HARIAN.jamOperasional[kategori] || CONSTRAINT_WAKTU_HARIAN.urutanFase;
  const diizinkan = daftarBuka.includes(fase);
  return {
    diizinkan,
    fase,
    kategori,
    jamOperasional: daftarBuka.slice(),
    alasan: diizinkan
      ? `${lokasiAtauKategori || kategori} sedang beroperasi pada fase ${fase}.`
      : `${lokasiAtauKategori || kategori} (${kategori}) dibatasi/tutup pada fase ${fase} (buka: ${daftarBuka.join(', ')}).`
  };
}




