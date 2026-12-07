// ============================================================================
// ATURAN SIZE, TINGKAT KESULITAN, & DURASI PERLAWANAN IKAN (sistem/aturan_ikan.js)
// Menetapkan 4 tingkatan ukuran ikan (kecil, sedang, besar, monster), tingkat
// kesulitan penangkapan, durasi perlawanan (15, 20, 30, 60 detik), serta pilihan UI.
// ============================================================================

const UKURAN_IKAN = {
  kecil: {
    id: 'kecil',
    nama: 'Kecil',
    tingkatKesulitan: 'Mudah',
    durasiPerlawanan: 15,
    skalaMesh: 0.78,
    kekuatanTarik: 0.70,
    amplitudoLengkungJoran: 0.24,
    lajuPutarReel: 9.0,
    bobotPeluang: 0.40,
    warnaBadge: '#22c55e',
    deskripsi: 'Tarikan ringan, mudah dikendalikan, cepat masuk koja.'
  },
  sedang: {
    id: 'sedang',
    nama: 'Sedang',
    tingkatKesulitan: 'Sedang',
    durasiPerlawanan: 20,
    skalaMesh: 1.08,
    kekuatanTarik: 1.0,
    amplitudoLengkungJoran: 0.36,
    lajuPutarReel: 12.0,
    bobotPeluang: 0.32,
    warnaBadge: '#0ea5e9',
    deskripsi: 'Tarikan sedang ke tengah danau, perlu gulung reel stabil.'
  },
  besar: {
    id: 'besar',
    nama: 'Besar',
    tingkatKesulitan: 'Susah',
    durasiPerlawanan: 30,
    skalaMesh: 1.48,
    kekuatanTarik: 1.45,
    amplitudoLengkungJoran: 0.50,
    lajuPutarReel: 15.5,
    bobotPeluang: 0.20,
    warnaBadge: '#f59e0b',
    deskripsi: 'Melawan kuat ke tengah danau, joran melengkung tajam.'
  },
  monster: {
    id: 'monster',
    nama: 'Monster',
    tingkatKesulitan: 'Sangat Susah',
    durasiPerlawanan: 60,
    skalaMesh: 2.15,
    kekuatanTarik: 2.15,
    amplitudoLengkungJoran: 0.68,
    lajuPutarReel: 19.0,
    bobotPeluang: 0.08,
    warnaBadge: '#ef4444',
    deskripsi: 'Perlawanan sangat lama (60 detik) dan berat menarik joran ke air.'
  }
};

const URUTAN_UKURAN_IKAN = ['kecil', 'sedang', 'besar', 'monster'];

const ATURAN_IKAN = {
  ukuran: UKURAN_IKAN,
  urutanUkuran: URUTAN_UKURAN_IKAN,
  filterUkuranStrikeUi: 'acak' // 'acak' | 'kecil' | 'sedang' | 'besar' | 'monster'
};

function ambilAturanUkuranIkan(idUkuran) {
  const k = String(idUkuran || 'sedang').toLowerCase();
  return UKURAN_IKAN[k] || UKURAN_IKAN.sedang;
}

function daftarAturanUkuranIkan() {
  return URUTAN_UKURAN_IKAN.map(k => UKURAN_IKAN[k]);
}

function aturUkuranStrikeManual(idUkuran = 'acak') {
  const k = String(idUkuran || 'acak').toLowerCase();
  ATURAN_IKAN.filterUkuranStrikeUi = UKURAN_IKAN[k] ? k : 'acak';
  return ATURAN_IKAN.filterUkuranStrikeUi;
}

function pilihUkuranIkanUntukStrike(seed = 0) {
  if (ATURAN_IKAN.filterUkuranStrikeUi && UKURAN_IKAN[ATURAN_IKAN.filterUkuranStrikeUi]) {
    return UKURAN_IKAN[ATURAN_IKAN.filterUkuranStrikeUi];
  }
  const f = Math.abs(Math.sin(Number(seed || 0) * 12.9898 + 4.1414) * 43758.5453) % 1;
  let akum = 0;
  for (let i = 0; i < URUTAN_UKURAN_IKAN.length; i++) {
    const cfg = UKURAN_IKAN[URUTAN_UKURAN_IKAN[i]];
    akum += cfg.bobotPeluang;
    if (f <= akum) return cfg;
  }
  return UKURAN_IKAN.sedang;
}

