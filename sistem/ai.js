// ============================================================================
// SISTEM AI NAVIGASI, PENGHINDARAN KOLISI, PINTU DEPAN, & JADWAL NPC (sistem/ai.js)
// Mengatur kecerdasan gerak seluruh karakter & NPC kota agar:
// 1. Memahami kolisi 3D bangunan, rintangan, kendaraan, pot, & sesama aktor sehingga anti-stuck.
// 2. Memahami pintu depan bangunan ('pintuDepan') untuk keluar & masuk ruangan secara realistis
//    tanpa pernah menerobos dinding samping/belakang.
// 3. Memakai rute jalan raya ('cariRuteJalan') + penghindar rintangan lokal A* 2D ('cariJalurAStarLokal')
//    & multi-arah tangensial.
// 4. Menjalankan keseharian jelas (Supermarket -> Perumahan -> Pasar -> Barbershop -> Warung)
//    tidak sekadar diam di depan Barbershop, dan tetap dinamis bisa diserang / dipukul ('X').
// ============================================================================

const DAFTAR_NPC_AI = [];

const ATURAN_AI = {
  kecepatanJalanMin: 3.2,
  kecepatanJalanMaks: 4.2,
  radiusSampaiTitik: 0.55,
  durasiDiamTujuanMin: 0.8,
  durasiDiamTujuanMaks: 1.5,
  durasiAktivitasTujuanMin: 4.2,
  durasiAktivitasTujuanMaks: 7.4,
  batasWaktuStuck: 0.40,
  jarakAStarLokal: 16.0,
  langkahGridAStar: 0.65,
  maksIterasiAStar: 360
};

// Peta zona bangunan kota, kotak batas interior, pintu depan, titik trotoar aman, & titik aktivitas
const ZONA_BANGUNAN_AI = {
  supermarket: {
    id: 'supermarket',
    nama: 'Supermarket',
    berdinding: true,
    kotak: { xMin: 118.2, xMax: 141.8, zMin: -39.8, zMax: -26.2 },
    pintuDepan: { x: 130.0, z: -26.0 },
    koridorPintuDalam: { x: 130.0, z: -29.2 },
    depanLuar: [{ x: 130.0, z: -22.8 }],
    titikJalan: { x: 130.0, z: -14.1 },
    titikAktivitas: [
      { x: 130.0, z: -31.2, rotY: Math.PI, kegiatan: 'Memilih barang di lorong Supermarket' },
      { x: 130.0, z: -34.2, rotY: Math.PI, kegiatan: 'Belanja di showcase pendingin Supermarket' },
      { x: 125.6, z: -31.8, rotY: -Math.PI * 0.5, kegiatan: 'Membayar belanjaan di kasir Supermarket' }
    ]
  },
  barbershop: {
    id: 'barbershop',
    nama: 'Barbershop',
    berdinding: true,
    kotak: { xMin: 75.2, xMax: 92.8, zMin: -40.8, zMax: -29.2 },
    pintuDepan: { x: 84.0, z: -29.0 },
    koridorPintuDalam: { x: 84.0, z: -31.8 },
    depanLuar: [{ x: 84.0, z: -26.2 }],
    titikJalan: { x: 84.0, z: -14.1 },
    titikAktivitas: [
      { x: 84.0, z: -34.0, rotY: Math.PI, kegiatan: 'Melihat gaya rambut di Barbershop' },
      { x: 88.6, z: -35.2, rotY: Math.PI * 0.5, kegiatan: 'Bersantai di ruang tunggu Barbershop' }
    ]
  },
  rumahSakit: {
    id: 'rumahSakit',
    nama: 'Rumah sakit',
    berdinding: true,
    kotak: { xMin: 135.2, xMax: 164.8, zMin: -109.8, zMax: -94.2 },
    pintuDepan: { x: 150.0, z: -94.2 },
    koridorPintuDalam: { x: 150.0, z: -98.5 },
    depanLuar: [{ x: 150.0, z: -90.5 }, { x: 150.0, z: -76.5 }],
    titikJalan: { x: 111.1, z: -82.0 },
    titikAktivitas: [
      { x: 150.0, z: -99.2, rotY: Math.PI, kegiatan: 'Menuju lobi resepsionis Rumah Sakit' }
    ]
  },
  perumahan: {
    id: 'perumahan',
    nama: 'Perumahan',
    berdinding: false,
    kotak: { xMin: -75.0, xMax: -25.0, zMin: -124.0, zMax: -76.0 },
    pintuDepan: { x: -43.0, z: -76.2 },
    koridorPintuDalam: { x: -43.0, z: -77.2 },
    depanLuar: [{ x: -20.0, z: -74.5 }],
    titikJalan: { x: -6.1, z: -74.5 },
    titikAktivitas: [
      { x: -43.0, z: -77.2, rotY: Math.PI, kegiatan: 'Pulang ke rumah di Perumahan' },
      { x: -57.0, z: -77.2, rotY: Math.PI, kegiatan: 'Beristirahat di teras rumah Perumahan' },
      { x: -30.0, z: -77.2, rotY: Math.PI, kegiatan: 'Mengunjungi tetangga di Perumahan' }
    ]
  },
  pasar: {
    id: 'pasar',
    nama: 'Pasar',
    berdinding: false,
    kotak: { xMin: 23.5, xMax: 56.5, zMin: -46.5, zMax: -16.5 },
    pintuDepan: { x: 40.0, z: -15.5 },
    koridorPintuDalam: { x: 40.0, z: -17.5 },
    depanLuar: [{ x: 40.0, z: -15.5 }],
    titikJalan: { x: 40.0, z: -14.1 },
    titikAktivitas: [
      { x: 27.5, z: -41.7, rotY: Math.PI, kegiatan: 'Belanja ikan segar di Lapak Ikan Pasar' },
      { x: 52.5, z: -41.7, rotY: Math.PI, kegiatan: 'Belanja ayam potong segar di Pasar' },
      { x: 27.5, z: -29.7, rotY: Math.PI, kegiatan: 'Belanja sayur & buah segar di Pasar' },
      { x: 52.5, z: -29.7, rotY: Math.PI, kegiatan: 'Belanja tahu & tempe di Pasar' },
      { x: 27.5, z: -17.7, rotY: Math.PI, kegiatan: 'Belanja kelapa segar di Pasar' },
      { x: 52.5, z: -17.7, rotY: Math.PI, kegiatan: 'Belanja beras & telur di Pasar' }
    ]
  },
  warung: {
    id: 'warung',
    nama: 'Warung',
    berdinding: false,
    kotak: { xMin: -54.5, xMax: -45.5, zMin: -38.0, zMax: -32.0 },
    pintuDepan: { x: -50.0, z: -29.2 },
    koridorPintuDalam: { x: -50.0, z: -29.8 },
    depanLuar: [{ x: -50.0, z: -22.0 }],
    titikJalan: { x: -50.0, z: -14.1 },
    titikAktivitas: [
      { x: -50.0, z: -29.8, rotY: Math.PI, animasi: 'duduk_ngopi', kegiatan: 'Singgah minum kopi di Warung Kopi' },
      { x: -48.6, z: -29.6, rotY: Math.PI * 0.88, animasi: 'ngobrol_santai', kegiatan: 'Mengobrol santai di teras Warung Kopi' }
    ]
  },
  pusatKota: {
    id: 'pusatKota',
    nama: 'Pusat kota',
    berdinding: false,
    kotak: { xMin: 53.2, xMax: 66.8, zMin: -117.8, zMax: -106.2 },
    pintuDepan: { x: 60.0, z: -105.5 },
    koridorPintuDalam: { x: 60.0, z: -108.5 },
    depanLuar: [{ x: 60.0, z: -101.0 }],
    titikJalan: { x: 60.0, z: -74.5 },
    titikAktivitas: [
      { x: 60.0, z: -103.2, rotY: Math.PI, animasi: 'menelepon', kegiatan: 'Menelepon rekan di depan RYULAB CITY TOWER' },
      { x: 63.0, z: -102.0, rotY: Math.PI * 0.9, animasi: 'smartphone', kegiatan: 'Cek jadwal di Plaza RYULAB CITY TOWER' }
    ]
  },
  masjid: {
    id: 'masjid',
    nama: 'Masjid',
    berdinding: true,
    kotak: { xMin: -121.6, xMax: -102.4, zMin: -101.6, zMax: -86.4 },
    pintuDepan: { x: -112.0, z: -86.0 },
    koridorPintuDalam: { x: -112.0, z: -89.2 },
    depanLuar: [{ x: -112.0, z: -82.0 }],
    titikJalan: { x: -112.0, z: -74.5 },
    titikAktivitas: [
      { x: -112.0, z: -90.5, rotY: Math.PI, animasi: 'dzikir_duduk', kegiatan: 'Berdzikir tenang di dalam Masjid (tanpa alas kaki)' },
      { x: -109.5, z: -90.5, rotY: Math.PI, animasi: 'ziarah_doa', kegiatan: 'Berdoa khusyuk di dalam Masjid (tanpa alas kaki)' }
    ]
  },
  tamanBermain: {
    id: 'tamanBermain',
    nama: 'Taman bermain',
    berdinding: false,
    kotak: { xMin: -121.0, xMax: -95.0, zMin: -151.0, zMax: -129.0 },
    pintuDepan: { x: -108.0, z: -127.5 },
    koridorPintuDalam: { x: -108.0, z: -130.5 },
    depanLuar: [{ x: -108.0, z: -124.5 }],
    titikJalan: { x: -108.0, z: -120.0 },
    titikAktivitas: [
      { x: -108.0, z: -132.5, rotY: Math.PI, animasi: 'ngobrol_santai', kegiatan: 'Bersantai menikmati Taman Bermain' },
      { x: -106.0, z: -134.5, rotY: Math.PI * 0.85, animasi: 'bermain_taman', kegiatan: 'Bermain ceria di Taman Bermain' }
    ]
  },
  lapangan: {
    id: 'lapangan',
    nama: 'Lapangan',
    berdinding: false,
    kotak: { xMin: -49.0, xMax: -11.0, zMin: -203.0, zMax: -177.0 },
    pintuDepan: { x: -30.0, z: -175.0 },
    koridorPintuDalam: { x: -30.0, z: -178.5 },
    depanLuar: [{ x: -30.0, z: -168.0 }],
    titikJalan: { x: -30.0, z: -160.0 },
    titikAktivitas: [
      { x: -30.0, z: -181.0, rotY: Math.PI, animasi: 'senam_peregangan', kegiatan: 'Senam & peregangan di Lapangan Olahraga' },
      { x: -24.0, z: -183.0, rotY: -Math.PI * 0.5, animasi: 'olahraga_jogging', kegiatan: 'Jogging kebugaran di Lapangan Olahraga' }
    ]
  },
  kantorPolisi: {
    id: 'kantorPolisi',
    nama: 'Kantor polisi',
    berdinding: true,
    kotak: { xMin: 134.2, xMax: 155.8, zMin: -189.8, zMax: -176.2 },
    pintuDepan: { x: 145.0, z: -176.2 },
    koridorPintuDalam: { x: 145.0, z: -179.5 },
    depanLuar: [{ x: 145.0, z: -171.5 }, { x: 162.0, z: -166.5 }],
    titikJalan: { x: 165.9, z: -166.5 },
    titikAktivitas: [
      { x: 139.2, z: -183.4, rotY: 0, kegiatan: 'Polisi berjaga di Kantor Polisi' }
    ]
  },
  hutan: {
    id: 'hutan',
    nama: 'Hutan',
    berdinding: false,
    kotak: { xMin: 98.0, xMax: 145.0, zMin: 170.0, zMax: 226.0 },
    pintuDepan: { x: 120.0, z: 172.0 },
    koridorPintuDalam: { x: 120.0, z: 200.0 },
    depanLuar: [{ x: 120.0, z: 152.0 }],
    titikJalan: { x: 120.0, z: 141.1 },
    titikAktivitas: [
      { x: 120.0, z: 200.5, rotY: Math.PI, kegiatan: 'Bersembunyi di tengah Hutan pinus' },
      { x: 115.5, z: 203.5, rotY: Math.PI * 0.7, kegiatan: 'Bersembunyi di balik pohon Hutan' },
      { x: 124.5, z: 202.0, rotY: -Math.PI * 0.7, kegiatan: 'Bersembunyi di balik pohon Hutan' }
    ]
  }
};

function bersihkanAI() {
  DAFTAR_NPC_AI.length = 0;
}

function _posDuniaAI(obj) {
  if (!obj || !obj.position) return { x: 0, y: 0.1, z: 0, rotY: 0 };
  if (typeof _ambilPosisiDuniaAktor === 'function') return _ambilPosisiDuniaAktor(obj);
  return {
    x: typeof obj.position.x === 'number' ? obj.position.x : 0,
    y: typeof obj.position.y === 'number' ? obj.position.y : 0.1,
    z: typeof obj.position.z === 'number' ? obj.position.z : 0,
    rotY: (obj.rotation && typeof obj.rotation.y === 'number') ? obj.rotation.y : 0
  };
}

function temukanZonaBangunanDi(x, z) {
  for (const kunci of Object.keys(ZONA_BANGUNAN_AI)) {
    const zB = ZONA_BANGUNAN_AI[kunci];
    const k = zB.kotak;
    if (k && x >= k.xMin && x <= k.xMax && z >= k.zMin && z <= k.zMax) {
      return zB;
    }
  }
  return null;
}

function temukanPintuDepanDekat(x, z, jarakMaks = 5.0) {
  let terbaik = null, jMin = jarakMaks;
  for (const kunci of Object.keys(ZONA_BANGUNAN_AI)) {
    const p = ZONA_BANGUNAN_AI[kunci].pintuDepan;
    if (!p) continue;
    const d = Math.hypot(x - p.x, z - p.z);
    if (d <= jMin) {
      jMin = d;
      terbaik = { zona: ZONA_BANGUNAN_AI[kunci], pintu: p, jarak: d };
    }
  }
  return terbaik;
}

function apakahAktorDikendalikanAI(aktor) {
  return DAFTAR_NPC_AI.some(n => n.karakter === aktor);
}

function apakahAktorSedangBerjalanAI(aktor) {
  const entri = DAFTAR_NPC_AI.find(n => n.karakter === aktor);
  return !!(entri && entri.sedangBerjalan);
}

function _tambahTitikJalur(jalur, x, z, rotY = null, kegiatan = null) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return;
  const terakhir = jalur[jalur.length - 1];
  if (terakhir && Math.hypot(terakhir.x - x, terakhir.z - z) < 0.35) {
    if (rotY !== null) terakhir.rotY = rotY;
    if (kegiatan) terakhir.kegiatan = kegiatan;
    return;
  }
  jalur.push({ x, z, rotY, kegiatan });
}

function _gangTerdekatPasar(z) {
  const daftarGang = [-47.8, -38.0, -26.0, -16.8];
  let terbaik = daftarGang[1], minJ = Infinity;
  for (let i = 0; i < daftarGang.length; i++) {
    const j = Math.abs(z - daftarGang[i]);
    if (j < minJ) { minJ = j; terbaik = daftarGang[i]; }
  }
  return terbaik;
}

function _segmenPotongKotak2D(ax, az, bx, bz, xMin, xMax, zMin, zMax) {
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dz = bz - az;
  const cek = (p, q) => {
    if (Math.abs(p) < 1e-8) return q >= 0;
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
    return true;
  };
  return cek(-dx, ax - xMin) && cek(dx, xMax - ax) && cek(-dz, az - zMin) && cek(dz, zMax - az);
}

function _ruteBebasHambatanPasar(ax, az, tx, tz) {
  // Sayap lapak Pasar (kiri x:24..31, kanan x:49..56); koridor tengah x:31..49 terbuka lebar
  const sayapKiri = [23.8, 31.2, -45.8, -18.2];
  const sayapKanan = [48.8, 56.2, -45.8, -18.2];
  const kenaSayap = (x1, z1, x2, z2) =>
    _segmenPotongKotak2D(x1, z1, x2, z2, ...sayapKiri) ||
    _segmenPotongKotak2D(x1, z1, x2, z2, ...sayapKanan);

  const diKiri = ax >= sayapKiri[0] && ax <= sayapKiri[1] && az >= sayapKiri[2] && az <= sayapKiri[3];
  const diKanan = ax >= sayapKanan[0] && ax <= sayapKanan[1] && az >= sayapKanan[2] && az <= sayapKanan[3];
  const awal = [];
  let px = ax, pz = az;
  if (diKiri || diKanan) {
    const zg = _gangTerdekatPasar(az);
    awal.push({ x: ax, z: zg });
    awal.push({ x: 40.0, z: zg });
    px = 40.0;
    pz = zg;
  }

  if (!kenaSayap(px, pz, tx, tz)) return awal;

  const panjangJalur = (pts) => {
    let tot = 0, cx = px, cz = pz;
    for (let i = 0; i < pts.length; i++) {
      tot += Math.hypot(pts[i].x - cx, pts[i].z - cz);
      cx = pts[i].x; cz = pts[i].z;
    }
    return tot + Math.hypot(tx - cx, tz - cz);
  };
  const jalurValid = (pts) => {
    let cx = px, cz = pz;
    for (let i = 0; i < pts.length; i++) {
      if (kenaSayap(cx, cz, pts[i].x, pts[i].z)) return false;
      cx = pts[i].x; cz = pts[i].z;
    }
    return !kenaSayap(cx, cz, tx, tz);
  };

  const zKlip = (z) => Math.max(-48.5, Math.min(-12.5, z));
  const xKlip = (x) => Math.max(21.5, Math.min(58.5, x));
  const kandidat = [
    // Lewat koridor tengah lebar Pasar (x = 40) atau gang antar baris yang terbuka
    [{ x: 40.0, z: _gangTerdekatPasar(pz) }, { x: 40.0, z: _gangTerdekatPasar(tz) }],
    [{ x: 40.0, z: zKlip(pz) }, { x: 40.0, z: zKlip(tz) }],
    // Keliling tepi utara atau selatan Pasar
    [{ x: xKlip(px), z: -48.5 }, { x: xKlip(tx), z: -48.5 }],
    [{ x: xKlip(px), z: -12.5 }, { x: xKlip(tx), z: -12.5 }],
    // Keliling sisi barat atau timur Pasar
    [{ x: 21.5, z: zKlip(pz) }, { x: 21.5, z: zKlip(tz) }],
    [{ x: 58.5, z: zKlip(pz) }, { x: 58.5, z: zKlip(tz) }],
    // Sudut luar bersih jika menyilang diagonal
    [{ x: 21.5, z: -48.5 }], [{ x: 58.5, z: -48.5 }],
    [{ x: 21.5, z: -12.5 }], [{ x: 58.5, z: -12.5 }]
  ];

  let terbaik = null, minPjg = Infinity;
  for (let i = 0; i < kandidat.length; i++) {
    const k = kandidat[i];
    if (!jalurValid(k)) continue;
    const pjg = panjangJalur(k);
    if (pgjVal(pjg) < minPjg) {
      minPjg = pjg;
      terbaik = k;
    }
  }
  function pgjVal(v) { return Number.isFinite(v) ? v : Infinity; }
  if (terbaik) return awal.concat(terbaik);
  return awal.concat([{ x: 40.0, z: -12.5 }]);
}

// Arahkan rute jalan raya NPC pejalan kaki ke jalur khusus trotoar pinggir jalan (tidak berjalan di tengah aspal)
function _tambahkanRuteTrotoarAI(titikJalan, jalur, posAsal = null) {
  if (!Array.isArray(titikJalan) || !titikJalan.length) return;
  const fSungai = typeof sungaiZ === 'function' ? sungaiZ : (() => 40);
  const xJemb = typeof X_JEMBATAN !== 'undefined' ? X_JEMBATAN : [0, 200];

  const offsetUntukRuas = (p, jenis, lebar) => {
    if (jenis === 'setapak') return 0;
    const base = (Number.isFinite(lebar) ? lebar : 10.4) * 0.5 + 0.92;
    if (xJemb.some(xj => Math.abs(p.x - xj) < 6 && Math.abs(p.z - fSungai(xj)) < 22)) {
      return 4.55; // tepi jalur pejalan kaki di dalam pagar jembatan
    }
    return base;
  };

  const geserSegmen = (ax, az, bx, bz, off) => {
    const sdx = bx - ax, sdz = bz - az, sLen = Math.hypot(sdx, sdz);
    if (sLen <= 0.2) return { ox: 0, oz: 0, sdx: 0, sdz: 0, hor: true };
    let nx = -sdz / sLen, nz = sdx / sLen;
    const hor = Math.abs(sdx) >= Math.abs(sdz);
    if (hor) {
      if (nz > 0) { nx = -nx; nz = -nz; }
    } else {
      if (nx > 0) { nx = -nx; nz = -nz; }
    }
    return { ox: nx * off, oz: nz * off, sdx, sdz, hor };
  };

  const hasilSementara = [];
  for (let i = 0; i < titikJalan.length; i++) {
    const cur = titikJalan[i];
    const prev = i > 0 ? titikJalan[i - 1] : null;
    const next = i < titikJalan.length - 1 ? titikJalan[i + 1] : null;
    const jenis = cur.jenis || 'raya';
    const lebar = cur.lebar || 10.4;
    if (jenis === 'setapak') {
      hasilSementara.push({ x: cur.x, z: cur.z });
      continue;
    }

    const off = offsetUntukRuas(cur, jenis, lebar);
    // Jika ruas vertikal melintasi jembatan sungai, sisipkan transisi masuk/keluar jalur trotoar jembatan
    if (prev) {
      const dSegX = cur.x - prev.x, dSegZ = cur.z - prev.z;
      if (Math.abs(dSegZ) > Math.abs(dSegX)) {
        const xBridge = xJemb.find(xj => Math.abs(cur.x - xj) < 6);
        if (xBridge !== undefined) {
          const zS = fSungai(xBridge);
          const zMin = Math.min(prev.z, cur.z), zMax = Math.max(prev.z, cur.z);
          if (zMin < zS + 20 && zMax > zS - 20) {
            const zMasuk = prev.z < cur.z ? zS - 21 : zS + 21;
            const zKeluar = prev.z < cur.z ? zS + 21 : zS - 21;
            if (zMasuk > zMin + 1 && zMasuk < zMax - 1) hasilSementara.push({ x: prev.x - 4.55, z: zMasuk });
            if (zKeluar > zMin + 1 && zKeluar < zMax - 1) hasilSementara.push({ x: cur.x - 4.55, z: zKeluar });
          }
        }
      }
    }

    const gPrev = prev ? geserSegmen(prev.x, prev.z, cur.x, cur.z, off) : null;
    const gNext = next ? geserSegmen(cur.x, cur.z, next.x, next.z, off) : null;
    let ox = 0, oz = 0;
    if (gPrev && gNext && gPrev.hor !== gNext.hor && (gPrev.sdx !== 0 || gPrev.sdz !== 0) && (gNext.sdx !== 0 || gNext.sdz !== 0)) {
      // Simpul belokan L/persimpangan: gabungkan geser horizontal & vertikal ke sudut luar trotoar
      ox = gPrev.hor ? gNext.ox : gPrev.ox;
      oz = gPrev.hor ? gPrev.oz : gNext.oz;
    } else if (gNext && (gNext.sdx !== 0 || gNext.sdz !== 0)) {
      ox = gNext.ox; oz = gNext.oz;
    } else if (gPrev) {
      ox = gPrev.ox; oz = gPrev.oz;
    }
    hasilSementara.push({ x: cur.x + ox, z: cur.z + oz });
  }

  for (let i = 0; i < hasilSementara.length; i++) {
    const p = hasilSementara[i];
    // Hindari mundur ke titik pertama/awal segmen bila posAsal sudah lebih dekat ke titik berikutnya
    if (i === 0 && posAsal && hasilSementara.length > 1) {
      const p1 = hasilSementara[1];
      const dot = (p.x - posAsal.x) * (p1.x - posAsal.x) + (p.z - posAsal.z) * (p1.z - posAsal.z);
      if (dot <= 0 && Math.hypot(p.x - posAsal.x, p.z - posAsal.z) < 12.0) continue;
    }
    _tambahTitikJalur(jalur, p.x, p.z);
  }
}

function _apakahZonaTerlarangApiAI(idAtauNama, pos = null) {
  if (idAtauNama && typeof apakahLokasiSedangKebakaran === 'function' && apakahLokasiSedangKebakaran(idAtauNama)) {
    return true;
  }
  if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.z) && typeof apakahTitikDiAreaKebakaran === 'function') {
    return Boolean(apakahTitikDiAreaKebakaran(pos.x, pos.z, 0));
  }
  const z = idAtauNama ? ZONA_BANGUNAN_AI[idAtauNama] : null;
  if (z && typeof apakahLokasiSedangKebakaran === 'function' && apakahLokasiSedangKebakaran(z.nama)) {
    return true;
  }
  if (z && z.pintuDepan && typeof apakahTitikDiAreaKebakaran === 'function' && apakahTitikDiAreaKebakaran(z.pintuDepan.x, z.pintuDepan.z, -2.0)) {
    return true;
  }
  return false;
}

function _pilihZonaAmanDariKebakaran(jadwal = null, indeksAwal = 0) {
  const kandidat = [];
  if (Array.isArray(jadwal) && jadwal.length) {
    for (let k = 0; k < jadwal.length; k++) {
      kandidat.push(jadwal[(indeksAwal + k) % jadwal.length]);
    }
  }
  const cadangan = ['perumahan', 'masjid', 'lapangan', 'tamanBermain', 'pusatKota', 'barbershop', 'supermarket', 'pasar'];
  for (let k = 0; k < cadangan.length; k++) {
    if (!kandidat.includes(cadangan[k])) kandidat.push(cadangan[k]);
  }
  for (let k = 0; k < kandidat.length; k++) {
    const id = kandidat[k];
    if (ZONA_BANGUNAN_AI[id] && !_apakahZonaTerlarangApiAI(id)) {
      return id;
    }
  }
  return 'masjid';
}

// Bangun rute lengkap melewati pintu depan keluar bangunan -> jalan raya -> pintu depan masuk tujuan
function buatRuteAI(posAsal, idZonaTujuan, indeksAktivitas = 0, opsi = {}) {
  let idEfektif = idZonaTujuan;
  if (!opsi.izinkanAreaKebakaran && _apakahZonaTerlarangApiAI(idEfektif)) {
    idEfektif = _pilihZonaAmanDariKebakaran(null, indeksAktivitas);
  }
  const tujuanZ = ZONA_BANGUNAN_AI[idEfektif] || ZONA_BANGUNAN_AI.supermarket;
  const daftarAkt = tujuanZ.titikAktivitas || [tujuanZ.koridorPintuDalam];
  const akt = daftarAkt[Math.abs(indeksAktivitas) % daftarAkt.length] || tujuanZ.pintuDepan;
  const ax = posAsal && Number.isFinite(posAsal.x) ? posAsal.x : 0;
  const az = posAsal && Number.isFinite(posAsal.z) ? posAsal.z : -8.5;
  const zonaAsal = temukanZonaBangunanDi(ax, az);

  const jalur = [];
  // 1. Jika asal berada di dalam bangunan yang sama (misal pindah lorong di Supermarket / antar lapak Pasar)
  if (zonaAsal && zonaAsal.id === tujuanZ.id) {
    if (zonaAsal.id === 'rumahSakit' && ax < 144.6) _tambahTitikJalur(jalur, 144.6, -100.4);
    if (zonaAsal.id === 'pasar') {
      const zGangTujuan = akt.z < -36 ? -38.0 : (akt.z < -24 ? -26.0 : -16.8);
      _tambahTitikJalur(jalur, ax, _gangTerdekatPasar(az));
      _tambahTitikJalur(jalur, 40.0, _gangTerdekatPasar(az));
      _tambahTitikJalur(jalur, 40.0, zGangTujuan);
      _tambahTitikJalur(jalur, akt.x, zGangTujuan);
    } else if (zonaAsal.koridorPintuDalam && zonaAsal.berdinding) {
      _tambahTitikJalur(jalur, zonaAsal.koridorPintuDalam.x, zonaAsal.koridorPintuDalam.z);
    }
    _tambahTitikJalur(jalur, akt.x, akt.z, akt.rotY || 0, akt.kegiatan || tujuanZ.nama);
    return jalur;
  }

  // 2. Keluar lewat pintu depan bangunan asal, atau langsung masuk jika sudah di halaman depan tujuan
  const sudahDiDepanTujuan = !zonaAsal && tujuanZ.pintuDepan && (
    (Math.hypot(ax - tujuanZ.pintuDepan.x, az - tujuanZ.pintuDepan.z) < 16 && az >= tujuanZ.pintuDepan.z - 0.6) ||
    (tujuanZ.id === 'hutan' && az >= 134.0 && ax >= 96.0 && ax <= 146.0)
  );
  if (sudahDiDepanTujuan) {
    if (tujuanZ.id === 'hutan' && az < 151.5) _tambahTitikJalur(jalur, 120.0, 152.0);
    if (Math.hypot(ax - tujuanZ.pintuDepan.x, az - tujuanZ.pintuDepan.z) > 1.2) {
      _tambahTitikJalur(jalur, tujuanZ.pintuDepan.x, tujuanZ.pintuDepan.z);
    }
    if (tujuanZ.koridorPintuDalam) _tambahTitikJalur(jalur, tujuanZ.koridorPintuDalam.x, tujuanZ.koridorPintuDalam.z);
    if (tujuanZ.id === 'pasar') {
      const zGangTujuan = akt.z < -36 ? -38.0 : (akt.z < -24 ? -26.0 : -16.8);
      _tambahTitikJalur(jalur, 40.0, zGangTujuan);
      _tambahTitikJalur(jalur, akt.x, zGangTujuan);
    }
    _tambahTitikJalur(jalur, akt.x, akt.z, akt.rotY || 0, akt.kegiatan || tujuanZ.nama);
    return jalur;
  }

  let jAsal = { x: ax, z: az };
  if (zonaAsal) {
    if (zonaAsal.id === 'rumahSakit' && ax < 144.6) _tambahTitikJalur(jalur, 144.6, -100.4);
    if (zonaAsal.id === 'pasar') {
      const zGangAsal = _gangTerdekatPasar(az);
      _tambahTitikJalur(jalur, ax, zGangAsal);
      _tambahTitikJalur(jalur, 40.0, zGangAsal);
    }
    if (zonaAsal.id === 'kantorPolisi' && ax > 149.5) {
      _tambahTitikJalur(jalur, 152.9, -184.8);
      _tambahTitikJalur(jalur, 152.9, -181.5);
    }
    if (zonaAsal.id === 'perumahan' && az < -85) _tambahTitikJalur(jalur, ax, -75.0);
    if (zonaAsal.koridorPintuDalam) _tambahTitikJalur(jalur, zonaAsal.koridorPintuDalam.x, zonaAsal.koridorPintuDalam.z);
    if (zonaAsal.pintuDepan) _tambahTitikJalur(jalur, zonaAsal.pintuDepan.x, zonaAsal.pintuDepan.z);
    for (const dl of (zonaAsal.depanLuar || [])) _tambahTitikJalur(jalur, dl.x, dl.z);
    if (zonaAsal.titikJalan) {
      _tambahTitikJalur(jalur, zonaAsal.titikJalan.x, zonaAsal.titikJalan.z);
      jAsal = zonaAsal.titikJalan;
    }
  } else {
    // Jika masih di dalam area depan toko berpagar, arahkan dulu ke titik jalan terdekat di depannya
    const terdekatZona = Object.values(ZONA_BANGUNAN_AI).find(zn => Math.hypot(ax - zn.pintuDepan.x, az - zn.pintuDepan.z) < 16);
    if (terdekatZona && Math.abs(az - terdekatZona.titikJalan.z) > 6 && az < terdekatZona.titikJalan.z) {
      for (const dl of (terdekatZona.depanLuar || []).slice().reverse()) {
        if (dl.z > az) _tambahTitikJalur(jalur, dl.x, dl.z);
      }
      _tambahTitikJalur(jalur, terdekatZona.titikJalan.x, terdekatZona.titikJalan.z);
      jAsal = terdekatZona.titikJalan;
    }
  }

  // 3. Rute jaringan jalan raya melalui trotoar khusus pejalan kaki di pinggir jalan (tidak berjalan di tengah aspal)
  const jTujuan = tujuanZ.titikJalan || tujuanZ.pintuDepan;
  if (typeof cariRuteJalan === 'function') {
    const rJalan = cariRuteJalan(jAsal, jTujuan);
    if (rJalan && Array.isArray(rJalan.titik)) {
      _tambahkanRuteTrotoarAI(rJalan.titik, jalur);
    }
  }
  _tambahTitikJalur(jalur, jTujuan.x, jTujuan.z);

  // 4. Masuk rapi lewat halaman depan -> pintu depan -> koridor dalam -> titik aktivitas
  const luarMasuk = (tujuanZ.depanLuar || []).slice().reverse();
  for (const dl of luarMasuk) _tambahTitikJalur(jalur, dl.x, dl.z);
  if (tujuanZ.pintuDepan) _tambahTitikJalur(jalur, tujuanZ.pintuDepan.x, tujuanZ.pintuDepan.z);
  if (tujuanZ.koridorPintuDalam) _tambahTitikJalur(jalur, tujuanZ.koridorPintuDalam.x, tujuanZ.koridorPintuDalam.z);
  if (tujuanZ.id === 'pasar') {
    const zGangTujuan = akt.z < -36 ? -38.0 : (akt.z < -24 ? -26.0 : -16.8);
    _tambahTitikJalur(jalur, 40.0, zGangTujuan);
    _tambahTitikJalur(jalur, akt.x, zGangTujuan);
  }
  _tambahTitikJalur(jalur, akt.x, akt.z, akt.rotY || 0, akt.kegiatan || tujuanZ.nama);
  return jalur;
}

// Rencanakan rute keluar/masuk bangunan umum ke titik koordinat dunia sembarang (untuk semua karakter)
function rencanakanRuteKeluarMasuk(posAsal, posTujuan) {
  const ax = posAsal && Number.isFinite(posAsal.x) ? posAsal.x : 0;
  const az = posAsal && Number.isFinite(posAsal.z) ? posAsal.z : 0;
  const tx = posTujuan && Number.isFinite(posTujuan.x) ? posTujuan.x : 0;
  const tz = posTujuan && Number.isFinite(posTujuan.z) ? posTujuan.z : 0;
  const zAsal = temukanZonaBangunanDi(ax, az);
  const zTujuan = temukanZonaBangunanDi(tx, tz);

  if (zTujuan) {
    const r = buatRuteAI({ x: ax, z: az }, zTujuan.id, 0);
    _tambahTitikJalur(r, tx, tz);
    return r;
  }
  const jalur = [];
  let pJalanAsal = { x: ax, z: az };
  if (zAsal) {
    if (zAsal.id === 'rumahSakit' && ax < 144.6) _tambahTitikJalur(jalur, 144.6, -100.4);
    if (zAsal.id === 'pasar') {
      const zGang = _gangTerdekatPasar(az);
      _tambahTitikJalur(jalur, ax, zGang);
      _tambahTitikJalur(jalur, 40.0, zGang);
    }
    if (zAsal.koridorPintuDalam) _tambahTitikJalur(jalur, zAsal.koridorPintuDalam.x, zAsal.koridorPintuDalam.z);
    if (zAsal.pintuDepan) _tambahTitikJalur(jalur, zAsal.pintuDepan.x, zAsal.pintuDepan.z);
    for (const dl of (zAsal.depanLuar || [])) _tambahTitikJalur(jalur, dl.x, dl.z);
    if (zAsal.titikJalan) {
      _tambahTitikJalur(jalur, zAsal.titikJalan.x, zAsal.titikJalan.z);
      pJalanAsal = zAsal.titikJalan;
    }
  } else if (ax >= 134.0 && ax <= 166.0 && az >= -96.0 && az <= -79.0 && (tx < 134.0 || tx > 166.0 || tz > -78.0 || tz < -98.0)) {
    // Keluar dari pelataran depan RS menjauhi Mobil Ambulan (139, -82) & tiang kanopi agar tidak macet
    _tambahTitikJalur(jalur, 150.0, -76.5);
    _tambahTitikJalur(jalur, 128.0, -76.5);
    pJalanAsal = { x: 128.0, z: -76.5 };
  }
  const rBypassPasar = _ruteBebasHambatanPasar(pJalanAsal.x, pJalanAsal.z, tx, tz);
  for (let i = 0; i < rBypassPasar.length; i++) _tambahTitikJalur(jalur, rBypassPasar[i].x, rBypassPasar[i].z);
  const pCari = rBypassPasar.length ? rBypassPasar[rBypassPasar.length - 1] : pJalanAsal;
  if (typeof cariRuteJalan === 'function') {
    const rJalan = cariRuteJalan(pCari, { x: tx, z: tz });
    if (rJalan && Array.isArray(rJalan.titik)) {
      _tambahkanRuteTrotoarAI(rJalan.titik, jalur, pCari);
    }
  }
  _tambahTitikJalur(jalur, tx, tz);
  return jalur;
}

// Pencari jalan lokal A* 2D berbasis kotak kolisi 3D untuk melewati rintangan mobil, pot, rak, atau dinding tanpa stuck
function cariJalurAStarLokal(asal, target, konteks = {}) {
  const step = ATURAN_AI.langkahGridAStar;
  const half = ATURAN_AI.jarakAStarLokal;
  const sx = Math.round((asal.x || 0) / step) * step;
  const sz = Math.round((asal.z || 0) / step) * step;
  const gx = Math.max(-Math.floor(half / step), Math.min(Math.floor(half / step), Math.round(((target.x || 0) - sx) / step)));
  const gz = Math.max(-Math.floor(half / step), Math.min(Math.floor(half / step), Math.round(((target.z || 0) - sz) / step)));
  if (gx === 0 && gz === 0) return [{ x: target.x, z: target.z }];

  const kotakSemua = typeof kumpulkanKotak3D === 'function'
    ? kumpulkanKotak3D({ ...konteks, _pusatX: sx, _pusatZ: sz, _radiusCari: half + 4 })
    : [];
  const yRef = Number.isFinite(asal.y) ? asal.y : 0.1;
  const kotakDekat = [];
  const winMinX = sx - half - 3, winMaxX = sx + half + 3;
  const winMinZ = sz - half - 3, winMaxZ = sz + half + 3;
  for (let i = 0; i < kotakSemua.length; i++) {
    const b = kotakSemua[i];
    if (!b || b.aktif === false) continue;
    if (b.yMax <= yRef + 0.20 || b.yMin >= yRef + 1.55) continue;
    if (b.x + b.w * 0.5 < winMinX || b.x - b.w * 0.5 > winMaxX) continue;
    if (b.z + b.d * 0.5 < winMinZ || b.z - b.d * 0.5 > winMaxZ) continue;
    kotakDekat.push(b);
  }
  const bebasCache = new Map();
  const bebas = (ix, iz, kc) => {
    if (ix === 0 && iz === 0) return true;
    if (bebasCache.has(kc)) return bebasCache.get(kc);
    const wx = sx + ix * step, wz = sz + iz * step;
    let ok = true;
    if (typeof konteks.pijakanDasar === 'function' && !konteks.bisaBerenang) {
      const pj = konteks.pijakanDasar(wx, wz);
      if (pj === null || pj === undefined) ok = false;
      else if (typeof ATURAN_PHYSICS !== 'undefined' && pj < (ATURAN_PHYSICS.air ? ATURAN_PHYSICS.air.mukaAir : -1.2) + 0.1) ok = false;
    }
    if (ok) {
      for (let i = 0; i < kotakDekat.length; i++) {
        const b = kotakDekat[i];
        if (Math.abs(wx - b.x) < b.w * 0.5 + 0.38 && Math.abs(wz - b.z) < b.d * 0.5 + 0.38) {
          ok = false;
          break;
        }
      }
    }
    bebasCache.set(kc, ok);
    return ok;
  };

  const kunci = (ix, iz) => `${ix}:${iz}`;
  const open = [{ ix: 0, iz: 0, g: 0, f: Math.hypot(gx, gz) }];
  const gScore = new Map([[kunci(0, 0), 0]]);
  const closed = new Set();
  const came = new Map();
  const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  let terbaik = open[0], hTerbaik = Math.hypot(gx, gz);
  let iter = 0;
  const maxSpan = Math.floor(half / step);

  while (open.length && iter++ < 320) {
    let minI = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[minI].f) minI = i;
    const cur = open.splice(minI, 1)[0];
    const ck = kunci(cur.ix, cur.iz);
    if (closed.has(ck)) continue;
    closed.add(ck);
    const hCur = Math.hypot(gx - cur.ix, gz - cur.iz);
    if (hCur < hTerbaik) { hTerbaik = hCur; terbaik = cur; }
    if (hCur <= 1.1) { terbaik = cur; break; }

    for (const [dx, dz] of dirs) {
      const nix = cur.ix + dx, niz = cur.iz + dz;
      if (Math.abs(nix) > maxSpan || Math.abs(niz) > maxSpan) continue;
      const kc = kunci(nix, niz);
      if (closed.has(kc) || !bebas(nix, niz, kc)) continue;
      const ng = cur.g + (dx && dz ? 1.414 : 1);
      if (ng < (gScore.get(kc) ?? Infinity)) {
        gScore.set(kc, ng);
        came.set(kc, cur);
        open.push({ ix: nix, iz: niz, g: ng, f: ng + Math.hypot(gx - nix, gz - niz) });
      }
    }
  }

  const hasil = [];
  let c = terbaik;
  let pengaman = 0;
  while (c && (c.ix !== 0 || c.iz !== 0) && pengaman++ < 120) {
    hasil.push({ x: sx + c.ix * step, z: sz + c.iz * step });
    c = came.get(kunci(c.ix, c.iz));
  }
  hasil.reverse();
  if (hasil.length) return hasil;
  return null;
}

// Langkah navigasi 3D anti-stuck & sadar kolisi untuk semua karakter (NPC AI maupun korban sembuh_pulang)
function navigasiLangkahAI(karakter, tujuan, dt = 0.016, opsi = {}) {
  if (!karakter || !karakter.position || !tujuan) return { sampai: true, menungguPintu: false, bergerak: false };
  const langkah = Math.max(0.001, Math.min(0.1, dt || 0.016));
  const pd = _posDuniaAI(karakter);
  const mukaAirAwal = (typeof MUKA_AIR !== 'undefined') ? MUKA_AIR : -0.6;
  const pAwal = typeof opsi.pijakanDasar === 'function' ? opsi.pijakanDasar(pd.x, pd.z) : pd.y;
  const diAirAwal = !!opsi.bisaBerenang && (pAwal === null || pAwal === undefined || pAwal < mukaAirAwal - 0.15);
  const kec = (diAirAwal && opsi.kecepatanBerenang) ? opsi.kecepatanBerenang : (opsi.kecepatan || 3.6);
  const sk = (karakter.scale && typeof karakter.scale.y === 'number') ? karakter.scale.y : 0.72;
  const dx = tujuan.x - pd.x;
  const dz = tujuan.z - pd.z;
  const jarak = Math.hypot(dx, dz);
  if (jarak <= (opsi.radiusSampai || ATURAN_AI.radiusSampaiTitik)) {
    if (opsi.stateNav) opsi.stateNav.waktuStuckTotal = 0;
    return { sampai: true, menungguPintu: false, bergerak: false, sedangBerenang: diAirAwal, x: pd.x, y: pd.y, z: pd.z };
  }

  const stNav = opsi.stateNav || (karakter.userData && (karakter.userData._navAI || (karakter.userData._navAI = { arahHindar: 1, timerDetour: 0, jalurDetour: [], posCheck: null, timerStuck: 0, waktuStuckTotal: 0, lewatiAktorTimer: 0 })));
  if (stNav.timerDetour > 0) stNav.timerDetour = Math.max(0, stNav.timerDetour - langkah);
  if (stNav.lewatiAktorTimer > 0) stNav.lewatiAktorTimer = Math.max(0, stNav.lewatiAktorTimer - langkah);

  let targetAktif = tujuan;
  if (stNav.jalurDetour && stNav.jalurDetour.length) {
    const dtWp = stNav.jalurDetour[0];
    const jarakDetour = Math.hypot(dtWp.x - pd.x, dtWp.z - pd.z);
    if (jarakDetour > ATURAN_AI.jarakAStarLokal + 2) {
      // Detour lama dari lokasi lain / sebelum naik mobil tidak lagi relevan
      stNav.jalurDetour.length = 0;
    } else if (jarakDetour <= 0.65) {
      stNav.jalurDetour.shift();
    }
    if (stNav.jalurDetour.length) targetAktif = stNav.jalurDetour[0];
  }

  // Jika tepat di depan pintu geser otomatis yang masih membuka, tunggu sejenak agar tidak menabrak daun kaca
  if (typeof DAFTAR_PINTU !== 'undefined') {
    for (let i = 0; i < DAFTAR_PINTU.length; i++) {
      const pt = DAFTAR_PINTU[i];
      if (pt.mode !== 'tutup' && pt.progres < 0.65 && Math.hypot(pd.x - pt.xDunia, pd.z - pt.zDunia) < 3.6) {
        const kePintu = Math.hypot(targetAktif.x - pt.xDunia, targetAktif.z - pt.zDunia) < 4.5 || Math.sign(targetAktif.z - pt.zDunia) !== Math.sign(pd.z - pt.zDunia);
        if (kePintu) {
          return { sampai: false, menungguPintu: true, bergerak: false, x: pd.x, y: pd.y, z: pd.z };
        }
      }
    }
  }

  const tdx = targetAktif.x - pd.x;
  const tdz = targetAktif.z - pd.z;
  const tDist = Math.hypot(tdx, tdz) || 1;
  const maju = Math.min(tDist, kec * langkah);
  const sudutDasarMentah = Math.atan2(tdx, tdz);
  const sudutDasar = (!opsi.abaikanHindarHalus && typeof hitungHindarPejalanKakiHalus === 'function' && Array.isArray(opsi.aktor) && opsi.aktor.length)
    ? hitungHindarPejalanKakiHalus(karakter, sudutDasarMentah, langkah, opsi)
    : sudutDasarMentah;

  const cobaArah = (sudut) => {
    const nx = pd.x + Math.sin(sudut) * maju;
    const nz = pd.z + Math.cos(sudut) * maju;
    if (typeof gerakDenganKolisi3D !== 'function' || opsi.kolisi3D === false) {
      const pRaw = typeof opsi.pijakanDasar === 'function' ? opsi.pijakanDasar(nx, nz) : pd.y;
      const diAirTanpaKolisi = !!opsi.bisaBerenang && (pRaw === null || pRaw === undefined || pRaw < mukaAirAwal - 0.15);
      const ny = diAirTanpaKolisi ? (mukaAirAwal - 0.62 * sk) : (pRaw ?? pd.y);
      return { x: nx, z: nz, y: ny, terbentur: false, sedangBerenang: diAirTanpaKolisi, geser: Math.hypot(nx - pd.x, nz - pd.z) };
    }
    const lewatiAktor = stNav.lewatiAktorTimer > 0;
    const r3 = gerakDenganKolisi3D({
      x: pd.x, y: pd.y, z: pd.z, nx, nz, skala: sk,
      pijakanDasar: opsi.pijakanDasar,
      konteks: {
        aktor: lewatiAktor ? [] : opsi.aktor,
        pemain: lewatiAktor ? null : opsi.pemain,
        abaikanAktor: karakter,
        rotY: sudut,
        bisaBerenang: !!opsi.bisaBerenang,
        sendi: karakter.userData && karakter.userData.sendi,
        punyaRansel: karakter.userData ? karakter.userData.punyaRansel !== false : true
      }
    });
    const pRaw = typeof opsi.pijakanDasar === 'function' ? opsi.pijakanDasar(r3.x, r3.z) : r3.lantaiY;
    const mukaAir = (r3.permukaan && Number.isFinite(r3.permukaan.mukaAir)) ? r3.permukaan.mukaAir : mukaAirAwal;
    const diAirDalam = !!opsi.bisaBerenang && !!((r3.permukaan && r3.permukaan.diAirDalam) || pRaw === null || pRaw === undefined || pRaw < mukaAir - 0.15);
    const yHasil = diAirDalam ? (mukaAir - 0.62 * sk) : r3.lantaiY;
    return {
      x: r3.x, z: r3.z, y: yHasil,
      terbentur: !!r3.terbenturDinding,
      sedangBerenang: diAirDalam,
      geser: Math.hypot(r3.x - pd.x, r3.z - pd.z)
    };
  };

  let pilihan = cobaArah(sudutDasar);
  if (pilihan.terbentur || pilihan.geser < maju * 0.45) {
    // Segera hitung rute detour A* lokal 2D bila terhalang objek di depan (tanpa menunggu stuck)
    if (stNav.timerDetour <= 0 && (!stNav.jalurDetour || !stNav.jalurDetour.length)) {
      const jalurLokal = cariJalurAStarLokal(pd, tujuan, {
        aktor: opsi.aktor,
        abaikanAktor: karakter,
        bisaBerenang: !!opsi.bisaBerenang,
        pijakanDasar: opsi.pijakanDasar
      });
      if (jalurLokal && jalurLokal.length) {
        stNav.jalurDetour = jalurLokal;
        stNav.timerDetour = 0.65;
        const tBaru = stNav.jalurDetour[0];
        const sBaru = Math.atan2(tBaru.x - pd.x, tBaru.z - pd.z);
        const altBaru = cobaArah(sBaru);
        if (!altBaru.terbentur && altBaru.geser > pilihan.geser) {
          pilihan = altBaru;
        }
      } else {
        stNav.timerDetour = 0.35;
      }
    }
    if (pilihan.terbentur || pilihan.geser < maju * 0.45) {
      const s = stNav.arahHindar || 1;
      // Sapukan satu sisi terlebih dahulu secara konsisten agar karakter mengitari mobil/objek tanpa berputar-putar
      const daftarSudut = [0.52 * s, 1.05 * s, 1.55 * s, 2.15 * s, -0.52 * s, -1.05 * s, -1.55 * s, -2.15 * s];
      let terbaikAlt = pilihan;
      for (let k = 0; k < daftarSudut.length; k++) {
        const alt = cobaArah(sudutDasar + daftarSudut[k]);
        if (!alt.terbentur && alt.geser > terbaikAlt.geser + 0.01) {
          terbaikAlt = alt;
          if (k >= 4) stNav.arahHindar = -s;
          break;
        }
        if (alt.geser > terbaikAlt.geser) terbaikAlt = alt;
      }
      pilihan = terbaikAlt;
    }
  }

  // Deteksi anti-stuck berlapis: A* detour -> hindar antrean NPC/pintu -> lewati waypoint buntu agar tidak mematung
  stNav.timerStuck += langkah;
  if (!stNav.posCheck) stNav.posCheck = { x: pd.x, z: pd.z };
  if (stNav.timerStuck >= ATURAN_AI.batasWaktuStuck) {
    const pGerak = Math.hypot(pilihan.x - stNav.posCheck.x, pilihan.z - stNav.posCheck.z);
    if (pGerak < 0.22) {
      stNav.waktuStuckTotal = (stNav.waktuStuckTotal || 0) + stNav.timerStuck;
      if (stNav.waktuStuckTotal >= 1.2) {
        stNav.lewatiAktorTimer = 0.85;
      }
      if (stNav.waktuStuckTotal >= 2.6) {
        stNav.waktuStuckTotal = 0;
        stNav.jalurDetour = [];
        stNav.posCheck = { x: pd.x, z: pd.z };
        stNav.timerStuck = 0;
        return { sampai: true, menungguPintu: false, bergerak: false, dilewatiKarenaMacet: true, x: pd.x, y: pd.y, z: pd.z };
      }
      if (!stNav.jalurDetour || !stNav.jalurDetour.length) {
        const jalurLokal = cariJalurAStarLokal(pd, tujuan, {
          aktor: stNav.lewatiAktorTimer > 0 ? [] : opsi.aktor,
          abaikanAktor: karakter,
          bisaBerenang: !!opsi.bisaBerenang,
          pijakanDasar: opsi.pijakanDasar
        });
        if (jalurLokal && jalurLokal.length) {
          stNav.jalurDetour = jalurLokal;
        } else {
          stNav.arahHindar = -(stNav.arahHindar || 1);
        }
      }
    } else {
      stNav.waktuStuckTotal = 0;
    }
    stNav.posCheck = { x: pd.x, z: pd.z };
    stNav.timerStuck = 0;
  }

  const hadapAktual = Math.hypot(pilihan.x - pd.x, pilihan.z - pd.z) > 0.002
    ? Math.atan2(pilihan.x - pd.x, pilihan.z - pd.z)
    : sudutDasar;

  if (typeof _aturPosisiDuniaAktor === 'function') {
    _aturPosisiDuniaAktor(karakter, pilihan.x, pilihan.y, pilihan.z, hadapAktual);
  } else {
    karakter.position.set(pilihan.x, pilihan.y, pilihan.z);
    if (karakter.rotation) karakter.rotation.y = hadapAktual;
  }
  return { sampai: false, menungguPintu: false, bergerak: true, sedangBerenang: !!pilihan.sedangBerenang, x: pilihan.x, y: pilihan.y, z: pilihan.z, rotY: hadapAktual };
}

function daftarkanNPCAI(karakter, opsi = {}) {
  if (!karakter) return null;
  const sudah = DAFTAR_NPC_AI.find(n => n.karakter === karakter);
  if (sudah) return sudah;
  const jadwal = Array.isArray(opsi.jadwal) && opsi.jadwal.length
    ? opsi.jadwal
    : ['supermarket', 'perumahan', 'pasar', 'barbershop', 'warung'];
  const entri = {
    id: opsi.id || `npc_ai_${DAFTAR_NPC_AI.length + 1}`,
    nama: opsi.nama || (karakter.userData && karakter.userData.nama) || 'Warga',
    karakter,
    jadwal,
    indeksJadwal: opsi.indeksAwal || 0,
    indeksAktivitas: opsi.indeksAktivitas || 0,
    kecepatan: opsi.kecepatan || (ATURAN_AI.kecepatanJalanMin + (DAFTAR_NPC_AI.length % 3) * 0.35),
    rute: [],
    indeksRute: 0,
    timerDiam: opsi.timerAwal !== undefined ? opsi.timerAwal : 0.4,
    sedangBerjalan: false,
    statusSebelumnya: 'sehat',
    kegiatanSaatIni: opsi.kegiatan || 'Berjalan di kota',
    navState: { arahHindar: 1, timerDetour: 0, jalurDetour: [], posCheck: null, timerStuck: 0 }
  };
  if (karakter.userData) {
    karakter.userData.aiWarga = entri;
  }
  DAFTAR_NPC_AI.push(entri);
  return entri;
}

// Bangun beberapa Warga Kota aktif dengan rutinitas harian (Perumahan, Supermarket, Pasar, Warung, Barbershop)
function inisialisasiWargaKotaAI(THREE, grupDunia, daftarAktor) {
  if (typeof buatKarakter !== 'function' || typeof DAFTAR_TOKOH === 'undefined') return [];
  const skDef = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(0.96) : 0.72;
  const profilWarga = [
    {
      tokoh: 'Ibu', nama: 'Warga Perumahan', x: -43.0, y: 0.1, z: -77.2, rotY: 0,
      jadwal: ['pasar', 'supermarket', 'perumahan', 'warung'], timerAwal: 0.3
    },
    {
      tokoh: 'Mahasiswi', nama: 'Warga Kampus', x: 40.0, y: 0.1, z: -20.5, rotY: Math.PI,
      jadwal: ['supermarket', 'pusatKota', 'barbershop', 'perumahan', 'pasar'], timerAwal: 0.5
    },
    {
      tokoh: 'Kakek', nama: 'Warga Senior', x: -50.0, y: 0.1, z: -26.5, rotY: 0,
      jadwal: ['masjid', 'perumahan', 'pasar', 'warung', 'supermarket'], timerAwal: 0.7, kecepatan: 2.7
    },
    {
      tokoh: 'Pedagang', nama: 'Warga Kota', x: 130.0, y: 0.1, z: -18.5, rotY: Math.PI,
      jadwal: ['supermarket', 'pasar', 'perumahan', 'barbershop'], timerAwal: 0.2
    },
    {
      tokoh: 'Nenek', nama: 'Warga Lansia', x: -57.0, y: 0.1, z: -77.2, rotY: 0,
      jadwal: ['tamanBermain', 'pasar', 'masjid', 'supermarket', 'warung', 'perumahan'], timerAwal: 0.6, kecepatan: 2.5
    },
    {
      tokoh: 'Pemuda', nama: 'Warga Olahragawan', x: -30.0, y: 0.1, z: -168.0, rotY: 0,
      jadwal: ['lapangan', 'warung', 'pusatKota', 'supermarket', 'pasar', 'perumahan'], timerAwal: 0.4, kecepatan: 3.9
    },
    {
      tokoh: 'Anak', nama: 'Anak Ceria', x: -108.0, y: 0.1, z: -124.5, rotY: 0,
      jadwal: ['tamanBermain', 'lapangan', 'warung', 'pasar', 'supermarket', 'perumahan'], timerAwal: 0.8, kecepatan: 3.7
    }
  ];

  const hasil = [];
  for (let i = 0; i < profilWarga.length; i++) {
    const p = profilWarga[i];
    const dt = DAFTAR_TOKOH.find(tk => tk.nama === p.tokoh) || DAFTAR_TOKOH[0];
    if (!dt) continue;
    const kar = buatKarakter(THREE, { ...dt, nama: dt.nama, lambai: false });
    const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 0.96) : skDef;
    kar.scale.setScalar(sk);
    kar.position.set(p.x, p.y, p.z);
    kar.rotation.y = p.rotY;
    kar.userData.peranWargaAI = true;
    kar.userData.nama = dt.nama;
    if (grupDunia && typeof grupDunia.add === 'function') grupDunia.add(kar);
    if (typeof daftarAktor === 'function') daftarAktor(kar);
    const entri = daftarkanNPCAI(kar, {
      id: `warga_kota_${i + 1}`,
      nama: dt.nama,
      jadwal: p.jadwal,
      indeksAwal: 0,
      timerAwal: p.timerAwal,
      kecepatan: p.kecepatan
    });
    if (entri) entri._THREE = THREE;
    hasil.push(entri);
  }
  return hasil;
}

function perbaruiSemuaAI(dt = 0.016, opsi = {}) {
  const langkah = Math.max(0.001, Math.min(0.1, dt || 0.016));
  const waktu = opsi.waktu || 0;
  // Global Mourning Constraint: saat ada warga tewas & prosesi pemakaman berlangsung,
  // TIDAK ADA NPC yang menjalankan aktivitas rutin — semua fokus ke prosesi pemakaman!
  if (typeof apakahAktivitasNPCDipauseDuka === 'function' && apakahAktivitasNPCDipauseDuka()) {
    for (let i = 0; i < DAFTAR_NPC_AI.length; i++) {
      const n = DAFTAR_NPC_AI[i];
      if (!n) continue;
      n.sedangBerjalan = false;
      n.sedangBeraktivitas = true;
      n.kegiatanSaatIni = `Melayat pemakaman (${typeof SISTEM_PEMAKAMAN !== 'undefined' ? SISTEM_PEMAKAMAN.labelFase : 'duka'})`;
    }
    // Aparat keamanan & lalu lintas (Polisi jika ada misi aktif, Hansip, & Polantas) tetap menjaga keamanan;
    // seluruh warga NPC & agresi baru Penjahat tetap di-PAUSE penuh selama prosesi pemakaman.
    const adaPenangkapanAktif = DAFTAR_UNIT_POLISI_AI.some(up => up && up.fasePol && up.fasePol !== 'siaga');
    if (adaPenangkapanAktif && typeof _perbaruiPolisiDanPenjahatAI === 'function') {
      _perbaruiPolisiDanPenjahatAI(langkah, opsi);
    }
    if (typeof _perbaruiHansipAI === 'function') {
      _perbaruiHansipAI(langkah, opsi);
    }
    if (typeof perbaruiSemuaPolisiLaluLintas === 'function') {
      perbaruiSemuaPolisiLaluLintas(langkah, opsi);
    }
    return;
  }
  const waktuHari = opsi.waktuHari || (typeof sistemLighting !== 'undefined' && typeof sistemLighting.ambilWaktu === 'function' ? sistemLighting.ambilWaktu() : 'siang');
  const adalahMalam = typeof apakahWaktuIstirahatWarga === 'function'
    ? apakahWaktuIstirahatWarga(waktuHari)
    : (waktuHari === 'malam' || waktuHari === 'dini_hari');
  const adalahSunset = waktuHari === 'sunset';

  // Perlawanan warga/NPC: jika Penjahat sedang menyerang NPC, korban & max 2 NPC terdekat membantu melawan balik
  const penolongAktifMap = new Map();
  const uPolSerang = DAFTAR_UNIT_POLISI_AI.find(up => up.penjahat && up.faseJah === 'serang') || null;
  let penjahatMenyerang = null;
  let posPenjahatSerang = null;
  let stJahSerang = null;
  if (uPolSerang && uPolSerang.penjahat && uPolSerang.penjahat.position) {
    penjahatMenyerang = uPolSerang.penjahat;
    posPenjahatSerang = _posDuniaAI(penjahatMenyerang);
    if (typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined') {
      stJahSerang = DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === penjahatMenyerang) || null;
    }
    const jahAktifTempur = !stJahSerang || (stJahSerang.status !== 'pingsan' && stJahSerang.status !== 'tewas' && stJahSerang.status !== 'ditangani_medis' && stJahSerang.status !== 'sembuh_pulang');
    if (jahAktifTempur) {
      const kandidat = [];
      const radiusBantu = (typeof ATURAN_SKENARIO !== 'undefined' && ATURAN_SKENARIO.keamanan && ATURAN_SKENARIO.keamanan.jarakBantuNPCMaks) || 16.0;
      const maksPenolong = (typeof ATURAN_SKENARIO !== 'undefined' && ATURAN_SKENARIO.keamanan && ATURAN_SKENARIO.keamanan.maksPenolongNPC) || 2;
      for (let i = 0; i < DAFTAR_NPC_AI.length; i++) {
        const npcK = DAFTAR_NPC_AI[i];
        const kk = npcK.karakter;
        if (!kk || !kk.position || kk === penjahatMenyerang) continue;
        if (apakahAktorBertugasPolisi(kk) || apakahAktorBertugasHansip(kk)) continue;
        if (typeof apakahAktorBertugasMedis === 'function' && apakahAktorBertugasMedis(kk)) continue;
        let stK = null;
        if (typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined') {
          stK = DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === kk) || null;
        }
        if (stK && stK.status !== 'sehat') continue;
        const pk = _posDuniaAI(kk);
        const jK = Math.hypot(pk.x - posPenjahatSerang.x, pk.z - posPenjahatSerang.z);
        if (kk === uPolSerang.targetKorban || jK <= radiusBantu) {
          kandidat.push({ npc: npcK, jarak: jK, adalahKorban: kk === uPolSerang.targetKorban });
        }
      }
      kandidat.sort((a, b) => (a.adalahKorban === b.adalahKorban ? a.jarak - b.jarak : (a.adalahKorban ? -1 : 1)));
      const batasTotal = Math.max(1, maksPenolong + 1);
      for (let k = 0; k < Math.min(kandidat.length, batasTotal); k++) {
        penolongAktifMap.set(kandidat[k].npc.karakter, true);
      }
    }
  }

  // Bangun indeks cepat Map pertarungan & zona kebakaran SEKALI per frame (bukan N kali di dalam loop NPC!)
  const petaTargetPertarungan = new Map();
  if (typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined') {
    for (let t = 0; t < DAFTAR_TARGET_PERTARUNGAN.length; t++) {
      const it = DAFTAR_TARGET_PERTARUNGAN[t];
      if (it && it.karakter) petaTargetPertarungan.set(it.karakter, it);
    }
  }
  const daftarZonaApiFrame = typeof ambilZonaTerlarangKebakaran === 'function' ? ambilZonaTerlarangKebakaran() : [];
  const barberSibukFrame = typeof ambilStasiunBarberSibuk === 'function' ? ambilStasiunBarberSibuk() : null;
  const posFokusAI = (opsi.pemain && opsi.pemain.position && Number.isFinite(opsi.pemain.position.x))
    ? opsi.pemain.position
    : null;
  const hematMobAI = typeof ATURAN_LOD !== 'undefined' && ATURAN_LOD.presetAktif === 'performa';
  const rDekatAISq = (hematMobAI ? 42 : 62) * (hematMobAI ? 42 : 62);
  const rSedangAISq = (hematMobAI ? 90 : 125) * (hematMobAI ? 90 : 125);

  for (let i = 0; i < DAFTAR_NPC_AI.length; i++) {
    const npc = DAFTAR_NPC_AI[i];
    const kar = npc.karakter;
    if (!kar || !kar.position || typeof kar.position.x !== 'number') continue;

    // Jika sedang diserang/flinch/terjatuh/pingsan/tewas/ditangani medis/sembuh_pulang -> serahkan kendali ke sistem pertarungan & medis
    const targetInfo = petaTargetPertarungan.get(kar) || null;
    if (targetInfo && (targetInfo.status !== 'sehat' || targetInfo.timerFlinch > 0)) {
      npc.sedangBerjalan = false;
      npc.statusSebelumnya = targetInfo.status;
      continue;
    }
    // Jika baru saja pulih dari jatuh/evakuasi RS, hitung ulang rute AI dari posisi terbaru!
    if (npc.statusSebelumnya && npc.statusSebelumnya !== 'sehat') {
      npc.rute = [];
      npc.indeksRute = 0;
      npc.navState.jalurDetour = [];
      npc.statusSebelumnya = 'sehat';
    }
    // Jika sedang membantu melawan / membela diri dari serangan Penjahat
    if (penolongAktifMap.has(kar) && penjahatMenyerang && posPenjahatSerang) {
      npc.membantuLawanPenjahat = true;
      npc.menujuIstirahatMalam = false;
      npc.sedangIstirahatMalam = false;
      const posN = _posDuniaAI(kar);
      const jKeJah = Math.hypot(posPenjahatSerang.x - posN.x, posPenjahatSerang.z - posN.z);
      if (jKeJah > 1.95) {
        const hLawan = navigasiLangkahAI(kar, posPenjahatSerang, langkah, {
          kecepatan: 6.2, kecepatanBerenang: 4.8, bisaBerenang: true,
          pijakanDasar: opsi.pijakanDasar, aktor: opsi.aktor, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: npc.navState, radiusSampai: 1.55
        });
        npc.sedangBerjalan = true;
        npc.kegiatanSaatIni = 'Membantu melawan Penjahat';
        if (typeof animasikan === 'function') animasikan(kar, hLawan.sedangBerenang ? 'berenang' : (hLawan.menungguPintu ? 'diam' : 'lari'), waktu, langkah);
      } else {
        const hadapJ = Math.atan2(posPenjahatSerang.x - posN.x, posPenjahatSerang.z - posN.z);
        _aturAktorPosisiAI(kar, posN.x, posN.y, posN.z, hadapJ);
        npc.sedangBerjalan = false;
        npc.kegiatanSaatIni = 'Melawan Penjahat bersama warga';
        npc.timerSerangBalik = (npc.timerSerangBalik || 0) + langkah;
        npc.idxSerangBalik = npc.idxSerangBalik || 0;
        const urutanBela = ['pukul_kanan', 'pukul_kiri', 'tendang'];
        const aksiBela = urutanBela[npc.idxSerangBalik % urutanBela.length];
        if (typeof animasikan === 'function') animasikan(kar, aksiBela, Math.min(1, npc.timerSerangBalik / 0.44), langkah);
        if (npc.timerSerangBalik >= 0.44) {
          npc.timerSerangBalik = 0;
          npc.idxSerangBalik += 1;
          if (typeof terapkanSeranganNPC === 'function') {
            uPolSerang.jumlahHitWarga = (uPolSerang.jumlahHitWarga || 0) + 1;
            const bolehKalahkanJah = !!uPolSerang.penjahatAkanKalahKaliIni || (stJahSerang && stJahSerang.hp <= 65);
            const siapKO = bolehKalahkanJah && uPolSerang.jumlahHitWarga >= 4;
            const tewasKO = siapKO && ((uPolSerang.jumlahBentrok || 0) % 6 === 0);
            if (bolehKalahkanJah || !stJahSerang || stJahSerang.hp > 72) {
              terapkanSeranganNPC(kar, penjahatMenyerang, aksiBela, {
                paksaPingsan: siapKO && !tewasKO,
                paksaTewas: siapKO && tewasKO
              });
            }
          }
        }
      }
      continue;
    } else if (npc.membantuLawanPenjahat) {
      npc.membantuLawanPenjahat = false;
      npc.timerSerangBalik = 0;
      npc.rute = [];
      npc.indeksRute = 0;
      _resetNavState(npc.navState);
    }
    // Jika sedang duduk di barbershop / tempat duduk, lewati gerak AI
    if (barberSibukFrame && (barberSibukFrame.pelanggan === kar || barberSibukFrame.tukangCukur === kar)) {
      npc.sedangBerjalan = false;
      continue;
    }

    // Distance-tiered AI throttling untuk warga jauh dari pemain (hemat 70-85% CPU di smartphone tanpa mengubah simulasi dekat!)
    let langkahNpc = langkah;
    const adaApiAktif = daftarZonaApiFrame.length > 0;
    if (posFokusAI && !adaApiAktif && !npc.menjauhDariKebakaran) {
      const pN = _posDuniaAI(kar);
      const dSqF = (pN.x - posFokusAI.x) * (pN.x - posFokusAI.x) + (pN.z - posFokusAI.z) * (pN.z - posFokusAI.z);
      if (dSqF > rDekatAISq) {
        const skip = dSqF > rSedangAISq ? (hematMobAI ? 8 : 5) : (hematMobAI ? 4 : 3);
        npc._akumDtAI = (npc._akumDtAI || 0) + langkah;
        npc._tickAI = ((npc._tickAI || i) + 1) % skip;
        if (npc._tickAI !== 0) continue;
        langkahNpc = Math.min(0.1, npc._akumDtAI);
        npc._akumDtAI = 0;
      } else if (npc._akumDtAI) {
        langkahNpc = Math.min(0.1, langkah + npc._akumDtAI);
        npc._akumDtAI = 0;
      }
    }

    // LARANGAN KERAS AREA KEBAKARAN & RENOVASI:
    // Semua NPC dilarang masuk/bertahan di bangunan yang sedang terbakar, hangus, atau direnovasi!
    const daftarZonaApi = daftarZonaApiFrame;
    if (daftarZonaApi.length > 0) {
      const posN = _posDuniaAI(kar);
      const zonaBahaya = typeof apakahTitikDiAreaKebakaran === 'function' ? apakahTitikDiAreaKebakaran(posN.x, posN.z, 0) : null;
      if (zonaBahaya) {
        npc.sedangBeraktivitas = false;
        npc.sedangIstirahatMalam = false;
        npc.timerDiam = 0;
        npc.menjauhDariKebakaran = true;
        npc.kegiatanSaatIni = `Menjauh dari area kebakaran ${zonaBahaya.nama}`;
        // Jika berada di dalam ruangan/bangunan (termasuk Warung/Pasar yang berdinding belakang), keluar lewat sisi pintu depan (+Z) dulu!
        const zDalam = temukanZonaBangunanDi(posN.x, posN.z);
        let targetLari = null;
        if (zDalam && zDalam.pintuDepan && posN.z < zDalam.pintuDepan.z + 0.5) {
          targetLari = { x: zDalam.pintuDepan.x, z: zDalam.pintuDepan.z + 3.2 };
        } else {
          const dxK = posN.x - zonaBahaya.x;
          const dzK = posN.z - zonaBahaya.z;
          const distK = Math.hypot(dxK, dzK);
          const jarakAman = zonaBahaya.radiusLarang + 4.2;
          if (distK > 0.6) {
            targetLari = {
              x: zonaBahaya.x + (dxK / distK) * jarakAman,
              z: zonaBahaya.z + (dzK / distK) * jarakAman
            };
          } else {
            const sisiX = (i % 2 === 0 ? 1 : -1) * Math.max(6.5, zonaBahaya.radius * 0.75);
            targetLari = { x: zonaBahaya.x + sisiX, z: zonaBahaya.z + jarakAman };
          }
        }
        const hEvak = navigasiLangkahAI(kar, targetLari, langkah, {
          kecepatan: 5.4,
          pijakanDasar: opsi.pijakanDasar,
          aktor: opsi.aktor,
          pemain: opsi.pemain,
          kolisi3D: opsi.kolisi3D,
          stateNav: npc.navState,
          radiusSampai: 0.75
        });
        npc.sedangBerjalan = true;
        kar.userData._gerakAktif = 'lari';
        if (typeof animasikan === 'function') animasikan(kar, hEvak.menungguPintu ? 'diam' : 'lari', waktu * 1.2 + i * 0.3, langkah);
        if (typeof perbaruiFaceRig === 'function' && kar.userData && kar.userData.wajah && (!targetInfo || (!targetInfo.memar && targetInfo.status === 'sehat'))) {
          perbaruiFaceRig(kar, { mimik: 'panik', kedipAuto: true }, waktu);
        }
        continue;
      } else if (npc.menjauhDariKebakaran) {
        npc.menjauhDariKebakaran = false;
        const idAmanBaru = _pilihZonaAmanDariKebakaran(npc.jadwal, npc.indeksJadwal);
        npc.tujuanAktif = idAmanBaru;
        npc.rute = buatRuteAI(posN, idAmanBaru, npc.indeksAktivitas);
        npc.indeksRute = 0;
        _resetNavState(npc.navState);
        npc.kegiatanSaatIni = `Menghindari kebakaran menuju ${idAmanBaru}`;
      } else {
        const ujungRute = npc.rute && npc.rute.length ? npc.rute[npc.rute.length - 1] : null;
        const wpKini = npc.rute && npc.indeksRute < npc.rute.length ? npc.rute[npc.indeksRute] : null;
        const tujuanTerlarang = _apakahZonaTerlarangApiAI(npc.tujuanAktif)
          || (ujungRute && typeof apakahTitikDiAreaKebakaran === 'function' && apakahTitikDiAreaKebakaran(ujungRute.x, ujungRute.z, -0.5))
          || (wpKini && typeof apakahTitikDiAreaKebakaran === 'function' && apakahTitikDiAreaKebakaran(wpKini.x, wpKini.z, -0.5));
        if (tujuanTerlarang) {
          npc.sedangBeraktivitas = false;
          npc.timerDiam = 0;
          const idAmanBaru = _pilihZonaAmanDariKebakaran(npc.jadwal, npc.indeksJadwal + 1);
          npc.tujuanAktif = idAmanBaru;
          npc.rute = buatRuteAI(posN, idAmanBaru, npc.indeksAktivitas);
          npc.indeksRute = 0;
          _resetNavState(npc.navState);
          npc.kegiatanSaatIni = `Dialihkan dari area kebakaran menuju ${idAmanBaru}`;
        }
      }
    } else if (npc.menjauhDariKebakaran) {
      npc.menjauhDariKebakaran = false;
    }

    // Aturan siang vs malam: malam hari NPC pulang ke Perumahan dan beristirahat; siang/pagi/sore selalu aktif berkeliling!
    if (adalahMalam) {
      if (npc.sedangIstirahatMalam) {
        npc.sedangBerjalan = false;
        npc.kegiatanSaatIni = 'Beristirahat malam di Perumahan';
        if (typeof animasikan === 'function') animasikan(kar, 'duduk_santai', waktu + i * 0.3, langkah);
        if (typeof perbaruiFaceRig === 'function' && kar.userData && kar.userData.wajah && (!targetInfo || (!targetInfo.memar && targetInfo.status === 'sehat'))) {
          perbaruiFaceRig(kar, { mimik: 'tidur', kedipAuto: false }, waktu);
        }
        continue;
      }
      if (!npc.menujuIstirahatMalam) {
        const posSekarang = _posDuniaAI(kar);
        npc.rute = buatRuteAI(posSekarang, 'perumahan', i);
        npc.indeksRute = 0;
        npc.menujuIstirahatMalam = true;
        _resetNavState(npc.navState);
        npc.kegiatanSaatIni = 'Pulang ke Perumahan untuk istirahat malam';
      }
    } else if (npc.sedangIstirahatMalam || npc.menujuIstirahatMalam) {
      npc.sedangIstirahatMalam = false;
      npc.menujuIstirahatMalam = false;
      npc.rute = [];
      npc.indeksRute = 0;
      npc.timerDiam = 0.05;
      _resetNavState(npc.navState);
      if (typeof perbaruiFaceRig === 'function' && kar.userData && kar.userData.wajah && (!targetInfo || (!targetInfo.memar && targetInfo.status === 'sehat'))) {
        perbaruiFaceRig(kar, { mimik: 'netral', kedipAuto: true }, waktu);
      }
    }

    // Jika tidak punya rute aktif: jalankan aktivitas tujuan kontekstual (4.2-7.4d) lalu lanjut ke tujuan berikutnya!
    if (!npc.rute.length || npc.indeksRute >= npc.rute.length) {
      npc.sedangBerjalan = false;
      npc.timerDiam -= langkahNpc;
      const gerakAkt = npc.sedangBeraktivitas && npc.animasiTujuan
        ? npc.animasiTujuan
        : 'diam';
      kar.userData._gerakAktif = gerakAkt;
      if (kar.visible !== false && typeof animasikan === 'function') animasikan(kar, gerakAkt, waktu + i * 0.4, langkahNpc);
      if (npc.timerDiam <= 0) {
        npc.sedangBeraktivitas = false;
        npc.animasiTujuan = null;
        let idTujuan = (adalahMalam || adalahSunset) ? 'perumahan' : npc.jadwal[npc.indeksJadwal % npc.jadwal.length];
        if (!adalahMalam && !adalahSunset) npc.indeksJadwal = (npc.indeksJadwal + 1) % npc.jadwal.length;
        // Patuhi constraint jam operasional 7 fase waktu (mis. sekolah/kantor tutup saat sunrise/sunset/malam)
        if (!adalahMalam && typeof cekConstraintWaktuAktivitas === 'function' && !cekConstraintWaktuAktivitas(idTujuan, waktuHari).diizinkan) {
          const kandidatBuka = npc.jadwal.find(jId => cekConstraintWaktuAktivitas(jId, waktuHari).diizinkan && !_apakahZonaTerlarangApiAI(jId));
          idTujuan = kandidatBuka || 'perumahan';
        }
        if (_apakahZonaTerlarangApiAI(idTujuan)) {
          idTujuan = _pilihZonaAmanDariKebakaran(npc.jadwal, npc.indeksJadwal);
        }
        npc.tujuanAktif = idTujuan;
        npc.indeksAktivitas += 1;
        const posSekarang = _posDuniaAI(kar);
        npc.rute = buatRuteAI(posSekarang, idTujuan, adalahMalam ? i : npc.indeksAktivitas);
        npc.indeksRute = 0;
        _resetNavState(npc.navState);
        npc.navState.posCheck = { x: posSekarang.x, z: posSekarang.z };
        const akhir = npc.rute[npc.rute.length - 1];
        npc.kegiatanSaatIni = (akhir && akhir.kegiatan) ? akhir.kegiatan : `Menuju ${idTujuan}`;
      }
      continue;
    }

    const wp = npc.rute[npc.indeksRute];
    const hsl = navigasiLangkahAI(kar, wp, langkahNpc, {
      kecepatan: npc.kecepatan,
      pijakanDasar: opsi.pijakanDasar,
      aktor: opsi.aktor,
      pemain: opsi.pemain,
      kolisi3D: opsi.kolisi3D,
      stateNav: npc.navState
    });

    if (hsl.sampai) {
      npc.indeksRute += 1;
      if (npc.indeksRute >= npc.rute.length) {
        npc.sedangBerjalan = false;
        if (kar.rotation && wp.rotY !== null && wp.rotY !== undefined) kar.rotation.y = wp.rotY;
        if (adalahMalam && npc.menujuIstirahatMalam) {
          npc.sedangIstirahatMalam = true;
          npc.sedangBeraktivitas = false;
          kar.userData._gerakAktif = 'duduk_santai';
          if (typeof aturTasBelanjaNPC === 'function') aturTasBelanjaNPC(kar, npc._THREE, false);
          if (typeof animasikan === 'function') animasikan(kar, 'duduk_santai', waktu, langkah);
        } else {
          // Pilih animasi aktivitas kontekstual sesuai lokasi tujuan & cuaca
          const tuj = npc.tujuanAktif || '';
          const keg = String((wp && wp.kegiatan) || npc.kegiatanSaatIni || '').toLowerCase();
          const cuacaAI = opsi.cuaca || 'cerah';
          const namaNpc = String(npc.nama || (kar.userData && kar.userData.nama) || '');
          let gerakTujuan = (wp && wp.animasi) || 'ngobrol_santai';
          if (tuj === 'pasar' || keg.includes('pasar')) {
            gerakTujuan = 'belanja_tawar';
            if (typeof aturTasBelanjaNPC === 'function') aturTasBelanjaNPC(kar, npc._THREE, true);
          } else if (tuj === 'supermarket' || keg.includes('supermarket')) {
            gerakTujuan = keg.includes('kasir') ? 'bayar_kasir' : 'pilih_barang_rak';
            if (typeof aturTasBelanjaNPC === 'function') aturTasBelanjaNPC(kar, npc._THREE, true);
          } else if (tuj === 'warung' || keg.includes('warung')) {
            gerakTujuan = (i + npc.indeksAktivitas) % 2 === 0 ? 'duduk_ngopi' : 'ngobrol_santai';
          } else if (tuj === 'barbershop' || keg.includes('barbershop')) {
            gerakTujuan = (i % 2 === 0) ? 'smartphone' : 'ngobrol_santai';
          } else if (tuj === 'pusatKota') {
            gerakTujuan = (i % 2 === 0) ? 'menelepon' : 'smartphone';
          } else if (tuj === 'masjid') {
            gerakTujuan = (i % 2 === 0) ? 'dzikir_duduk' : 'ziarah_doa';
          } else if (tuj === 'tamanBermain') {
            gerakTujuan = namaNpc === 'Anak' ? 'bermain_taman' : (cuacaAI === 'hujan' ? 'lindungi_hujan' : 'ngobrol_santai');
          } else if (tuj === 'lapangan') {
            gerakTujuan = cuacaAI === 'hujan' ? 'lindungi_hujan' : ((i + npc.indeksAktivitas) % 2 === 0 ? 'senam_peregangan' : 'olahraga_jogging');
          } else if (tuj === 'perumahan') {
            gerakTujuan = (i % 2 === 0) ? 'smartphone' : 'ngobrol_santai';
            if (typeof aturTasBelanjaNPC === 'function') aturTasBelanjaNPC(kar, npc._THREE, false);
          }
          const dMin = ATURAN_AI.durasiAktivitasTujuanMin || 4.2;
          const dMaks = ATURAN_AI.durasiAktivitasTujuanMaks || 7.4;
          npc.timerDiam = dMin + (((i * 1.13 + npc.indeksAktivitas * 0.71) % 1) * (dMaks - dMin));
          npc.sedangBeraktivitas = true;
          npc.animasiTujuan = gerakTujuan;
          kar.userData._gerakAktif = gerakTujuan;
          if (typeof animasikan === 'function') animasikan(kar, gerakTujuan, waktu, langkah);
        }
      }
    } else if (hsl.menungguPintu) {
      npc.sedangBerjalan = false;
      kar.userData._gerakAktif = 'diam';
      if (kar.visible !== false && typeof animasikan === 'function') animasikan(kar, 'diam', waktu, langkahNpc);
    } else {
      npc.sedangBerjalan = true;
      npc.sedangBeraktivitas = false;
      kar.userData._gerakAktif = 'jalan';
      if (kar.visible !== false && typeof animasikan === 'function') animasikan(kar, 'jalan', waktu * 1.1 + i * 0.5, langkahNpc);
    }
  }

  _perbaruiPolisiDanPenjahatAI(langkah, opsi);
  perbaruiSemuaAI._akumSk = (perbaruiSemuaAI._akumSk || 99) + langkah;
  if (perbaruiSemuaAI._akumSk >= 0.25 && typeof evaluasiSkenarioDunia === 'function') {
    perbaruiSemuaAI._akumSk = 0;
    evaluasiSkenarioDunia({
      waktuHari,
      daftarPolisi: DAFTAR_UNIT_POLISI_AI,
      adaKendaraanCurian: !!_cariKendaraanCurianTerbengkalai(opsi)
    });
  }
  _perbaruiHansipAI(langkah, opsi);
  if (typeof perbaruiSemuaPolisiLaluLintas === 'function') {
    perbaruiSemuaPolisiLaluLintas(langkah, opsi);
  }
}

// ============================================================================
// AI PENJAHAT GENDUT (GANGGU NPC -> PINGSAN/TEWAS -> KABUR HUTAN) &
// POLISI + MOBIL POLISI (KEJAR HINGGA HUTAN -> BORGOL -> PENJARA 30s/60s)
// ============================================================================

const DAFTAR_UNIT_POLISI_AI = [];

function bersihkanPolisiAI() {
  DAFTAR_UNIT_POLISI_AI.length = 0;
}

function daftarkanUnitPolisiAI(opsi = {}) {
  const unit = {
    id: opsi.id || `polisi_${DAFTAR_UNIT_POLISI_AI.length + 1}`,
    polisi: opsi.polisi || null,
    penjahat: opsi.penjahat || null,
    mobilPolisi: opsi.mobilPolisi || null,
    selPenjara: opsi.selPenjara || null,
    posKantorStandby: opsi.posKantorStandby || { x: 139.2, y: 0.1, z: -183.4, rotY: 0 },
    posPintuPolisi: opsi.posPintuPolisi || { x: 145.0, z: -176.2 },
    posMobilAwal: opsi.posMobilAwal || { x: 151.5, y: 0.1, z: -166.5, rotY: 0 },
    posDepanSel: opsi.posDepanSel || { x: 152.9, y: 0.1, z: -182.2, rotY: Math.PI },
    posSelTahanan: opsi.posSelTahanan || { x: 151.6, y: 0.18, z: -185.0, rotY: 0 },
    posPatroliPenjahatAwal: opsi.posPatroliPenjahatAwal || { x: 64.0, y: 0.1, z: -48.0 },
    // State Penjahat: 'bebas_keluar' | 'patroli' | 'serang' | 'kabur_hutan' | 'sembunyi_hutan' | 'tertangkap' | 'di_mobil' | 'antar_sel' | 'penjara'
    faseJah: opsi.faseJah || 'bebas_keluar',
    // State Polisi: 'siaga' | 'lari_ke_mobil' | 'naik_ke_tkp' | 'kejar_hutan' | 'tangkap_borgol' | 'jemput_tangkapan_hansip' | 'giring_ke_mobil' | 'masukkan_ke_mobil' | 'bawa_ke_kantor' | 'keluar_mobil_kantor' | 'antar_ke_sel'
    fasePol: opsi.fasePol || 'siaga',
    targetKorban: null,
    ruteJah: Array.isArray(opsi.ruteJah) ? opsi.ruteJah : [
      { x: 153.8, z: -185.0 },
      { x: 153.8, z: -180.8 },
      { x: 145.0, z: -179.8 },
      { x: 145.0, z: -176.2 },
      { x: 145.0, z: -171.2 }
    ],
    idxRuteJah: 0,
    rutePol: [],
    idxRutePol: 0,
    jalurMobil: [],
    idxMobil: 0,
    waktuFaseJah: 0,
    waktuFasePol: 0,
    jedaPatroliJah: 2.2,
    indeksSerangJah: 0,
    jumlahKejahatan: 0,
    jumlahBentrok: 0,
    jumlahHitWarga: 0,
    penjahatAkanKalahKaliIni: false,
    ditangkapOleh: null,
    polSedangMenyetirHansip: false,
    tingkatKejahatan: 'pingsan',
    hukumanDetik: 30,
    sisaPenjara: 0,
    lokasiKejadian: null,
    titikParkirTKP: null,
    navJah: { arahHindar: 1, timerDetour: 0, jalurDetour: [], posCheck: null, timerStuck: 0 },
    navPol: { arahHindar: 1, timerDetour: 0, jalurDetour: [], posCheck: null, timerStuck: 0 },
    timerHitungUlang: 0,
    totalPenangkapan: 0,
    mobilSudahDibawaHansip: false,
    cooldownTebarPaku: 58.0,
    timerTebarPaku: 0
  };
  DAFTAR_UNIT_POLISI_AI.push(unit);
  return unit;
}

function apakahAktorBertugasPolisi(aktor) {
  if (!aktor) return false;
  return DAFTAR_UNIT_POLISI_AI.some(u => u.polisi === aktor || u.penjahat === aktor);
}

function ambilInfoPolisiAktif() {
  if (!DAFTAR_UNIT_POLISI_AI.length) return null;
  const u = DAFTAR_UNIT_POLISI_AI[0];
  return {
    fasePol: u.fasePol,
    faseJah: u.faseJah,
    statusTugas: u.statusTugasPol || (u.polDijedaMedis ? 'pause_menunggu_medis' : 'aktif'),
    polDijedaMedis: !!u.polDijedaMedis,
    tingkatKejahatan: u.tingkatKejahatan,
    hukumanDetik: u.hukumanDetik,
    sisaPenjara: Math.max(0, u.sisaPenjara || 0),
    totalPenangkapan: u.totalPenangkapan
  };
}

function _aturAktorPosisiAI(obj, x, y, z, rotY = null) {
  if (!obj || !obj.position) return;
  if (typeof _aturPosisiDuniaAktor === 'function') {
    _aturPosisiDuniaAktor(obj, x, y, z, rotY);
  } else {
    obj.position.set(x, y, z);
    if (rotY !== null && obj.rotation) obj.rotation.y = rotY;
  }
  if (obj.rotation) {
    obj.rotation.x = 0;
    obj.rotation.z = 0;
  }
}

function _duniaDariLokalMobilPolisi(mob, lx, ly, lz, lRotY = 0) {
  const ry = (mob && mob.rotation && mob.rotation.y) || 0;
  const s = Math.sin(ry), c = Math.cos(ry);
  return {
    x: (mob && mob.position ? mob.position.x : 0) + s * lz + c * lx,
    y: (mob && mob.position ? mob.position.y : 0.1) + ly,
    z: (mob && mob.position ? mob.position.z : 0) + c * lz - s * lx,
    rotY: ry + lRotY
  };
}

function _titikParkirPolisiTKP(lokasiKejadian, opsi = {}) {
  const px = lokasiKejadian && Number.isFinite(lokasiKejadian.x) ? lokasiKejadian.x : 105;
  const pz = lokasiKejadian && Number.isFinite(lokasiKejadian.z) ? lokasiKejadian.z : -8;
  let kand = null;
  if (typeof titikTerdekatDiJalan === 'function' && typeof grafJalan === 'function') {
    const gf = grafJalan();
    let best = null;
    for (let i = 0; i < gf.sisi.length; i++) {
      const s = gf.sisi[i];
      if (s.jenis === 'setapak') continue;
      const a = gf.simpul[s.u], b = gf.simpul[s.v];
      const pr = typeof proyeksiSegmen2D === 'function' ? proyeksiSegmen2D(px, pz, a.x, a.z, b.x, b.z) : null;
      if (pr && (!best || pr.jarak < best.jarak)) {
        best = { x: pr.x, z: pr.z, t: pr.t, jarak: pr.jarak, sisi: s, a, b };
      }
    }
    if (!best) {
      const tj = titikTerdekatDiJalan(px, pz, gf);
      if (tj && tj.sisi) best = { x: tj.x, z: tj.z, t: tj.t, jarak: tj.jarak, sisi: tj.sisi, a: gf.simpul[tj.sisi.u], b: gf.simpul[tj.sisi.v] };
    }
    if (best && best.sisi) {
      let ax = best.a.x, az = best.a.z, bx = best.b.x, bz = best.b.z;
      let dx = bx - ax, dz = bz - az;
      const pjg = Math.hypot(dx, dz) || 1;
      dx /= pjg; dz /= pjg;
      // Orientasi konsisten +X (horizontal) / +Z (vertikal) agar bahu +2.85m konsisten di pinggir jalan luar
      let ux = dx, uz = dz;
      if (Math.abs(ux) >= Math.abs(uz)) { if (ux < 0) { ux = -ux; uz = -uz; } }
      else { if (uz < 0) { ux = -ux; uz = -uz; } }
      const nx = Math.abs(ux) >= Math.abs(uz) ? 0 : 1;
      const nz = Math.abs(ux) >= Math.abs(uz) ? 1 : 0;

      // Hindari berhenti tepat di persimpangan simpul jika ruas jalan cukup panjang
      let tAman = best.t;
      if (pjg >= 14) {
        const minT = 6.5 / pjg, maxT = 1 - 6.5 / pjg;
        tAman = Math.max(minT, Math.min(maxT, tAman));
      }
      let txMid = best.a.x + (best.b.x - best.a.x) * tAman;
      let tzMid = best.a.z + (best.b.z - best.a.z) * tAman;
      // Jangan tepat di mulut setapak hutan (120, 135)
      if (Math.hypot(txMid - 120, tzMid - 135) < 4.5) {
        txMid = 113.5;
        tzMid = 135.0;
      }

      const geserBahu = best.sisi.jenis === 'tol' ? 6.4 : (best.sisi.jenis === 'setapak' ? 0 : 3.25);
      // Coba geser sepanjang ruas bila berdekatan dengan mobil ambulan agar tidak pernah parkir di titik yang sama
      let bestOffset = 0;
      const ujiTitik = (sAlong) => ({
        x: txMid + ux * sAlong + nx * geserBahu,
        z: tzMid + uz * sAlong + nz * geserBahu
      });
      const terlaluDekatAmbulan = (pt) => {
        if (typeof DAFTAR_UNIT_MEDIS === 'undefined') return false;
        for (let m = 0; m < DAFTAR_UNIT_MEDIS.length; m++) {
          const um = DAFTAR_UNIT_MEDIS[m];
          const pAmb = (um.misi && um.misi.titikParkir) || (um.ambulan && um.ambulan.position);
          if (pAmb && Math.hypot(pt.x - pAmb.x, pt.z - pAmb.z) < 9.5) return true;
        }
        return false;
      };
      for (const sCoba of [0, -10, 10, -16, 16]) {
        const cPt = ujiTitik(sCoba);
        const ny = typeof opsi.pijakanDasar === 'function' ? opsi.pijakanDasar(cPt.x, cPt.z) : 0.1;
        if (ny !== null && ny !== undefined && ny >= -0.35 && !terlaluDekatAmbulan(cPt)) {
          bestOffset = sCoba;
          break;
        }
      }
      const fin = ujiTitik(bestOffset);
      kand = {
        x: fin.x,
        z: fin.z,
        tengahX: txMid + ux * bestOffset,
        tengahZ: tzMid + uz * bestOffset,
        rotY: Math.atan2(ux, uz)
      };
    }
  }
  if (!kand) kand = { x: 113.5, z: 137.85, tengahX: 113.5, tengahZ: 135.0, rotY: Math.PI / 2 };
  return kand;
}

function _buatJalurMobilPolisi(dari, ke, keKantor = false) {
  const jalur = [{ x: dari.x, z: dari.z }];
  const dariKantor = Math.hypot(dari.x - 145, dari.z - (-175)) < 26;
  const dariHutan = dari.z >= 142 && Math.abs(dari.x - 120) < 24;
  let asalJalan = { x: dari.x, z: dari.z };
  if (dariKantor) {
    jalur.push({ x: 172, z: dari.z });
    jalur.push({ x: 172, z: -140 });
    asalJalan = { x: 172, z: -140 };
  } else if (dariHutan) {
    jalur.push({ x: 120.0, z: 152.0 });
    jalur.push({ x: 120.0, z: 135.0 });
    asalJalan = { x: 120.0, z: 135.0 };
  }
  const tujuanJalan = keKantor
    ? { x: 172, z: -140 }
    : (Number.isFinite(ke.tengahX) && Number.isFinite(ke.tengahZ) ? { x: ke.tengahX, z: ke.tengahZ } : { x: ke.x, z: ke.z });
  if (typeof cariRuteJalan === 'function') {
    const r = cariRuteJalan(asalJalan, tujuanJalan);
    if (r && Array.isArray(r.titik)) {
      for (let i = 0; i < r.titik.length; i++) {
        jalur.push({ x: r.titik[i].x, z: r.titik[i].z });
      }
    }
  }
  if (!keKantor && Number.isFinite(ke.tengahX) && Number.isFinite(ke.rotY)) {
    // Sisipkan titik persiapan sejajar jalur 5.5m sebelum menepi ke bahu jalan agar posisi parkir lurus di pinggir jalan
    jalur.push({ x: ke.x - Math.sin(ke.rotY) * 5.5, z: ke.z - Math.cos(ke.rotY) * 5.5 });
  }
  if (keKantor) {
    jalur.push({ x: 172, z: -140 });
    jalur.push({ x: 172, z: ke.z });
  }
  jalur.push({ x: ke.x, z: ke.z });
  return jalur;
}

function _gerakMobilPolisi(unit, dt, kec, opsi = {}) {
  const mob = unit.mobilPolisi;
  const jalur = unit.jalurMobil;
  if (!mob || !mob.position || !jalur.length) return true;
  const pt = jalur[Math.min(unit.idxMobil, jalur.length - 1)];
  const dx = pt.x - mob.position.x, dz = pt.z - mob.position.z;
  const j = Math.hypot(dx, dz);
  if (j <= 0.55) {
    if (unit.idxMobil + 1 < jalur.length) {
      unit.idxMobil += 1;
      return false;
    }
    return true;
  }
  const step = Math.min(j, kec * dt);
  const nx = mob.position.x + (dx / j) * step;
  const nz = mob.position.z + (dz / j) * step;
  const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(nx, nz) ?? mob.position.y) : mob.position.y;
  const rot = Math.atan2(dx, dz);
  mob.position.set(nx, ny, nz);
  if (mob.rotation) mob.rotation.y = rot;
  if (typeof putarRodaMobil === 'function') {
    putarRodaMobil(mob, step, 0, { kecepatan: kec, aktif: true, lampuAktif: true });
  }
  if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mob);
  return false;
}

function _pulihkanSkalaAI(obj) {
  if (!obj || !obj.scale || !obj.userData) return;
  if (typeof obj.userData._skalaAsliAI === 'number' && obj.userData._skalaAsliAI > 0) {
    obj.scale.setScalar(obj.userData._skalaAsliAI);
  }
}

function _tegakkanKendaraanAI(veh) {
  if (!veh) return;
  const ud = veh.userData || {};
  if (ud.sedangKecelakaan) return;
  const kd = ud.kendaraan || {};
  const din = ud.dinamika || null;
  if (veh.rotation) {
    veh.rotation.x = 0;
    veh.rotation.z = 0;
  }
  kd.rollJatuh = 0;
  kd.sudutWheelie = 0;
  if (kd.bodi && kd.bodi.rotation) {
    kd.bodi.rotation.x = 0;
    kd.bodi.rotation.z = 0;
  }
  if (kd.porosWheelie && kd.porosWheelie.rotation) {
    kd.porosWheelie.rotation.x = 0;
    kd.porosWheelie.rotation.z = 0;
  }
  if (din) {
    din.sedangJatuh = false;
    din.rollJatuh = 0;
    din.vx = 0;
    din.vz = 0;
    din.vRotY = 0;
  }
}

function _tempatkanDiKendaraanAI(obj, veh, animMode, paramAnim = 0, dt = 0.016, kunciKursi = 'kursiSupir') {
  if (!obj || !veh || !veh.position) return;
  _tegakkanKendaraanAI(veh);
  const kd = (veh.userData && veh.userData.kendaraan) || {};
  const adalahRoda2 = kd.jenis === 'motor' || kd.jenis === 'skuter';
  const kursi = kd[kunciKursi] || kd.kursiSupir || { x: adalahRoda2 ? 0 : -0.38, y: kd.jenis === 'skuter' ? 0.45 : (adalahRoda2 ? 0.58 : 0.26), z: adalahRoda2 ? -0.14 : -0.02 };
  if (obj.scale && typeof obj.scale.x === 'number') {
    if (!obj.userData) obj.userData = {};
    if (typeof obj.userData._skalaAsliAI !== 'number' || obj.userData._skalaAsliAI <= 0) {
      obj.userData._skalaAsliAI = obj.scale.y || 0.72;
    }
    const targetSk = Math.min(obj.userData._skalaAsliAI, kd.skalaSupir || (adalahRoda2 ? 0.72 : 0.48));
    obj.scale.setScalar(targetSk);
  }
  const yDasarBodi = kd.porosWheelie && kd.titikPorosWheelie ? kd.titikPorosWheelie.y : 0;
  const ayunY = (kd.bodi && kd.bodi.position ? kd.bodi.position.y : 0) + yDasarBodi;
  const ry = (veh.rotation && veh.rotation.y) || 0;
  const wx = veh.position.x + Math.sin(ry) * kursi.z + Math.cos(ry) * kursi.x;
  const wz = veh.position.z + Math.cos(ry) * kursi.z - Math.sin(ry) * kursi.x;
  if (kd.standar && kd.standar.rotation) {
    kd.standar.rotation.x = 1.48;
    kd.standar.rotation.z = -0.03;
  }
  obj.visible = true;
  _aturAktorPosisiAI(obj, wx, veh.position.y + kursi.y + ayunY, wz, ry);
  const modeAkhir = (adalahRoda2 && kunciKursi === 'kursiPenumpang' && animMode === 'duduk_motor')
    ? 'duduk_bonceng'
    : (animMode || 'duduk');
  if (typeof animasikan === 'function') animasikan(obj, modeAkhir, paramAnim, dt);
}

function _tempatkanDiKursiMobilPolisi(obj, mob, kunciKursi, animMode, waktu, dt = 0.016) {
  if (!obj || !mob || !mob.position) return;
  const kd = (mob.userData && mob.userData.kendaraan) || {};
  const mp = (mob.userData && mob.userData.mobilPolisi) || {};
  const kursi = kd[kunciKursi] || mp[kunciKursi] || { x: 0.44, y: 0.20, z: 0.26 };
  const ry = (mob.rotation && mob.rotation.y) || 0;
  const wx = mob.position.x + Math.sin(ry) * kursi.z + Math.cos(ry) * kursi.x;
  const wz = mob.position.z + Math.cos(ry) * kursi.z - Math.sin(ry) * kursi.x;
  obj.visible = true;
  _aturAktorPosisiAI(obj, wx, mob.position.y + kursi.y, wz, ry);
  if (typeof animasikan === 'function') animasikan(obj, animMode || 'duduk', waktu, dt);
}

function _resetNavState(st) {
  if (!st) return;
  st.jalurDetour = [];
  st.timerDetour = 0;
  st.timerStuck = 0;
  st.posCheck = null;
}

function _saringAktorTanpa(daftar, kecualikan) {
  if (!Array.isArray(daftar) || !kecualikan) return daftar;
  return daftar.filter(a => a && a !== kecualikan && a.mesh !== kecualikan);
}

function _apakahDekatKolisiPenjahat(pengejar, jah, ambangPusat = 2.45, ambangKolisi = 0.78) {
  if (!pengejar || !jah || !pengejar.position || !jah.position) return false;
  const pP = _posDuniaAI(pengejar);
  const pJ = _posDuniaAI(jah);
  const jPusat = Math.hypot(pJ.x - pP.x, pJ.z - pP.z);
  if (jPusat <= ambangPusat) return true;
  if (typeof hitungKotakHumanoid === 'function') {
    const skP = (pengejar.scale && typeof pengejar.scale.y === 'number') ? pengejar.scale.y : 0.72;
    const skJ = (jah.scale && typeof jah.scale.y === 'number') ? jah.scale.y : 0.72;
    const udP = pengejar.userData || {};
    const udJ = jah.userData || {};
    const bagP = hitungKotakHumanoid(pP.x, pP.y, pP.z, skP, pP.rotY || 0, udP.sendi, udP.punyaRansel !== false);
    const bagJ = hitungKotakHumanoid(pJ.x, pJ.y, pJ.z, skJ, pJ.rotY || 0, udJ.sendi, udJ.punyaRansel !== false);
    let minGap = Infinity;
    for (let i = 0; i < bagP.length; i++) {
      const a = bagP[i];
      if (!a || (a.kelompok !== 'badan' && a.kelompok !== 'kepala' && a.kelompok !== 'kaki')) continue;
      for (let j = 0; j < bagJ.length; j++) {
        const b = bagJ[j];
        if (!b || (b.kelompok !== 'badan' && b.kelompok !== 'kepala' && b.kelompok !== 'kaki')) continue;
        const gx = Math.max(0, Math.abs(a.x - b.x) - (a.w + b.w) * 0.5);
        const gz = Math.max(0, Math.abs(a.z - b.z) - (a.d + b.d) * 0.5);
        const g = Math.hypot(gx, gz);
        if (g < minGap) minGap = g;
      }
    }
    if (minGap <= ambangKolisi) return true;
  }
  return false;
}

function _rutePintasanPenjahat(asal, tujuan) {
  if (!asal || !tujuan) return [];
  const ax = Number.isFinite(asal.x) ? asal.x : 0;
  const az = Number.isFinite(asal.z) ? asal.z : 0;
  const tx = Number.isFinite(tujuan.x) ? tujuan.x : 0;
  const tz = Number.isFinite(tujuan.z) ? tujuan.z : 0;
  const jalur = [];
  const diKantorPolisi = Math.hypot(ax - 145, az - (-184)) < 18 && az < -176.2;
  const diRumahSakit = ax >= 134.5 && ax <= 165.5 && az >= -110.5 && az <= -93.8;
  const zAsal = typeof temukanZonaBangunanDi === 'function' ? temukanZonaBangunanDi(ax, az) : null;
  const zTujuan = typeof temukanZonaBangunanDi === 'function' ? temukanZonaBangunanDi(tx, tz) : null;
  let px = ax, pz = az;
  if (diKantorPolisi) {
    if (ax > 147.0 && az < -180.5) jalur.push({ x: 145.0, z: -180.2 });
    jalur.push({ x: 145.0, z: -176.2 }, { x: 145.0, z: -171.2 });
    px = 145.0; pz = -171.2;
  } else if (diRumahSakit && (!zTujuan || zTujuan.id !== 'rumahSakit')) {
    if (ax < 144.6) jalur.push({ x: 144.6, z: -100.4 });
    jalur.push({ x: 150.0, z: -98.5 }, { x: 150.0, z: -94.2 }, { x: 150.0, z: -90.5 }, { x: 150.0, z: -76.5 });
    px = 150.0; pz = -76.5;
  } else if (zAsal && zAsal.id !== 'hutan' && zAsal.id !== 'perumahan' && zAsal.id !== 'pasar' && (!zTujuan || zAsal.id !== zTujuan.id)) {
    if (zAsal.id === 'rumahSakit' && ax < 144.6) jalur.push({ x: 144.6, z: -100.4 });
    if (zAsal.koridorPintuDalam) jalur.push({ ...zAsal.koridorPintuDalam });
    if (zAsal.pintuDepan) jalur.push({ ...zAsal.pintuDepan });
    for (const dl of (zAsal.depanLuar || [])) {
      jalur.push({ ...dl });
      px = dl.x; pz = dl.z;
    }
  }
  const rxAkhir = (zTujuan && zTujuan.id !== 'hutan' && zTujuan.id !== 'perumahan' && zTujuan.id !== 'pasar' && (!zAsal || zAsal.id !== zTujuan.id) && zTujuan.pintuDepan)
    ? zTujuan.pintuDepan.x
    : tx;
  const rzAkhir = (zTujuan && zTujuan.id !== 'hutan' && zTujuan.id !== 'perumahan' && zTujuan.id !== 'pasar' && (!zAsal || zAsal.id !== zTujuan.id) && zTujuan.pintuDepan)
    ? zTujuan.pintuDepan.z
    : tz;
  const rPasar = _ruteBebasHambatanPasar(px, pz, rxAkhir, rzAkhir);
  for (let i = 0; i < rPasar.length; i++) _tambahTitikJalur(jalur, rPasar[i].x, rPasar[i].z);
  if (zTujuan && zTujuan.id !== 'hutan' && zTujuan.id !== 'perumahan' && zTujuan.id !== 'pasar' && (!zAsal || zAsal.id !== zTujuan.id)) {
    const luarMasuk = (zTujuan.depanLuar || []).slice().reverse();
    for (const dl of luarMasuk) _tambahTitikJalur(jalur, dl.x, dl.z);
    if (zTujuan.pintuDepan) _tambahTitikJalur(jalur, zTujuan.pintuDepan.x, zTujuan.pintuDepan.z);
    if (zTujuan.koridorPintuDalam) _tambahTitikJalur(jalur, zTujuan.koridorPintuDalam.x, zTujuan.koridorPintuDalam.z);
  }
  _tambahTitikJalur(jalur, tx, tz);
  return jalur;
}

function _pilihKendaraanCurianPenjahat(posJah, jenisDiinginkan, mobPolisi, opsi = {}) {
  const daftar = Array.isArray(opsi.daftarKendaraan)
    ? opsi.daftarKendaraan
    : (typeof DAFTAR_KENDARAAN !== 'undefined' ? DAFTAR_KENDARAAN : []);
  if (!daftar || !daftar.length) return null;
  let terbaik = null, jMin = Infinity;
  for (let i = 0; i < daftar.length; i++) {
    const v = daftar[i];
    if (!v || !v.position || v === mobPolisi || v === opsi.kendaraanPemain) continue;
    const kd = v.userData && v.userData.kendaraan;
    if (!kd || kd.tidakKendarai || kd.jenis === 'ambulan' || kd.subJenis === 'polisi' || kd.subJenis === 'mobil_pemadam' || kd.subJenis === 'mobil_molen') continue;
    if (jenisDiinginkan === 'curi_motor' && kd.jenis !== 'motor' && kd.jenis !== 'skuter') continue;
    if (jenisDiinginkan === 'curi_mobil' && kd.jenis !== 'mobil') continue;
    const pv = _posDuniaAI(v);
    const d = Math.hypot(pv.x - posJah.x, pv.z - posJah.z);
    if (d < jMin) {
      jMin = d;
      terbaik = v;
    }
  }
  return terbaik;
}

function _apakahDiAreaLapakPasar(x, z) {
  return ((x >= 23.8 && x <= 31.2) || (x >= 48.8 && x <= 56.2)) && z >= -45.8 && z <= -18.2;
}

function _rutePenjahatCariKorban(asal, tujuan) {
  if (!asal || !tujuan) return [];
  const ax = Number.isFinite(asal.x) ? asal.x : 0;
  const az = Number.isFinite(asal.z) ? asal.z : 0;
  const tx = Number.isFinite(tujuan.x) ? tujuan.x : 0;
  const tz = Number.isFinite(tujuan.z) ? tujuan.z : 0;
  const jalur = [];
  const diKantorPolisi = Math.hypot(ax - 145, az - (-184)) < 18 && az < -176.2;
  const zAsal = typeof temukanZonaBangunanDi === 'function' ? temukanZonaBangunanDi(ax, az) : null;
  const zTujuan = typeof temukanZonaBangunanDi === 'function' ? temukanZonaBangunanDi(tx, tz) : null;
  let px = ax, pz = az;

  if (diKantorPolisi) {
    if (ax > 147.0 && az < -180.5) jalur.push({ x: 145.0, z: -180.2 });
    jalur.push({ x: 145.0, z: -176.2 }, { x: 145.0, z: -171.2 });
    px = 145.0; pz = -171.2;
  } else if (zAsal && zAsal.berdinding && (!zTujuan || zAsal.id !== zTujuan.id)) {
    if (zAsal.id === 'rumahSakit' && ax < 144.6) jalur.push({ x: 144.6, z: -100.4 });
    if (zAsal.koridorPintuDalam) jalur.push({ ...zAsal.koridorPintuDalam });
    if (zAsal.pintuDepan) jalur.push({ ...zAsal.pintuDepan });
    for (const dl of (zAsal.depanLuar || [])) {
      jalur.push({ ...dl });
      px = dl.x; pz = dl.z;
    }
  } else if (ax >= 134.0 && ax <= 166.0 && az >= -96.0 && az <= -79.0 && !(tx >= 134.0 && tx <= 166.0 && tz >= -96.0 && tz <= -78.0)) {
    // Pastikan Penjahat yang baru keluar RS langsung melewati pelataran bebas di depan tanpa menyerempet Mobil Ambulan (139, -82)
    jalur.push({ x: 150.0, z: -76.5 });
    px = 150.0; pz = -76.5;
  }

  // Rute lintas-kota yang bebas menembus sayap meja/tiang lapak Pasar
  const rxTujuan = (zTujuan && zTujuan.berdinding && (!zAsal || zAsal.id !== zTujuan.id) && zTujuan.pintuDepan) ? zTujuan.pintuDepan.x : tx;
  const rzTujuan = (zTujuan && zTujuan.berdinding && (!zAsal || zAsal.id !== zTujuan.id) && zTujuan.pintuDepan) ? zTujuan.pintuDepan.z : tz;
  const rPasar = _ruteBebasHambatanPasar(px, pz, rxTujuan, rzTujuan);
  for (let i = 0; i < rPasar.length; i++) _tambahTitikJalur(jalur, rPasar[i].x, rPasar[i].z);

  if (zTujuan && zTujuan.berdinding && (!zAsal || zAsal.id !== zTujuan.id)) {
    const luarMasuk = (zTujuan.depanLuar || []).slice().reverse();
    for (const dl of luarMasuk) jalur.push({ ...dl });
    if (zTujuan.pintuDepan) jalur.push({ ...zTujuan.pintuDepan });
    if (zTujuan.koridorPintuDalam) jalur.push({ ...zTujuan.koridorPintuDalam });
  }
  _tambahTitikJalur(jalur, tx, tz);
  return jalur;
}

function _kumpulkanKandidatKorbanPenjahat() {
  const hasil = [];
  const sudah = new Set();
  for (let i = 0; i < DAFTAR_NPC_AI.length; i++) {
    const k = DAFTAR_NPC_AI[i] && DAFTAR_NPC_AI[i].karakter;
    if (k && !sudah.has(k)) {
      sudah.add(k);
      hasil.push(k);
    }
  }
  if (typeof DAFTAR_TUKANG_PARKIR !== 'undefined' && Array.isArray(DAFTAR_TUKANG_PARKIR)) {
    for (let i = 0; i < DAFTAR_TUKANG_PARKIR.length; i++) {
      const k = DAFTAR_TUKANG_PARKIR[i] && DAFTAR_TUKANG_PARKIR[i].aktor;
      if (k && !sudah.has(k)) {
        sudah.add(k);
        hasil.push(k);
      }
    }
  }
  return hasil;
}

function _pilihKorbanUntukPenjahat(posJah) {
  let terbaikLuar = null, jMinLuar = Infinity;
  let terbaikDalamPasar = null, jMinDalam = Infinity;
  const kandidat = _kumpulkanKandidatKorbanPenjahat();
  for (let i = 0; i < kandidat.length; i++) {
    const k = kandidat[i];
    if (!k || !k.position || k.visible === false) continue;
    if (apakahAktorBertugasPolisi(k) || apakahAktorBertugasHansip(k)) continue;
    if (typeof apakahAktorBertugasMedis === 'function' && apakahAktorBertugasMedis(k)) continue;
    if (typeof apakahAktorEvakuasiApi === 'function' && apakahAktorEvakuasiApi(k)) continue;
    if (typeof apakahAktorPemakaman === 'function' && apakahAktorPemakaman(k)) continue;
    let stT = null;
    if (typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined') {
      stT = DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === k) || null;
    }
    if (stT && stT.status !== 'sehat') continue;
    const p = _posDuniaAI(k);
    if (typeof apakahTitikDiAreaKebakaran === 'function' && apakahTitikDiAreaKebakaran(p.x, p.z, 0)) continue;
    const d = Math.hypot(p.x - posJah.x, p.z - posJah.z);
    if (_apakahDiAreaLapakPasar(p.x, p.z) && d > 3.5) {
      if (d < jMinDalam) { jMinDalam = d; terbaikDalamPasar = k; }
    } else if (d < jMinLuar) {
      jMinLuar = d;
      terbaikLuar = k;
    }
  }
  return terbaikLuar || terbaikDalamPasar;
}

function _cariNPCSentuhKolisiPenjahat(jah) {
  if (!jah || !jah.position) return null;
  const pJah = _posDuniaAI(jah);
  let terpilih = null, dMin = Infinity;
  const kandidat = _kumpulkanKandidatKorbanPenjahat();
  for (let i = 0; i < kandidat.length; i++) {
    const k = kandidat[i];
    if (!k || !k.position || k === jah || k.visible === false) continue;
    if (apakahAktorBertugasPolisi(k) || apakahAktorBertugasHansip(k)) continue;
    if (typeof apakahAktorBertugasMedis === 'function' && apakahAktorBertugasMedis(k)) continue;
    if (typeof apakahAktorEvakuasiApi === 'function' && apakahAktorEvakuasiApi(k)) continue;
    if (typeof apakahAktorPemakaman === 'function' && apakahAktorPemakaman(k)) continue;
    let stT = null;
    if (typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined') {
      stT = DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === k) || null;
    }
    if (stT && stT.status !== 'sehat') continue;
    if (_apakahDekatKolisiPenjahat(jah, k, 2.35, 0.78)) {
      const pk = _posDuniaAI(k);
      const d = Math.hypot(pk.x - pJah.x, pk.z - pJah.z);
      if (d < dMin) {
        dMin = d;
        terpilih = k;
      }
    }
  }
  return terpilih;
}

function _perbaruiPolisiDanPenjahatAI(dt, opsi = {}) {
  const waktu = opsi.waktu || 0;

  for (let i = 0; i < DAFTAR_UNIT_POLISI_AI.length; i++) {
    const u = DAFTAR_UNIT_POLISI_AI[i];
    const pol = u.polisi, jah = u.penjahat, mob = u.mobilPolisi, sel = u.selPenjara;
    if (!pol || !jah || !pol.position || typeof pol.position.x !== 'number' || !jah.position || typeof jah.position.x !== 'number') continue;
    const polData = mob && mob.userData && mob.userData.mobilPolisi;
    const selData = sel && sel.userData && sel.userData.selPenjara;
    const posJah = _posDuniaAI(jah);
    const posPol = _posDuniaAI(pol);

    if (polData && typeof polData.perbaruiSirine === 'function') {
      polData.perbaruiSirine(waktu);
    }

    // Cek kondisi pertarungan penjahat: jika terpukul/terjatuh/pingsan/tewas/dirawat di RS/sembuh_pulang,
    // hentikan paksa AI penjahat dan serahkan penuh ke sistem pertarungan & medis agar tidak glitch/jalan saat pingsan!
    let stJahPertarungan = null;
    if (typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined') {
      stJahPertarungan = DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === jah) || null;
    }
    const statusJahTempur = stJahPertarungan ? stJahPertarungan.status : 'sehat';
    u.statusPertarunganJah = statusJahTempur;
    const jahSedangTakBerdaya = !!(stJahPertarungan && (statusJahTempur !== 'sehat' || (u.faseJah !== 'serang' && stJahPertarungan.timerFlinch > 0)));
    if (jahSedangTakBerdaya && u.faseJah !== 'penjara' && u.faseJah !== 'di_mobil') {
      if (jah.userData && jah.userData.alatBorgol) jah.userData.alatBorgol.visible = false;
      _pulihkanSkalaAI(jah);
      if (statusJahTempur === 'ditangani_medis' || statusJahTempur === 'sembuh_pulang') {
        u.pernahMasukRS = true;
      }
      if (u.kendaraanCurian && typeof putarRodaMobil === 'function') {
        putarRodaMobil(u.kendaraanCurian, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: false, sudutWheelie: 0 });
      }
      u.kendaraanCurian = null;
      u.statusJahSebelumnya = statusJahTempur;
      // Jika polisi sedang mengejar saat penjahat ambruk oleh pemain/warga dan diambil alih tim medis, pulangkan mobil polisi ke kantor
      if ((statusJahTempur === 'pingsan' || statusJahTempur === 'tewas' || statusJahTempur === 'ditangani_medis' || statusJahTempur === 'sembuh_pulang') &&
          ['lari_ke_mobil', 'naik_ke_tkp', 'kejar_hutan', 'tangkap_borgol', 'jemput_tangkapan_hansip', 'giring_ke_mobil', 'masukkan_ke_mobil'].includes(u.fasePol)) {
        u.ditangkapOleh = null;
        u.polSedangMenyetirHansip = false;
        if (polData) {
          polData.aturSirine(false);
          if (typeof polData.aturPintuTahanan === 'function') polData.aturPintuTahanan(0);
          if (typeof polData.aturPintuSupir === 'function') polData.aturPintuSupir(0);
        }
        if (u.fasePol === 'lari_ke_mobil') {
          u.fasePol = 'siaga';
          u.waktuFasePol = 0;
        } else {
          u.fasePol = 'pulang_kantor';
          u.waktuFasePol = 0;
          u.jalurMobil = _buatJalurMobilPolisi(mob ? mob.position : u.posMobilAwal, u.posMobilAwal, true);
          u.idxMobil = 0;
        }
        _resetNavState(u.navPol);
      }
    } else if (!jahSedangTakBerdaya && u.statusJahSebelumnya && u.statusJahSebelumnya !== 'sehat') {
      // Penjahat baru pulih total selesai perawatan Rumah Sakit -> langsung beraktifitas di kota secara seamless tanpa jeda berhenti
      u.statusJahSebelumnya = 'sehat';
      u.pernahMasukRS = true;
      u.ditangkapOleh = null;
      if (u.faseJah !== 'penjara' && u.faseJah !== 'di_mobil' && u.faseJah !== 'antar_sel') {
        u.faseJah = 'patroli';
        u.jedaPatroliJah = 0;
        u.targetKorban = null;
        u.kendaraanCurian = null;
        u.ruteJah = [];
        u.idxRuteJah = 0;
        u.timerCariTarget = 0;
        u.timerHitungUlang = 0;
        _resetNavState(u.navJah);
      }
    }

    // ----------------- 1. AI PENJAHAT BERBADAN GENDUT -----------------
    u.waktuFaseJah += dt;
    let jahSudahGerakTick = false;
    if (!jahSedangTakBerdaya && u.faseJah === 'tebar_paku') {
      u.timerTebarPaku = (u.timerTebarPaku || 0) + dt;
      if (typeof animasikan === 'function') animasikan(jah, 'tebar_paku', waktu, dt);
      if (!u._pakuSudahDijatuhkan && u.timerTebarPaku >= 0.75) {
        u._pakuSudahDijatuhkan = true;
        if (typeof tebarRanjauPaku === 'function') {
          const tx = u._targetPaku ? u._targetPaku.x : posJah.x;
          const tz = u._targetPaku ? u._targetPaku.z : -8.0;
          tebarRanjauPaku(tx, tz, { pelaku: 'Penjahat', denganRambu: false });
        }
      }
      if (u.timerTebarPaku >= 1.8) {
        u.faseJah = 'patroli';
        u.waktuFaseJah = 0;
        u.timerTebarPaku = 0;
        u._pakuSudahDijatuhkan = false;
        u._targetPaku = null;
        u.cooldownTebarPaku = (typeof ATURAN_KEBAKARAN !== 'undefined' && ATURAN_KEBAKARAN.intervalAutoPakuDetik) || 58.0;
      }
      jahSudahGerakTick = true;
    }
    if (!jahSedangTakBerdaya && u.faseJah === 'patroli') {
      if (typeof u.cooldownTebarPaku === 'number' && u.cooldownTebarPaku > 0) {
        u.cooldownTebarPaku = Math.max(0, u.cooldownTebarPaku - dt);
      }
      const autoPaku = typeof ATURAN_KEBAKARAN === 'undefined' ? true : ATURAN_KEBAKARAN.autoAktif;
      if (autoPaku && (u.cooldownTebarPaku || 0) <= 0 && posJah.z >= -24 && posJah.z <= 8 && typeof tebarRanjauPaku === 'function') {
        u.faseJah = 'tebar_paku';
        u.timerTebarPaku = 0;
        u._pakuSudahDijatuhkan = false;
        u._targetPaku = { x: Math.max(40, Math.min(240, posJah.x)), z: -8.0 };
        jahSudahGerakTick = true;
      }
    }
    if (!jahSedangTakBerdaya && !jahSudahGerakTick && u.faseJah === 'patroli') {
      if (jah.userData && jah.userData.alatBorgol) jah.userData.alatBorgol.visible = false;
      u.kendaraanCurian = null;
      if (u.jedaPatroliJah > 0) {
        u.jedaPatroliJah = Math.max(0, u.jedaPatroliJah - dt);
        if (typeof animasikan === 'function') animasikan(jah, 'diam', waktu, dt);
        jahSudahGerakTick = true;
      } else {
        // Cek langsung apakah saat ini berada dekat dengan kolisi NPC manapun (dari depan maupun belakang)
        const npcTabrak = _cariNPCSentuhKolisiPenjahat(jah);
        if (npcTabrak) {
          u.targetKorban = npcTabrak;
          u.faseJah = 'serang';
          u.waktuFaseJah = 0;
          u.indeksSerangJah = 0;
          u.jumlahBentrok = (u.jumlahBentrok || 0) + 1;
          u.jumlahHitWarga = 0;
          u.penjahatAkanKalahKaliIni = (u.jumlahBentrok % 3 === 0);
          u.ruteJah = [];
        } else if (!u.targetKorban && (u.totalPenangkapan >= 1 || u.pernahMasukRS) && !u.modeCurianManual) {
          // Setelah selesai menjalani hukuman penjara atau keluar dari perawatan RS, penjahat bergiliran mencuri motor, mencuri mobil, atau menyerang NPC!
          const basisAksi = u.jumlahKejahatan + (u.pernahMasukRS && u.totalPenangkapan === 0 ? 1 : 0);
          const siklusMode = (basisAksi % 3);
          const inginkan = siklusMode === 1 ? 'curi_motor' : (siklusMode === 2 ? 'curi_mobil' : null);
          if (inginkan) {
            const kTarget = _pilihKendaraanCurianPenjahat(posJah, inginkan, mob, opsi);
            if (kTarget) {
              u.kendaraanCurian = kTarget;
              u.jenisCurian = inginkan;
              u.faseJah = 'menuju_curian';
              u.waktuFaseJah = 0;
              u.ruteJah = [];
              u.idxRuteJah = 0;
              u.timerHitungUlang = 0;
              _resetNavState(u.navJah);
            }
          }
        }
        if (u.faseJah === 'patroli') {
          // Evaluasi ulang agar selalu mengejar target NPC terdekat (bukan terpaku jauh atau masuk ke pasar)
          u.timerCariTarget = (u.timerCariTarget || 0) - dt;
          const targetTidakSehat = u.targetKorban && typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined' &&
            DAFTAR_TARGET_PERTARUNGAN.some(t => t.karakter === u.targetKorban && t.status !== 'sehat');
          if (!u.targetKorban || !u.targetKorban.position || targetTidakSehat || u.timerCariTarget <= 0) {
            u.timerCariTarget = 0.85;
            const terdekat = _pilihKorbanUntukPenjahat(posJah);
            if (terdekat && terdekat !== u.targetKorban) {
              u.targetKorban = terdekat;
              u.ruteJah = _rutePenjahatCariKorban(posJah, _posDuniaAI(terdekat));
              u.idxRuteJah = 0;
              u.timerHitungUlang = 1.0;
            }
          }
          if (u.targetKorban) {
            const posK = _posDuniaAI(u.targetKorban);
            if (_apakahDekatKolisiPenjahat(jah, u.targetKorban, 2.35, 0.78)) {
              u.faseJah = 'serang';
              u.waktuFaseJah = 0;
              u.indeksSerangJah = 0;
              u.jumlahBentrok = (u.jumlahBentrok || 0) + 1;
              u.jumlahHitWarga = 0;
              u.penjahatAkanKalahKaliIni = (u.jumlahBentrok % 3 === 0);
              u.ruteJah = [];
            } else {
              u.timerHitungUlang -= dt;
              if (!u.ruteJah.length || u.idxRuteJah >= u.ruteJah.length || u.timerHitungUlang <= 0) {
                u.ruteJah = _rutePenjahatCariKorban(posJah, posK);
                u.idxRuteJah = 0;
                u.timerHitungUlang = 1.1;
              }
              const wp = u.ruteJah[Math.min(u.idxRuteJah, u.ruteJah.length - 1)] || posK;
              // Kecualikan collider targetKorban agar Penjahat bisa mendekat tepat ke kolisi NPC dari depan maupun belakang
              const aktorCariJah = _saringAktorTanpa(opsi.aktor, u.targetKorban);
              const h = navigasiLangkahAI(jah, wp, dt, {
                kecepatan: 4.5, kecepatanBerenang: 4.0, bisaBerenang: true,
                pijakanDasar: opsi.pijakanDasar, aktor: aktorCariJah, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navJah, radiusSampai: 0.45
              });
              if (h.sampai && u.idxRuteJah + 1 < u.ruteJah.length) u.idxRuteJah += 1;
              if (typeof animasikan === 'function') animasikan(jah, h.sedangBerenang ? 'berenang' : (h.menungguPintu ? 'diam' : 'jalan'), waktu * 1.1, dt);
              const npcSetelahGerak = _cariNPCSentuhKolisiPenjahat(jah);
              if (npcSetelahGerak) {
                u.targetKorban = npcSetelahGerak;
                u.faseJah = 'serang';
                u.waktuFaseJah = 0;
                u.indeksSerangJah = 0;
                u.jumlahBentrok = (u.jumlahBentrok || 0) + 1;
                u.jumlahHitWarga = 0;
                u.penjahatAkanKalahKaliIni = (u.jumlahBentrok % 3 === 0);
                u.ruteJah = [];
              }
              jahSudahGerakTick = true;
            }
          } else if (typeof animasikan === 'function') {
            animasikan(jah, 'diam', waktu, dt);
            jahSudahGerakTick = true;
          }
        }
      }
    }
    if (!jahSedangTakBerdaya && !jahSudahGerakTick && u.faseJah === 'menuju_curian') {
      const vc = u.kendaraanCurian;
      if (!vc || !vc.position || vc === opsi.kendaraanPemain) {
        u.faseJah = 'patroli';
        u.kendaraanCurian = null;
      } else {
        const kdC = (vc.userData && vc.userData.kendaraan) || {};
        const tm = kdC.titikMasuk || { x: 1.25, y: 0, z: 0 };
        const pMasuk = _duniaDariLokalMobilPolisi(vc, tm.x, 0, tm.z, 0);
        if (Math.hypot(pMasuk.x - posJah.x, pMasuk.z - posJah.z) <= 2.15) {
          u.faseJah = 'membobol_kendaraan';
          u.waktuFaseJah = 0;
          u.ruteJah = [];
          _resetNavState(u.navJah);
        } else {
          u.timerHitungUlang -= dt;
          if (!u.ruteJah.length || u.idxRuteJah >= u.ruteJah.length || u.timerHitungUlang <= 0) {
            u.ruteJah = _rutePenjahatCariKorban(posJah, pMasuk);
            u.idxRuteJah = 0;
            u.timerHitungUlang = 1.2;
          }
          const wp = u.ruteJah[Math.min(u.idxRuteJah, u.ruteJah.length - 1)] || pMasuk;
          const h = navigasiLangkahAI(jah, wp, dt, {
            kecepatan: 4.7, kecepatanBerenang: 4.1, bisaBerenang: true,
            pijakanDasar: opsi.pijakanDasar, aktor: opsi.aktor, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navJah, radiusSampai: 0.55
          });
          if (h.sampai && u.idxRuteJah + 1 < u.ruteJah.length) u.idxRuteJah += 1;
          if (typeof animasikan === 'function') animasikan(jah, h.sedangBerenang ? 'berenang' : (h.menungguPintu ? 'diam' : 'jalan'), waktu * 1.15, dt);
          if ((h.dilewatiKarenaMacet && u.idxRuteJah + 1 >= u.ruteJah.length) || u.waktuFaseJah > 20) {
            // Hindari berlama-lama macet ke kendaraan terhalang: langsung cari korban terdekat
            u.kendaraanCurian = null;
            u.faseJah = 'patroli';
            u.jedaPatroliJah = 0;
            u.targetKorban = _pilihKorbanUntukPenjahat(_posDuniaAI(jah));
            u.ruteJah = [];
            u.idxRuteJah = 0;
            _resetNavState(u.navJah);
          } else {
            const npcSaatCurian = _cariNPCSentuhKolisiPenjahat(jah);
            if (npcSaatCurian) {
              u.kendaraanCurian = null;
              u.targetKorban = npcSaatCurian;
              u.faseJah = 'serang';
              u.waktuFaseJah = 0;
              u.indeksSerangJah = 0;
              u.jumlahBentrok = (u.jumlahBentrok || 0) + 1;
              u.jumlahHitWarga = 0;
              u.penjahatAkanKalahKaliIni = (u.jumlahBentrok % 3 === 0);
              u.ruteJah = [];
            }
          }
        }
      }
      jahSudahGerakTick = true;
    } else if (!jahSedangTakBerdaya && !jahSudahGerakTick && u.faseJah === 'membobol_kendaraan') {
      const vc = u.kendaraanCurian;
      if (!vc || !vc.position) {
        u.faseJah = 'patroli';
      } else {
        const kdC = (vc.userData && vc.userData.kendaraan) || {};
        const animMasuk = kdC.jenis === 'skuter' ? 'masuk_skuter' : (kdC.jenis === 'motor' ? 'masuk_motor' : 'masuk_mobil');
        const prB = Math.min(1, u.waktuFaseJah / 1.15);
        const hadapV = Math.atan2(vc.position.x - posJah.x, vc.position.z - posJah.z);
        _aturAktorPosisiAI(jah, posJah.x, posJah.y, posJah.z, hadapV);
        if (typeof animasikan === 'function') animasikan(jah, animMasuk, prB, dt);
        if (u.waktuFaseJah >= 1.15) {
          if (!vc.userData) vc.userData = {};
          if (!vc.userData.posisiAsalCurian) {
            const pAs = _posDuniaAI(vc);
            vc.userData.posisiAsalCurian = { x: pAs.x, y: vc.position.y, z: pAs.z, rotY: (vc.rotation && vc.rotation.y) || 0 };
          }
          vc.userData.sedangHilangCurian = true;
          vc.userData.hansipMengembalikan = false;
          // Jika kendaraan yang dicuri milik pengendara Traffic AI yang sedang/pernah kecelakaan,
          // arahkan pengembalian ke area impound Kantor Polisi dan aktifkan aturan tunggu & lapor Polantas!
          const entriTrCurian = vc.userData.kendaraanAI
            || (typeof DAFTAR_KENDARAAN_TRAFFIC_AI !== 'undefined' ? DAFTAR_KENDARAAN_TRAFFIC_AI.find(k => k && k.kendaraan === vc) : null);
          if (entriTrCurian && (entriTrCurian.status !== 'berkendara' || vc.userData.sedangKecelakaan || vc.userData.kendaraanKecelakaan)) {
            if (typeof tandaiMotorCurianPemilikLaka === 'function') {
              tandaiMotorCurianPemilikLaka(entriTrCurian);
            } else {
              vc.userData.dicuriSaatPemilikLaka = true;
              vc.userData.posisiAsalCurian = { x: 158.5, y: 0.1, z: -169.5, rotY: 0 };
            }
          }
          u.jumlahKejahatan += 1;
          u.tingkatKejahatan = (kdC.jenis === 'motor' || kdC.jenis === 'skuter') ? 'curi_motor' : 'curi_mobil';
          u.hukumanDetik = u.tingkatKejahatan === 'curi_mobil' ? 45 : 35;
          u.lokasiKejadian = { x: vc.position.x, z: vc.position.z };
          u.faseJah = 'kabur_curian';
          u.waktuFaseJah = 0;
          const animK = kdC.jenis === 'skuter' ? 'duduk_skuter' : (kdC.jenis === 'motor' ? 'duduk_motor' : 'duduk');
          _tempatkanDiKendaraanAI(jah, vc, animK, (kdC.jenis === 'motor' || kdC.jenis === 'skuter') ? { miring: 0, wheelie: 0 } : waktu, dt);
          const tRefuge = { x: 118.5, z: 135.0 };
          u.ruteCurian = [];
          if (typeof cariRuteJalan === 'function') {
            const rC = cariRuteJalan(vc.position, tRefuge);
            if (rC && Array.isArray(rC.titik)) {
              for (let k = 0; k < rC.titik.length; k++) u.ruteCurian.push({ x: rC.titik[k].x, z: rC.titik[k].z });
            }
          }
          u.ruteCurian.push({ x: 118.5, z: 137.85 });
          u.idxCurian = 0;
          if (u.fasePol === 'siaga') {
            u.fasePol = 'lari_ke_mobil';
            u.waktuFasePol = 0;
            u.rutePol = [
              { x: 145.0, z: -179.5 },
              { x: 145.0, z: -175.5 },
              { x: 145.0, z: -170.5 },
              { x: (mob ? mob.position.x : u.posMobilAwal.x) + 1.65, z: (mob ? mob.position.z : u.posMobilAwal.z) + 0.34 }
            ];
            u.idxRutePol = 0;
            _resetNavState(u.navPol);
          }
        }
      }
    } else if (!jahSedangTakBerdaya && u.faseJah === 'kabur_curian') {
      const vc = u.kendaraanCurian;
      if (!vc || !vc.position) {
        _pulihkanSkalaAI(jah);
        u.faseJah = 'kabur_hutan';
        u.ruteJah = buatRuteAI(posJah, 'hutan', u.jumlahKejahatan);
        u.idxRuteJah = 0;
      } else {
        const kdC = (vc.userData && vc.userData.kendaraan) || {};
        const animKendara = kdC.jenis === 'skuter' ? 'duduk_skuter' : (kdC.jenis === 'motor' ? 'duduk_motor' : 'duduk');
        const kecCurian = (kdC.jenis === 'motor' || kdC.jenis === 'skuter') ? 12.5 : 14.0;
        const ptC = (u.ruteCurian && u.ruteCurian.length) ? u.ruteCurian[Math.min(u.idxCurian, u.ruteCurian.length - 1)] : { x: 118.5, z: 137.85 };
        const dxC = ptC.x - vc.position.x, dzC = ptC.z - vc.position.z;
        const jC = Math.hypot(dxC, dzC);
        if (jC <= 0.85) {
          if (u.ruteCurian && u.idxCurian + 1 < u.ruteCurian.length) u.idxCurian += 1;
          else {
            // Kendaraan curian berhenti di pinggir jalan depan Hutan -> matikan lampu, pulihkan skala penjahat, lalu lari sembunyi ke Hutan
            if (typeof putarRodaMobil === 'function') putarRodaMobil(vc, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: false, sudutWheelie: 0 });
            if (kdC.standar && kdC.standar.rotation) {
              kdC.standar.rotation.x = 0.10;
              kdC.standar.rotation.z = -0.28;
            }
            if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(vc);
            _pulihkanSkalaAI(jah);
            const pKeluarV = _duniaDariLokalMobilPolisi(vc, kdC.titikMasuk ? kdC.titikMasuk.x : 1.35, 0, 0, 0);
            _aturAktorPosisiAI(jah, pKeluarV.x, typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pKeluarV.x, pKeluarV.z) ?? 0.1) : 0.1, pKeluarV.z, pKeluarV.rotY);
            u.faseJah = 'kabur_hutan';
            u.waktuFaseJah = 0;
            u.ruteJah = buatRuteAI(_posDuniaAI(jah), 'hutan', u.jumlahKejahatan);
            u.idxRuteJah = 0;
            _resetNavState(u.navJah);
          }
        } else {
          const stepC = Math.min(jC, kecCurian * dt);
          const nxC = vc.position.x + (dxC / jC) * stepC;
          const nzC = vc.position.z + (dzC / jC) * stepC;
          const nyC = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(nxC, nzC) ?? vc.position.y) : vc.position.y;
          vc.position.set(nxC, nyC, nzC);
          if (vc.rotation) vc.rotation.y = Math.atan2(dxC, dzC);
          if (typeof putarRodaMobil === 'function') putarRodaMobil(vc, stepC, 0, { kecepatan: kecCurian, aktif: true, lampuAktif: true });
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(vc);
          const paramDuduk = (kdC.jenis === 'motor' || kdC.jenis === 'skuter') ? { miring: 0, wheelie: 0 } : waktu;
          _tempatkanDiKendaraanAI(jah, vc, animKendara, paramDuduk, dt);
          u.lokasiKejadian = { x: nxC, z: nzC };
        }
      }
    } else if (!jahSedangTakBerdaya && u.faseJah === 'serang') {
      const targetK = u.targetKorban;
      const posK = targetK ? _posDuniaAI(targetK) : posJah;
      const jSerang = Math.hypot(posK.x - posJah.x, posK.z - posJah.z);
      if (targetK && jSerang > 2.35 && !_apakahDekatKolisiPenjahat(jah, targetK, 2.25, 0.78)) {
        // Rapatkan kembali jarak ke korban jika terdorong mundur saat baku pukul
        navigasiLangkahAI(jah, posK, dt, {
          kecepatan: 5.0, pijakanDasar: opsi.pijakanDasar, aktor: _saringAktorTanpa(opsi.aktor, targetK), pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navJah, radiusSampai: 0.45
        });
      }
      const posJahKini = _posDuniaAI(jah);
      const hadapK = Math.atan2(posK.x - posJahKini.x, posK.z - posJahKini.z);
      _aturAktorPosisiAI(jah, posJahKini.x, posJahKini.y, posJahKini.z, hadapK);
      const urut = ['pukul_kanan', 'pukul_kiri', 'tendang', 'injak', 'tendang_bawah'];
      const aksi = urut[Math.min(u.indeksSerangJah, urut.length - 1)];
      const pr = Math.min(1, u.waktuFaseJah / 0.42);
      if (typeof animasikan === 'function') animasikan(jah, aksi, pr, dt);

      if (u.waktuFaseJah >= 0.42) {
        u.waktuFaseJah = 0;
        u.indeksSerangJah += 1;
        const targetTewasKaliIni = (u.jumlahKejahatan % 2 === 1);
        const beriPeluangWarga = !!u.penjahatAkanKalahKaliIni && u.indeksSerangJah < 7;
        let hs = null;
        if (typeof terapkanSeranganNPC === 'function' && targetK) {
          hs = terapkanSeranganNPC(jah, targetK, aksi, {
            paksaPingsan: !beriPeluangWarga && !targetTewasKaliIni && u.indeksSerangJah >= 4,
            paksaTewas: !beriPeluangWarga && targetTewasKaliIni && u.indeksSerangJah >= 5
          });
        }
        const stNow = hs ? hs.status : (u.indeksSerangJah >= 4 ? (targetTewasKaliIni ? 'tewas' : 'pingsan') : 'terjatuh');
        if ((stNow === 'pingsan' && (!targetTewasKaliIni || u.indeksSerangJah >= 4)) || stNow === 'tewas') {
          if (!targetTewasKaliIni || stNow === 'tewas') {
            u.jumlahKejahatan += 1;
            u.tingkatKejahatan = stNow === 'tewas' ? 'tewas' : 'pingsan';
            u.hukumanDetik = u.tingkatKejahatan === 'tewas' ? 60 : 30;
            u.lokasiKejadian = { x: posK.x, z: posK.z };
            // Langsung kabur bersembunyi ke Hutan & picu Polisi dari Kantor Polisi!
            u.faseJah = 'kabur_hutan';
            u.waktuFaseJah = 0;
            const aktHutan = ZONA_BANGUNAN_AI.hutan.titikAktivitas[u.jumlahKejahatan % ZONA_BANGUNAN_AI.hutan.titikAktivitas.length];
            u.ruteJah = buatRuteAI(posJah, 'hutan', u.jumlahKejahatan);
            u.idxRuteJah = 0;
            u.titikSembunyiHutan = aktHutan;
            if (u.fasePol === 'siaga') {
              u.fasePol = 'lari_ke_mobil';
              u.waktuFasePol = 0;
              u.rutePol = [
                ...(posPol.z < -184.5 ? [{ x: 145.0, z: -185.8 }] : []),
                { x: 145.0, z: -179.5 },
                { x: 145.0, z: -175.5 },
                { x: 145.0, z: -170.5 },
                { x: (mob ? mob.position.x : u.posMobilAwal.x) + 1.45, z: (mob ? mob.position.z : u.posMobilAwal.z) + 0.25 }
              ];
              u.idxRutePol = 0;
            }
          }
        }
      }
    } else if (!jahSedangTakBerdaya && u.faseJah === 'kabur_hutan') {
      const wp = u.ruteJah[Math.min(u.idxRuteJah, u.ruteJah.length - 1)] || ZONA_BANGUNAN_AI.hutan.koridorPintuDalam;
      const h = navigasiLangkahAI(jah, wp, dt, {
        kecepatan: 5.5, pijakanDasar: opsi.pijakanDasar, aktor: opsi.aktor, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navJah
      });
      if (h.sampai) {
        if (u.idxRuteJah + 1 < u.ruteJah.length) u.idxRuteJah += 1;
        else {
          u.faseJah = 'sembunyi_hutan';
          u.waktuFaseJah = 0;
        }
      }
      if (typeof animasikan === 'function') animasikan(jah, h.menungguPintu ? 'diam' : 'kabur_hutan', waktu, dt);
    } else if (!jahSedangTakBerdaya && u.faseJah === 'sembunyi_hutan') {
      if (typeof animasikan === 'function') animasikan(jah, 'sembunyi_hutan', waktu, dt);
    }

    // ----------------- 2. AI POLISI & PENAHANAN -----------------
    const kewenanganPol = typeof cekKewenanganMenjalankanTugas === 'function'
      ? cekKewenanganMenjalankanTugas('polisi', { karakter: pol, unitPolisi: u })
      : { bolehJalanTugas: true, statusTugas: 'aktif', statusKarakter: 'sehat' };
    const polTakBerdaya = !kewenanganPol.bolehJalanTugas;
    if (polTakBerdaya) {
      // Batas kewenangan (constraints.js): saat Polisi jatuh/pingsan/tewas/dirawat medis, JEDA tugasnya dan diam terkapar!
      u.statusTugasPol = kewenanganPol.statusTugas;
      u.polDijedaMedis = true;
      if (!u._polSudahTurunMedis) {
        u._polSudahTurunMedis = true;
        if (['lari_ke_mobil', 'naik_ke_tkp', 'kejar_hutan', 'tangkap_borgol', 'jemput_tangkapan_hansip', 'giring_ke_mobil', 'masukkan_ke_mobil', 'lari_ke_mobil_laka', 'menuju_tkp_laka', 'catat_kejadian_laka'].includes(u.fasePol)) {
          u.fasePolSebelumPause = u.fasePol;
        }
        _pulihkanSkalaAI(pol);
        if (mob && mob.position && (u.fasePol === 'naik_ke_tkp' || u.fasePol === 'menuju_tkp_laka' || u.fasePol === 'bawa_ke_kantor' || u.fasePol === 'pulang_kantor' || u.polSedangMenyetirHansip)) {
          if (typeof putarRodaMobil === 'function') putarRodaMobil(mob, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: false });
          if (polData && typeof polData.aturSirine === 'function') polData.aturSirine(false);
          const pTurunPol = _duniaDariLokalMobilPolisi(mob, 1.85, 0, 0.34, 0);
          const nyTurunPol = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pTurunPol.x, pTurunPol.z) ?? 0.1) : 0.1;
          _aturAktorPosisiAI(pol, pTurunPol.x, nyTurunPol, pTurunPol.z, pTurunPol.rotY);
          if (u.fasePol === 'bawa_ke_kantor' && u.faseJah === 'di_mobil') {
            const pTurunJah = _duniaDariLokalMobilPolisi(mob, -1.75, 0, -0.78, Math.PI / 2);
            _aturAktorPosisiAI(jah, pTurunJah.x, nyTurunPol, pTurunJah.z, pTurunJah.rotY);
            if (jah.userData && jah.userData.alatBorgol) jah.userData.alatBorgol.visible = false;
            u.faseJah = 'kabur_hutan';
            u.ditangkapOleh = null;
          }
          u.polSedangMenyetirHansip = false;
        } else if ((u.fasePol === 'tangkap_borgol' || u.fasePol === 'giring_ke_mobil') && u.faseJah === 'tertangkap' && !jahSedangTakBerdaya) {
          if (jah.userData && jah.userData.alatBorgol) jah.userData.alatBorgol.visible = false;
          u.faseJah = 'kabur_hutan';
          u.ditangkapOleh = null;
        }
        if (typeof sinkronKotakKendaraan === 'function' && mob) sinkronKotakKendaraan(mob);
      }
      if (u.faseJah === 'penjara') {
        _aturAktorPosisiAI(jah, u.posSelTahanan.x, u.posSelTahanan.y, u.posSelTahanan.z, 0);
        if (typeof animasikan === 'function') animasikan(jah, 'terborgol_diam', waktu, dt);
        if (selData) selData.aturPintuSel(0);
        u.sisaPenjara = Math.max(0, u.sisaPenjara - dt);
        if (u.sisaPenjara <= 0) {
          u.faseJah = 'bebas_keluar';
          u.waktuFaseJah = 0;
          _resetNavState(u.navJah);
          if (jah.userData && jah.userData.alatBorgol) jah.userData.alatBorgol.visible = false;
          if (selData) selData.aturPintuSel(1);
          u.ruteJah = [{ x: 153.8, z: -185.0 }, { x: 153.8, z: -180.8 }, { x: 145.0, z: -179.8 }, { x: 145.0, z: -176.2 }, { x: 145.0, z: -171.2 }];
          u.idxRuteJah = 0;
        }
      }
      continue;
    } else if (u.polDijedaMedis) {
      // Polisi baru sembuh kembali sehat setelah dirawat Tim Medis RS -> lanjutkan pengejaran bila Penjahat aktif!
      u.polDijedaMedis = false;
      u.statusTugasPol = 'aktif';
      u._polSudahTurunMedis = false;
      _resetNavState(u.navPol);
      const jahTakAktifMedis = typeof apakahPenjahatTakBerdayaMedis === 'function' ? apakahPenjahatTakBerdayaMedis(jah, u) : false;
      const perluLanjutKejar = !jahTakAktifMedis && !['penjara', 'bebas_keluar'].includes(u.faseJah) &&
        (['serang', 'menuju_curian', 'membobol_kendaraan', 'kabur_curian', 'kabur_hutan', 'sembunyi_hutan', 'tertangkap'].includes(u.faseJah) || !!u.fasePolSebelumPause);
      if (perluLanjutKejar) {
        if (u.ditangkapOleh === 'hansip') {
          u.fasePol = 'jemput_tangkapan_hansip';
        } else {
          if (u.faseJah === 'tertangkap') {
            if (jah.userData && jah.userData.alatBorgol) jah.userData.alatBorgol.visible = false;
            u.faseJah = 'kabur_hutan';
          }
          u.fasePol = 'kejar_hutan';
        }
        u.polSedangMenyetirHansip = false;
        u.rutePol = _rutePintasanPenjahat(posPol, posJah);
        u.idxRutePol = 0;
        u.timerHitungUlang = 0.4;
      } else {
        u.fasePol = 'siaga';
        u.polPulangMeja = true;
        u.rutePulangMeja = rencanakanRuteKeluarMasuk(posPol, u.posKantorStandby);
        u.idxPulangMeja = 0;
      }
      u.fasePolSebelumPause = null;
      u.waktuFasePol = 0;
    }
    u.statusTugasPol = 'aktif';
    u.waktuFasePol += dt;
    if (u.fasePol === 'siaga') {
      if (u.polPulangMeja) {
        const jDesk = Math.hypot(u.posKantorStandby.x - posPol.x, u.posKantorStandby.z - posPol.z);
        if (jDesk <= 0.65) {
          u.polPulangMeja = false;
          u.rutePulangMeja = [];
          u.idxPulangMeja = 0;
          _aturAktorPosisiAI(pol, u.posKantorStandby.x, u.posKantorStandby.y, u.posKantorStandby.z, u.posKantorStandby.rotY);
          if (typeof animasikan === 'function') animasikan(pol, 'diam', waktu, dt);
        } else {
          if (!Array.isArray(u.rutePulangMeja) || !u.rutePulangMeja.length) {
            u.rutePulangMeja = rencanakanRuteKeluarMasuk(posPol, u.posKantorStandby);
            u.idxPulangMeja = 0;
          }
          const wpDesk = u.rutePulangMeja[Math.min(u.idxPulangMeja || 0, u.rutePulangMeja.length - 1)] || u.posKantorStandby;
          const diAreaDalamRS = posPol.z < -92.5 && posPol.x >= 134.0 && posPol.x <= 166.0;
          const hDesk = navigasiLangkahAI(pol, wpDesk, dt, {
            kecepatan: 4.5, pijakanDasar: opsi.pijakanDasar, aktor: [], pemain: null, kolisi3D: opsi.kolisi3D, stateNav: u.navPol, radiusSampai: 0.45
          });
          if (hDesk.sampai && !(diAreaDalamRS && hDesk.dilewatiKarenaMacet)) {
            if ((u.idxPulangMeja || 0) + 1 < u.rutePulangMeja.length) u.idxPulangMeja = (u.idxPulangMeja || 0) + 1;
            else {
              u.polPulangMeja = false;
              u.rutePulangMeja = [];
              _aturAktorPosisiAI(pol, u.posKantorStandby.x, u.posKantorStandby.y, u.posKantorStandby.z, u.posKantorStandby.rotY);
            }
          }
          if (typeof animasikan === 'function') animasikan(pol, hDesk.menungguPintu ? 'diam' : 'jalan', waktu, dt);
        }
      } else {
        _aturAktorPosisiAI(pol, u.posKantorStandby.x, u.posKantorStandby.y, u.posKantorStandby.z, u.posKantorStandby.rotY);
        if (typeof animasikan === 'function') animasikan(pol, u.posKantorStandby.z < -185.0 ? 'duduk_tunggu' : 'diam', waktu, dt);
      }
      if (selData) selData.aturPintuSel(0);
      // Tangkap juga laporan jika ada NPC pingsan/tewas lain sementara penjahat berkeliaran sehat & tidak sedang jeda pulih RS
      if (!jahSedangTakBerdaya && u.faseJah === 'patroli' && u.jedaPatroliJah <= 0 && typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined') {
        const korbanLain = DAFTAR_TARGET_PERTARUNGAN.find(t => !t.sumberLaka && (t.status === 'pingsan' || t.status === 'tewas'));
        if (korbanLain && korbanLain.karakter !== jah) {
          u.tingkatKejahatan = korbanLain.status === 'tewas' ? 'tewas' : 'pingsan';
          u.hukumanDetik = u.tingkatKejahatan === 'tewas' ? 60 : 30;
          u.lokasiKejadian = { ...korbanLain.posisiDunia };
          u.faseJah = 'kabur_hutan';
          u.ruteJah = buatRuteAI(posJah, 'hutan', 0);
          u.idxRuteJah = 0;
          u.fasePol = 'lari_ke_mobil';
          u.waktuFasePol = 0;
          u.polPulangMeja = false;
          u.mobilSudahDibawaHansip = false;
          u.rutePol = [
            ...(posPol.z < -184.5 ? [{ x: 145.0, z: -185.8 }] : []),
            { x: 145.0, z: -179.5 },
            { x: 145.0, z: -175.5 },
            { x: 145.0, z: -170.5 },
            { x: (mob ? mob.position.x : u.posMobilAwal.x) + 1.45, z: (mob ? mob.position.z : u.posMobilAwal.z) + 0.25 }
          ];
          u.idxRutePol = 0;
        }
      }
    } else if (u.fasePol === 'lari_ke_mobil_laka') {
      const wp = u.rutePol[Math.min(u.idxRutePol, u.rutePol.length - 1)] || u.posMobilAwal;
      const h = navigasiLangkahAI(pol, wp, dt, {
        kecepatan: 6.5, pijakanDasar: opsi.pijakanDasar, aktor: opsi.aktor, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navPol
      });
      if (typeof animasikan === 'function') animasikan(pol, h.menungguPintu ? 'diam' : 'lari', waktu, dt);
      if (h.sampai) {
        if (u.idxRutePol + 1 < u.rutePol.length) u.idxRutePol += 1;
        else {
          u.fasePol = 'menuju_tkp_laka';
          u.waktuFasePol = 0;
          if (polData) polData.aturSirine(true);
          u.jalurMobil = _buatJalurMobilPolisi(mob ? mob.position : u.posMobilAwal, u.titikParkirLaka || u.lokasiKejadianLaka, false);
          u.idxMobil = 0;
          _resetNavState(u.navPol);
        }
      }
    } else if (u.fasePol === 'menuju_tkp_laka') {
      _tempatkanDiKursiMobilPolisi(pol, mob, 'kursiSupir', 'duduk', waktu, dt);
      const sampaiTkpLaka = _gerakMobilPolisi(u, dt, 22.0, opsi);
      if (sampaiTkpLaka) {
        u.fasePol = 'catat_kejadian_laka';
        u.waktuFasePol = 0;
        u.timerCatatLaka = 0;
        u._polSudahDekatLaka = false;
        if (polData) polData.aturSirine(false);
        if (mob && mob.position) {
          const pKeluar = _duniaDariLokalMobilPolisi(mob, 1.85, 0, 0.34, 0);
          const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pKeluar.x, pKeluar.z) ?? 0.1) : 0.1;
          _aturAktorPosisiAI(pol, pKeluar.x, ny, pKeluar.z, pKeluar.rotY);
        }
        _resetNavState(u.navPol);
      }
    } else if (u.fasePol === 'catat_kejadian_laka') {
      const targetLaka = u.lokasiKejadianLaka || u.titikParkirLaka || posPol;
      const distTkp = Math.hypot(targetLaka.x - posPol.x, targetLaka.z - posPol.z);
      if (u.waktuFasePol < 2.2 && distTkp > 2.4 && !u._polSudahDekatLaka) {
        const hLaka = navigasiLangkahAI(pol, targetLaka, dt, {
          kecepatan: 5.0, pijakanDasar: opsi.pijakanDasar, aktor: opsi.aktor, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navPol, radiusSampai: 2.0
        });
        if (typeof animasikan === 'function') animasikan(pol, 'jalan', waktu, dt);
        if (hLaka.sampai) u._polSudahDekatLaka = true;
      } else {
        u._polSudahDekatLaka = true;
        u.timerCatatLaka = (u.timerCatatLaka || 0) + dt;
        if (u.misiLaka) u.misiLaka.statusPolisi = 'sedang_mencatat';
        const hadapTkp = Math.atan2(targetLaka.x - posPol.x, targetLaka.z - posPol.z);
        _aturAktorPosisiAI(pol, posPol.x, posPol.y, posPol.z, hadapTkp);
        if (typeof animasikan === 'function') animasikan(pol, 'diam', waktu, dt);
        if (u.timerCatatLaka >= 2.0) {
          const pPintu = mob ? _duniaDariLokalMobilPolisi(mob, 1.85, 0, 0.34, 0) : u.posMobilAwal;
          const jMob = Math.hypot(pPintu.x - posPol.x, pPintu.z - posPol.z);
          if (jMob > 1.2) {
            navigasiLangkahAI(pol, pPintu, dt, {
              kecepatan: 5.5, pijakanDasar: opsi.pijakanDasar, aktor: opsi.aktor, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navPol, radiusSampai: 0.9
            });
            if (typeof animasikan === 'function') animasikan(pol, 'jalan', waktu, dt);
          } else {
            if (u.misiLaka) {
              u.misiLaka.statusPolisi = u.misiLaka.kendaraanMotor ? 'amankan_kendaraan_laka' : 'selesai_dicatat';
              u.misiLaka.selesaiDicatat = true;
              u.misiLaka.waktuDicatat = Date.now();
              u.misiLaka.catatan = `${u.misiLaka.catatan} [Dicatat Polisi di TKP${u.misiLaka.kendaraanMotor ? ' & mengamankan kendaraan kecelakaan' : ''}]`;
              if (u.misiLaka.kendaraanMotor) {
                const mot = u.misiLaka.kendaraanMotor;
                const sudahDiangkutPolantas = !!(mot.userData && mot.userData.sedangDiangkutPolantas)
                  || !!u.misiLaka.kendaraanDiamankan
                  || (u.misiLaka.entriMotor && u.misiLaka.entriMotor.status === 'diamankan_polisi');
                if (!sudahDiangkutPolantas) {
                  if (mot.userData && mot.userData.dinamika) {
                    mot.userData.dinamika.sedangJatuh = false;
                    mot.userData.dinamika.vx = 0;
                    mot.userData.dinamika.vz = 0;
                    mot.userData.dinamika.vRotY = 0;
                  }
                  if (mot.userData && mot.userData.kendaraan) mot.userData.kendaraan.rollJatuh = 0;
                  mot.userData.kendaraanKecelakaan = true;
                  u.motorLakaDiamankan = mot;
                  u.laporanMotorLaka = u.misiLaka;
                  if (u.misiLaka.entriMotor) {
                    u.misiLaka.entriMotor.status = 'dibawa_polisi';
                    u.misiLaka.entriMotor.menungguDiamankanPolisi = false;
                  }
                }
              }
            }
            u.misiLaka = null;
            u._polSudahDekatLaka = false;
            u.jalurMobil = _buatJalurMobilPolisi(mob ? mob.position : u.posMobilAwal, u.posMobilAwal, true);
            u.idxMobil = 0;
            u.fasePol = 'pulang_kantor';
            u.waktuFasePol = 0;
            _resetNavState(u.navPol);
          }
        }
      }
    } else if (u.fasePol === 'lari_ke_mobil') {
      const wp = u.rutePol[Math.min(u.idxRutePol, u.rutePol.length - 1)] || u.posMobilAwal;
      const h = navigasiLangkahAI(pol, wp, dt, {
        kecepatan: 6.8, pijakanDasar: opsi.pijakanDasar, aktor: opsi.aktor, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navPol
      });
      if (typeof animasikan === 'function') animasikan(pol, h.menungguPintu ? 'diam' : 'lari', waktu, dt);
      if (h.sampai) {
        if (u.idxRutePol + 1 < u.rutePol.length) u.idxRutePol += 1;
        else {
          u.fasePol = 'naik_ke_tkp';
          u.waktuFasePol = 0;
          if (polData) {
            polData.aturSirine(true);
            if (typeof polData.aturPintuSupir === 'function') polData.aturPintuSupir(0);
            if (typeof polData.aturPintuTahanan === 'function') polData.aturPintuTahanan(0);
          }
          u.titikParkirTKP = _titikParkirPolisiTKP(u.lokasiKejadian, opsi);
          u.jalurMobil = _buatJalurMobilPolisi(mob ? mob.position : u.posMobilAwal, u.titikParkirTKP, false);
          u.idxMobil = 0;
          u.timerKejarMobil = 0;
          _resetNavState(u.navPol);
        }
      }
    } else if (u.fasePol === 'naik_ke_tkp') {
      _tempatkanDiKursiMobilPolisi(pol, mob, 'kursiSupir', 'duduk', waktu, dt);
      // Jika penjahat sedang kabur mengendarai motor/mobil curian, perbarui sasaran pencegatan secara dinamis
      if (u.faseJah === 'kabur_curian') {
        u.timerKejarMobil = (u.timerKejarMobil || 0) + dt;
        const jMobKeJah = mob ? Math.hypot(mob.position.x - posJah.x, mob.position.z - posJah.z) : 99;
        if (jMobKeJah <= 12.0 && u.waktuFasePol >= 2.0) {
          // Hadang di pinggir jalan depan pelaku curanmor -> penjahat melompat turun lari ke Hutan!
          u.idxMobil = Math.max(0, u.jalurMobil.length - 1);
          const vc = u.kendaraanCurian;
          if (vc && vc.position) {
            const kdC = (vc.userData && vc.userData.kendaraan) || {};
            if (typeof putarRodaMobil === 'function') putarRodaMobil(vc, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: false, sudutWheelie: 0 });
            _pulihkanSkalaAI(jah);
            const pTurun = _duniaDariLokalMobilPolisi(vc, kdC.titikMasuk ? kdC.titikMasuk.x : 1.35, 0, 0, 0);
            _aturAktorPosisiAI(jah, pTurun.x, typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pTurun.x, pTurun.z) ?? 0.1) : 0.1, pTurun.z, pTurun.rotY);
            if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(vc);
          }
          u.faseJah = 'kabur_hutan';
          u.waktuFaseJah = 0;
          u.ruteJah = buatRuteAI(_posDuniaAI(jah), 'hutan', u.jumlahKejahatan);
          u.idxRuteJah = 0;
          _resetNavState(u.navJah);
        } else if (u.timerKejarMobil >= 1.6) {
          u.timerKejarMobil = 0;
          if (u.titikParkirTKP && Math.hypot(posJah.x - u.titikParkirTKP.x, posJah.z - u.titikParkirTKP.z) >= 14.0) {
            u.titikParkirTKP = _titikParkirPolisiTKP(posJah, opsi);
            u.jalurMobil = _buatJalurMobilPolisi(mob ? mob.position : u.posMobilAwal, u.titikParkirTKP, false);
            u.idxMobil = 0;
          }
        }
      } else if (
        u.faseJah !== 'kabur_curian' &&
        u.faseJah !== 'membobol_kendaraan' &&
        !['tertangkap', 'di_mobil', 'antar_sel', 'penjara', 'bebas_keluar'].includes(u.faseJah) &&
        mob && Math.hypot(mob.position.x - posJah.x, mob.position.z - posJah.z) <= 5.5
      ) {
        // Begitu mobil polisi berpapasan dekat dengan penjahat di kota/pinggir sungai, langsung turun menyergap!
        u.idxMobil = Math.max(0, (u.jalurMobil ? u.jalurMobil.length : 1) - 1);
        if (typeof putarRodaMobil === 'function') putarRodaMobil(mob, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: true });
        if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mob);
      }
      const sampaiTKP = _gerakMobilPolisi(u, dt, 22.0, opsi);
      if (sampaiTKP) {
        if (mob && mob.rotation && u.titikParkirTKP && Number.isFinite(u.titikParkirTKP.rotY)) {
          mob.position.set(u.titikParkirTKP.x, typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(u.titikParkirTKP.x, u.titikParkirTKP.z) ?? mob.position.y) : mob.position.y, u.titikParkirTKP.z);
          mob.rotation.y = u.titikParkirTKP.rotY;
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mob);
        }
        u.fasePol = 'kejar_hutan';
        u.waktuFasePol = 0;
        if (mob && mob.position) {
          const pKeluar = _duniaDariLokalMobilPolisi(mob, 1.85, 0, 0.34, 0);
          const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pKeluar.x, pKeluar.z) ?? 0.1) : 0.1;
          _aturAktorPosisiAI(pol, pKeluar.x, ny, pKeluar.z, pKeluar.rotY);
        }
        _resetNavState(u.navPol);
        u.rutePol = _rutePintasanPenjahat(_posDuniaAI(pol), posJah);
        u.idxRutePol = 0;
        u.timerHitungUlang = 0.65;
      }
    } else if (u.fasePol === 'kejar_hutan') {
      u.timerHitungUlang -= dt;
      if (u.timerHitungUlang <= 0) {
        u.timerHitungUlang = 0.6;
        u.rutePol = _rutePintasanPenjahat(posPol, posJah);
        u.idxRutePol = 0;
      }
      const wp = u.rutePol[Math.min(u.idxRutePol, u.rutePol.length - 1)] || posJah;
      // Kecualikan collider Penjahat agar Polisi dapat mendekat langsung ke titik kolisi terdekat di belakang Penjahat
      const aktorKejar = _saringAktorTanpa(opsi.aktor, jah);
      const h = navigasiLangkahAI(pol, wp, dt, {
        kecepatan: 8.2, kecepatanBerenang: 5.4, bisaBerenang: true,
        pijakanDasar: opsi.pijakanDasar, aktor: aktorKejar, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navPol, radiusSampai: 0.45
      });
      if (h.sampai && u.idxRutePol + 1 < u.rutePol.length) u.idxRutePol += 1;
      if (typeof animasikan === 'function') animasikan(pol, h.sedangBerenang ? 'berenang' : (h.menungguPintu ? 'diam' : 'lari'), waktu, dt);

      const kondisiCuranmor = u.faseJah === 'kabur_curian' || u.faseJah === 'membobol_kendaraan';
      const dekatKolisiJah = _apakahDekatKolisiPenjahat(pol, jah, 2.55, 0.78);
      if (!jahSedangTakBerdaya && !['tertangkap', 'di_mobil', 'antar_sel', 'penjara', 'bebas_keluar'].includes(u.faseJah) && dekatKolisiJah) {
        if (kondisiCuranmor && u.kendaraanCurian && u.kendaraanCurian.position) {
          const kdC = (u.kendaraanCurian.userData && u.kendaraanCurian.userData.kendaraan) || {};
          if (typeof putarRodaMobil === 'function') putarRodaMobil(u.kendaraanCurian, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: false, sudutWheelie: 0 });
          _pulihkanSkalaAI(jah);
          const pTurun = _duniaDariLokalMobilPolisi(u.kendaraanCurian, kdC.titikMasuk ? kdC.titikMasuk.x : 1.35, 0, 0, 0);
          const pyTurun = _posDuniaAI(jah).y;
          _aturAktorPosisiAI(jah, pTurun.x, pyTurun, pTurun.z, pTurun.rotY);
        }
        u.fasePol = 'tangkap_borgol';
        u.faseJah = 'tertangkap';
        u.ditangkapOleh = 'polisi';
        u.waktuFasePol = 0;
        if (jah.userData && jah.userData.alatBorgol) jah.userData.alatBorgol.visible = true;
      }
    } else if (u.fasePol === 'jemput_tangkapan_hansip') {
      const pPintuMob = mob ? _duniaDariLokalMobilPolisi(mob, -1.75, 0, -0.78, Math.PI / 2) : u.posMobilAwal;
      const hspUnit = DAFTAR_HANSIP_AI[0] || null;
      const hspAktif = hspUnit ? hspUnit.hansip : null;
      const pHan = hspAktif && hspAktif.position ? _posDuniaAI(hspAktif) : posJah;
      const jMobKeJah = mob ? Math.hypot(mob.position.x - posJah.x, mob.position.z - posJah.z) : 99;
      if (u.polSedangMenyetirHansip && mob && mob.position) {
        _tempatkanDiKursiMobilPolisi(pol, mob, 'kursiSupir', 'duduk', waktu, dt);
        const sampaiDekat = _gerakMobilPolisi(u, dt, 22.0, opsi) || jMobKeJah <= 20.0;
        if (sampaiDekat) {
          u.polSedangMenyetirHansip = false;
          if (typeof putarRodaMobil === 'function') putarRodaMobil(mob, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: true });
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mob);
          const pKeluar = _duniaDariLokalMobilPolisi(mob, -1.85, 0, -1.25, Math.PI * 0.25);
          const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pKeluar.x, pKeluar.z) ?? 0.1) : 0.1;
          _aturAktorPosisiAI(pol, pKeluar.x, ny, pKeluar.z, pKeluar.rotY);
          _resetNavState(u.navPol);
        }
      } else {
        // Polisi segera berlari mendekati Hansip & Penjahat untuk menerima serah-terima tahanan
        const targetTemu = { x: posJah.x, z: posJah.z };
        const jPolKeJah = Math.hypot(posJah.x - posPol.x, posJah.z - posPol.z);
        const jPolKeHan = Math.hypot(pHan.x - posPol.x, pHan.z - posPol.z);
        const siapSerah = !hspUnit || hspUnit.fase === 'serahkan_ke_polisi';
        if (jPolKeJah > 2.8 && jPolKeHan > 2.8) {
          u.timerHitungUlang -= dt;
          if (!u.rutePol.length || u.idxRutePol >= u.rutePol.length || u.timerHitungUlang <= 0) {
            u.rutePol = _rutePintasanPenjahat(posPol, targetTemu);
            u.idxRutePol = 0;
            u.timerHitungUlang = 0.55;
          }
          const wp = u.rutePol[Math.min(u.idxRutePol, u.rutePol.length - 1)] || targetTemu;
          const aktorSerah = _saringAktorTanpa(_saringAktorTanpa(opsi.aktor, jah), hspAktif);
          const h = navigasiLangkahAI(pol, wp, dt, {
            kecepatan: 8.6, kecepatanBerenang: 5.5, bisaBerenang: true,
            pijakanDasar: opsi.pijakanDasar, aktor: aktorSerah, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navPol, radiusSampai: 0.65
          });
          if (h.sampai && u.idxRutePol + 1 < u.rutePol.length) u.idxRutePol += 1;
          if (typeof animasikan === 'function') animasikan(pol, h.sedangBerenang ? 'berenang' : (h.menungguPintu ? 'diam' : 'lari'), waktu, dt);
        } else {
          const hadapJah = Math.atan2(posJah.x - posPol.x, posJah.z - posPol.z);
          _aturAktorPosisiAI(pol, posPol.x, posPol.y, posPol.z, hadapJah);
          if (typeof animasikan === 'function') animasikan(pol, 'diam', waktu, dt);
        }
        const posPolNow = _posDuniaAI(pol);
        const jSerahJah = Math.hypot(posJah.x - posPolNow.x, posJah.z - posPolNow.z);
        const jSerahHan = Math.hypot(pHan.x - posPolNow.x, pHan.z - posPolNow.z);
        if (siapSerah && (jSerahJah <= 3.1 || jSerahHan <= 3.1)) {
          // Hansip menyerahkan Penjahat ke Polisi -> Polisi membawanya masuk ke Mobil Polisi!
          u.ditangkapOleh = null;
          u.waktuFasePol = 0;
          _resetNavState(u.navPol);
          _resetNavState(u.navJah);
          const jJahKePintu = Math.hypot(posJah.x - pPintuMob.x, posJah.z - pPintuMob.z);
          if (jJahKePintu <= 2.35) {
            u.fasePol = 'masukkan_ke_mobil';
            u.faseJah = 'tertangkap';
          } else {
            u.fasePol = 'giring_ke_mobil';
            u.faseJah = 'tertangkap';
            u.ruteJah = _rutePintasanPenjahat(posJah, pPintuMob);
            u.idxRuteJah = 0;
          }
        }
      }
    } else if (u.fasePol === 'tangkap_borgol') {
      const hadapJ = Math.atan2(posJah.x - posPol.x, posJah.z - posPol.z);
      _aturAktorPosisiAI(pol, posPol.x, posPol.y, posPol.z, hadapJ);
      _aturAktorPosisiAI(jah, posJah.x, posJah.y, posJah.z, hadapJ + Math.PI);
      const pr = Math.min(1, u.waktuFasePol / 1.05);
      if (typeof animasikan === 'function') {
        animasikan(pol, 'tangkap_borgol', pr, dt);
        animasikan(jah, 'terborgol_diam', waktu, dt);
      }
      if (u.waktuFasePol >= 1.05) {
        u.fasePol = 'giring_ke_mobil';
        u.faseJah = 'tertangkap';
        u.waktuFasePol = 0;
        const pPintu = mob ? _duniaDariLokalMobilPolisi(mob, -1.75, 0, -0.78, Math.PI / 2) : u.posMobilAwal;
        u.ruteJah = _rutePintasanPenjahat(_posDuniaAI(jah), pPintu);
        u.idxRuteJah = 0;
        u.navJah.jalurDetour = []; u.navJah.timerDetour = 0;
        u.navPol.jalurDetour = []; u.navPol.timerDetour = 0;
      }
    } else if (u.fasePol === 'giring_ke_mobil') {
      const pPintu = mob ? _duniaDariLokalMobilPolisi(mob, -1.75, 0, -0.78, Math.PI / 2) : u.posMobilAwal;
      const wp = u.ruteJah[Math.min(u.idxRuteJah, u.ruteJah.length - 1)] || pPintu;
      // Penjahat terborgol berjalan di depan menuju mobil polisi, sedangkan polisi mengawal & memegang bahunya dari belakang
      const hj = navigasiLangkahAI(jah, wp, dt, {
        kecepatan: 5.2, kecepatanBerenang: 4.5, bisaBerenang: true,
        pijakanDasar: opsi.pijakanDasar, aktor: opsi.aktor, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navJah, radiusSampai: 0.95
      });
      const pjNow = _posDuniaAI(jah);
      const hadapJah = pjNow.rotY || 0;
      const targetPol = { x: pjNow.x - Math.sin(hadapJah) * 0.95, z: pjNow.z - Math.cos(hadapJah) * 0.95 };
      const jarakKeTargetPol = Math.hypot(targetPol.x - posPol.x, targetPol.z - posPol.z);
      let polBerenang = false;
      if (jarakKeTargetPol <= 2.4) {
        const hp = navigasiLangkahAI(pol, targetPol, dt, {
          kecepatan: Math.max(5.2, jarakKeTargetPol / Math.max(0.05, dt)), kecepatanBerenang: 4.8, bisaBerenang: true,
          pijakanDasar: opsi.pijakanDasar, aktor: [], pemain: null, kolisi3D: opsi.kolisi3D, stateNav: u.navPol, radiusSampai: 0.12
        });
        polBerenang = !!hp.sedangBerenang;
        _aturAktorPosisiAI(pol, hp.x !== undefined ? hp.x : posPol.x, hp.y !== undefined ? hp.y : posPol.y, hp.z !== undefined ? hp.z : posPol.z, hadapJah);
      } else {
        const hp = navigasiLangkahAI(pol, targetPol, dt, {
          kecepatan: 6.4, kecepatanBerenang: 5.0, bisaBerenang: true,
          pijakanDasar: opsi.pijakanDasar, aktor: opsi.aktor, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navPol, radiusSampai: 0.45
        });
        polBerenang = !!hp.sedangBerenang;
      }
      if (typeof animasikan === 'function') {
        animasikan(jah, hj.sedangBerenang ? 'berenang' : (hj.menungguPintu ? 'terborgol_diam' : 'terborgol_jalan'), waktu, dt);
        animasikan(pol, polBerenang ? 'berenang' : (hj.menungguPintu ? 'diam' : 'giring_polisi'), waktu, dt);
      }
      const dekatPintuMobil = Math.hypot(pjNow.x - pPintu.x, pjNow.z - pPintu.z) <= 2.35;
      if (dekatPintuMobil) {
        u.fasePol = 'masukkan_ke_mobil';
        u.faseJah = 'tertangkap';
        u.waktuFasePol = 0;
      } else if (hj.sampai) {
        if (u.idxRuteJah + 1 < u.ruteJah.length) u.idxRuteJah += 1;
        else {
          u.fasePol = 'masukkan_ke_mobil';
          u.faseJah = 'tertangkap';
          u.waktuFasePol = 0;
        }
      }
    } else if (u.fasePol === 'masukkan_ke_mobil') {
      const durasiMasuk = 1.85;
      const prog = Math.min(1, u.waktuFasePol / durasiMasuk);
      const yMob = mob && mob.position ? mob.position.y : 0.1;
      if (prog < 0.24) {
        // Tahap A: Polisi buka pintu belakang kiri mobil & posisikan penjahat di ambang pintu
        const fOpen = prog / 0.24;
        if (polData && typeof polData.aturPintuTahanan === 'function') polData.aturPintuTahanan(fOpen);
        const pPolDoor = mob ? _duniaDariLokalMobilPolisi(mob, -1.78, 0, -1.25, Math.PI * 0.25) : posPol;
        const pJahDoor = mob ? _duniaDariLokalMobilPolisi(mob, -1.55, 0, -0.68, Math.PI * 0.5) : posJah;
        _aturAktorPosisiAI(pol, pPolDoor.x, yMob, pPolDoor.z, pPolDoor.rotY);
        _aturAktorPosisiAI(jah, pJahDoor.x, yMob, pJahDoor.z, pJahDoor.rotY);
        if (typeof animasikan === 'function') {
          animasikan(pol, 'masukkan_tahanan', fOpen * 0.35, dt);
          animasikan(jah, 'terborgol_diam', waktu, dt);
        }
      } else if (prog < 0.74) {
        // Tahap B: Penjahat menundukkan kepala & melangkah masuk ke kursi tahanan dibantu polisi
        const fBoard = (prog - 0.24) / 0.50;
        const sm = fBoard * fBoard * (3 - 2 * fBoard);
        if (polData && typeof polData.aturPintuTahanan === 'function') polData.aturPintuTahanan(1);
        const lx = -1.55 + (-0.44 - (-1.55)) * sm;
        const ly = 0.08 * (1 - sm) + 0.24 * Math.sin(sm * Math.PI) + 0.20 * sm;
        const lz = -0.68 + (-0.56 - (-0.68)) * sm;
        const lRot = Math.PI * 0.5 * (1 - sm);
        const pJahIn = mob ? _duniaDariLokalMobilPolisi(mob, lx, ly - yMob + 0.0, lz, lRot) : posJah;
        const pPolBimbing = mob ? _duniaDariLokalMobilPolisi(mob, -1.68, 0, -1.18, Math.PI * 0.28) : posPol;
        _aturAktorPosisiAI(jah, pJahIn.x, pJahIn.y, pJahIn.z, pJahIn.rotY);
        _aturAktorPosisiAI(pol, pPolBimbing.x, yMob, pPolBimbing.z, pPolBimbing.rotY);
        if (typeof animasikan === 'function') {
          animasikan(pol, 'masukkan_tahanan', 0.35 + fBoard * 0.65, dt);
          animasikan(jah, 'masuk_mobil_tahanan', fBoard, dt);
        }
      } else {
        // Tahap C: Tutup pintu tahanan rapat, polisi melangkah ke pintu supir kanan & bersiap berangkat
        const fClose = (prog - 0.74) / 0.26;
        if (polData && typeof polData.aturPintuTahanan === 'function') polData.aturPintuTahanan(Math.max(0, 1 - fClose * 1.4));
        if (polData && typeof polData.aturPintuSupir === 'function') polData.aturPintuSupir(Math.sin(fClose * Math.PI));
        _tempatkanDiKursiMobilPolisi(jah, mob, 'kursiTahanan', 'duduk', waktu, dt);
        const lxPol = -1.68 + (1.58 - (-1.68)) * fClose;
        const lzPol = fClose < 0.45 ? -1.45 : (-1.45 + (0.26 - (-1.45)) * ((fClose - 0.45) / 0.55));
        const pPolWalk = mob ? _duniaDariLokalMobilPolisi(mob, lxPol, 0, lzPol, -Math.PI * 0.5) : posPol;
        _aturAktorPosisiAI(pol, pPolWalk.x, yMob, pPolWalk.z, pPolWalk.rotY);
        if (typeof animasikan === 'function') animasikan(pol, 'jalan', waktu, dt);
      }
      if (u.waktuFasePol >= durasiMasuk) {
        if (polData && typeof polData.aturPintuTahanan === 'function') polData.aturPintuTahanan(0);
        if (polData && typeof polData.aturPintuSupir === 'function') polData.aturPintuSupir(0);
        u.fasePol = 'bawa_ke_kantor';
        u.faseJah = 'di_mobil';
        u.waktuFasePol = 0;
        _resetNavState(u.navJah);
        _resetNavState(u.navPol);
        if (polData) polData.aturSirine(true);
        u.jalurMobil = _buatJalurMobilPolisi(mob ? mob.position : pPintu, u.posMobilAwal, true);
        u.idxMobil = 0;
      }
    } else if (u.fasePol === 'bawa_ke_kantor') {
      _tempatkanDiKursiMobilPolisi(pol, mob, 'kursiSupir', 'duduk', waktu, dt);
      _tempatkanDiKursiMobilPolisi(jah, mob, 'kursiTahanan', 'duduk', waktu, dt);
      const sampaiKantor = _gerakMobilPolisi(u, dt, 22.0, opsi);
      if (sampaiKantor) {
        if (mob) {
          mob.position.set(u.posMobilAwal.x, u.posMobilAwal.y, u.posMobilAwal.z);
          if (mob.rotation) mob.rotation.y = u.posMobilAwal.rotY || 0;
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mob);
        }
        if (polData) polData.aturSirine(false);
        u.fasePol = 'keluar_mobil_kantor';
        u.faseJah = 'antar_sel';
        u.waktuFasePol = 0;
        _resetNavState(u.navJah);
        _resetNavState(u.navPol);
      }
    } else if (u.fasePol === 'keluar_mobil_kantor') {
      const durasiTurun = 1.25;
      const prog = Math.min(1, u.waktuFasePol / durasiTurun);
      const fBuka = prog < 0.7 ? Math.min(1, prog / 0.25) : Math.max(0, 1 - (prog - 0.7) / 0.3);
      if (polData && typeof polData.aturPintuTahanan === 'function') polData.aturPintuTahanan(fBuka);
      if (polData && typeof polData.aturPintuSupir === 'function') polData.aturPintuSupir(prog < 0.35 ? Math.sin((prog / 0.35) * Math.PI) : 0);
      const sm = Math.min(1, Math.max(0, (prog - 0.15) / 0.65));
      const yMob = mob && mob.position ? mob.position.y : 0.1;
      const lx = -0.50 + (-1.95 - (-0.50)) * sm;
      const ly = 0.14 * (1 - sm) + 0.22 * Math.sin(sm * Math.PI) + 0.08 * sm;
      const lz = -0.68 + (-0.72 - (-0.68)) * sm;
      const pJahOut = mob ? _duniaDariLokalMobilPolisi(mob, lx, ly - yMob, lz, -Math.PI * 0.5 * sm) : u.posMobilAwal;
      const pPolOut = mob ? _duniaDariLokalMobilPolisi(mob, -2.05, 0, -1.55, Math.PI * 0.25) : u.posMobilAwal;
      _aturAktorPosisiAI(jah, pJahOut.x, pJahOut.y, pJahOut.z, pJahOut.rotY);
      _aturAktorPosisiAI(pol, pPolOut.x, yMob, pPolOut.z, pPolOut.rotY);
      if (typeof animasikan === 'function') {
        animasikan(pol, 'masukkan_tahanan', 1 - sm, dt);
        animasikan(jah, 'masuk_mobil_tahanan', Math.max(0, 1 - sm), dt);
      }
      if (u.waktuFasePol >= durasiTurun) {
        if (polData && typeof polData.aturPintuTahanan === 'function') polData.aturPintuTahanan(0);
        if (polData && typeof polData.aturPintuSupir === 'function') polData.aturPintuSupir(0);
        u.fasePol = 'antar_ke_sel';
        u.faseJah = 'antar_sel';
        u.waktuFasePol = 0;
        _resetNavState(u.navJah);
        _resetNavState(u.navPol);
        // Langsung arahkan masuk melalui poros tengah pintu depan Kantor Polisi menuju lorong Sel Penjara
        u.ruteJah = [
          { x: 145.0, z: -171.2 },
          { x: 145.0, z: -176.2 },
          { x: 145.0, z: -179.8 },
          { x: 153.8, z: -180.8 },
          { x: 153.8, z: -185.0 },
          { x: u.posSelTahanan.x, z: u.posSelTahanan.z }
        ];
        u.idxRuteJah = 0;
      }
    } else if (u.fasePol === 'pulang_kantor') {
      _tempatkanDiKursiMobilPolisi(pol, mob, 'kursiSupir', 'duduk', waktu, dt);
      const sampaiMarkas = _gerakMobilPolisi(u, dt, 20.0, opsi);
      // Kawal kendaraan kecelakaan yang diamankan di belakang mobil polisi selama perjalanan kembali ke Kantor Polisi
      if (u.motorLakaDiamankan && mob && mob.position && !sampaiMarkas) {
        const motKaw = u.motorLakaDiamankan;
        const pKawal = _duniaDariLokalMobilPolisi(mob, 0, 0, -3.5, 0);
        const yKaw = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pKawal.x, pKawal.z) ?? mob.position.y) : mob.position.y;
        motKaw.position.set(pKawal.x, yKaw, pKawal.z);
        if (motKaw.rotation) motKaw.rotation.y = pKawal.rotY;
        if (typeof putarRodaMobil === 'function') putarRodaMobil(motKaw, dt * 20, 0, { kecepatan: 20, aktif: true, rollJatuh: 0 });
        if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(motKaw);
      }
      if (sampaiMarkas) {
        if (mob) {
          mob.position.set(u.posMobilAwal.x, u.posMobilAwal.y, u.posMobilAwal.z);
          if (mob.rotation) mob.rotation.y = u.posMobilAwal.rotY || 0;
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mob);
        }
        if (u.motorLakaDiamankan) {
          const motPark = u.motorLakaDiamankan;
          const slotIdx = (u.totalMotorDiamankan || 0) % 3;
          u.totalMotorDiamankan = (u.totalMotorDiamankan || 0) + 1;
          const xSlot = 158.5 + slotIdx * 1.65, zSlot = -169.5;
          const ySlot = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(xSlot, zSlot) ?? 0.1) : 0.1;
          motPark.position.set(xSlot, ySlot, zSlot);
          if (motPark.rotation) {
            motPark.rotation.x = 0;
            motPark.rotation.y = 0;
            motPark.rotation.z = 0;
          }
          motPark.userData.kendaraanKecelakaan = true;
          motPark.userData.sedangKecelakaan = false;
          if (typeof putarRodaMobil === 'function') putarRodaMobil(motPark, 0, 0, { kecepatan: 0, aktif: false, rollJatuh: 0 });
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(motPark);
          if (u.laporanMotorLaka) {
            u.laporanMotorLaka.kendaraanDiamankan = true;
            u.laporanMotorLaka.statusPolisi = 'diamankan_di_kantor_polisi';
            u.laporanMotorLaka.lokasiAmankan = { x: xSlot, z: zSlot };
            if (u.laporanMotorLaka.entriMotor) {
              const em = u.laporanMotorLaka.entriMotor;
              em.lokasiAmankanPolisi = { x: xSlot, y: ySlot, z: zSlot };
              em.motorSudahDiKantorPolisi = true;
              em.status = em.dicuriSaatLaka && (em.status === 'menunggu_di_kantor_polisi' || em.status === 'lapor_polisi_lalulintas')
                ? em.status
                : 'diamankan_polisi';
              em.menungguDiamankanPolisi = false;
            }
          }
          u.motorLakaDiamankan = null;
          u.laporanMotorLaka = null;
        }
        if (polData) polData.aturSirine(false);
        u.fasePol = 'siaga';
        u.polPulangMeja = true;
        u.waktuFasePol = 0;
      }
    } else if (u.fasePol === 'antar_ke_sel') {
      if (selData) selData.aturPintuSel(1);
      const wp = u.ruteJah[Math.min(u.idxRuteJah, u.ruteJah.length - 1)] || u.posSelTahanan;
      // Pengawalan lorong dalam ruangan memakai jalur koridor murni (bebas aktor agar Polisi & pemain tidak mendorong penjahat keluar tembok timur)
      const hj = navigasiLangkahAI(jah, wp, dt, {
        kecepatan: 4.5, pijakanDasar: opsi.pijakanDasar, aktor: [], pemain: null, kolisi3D: opsi.kolisi3D, stateNav: u.navJah, radiusSampai: 0.45
      });
      const pjNow = _posDuniaAI(jah);
      const hadapJah = pjNow.rotY || 0;
      if (hj.menungguPintu) {
        _aturAktorPosisiAI(pol, posPol.x, posPol.y, posPol.z, hadapJah);
        if (typeof animasikan === 'function') {
          animasikan(jah, 'terborgol_diam', waktu, dt);
          animasikan(pol, 'diam', waktu, dt);
        }
      } else {
        // Polisi selalu melewati poros pintu yang sama di belakang penjahat, lalu menjaga di depan pintu sel saat penjahat masuk sel
        let targetPolSel;
        if (u.idxRuteJah >= 4) {
          targetPolSel = { x: 153.8, z: -181.8 };
        } else if (posPol.z > -176.2 && pjNow.z < -176.2) {
          targetPolSel = { x: 145.0, z: -176.2 };
        } else {
          targetPolSel = { x: pjNow.x - Math.sin(hadapJah) * 0.90, z: pjNow.z - Math.cos(hadapJah) * 0.90 };
        }
        const hp = navigasiLangkahAI(pol, targetPolSel, dt, {
          kecepatan: 5.2, pijakanDasar: opsi.pijakanDasar, aktor: [], pemain: null, kolisi3D: opsi.kolisi3D, stateNav: u.navPol, radiusSampai: 0.22
        });
        const hadapPolSel = u.idxRuteJah >= 4
          ? Math.atan2(pjNow.x - (hp.x !== undefined ? hp.x : posPol.x), pjNow.z - (hp.z !== undefined ? hp.z : posPol.z))
          : hadapJah;
        if (hp.x !== undefined) _aturAktorPosisiAI(pol, hp.x, hp.y, hp.z, hadapPolSel);
        if (typeof animasikan === 'function') {
          animasikan(jah, 'terborgol_jalan', waktu, dt);
          animasikan(pol, hp.sampai ? 'diam' : 'giring_polisi', waktu, dt);
        }
      }
      const jarakKeWpSel = Math.hypot(pjNow.x - wp.x, pjNow.z - wp.z);
      if (hj.sampai && !hj.dilewatiKarenaMacet && jarakKeWpSel <= 0.75) {
        _resetNavState(u.navJah);
        if (u.idxRuteJah + 1 < u.ruteJah.length) {
          u.idxRuteJah += 1;
        } else {
          // Masuk ke dalam sel penjara! Kunci pintu sel & mulai hitung hukuman (30s pingsan / 60s tewas / 35s curi_motor / 45s curi_mobil)
          if (selData) selData.aturPintuSel(0);
          _aturAktorPosisiAI(jah, u.posSelTahanan.x, u.posSelTahanan.y, u.posSelTahanan.z, 0);
          u.sisaPenjara = u.hukumanDetik || (u.tingkatKejahatan === 'tewas' ? 60 : 30);
          u.fasePol = 'siaga';
          u.polPulangMeja = true;
          u.faseJah = 'penjara';
          u.waktuFaseJah = 0;
          u.mobilSudahDibawaHansip = false;
          u.ditangkapOleh = null;
          u.polSedangMenyetirHansip = false;
          u.totalPenangkapan += 1;
          u.targetKorban = null;
          _resetNavState(u.navJah);
          _resetNavState(u.navPol);
        }
      }
    }

    if (u.faseJah === 'penjara') {
      _aturAktorPosisiAI(jah, u.posSelTahanan.x, u.posSelTahanan.y, u.posSelTahanan.z, 0);
      if (typeof animasikan === 'function') animasikan(jah, 'terborgol_diam', waktu, dt);
      if (selData) selData.aturPintuSel(0);
      u.sisaPenjara = Math.max(0, u.sisaPenjara - dt);
      if (u.sisaPenjara <= 0) {
        u.faseJah = 'bebas_keluar';
        u.waktuFaseJah = 0;
        _resetNavState(u.navJah);
        if (jah.userData && jah.userData.alatBorgol) jah.userData.alatBorgol.visible = false;
        if (selData) selData.aturPintuSel(1);
        u.ruteJah = [
          { x: 153.8, z: -185.0 },
          { x: 153.8, z: -180.8 },
          { x: 145.0, z: -179.8 },
          { x: 145.0, z: -176.2 },
          { x: 145.0, z: -171.2 }
        ];
        u.idxRuteJah = 0;
      }
    } else if (!jahSedangTakBerdaya && u.faseJah === 'bebas_keluar') {
      if (selData) selData.aturPintuSel(posJah.z < -181.0 ? 1 : 0);
      const wp = u.ruteJah[Math.min(u.idxRuteJah, u.ruteJah.length - 1)] || u.posPatroliPenjahatAwal;
      const h = navigasiLangkahAI(jah, wp, dt, {
        kecepatan: 4.4, pijakanDasar: opsi.pijakanDasar, aktor: [], pemain: null, kolisi3D: opsi.kolisi3D, stateNav: u.navJah, radiusSampai: 0.45
      });
      if (typeof animasikan === 'function') animasikan(jah, h.menungguPintu ? 'diam' : 'jalan', waktu, dt);
      if (h.sampai && !h.dilewatiKarenaMacet) {
        _resetNavState(u.navJah);
        if (u.idxRuteJah + 1 < u.ruteJah.length) u.idxRuteJah += 1;
        else {
          u.faseJah = 'patroli';
          u.jedaPatroliJah = 1.0;
          _resetNavState(u.navJah);
          if (selData) selData.aturPintuSel(0);
        }
      }
    }
  }
}

// ============================================================================
// AI HANSIP POS RONDA:
// 1. Siaga santai duduk di dalam Pos Ronda sambil meniup & meminum kopi ('duduk_ngopi').
// 2. Ketika Polisi mengejar Penjahat -> Hansip ikut berlari membantu Polisi mengejar.
// 3. Ketika Penjahat berhasil diborgol -> jika ada motor/mobil curian di hutan/jalan,
//    kembalikan dulu ke tempat parkir asalnya; baru pulang ke Pos Ronda untuk ngopi lagi.
// ============================================================================

const DAFTAR_HANSIP_AI = [];

function bersihkanHansipAI() {
  DAFTAR_HANSIP_AI.length = 0;
}

function daftarkanHansipAI(opsi = {}) {
  const ps = opsi.posStandby || { x: 55.15, y: 0.61, z: 110.12, rotY: 0 };
  const entri = {
    id: opsi.id || `hansip_${DAFTAR_HANSIP_AI.length + 1}`,
    peranPos: opsi.peranPos || (opsi.id && opsi.id.includes('pendamping') ? 'pendamping' : 'utama'),
    hansip: opsi.hansip || null,
    motorHansip: opsi.motorHansip || null,
    posMotorAwal: opsi.posMotorAwal || { x: 58.4, y: 0.1, z: 113.8, rotY: Math.PI },
    targetDijemputId: opsi.targetDijemputId || 'hansip_pos_ronda',
    posStandby: ps,
    posStandbyLuar: opsi.posStandbyLuar || { x: ps.x, y: 0.1, z: ps.z + 4.1, rotY: 0 },
    posTanggaDepan: opsi.posTanggaDepan || { x: 54.0, y: 0.1, z: 113.8 },
    slotKursiIdx: null,
    fase: 'siaga', // 'siaga' | 'bantu_kejar' | ... | 'pulang_pos' | 'bonceng_hansip' | 'jemput_ke_motor' | 'jemput_naik_motor' | 'jemput_berkendara' | 'antar_pulang_berdua' | 'naik_bangku_pos'
    waktuFase: 0,
    waktuNgopi: 0,
    kendaraanTarget: null,
    rekanDijemput: null,
    rekanPenjemput: null,
    sedangDibonceng: false,
    ruteJalan: [],
    idxRute: 0,
    jalurKendaraan: [],
    idxKendaraan: 0,
    timerHitungUlang: 0,
    navState: { arahHindar: 1, timerDetour: 0, jalurDetour: [], posCheck: null, timerStuck: 0 },
    totalDikembalikan: 0,
    totalPenjemputan: 0
  };
  DAFTAR_HANSIP_AI.push(entri);
  return entri;
}

function apakahAktorBertugasHansip(aktor) {
  if (!aktor) return false;
  return DAFTAR_HANSIP_AI.some(h => h.hansip === aktor);
}

function ambilInfoHansipAktif() {
  const valid = DAFTAR_HANSIP_AI.filter(h => h && h.hansip && h.hansip.position && typeof h.hansip.position.x === 'number');
  if (!valid.length) return null;
  const h = valid.find(x => x.peranPos !== 'pendamping') || valid[0];
  const hp = valid.find(x => x.peranPos === 'pendamping') || null;
  const ck = h.hansip && h.hansip.userData ? h.hansip.userData.cangkirKopi : null;
  const antarMob = ['jemput_mobil_polisi', 'naik_mobil_polisi', 'antar_mobil_hutan', 'turun_mobil_hutan'].includes(h.fase);
  const sedangTangkap = h.fase === 'tangkap_borgol_hansip' || h.fase === 'serahkan_ke_polisi';
  const sedangJemputMotor = !!(hp && ['jemput_ke_motor', 'jemput_naik_motor', 'jemput_berkendara', 'antar_pulang_berdua'].includes(hp.fase));
  return {
    totalHansip: valid.length,
    fase: h.fase,
    fasePendamping: hp ? hp.fase : null,
    statusTugas: h.statusTugas || (h.hanDijedaMedis ? 'pause_menunggu_medis' : 'aktif'),
    hanDijedaMedis: !!h.hanDijedaMedis,
    totalDikembalikan: h.totalDikembalikan,
    totalPenjemputan: hp ? hp.totalPenjemputan : 0,
    sedangMengembalikan: h.fase === 'menuju_kendaraan' || h.fase === 'naik_kendaraan' || h.fase === 'kembali_parkir' || h.fase === 'turun_parkir',
    sedangMengantarMobilPolisi: antarMob,
    sedangMenangkapPenjahat: sedangTangkap,
    sedangMembantuKejar: h.fase === 'bantu_kejar' || h.fase === 'darurat_bonceng' || antarMob || sedangTangkap,
    sedangDukungMotorKejar: !!(hp && hp.fase === 'support_kejar'),
    sedangKawalCurian: !!(hp && hp.fase === 'kawalan_kembali_curian'),
    sedangTemaniRS: !!(hp && ['temani_ke_motor', 'temani_naik_motor', 'temani_medis'].includes(hp.fase)),
    berboncenganDarurat: h.fase === 'darurat_bonceng' || h.fase === 'bonceng_hansip',
    sedangJemputMotor,
    sedangBoncengMotor: h.fase === 'bonceng_hansip' || h.fase === 'darurat_bonceng',
    motorHansipSiaga: !!(hp && hp.motorHansip),
    sedangNgopi: h.fase === 'siaga' && !!(ck && ck.visible)
  };
}

function _aturCangkirHansip(hsp, tampil, waktu = 0, waktuNgopi = 0) {
  if (!hsp || !hsp.userData || !hsp.userData.cangkirKopi) return;
  const ck = hsp.userData.cangkirKopi;
  ck.visible = !!tampil;
  if (tampil && ck.userData && ck.userData.cangkirKopi && typeof ck.userData.cangkirKopi.aturUap === 'function') {
    const siklus = (((waktuNgopi || 0) % 6.0) + 6.0) % 6.0 / 6.0;
    const sedangTiup = siklus >= 0.20 && siklus < 0.48;
    const faktorUap = sedangTiup ? 0.35 : 1.0;
    ck.userData.cangkirKopi.aturUap(faktorUap, waktu);
  }
}

function _ambilSlotBangkuPosRonda(hsp, u, opsi = {}) {
  const opsiCek = { abaikan: hsp, aktor: opsi.aktor, pemain: opsi.pemain };
  if (typeof ambilInfoTempatDuduk === 'function') {
    const urutan = [2, 1, 0].sort((a, b) => {
      const ia = ambilInfoTempatDuduk('pos_ronda_utama', a);
      const ib = ambilInfoTempatDuduk('pos_ronda_utama', b);
      const da = ia && ia.slot ? Math.abs(ia.slot.x - u.posStandby.x) : 99;
      const db = ib && ib.slot ? Math.abs(ib.slot.x - u.posStandby.x) : 99;
      return da - db;
    });
    for (const idx of urutan) {
      const info = ambilInfoTempatDuduk('pos_ronda_utama', idx);
      if (!info || !info.slot) continue;
      if (typeof apakahSlotKursiPenuh === 'function' && apakahSlotKursiPenuh(info.slot, opsiCek)) continue;
      return { slotIdx: idx, x: info.slot.x, y: info.slot.y || 0.61, z: info.slot.z, rotY: info.slot.rotY || 0 };
    }
  }
  return { slotIdx: null, x: u.posStandby.x, y: u.posStandby.y ?? 0.61, z: u.posStandby.z, rotY: u.posStandby.rotY || 0 };
}

function _buatRuteDariPosHansip(posH, tujuan, u, pakaiPintasan = false) {
  const tangga = u.posTanggaDepan || { x: 54.0, y: 0.1, z: 113.8 };
  const diDalamPos = posH.z < tangga.z - 0.15 && Math.abs(posH.x - tangga.x) < 4.5;
  const perencana = pakaiPintasan ? _rutePintasanPenjahat : rencanakanRuteKeluarMasuk;
  if (diDalamPos) {
    const rLanjutan = perencana(tangga, tujuan);
    return [{ x: tangga.x, z: tangga.z }, ...rLanjutan];
  }
  return perencana(posH, tujuan);
}

function _cariKendaraanCurianTerbengkalai(opsi = {}) {
  const daftar = Array.isArray(opsi.daftarKendaraan)
    ? opsi.daftarKendaraan
    : (typeof DAFTAR_KENDARAAN !== 'undefined' ? DAFTAR_KENDARAAN : []);
  if (!daftar || !daftar.length) return null;
  for (let i = 0; i < daftar.length; i++) {
    const v = daftar[i];
    if (!v || !v.position || v === opsi.kendaraanPemain) continue;
    const ud = v.userData || {};
    if (!ud.sedangHilangCurian || !ud.posisiAsalCurian) continue;
    const sedangDipakaiJah = DAFTAR_UNIT_POLISI_AI.some(up => up.kendaraanCurian === v && (up.faseJah === 'kabur_curian' || up.faseJah === 'membobol_kendaraan'));
    if (sedangDipakaiJah) continue;
    return v;
  }
  return null;
}

const TITIK_PARKIR_POLISI_HUTAN = { x: 123.4, z: 166.0, rotY: Math.PI };

function _jalurMobilPolisiKeHutan(dariPos) {
  if (!dariPos) return [{ x: TITIK_PARKIR_POLISI_HUTAN.x, z: TITIK_PARKIR_POLISI_HUTAN.z }];
  if (dariPos.z >= 145 && Math.abs(dariPos.x - 120) < 22) {
    return [{ x: dariPos.x, z: dariPos.z }, { x: 120.5, z: 160.0 }, { x: TITIK_PARKIR_POLISI_HUTAN.x, z: TITIK_PARKIR_POLISI_HUTAN.z }];
  }
  const dasar = _buatJalurMobilPolisi(dariPos, { x: 120.0, z: 135.0 }, false);
  dasar.push({ x: 120.0, z: 152.0 });
  dasar.push({ x: 120.6, z: 161.5 });
  dasar.push({ x: TITIK_PARKIR_POLISI_HUTAN.x, z: TITIK_PARKIR_POLISI_HUTAN.z });
  return dasar;
}

function _cariHansipPendampingSiapMotor(uUtama) {
  return DAFTAR_HANSIP_AI.find(h =>
    h && h !== uUtama && h.peranPos === 'pendamping' &&
    h.hansip && h.hansip.position && typeof h.hansip.position.x === 'number' &&
    h.motorHansip && h.motorHansip.position && typeof h.motorHansip.position.x === 'number' &&
    !h.hanDijedaMedis
  ) || null;
}

function _kendaraMotorHansipKeTarget(u, mot, targetPos, dt, opsi = {}, kecMaks = 15.5, jarakBerhenti = 1.2) {
  if (!mot || !mot.position || !targetPos) return true;
  const distTot = Math.hypot(targetPos.x - mot.position.x, targetPos.z - mot.position.z);
  if (distTot <= jarakBerhenti) {
    if (typeof putarRodaMobil === 'function') putarRodaMobil(mot, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: true });
    if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mot);
    return true;
  }
  u.timerHitungUlang -= dt;
  const targetGeser = u._posMotorTarget
    ? Math.hypot(targetPos.x - u._posMotorTarget.x, targetPos.z - u._posMotorTarget.z)
    : 999;
  if (distTot <= 18.0) {
    u.jalurKendaraan = [{ x: targetPos.x, z: targetPos.z }];
    u.idxKendaraan = 0;
    u._posMotorTarget = { x: targetPos.x, z: targetPos.z };
  } else if (targetGeser > 3.5 || !u.jalurKendaraan || !u.jalurKendaraan.length || (u.idxKendaraan || 0) >= u.jalurKendaraan.length) {
    const tujuanRS = Math.hypot(targetPos.x - 150, targetPos.z - (-82)) < 34;
    if (tujuanRS) {
      const masukRSJalan = { x: 105.0, z: -82.0 };
      u.jalurKendaraan = [
        ..._buatJalurMobilPolisi(mot.position, masukRSJalan, false),
        { x: 128.0, z: -82.0 },
        { x: targetPos.x, z: targetPos.z }
      ];
    } else {
      u.jalurKendaraan = [..._buatJalurMobilPolisi(mot.position, targetPos, false), { x: targetPos.x, z: targetPos.z }];
    }
    u.idxKendaraan = 0;
    u._posMotorTarget = { x: targetPos.x, z: targetPos.z };
  }
  const wp = u.jalurKendaraan[Math.min(u.idxKendaraan || 0, u.jalurKendaraan.length - 1)] || targetPos;
  const dx = wp.x - mot.position.x, dz = wp.z - mot.position.z;
  const j = Math.hypot(dx, dz);
  if (j <= 1.0 && (u.idxKendaraan || 0) + 1 < u.jalurKendaraan.length) {
    u.idxKendaraan = (u.idxKendaraan || 0) + 1;
    return false;
  }
  if (j > 0.20) {
    _tegakkanKendaraanAI(mot);
    const step = Math.min(j, kecMaks * dt);
    let nx = mot.position.x + (dx / j) * step;
    let nz = mot.position.z + (dz / j) * step;
    // Jangan nekat menceburkan motor ke air sungai; berhenti aman di tepi atau ikuti jalur darat
    if (typeof diAir === 'function' && diAir(nx, nz) && distTot > 2.0) {
      if (typeof putarRodaMobil === 'function') putarRodaMobil(mot, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: true, rollJatuh: 0, sudutWheelie: 0 });
      return false;
    }
    const hadapBaru = Math.atan2(dx, dz);
    let ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(nx, nz) ?? mot.position.y) : mot.position.y;
    if (typeof gerakMobilDenganKolisi3D === 'function' && opsi.kolisi3D !== false) {
      const kdM = (mot.userData && mot.userData.kendaraan) || {};
      const r3 = gerakMobilDenganKolisi3D({
        x: mot.position.x,
        y: mot.position.y,
        z: mot.position.z,
        nx,
        nz,
        rotY: hadapBaru,
        lebar: kdM.lebar || 0.86,
        panjang: kdM.panjang || 2.18,
        tinggi: kdM.tinggi || 1.28,
        kecepatan: kecMaks,
        pijakanDasar: opsi.pijakanDasar,
        konteks: { abaikanKendaraan: mot, kolisiAktif: true, waktu: opsi.waktu || 0 }
      });
      if (r3 && Math.hypot(r3.x - mot.position.x, r3.z - mot.position.z) >= step * 0.22) {
        nx = r3.x;
        nz = r3.z;
        if (Number.isFinite(r3.lantaiY)) ny = r3.lantaiY;
      } else if (r3 && r3.terbentur) {
        // Geser menyamping menghindari rintangan agar motor tidak tembus bangunan maupun stuck
        const sx = -(dz / j), sz = dx / j;
        const arahH = (u._arahHindarMot || 1);
        const cx1 = mot.position.x + sx * arahH * step * 0.85;
        const cz1 = mot.position.z + sz * arahH * step * 0.85;
        const rSlide = gerakMobilDenganKolisi3D({
          x: mot.position.x, y: mot.position.y, z: mot.position.z, nx: cx1, nz: cz1,
          rotY: hadapBaru, lebar: kdM.lebar || 0.86, panjang: kdM.panjang || 2.18, tinggi: kdM.tinggi || 1.28,
          kecepatan: kecMaks * 0.6, pijakanDasar: opsi.pijakanDasar,
          konteks: { abaikanKendaraan: mot, kolisiAktif: true, waktu: opsi.waktu || 0 }
        });
        if (rSlide && Math.hypot(rSlide.x - mot.position.x, rSlide.z - mot.position.z) >= step * 0.15) {
          nx = rSlide.x;
          nz = rSlide.z;
          if (Number.isFinite(rSlide.lantaiY)) ny = rSlide.lantaiY;
        } else {
          u._arahHindarMot = -arahH;
        }
      }
    }
    mot.position.set(nx, ny, nz);
    if (mot.rotation) {
      mot.rotation.x = 0;
      mot.rotation.y = hadapBaru;
      mot.rotation.z = 0;
    }
    if (typeof putarRodaMobil === 'function') putarRodaMobil(mot, step, 0, { kecepatan: kecMaks, aktif: true, lampuAktif: true, rollJatuh: 0, sudutWheelie: 0 });
    if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mot);
  }
  return false;
}

function _titikTungguRSuntukMotorHansip() {
  return { x: 155.5, y: 0.1, z: -83.5, rotY: 0 };
}

function _langkahNaikBangkuPosRonda(u, hsp, posH, dt, waktu, opsi = {}) {
  _pulihkanSkalaAI(hsp);
  _aturCangkirHansip(hsp, false, waktu);
  const slotPos = _ambilSlotBangkuPosRonda(hsp, u, opsi);
  const dx = slotPos.x - posH.x, dz = slotPos.z - posH.z;
  const j = Math.hypot(dx, dz);
  if (j <= 0.25) {
    u.fase = 'siaga';
    u.waktuFase = 0;
    u.waktuNgopi = 0;
    u.slotKursiIdx = slotPos.slotIdx;
    if (slotPos.slotIdx !== null && typeof aturPenghuniTempatDuduk === 'function') {
      aturPenghuniTempatDuduk('pos_ronda_utama', hsp, slotPos.slotIdx);
    }
    _aturAktorPosisiAI(hsp, slotPos.x, slotPos.y, slotPos.z, slotPos.rotY);
    _aturCangkirHansip(hsp, true, waktu);
    return;
  }

  // Jika masih di luar Pos Ronda (bukan di geladak atau depan tangga), arahkan lewat tangga depan (54, 113.8)
  // dengan navigasiLangkahAI agar kaki selalu menapak kontur tanah nyata (tidak tenggelam di rumput!) & tidak menembus pagar kayu
  const diGeladakAtauTangga = Math.abs(posH.x - 54.0) <= 2.45 && posH.z >= 109.2 && posH.z <= 113.85;
  const titikTangga = u.posTanggaDepan || { x: 54.0, z: 113.8 };
  const jarakKeTangga = Math.hypot(titikTangga.x - posH.x, titikTangga.z - posH.z);
  if (!diGeladakAtauTangga && jarakKeTangga > 0.95) {
    const resT = navigasiLangkahAI(hsp, titikTangga, dt, {
      kecepatan: 4.2,
      pijakanDasar: opsi.pijakanDasar,
      aktor: [],
      pemain: null,
      kolisi3D: opsi.kolisi3D,
      stateNav: u.navState,
      radiusSampai: 0.75
    });
    if (typeof animasikan === 'function') animasikan(hsp, resT.menungguPintu ? 'diam' : 'jalan', waktu, dt);
    return;
  }

  // Naik dari tangga depan ke geladak papan kayu (y = 0.61) dengan tinggi pijakan mengikuti tanah nyata agar tidak tenggelam
  const step = Math.min(j, 3.6 * dt);
  const nx = posH.x + (dx / j) * step;
  const nz = posH.z + (dz / j) * step;
  const yTanah = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(nx, nz) ?? 0.1) : 0.1;
  let ny = yTanah;
  if (Math.abs(nx - 54.0) <= 2.55 && nz >= 109.0 && nz <= 113.75) {
    // Interpolasi halus saat menaiki 2 anak tangga depan (z = 113.75 -> 112.65), lalu rata di geladak kayu (slotPos.y = 0.61)
    const fTangga = Math.max(0, Math.min(1, (113.75 - nz) / 1.15));
    ny = Math.max(yTanah, yTanah + (slotPos.y - yTanah) * fTangga);
  }
  _aturAktorPosisiAI(hsp, nx, ny, nz, Math.atan2(dx, dz));
  if (typeof animasikan === 'function') animasikan(hsp, 'jalan', waktu, dt);
}

function _turunkanHansip1DariBonceng(uUtama, mot, opsi = {}) {
  if (!uUtama || !uUtama.hansip) return;
  _pulihkanSkalaAI(uUtama.hansip);
  const pTurun = (mot && mot.position)
    ? _duniaDariLokalMobilPolisi(mot, -0.95, 0, -0.45, 0)
    : _posDuniaAI(uUtama.hansip);
  const nyT = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pTurun.x, pTurun.z) ?? 0.1) : 0.1;
  _aturAktorPosisiAI(uUtama.hansip, pTurun.x, nyT, pTurun.z, pTurun.rotY);
  uUtama.sedangDibonceng = false;
  uUtama.rekanPenjemput = null;
}

function _perbaruiHansipPendampingMotorAI(u, dt, waktu, opsi = {}, uPol = null, vcAktif = null) {
  const hsp = u.hansip;
  const mot = u.motorHansip;
  const posH = _posDuniaAI(hsp);
  const uUtama = DAFTAR_HANSIP_AI.find(h => h && h !== u && h.peranPos !== 'pendamping' && h.hansip && h.hansip.position && typeof h.hansip.position.x === 'number') || null;
  const tindakanUtama = uUtama ? _tentukanAksiHansip(uPol, vcAktif, uUtama) : 'santai_ngopi_pos_ronda';
  const adaDarurat = !!(uUtama && (
    ['bantu_kejar_penjahat', 'antar_mobil_polisi_hutan', 'kembalikan_curian'].includes(tindakanUtama) ||
    ['darurat_ke_motor', 'darurat_naik_motor', 'darurat_bonceng', 'bantu_kejar', 'tangkap_borgol_hansip', 'serahkan_ke_polisi', 'jemput_mobil_polisi', 'naik_mobil_polisi', 'antar_mobil_hutan', 'turun_mobil_hutan', 'menuju_kendaraan', 'naik_kendaraan', 'kembali_parkir', 'turun_parkir'].includes(uUtama.fase)
  ));
  const utamaSedangKecelakaan = !!(uUtama && uUtama.hanDijedaMedis);
  const utamaBaruSembuhDariRS = !!(uUtama && u._pernahTemaniKecelakaan && !uUtama.hanDijedaMedis);
  const utamaSedangMengembalikan = !!(uUtama && ['menuju_kendaraan', 'naik_kendaraan', 'kembali_parkir', 'turun_parkir'].includes(uUtama.fase));
  const utamaSedangPulang = !!(uUtama && uUtama.fase === 'pulang_pos' && !uUtama.sedangDibonceng && !uUtama.hanDijedaMedis);
  const jarakUtamaKePos = uUtama && uUtama.hansip
    ? Math.hypot(_posDuniaAI(uUtama.hansip).x - u.posTanggaDepan.x, _posDuniaAI(uUtama.hansip).z - u.posTanggaDepan.z)
    : 0;

  // Prioritas Kritis: Bila Hansip 1 mengalami kecelakaan / pingsan / dirawat Medis, Hansip 2 selalu menemani sampai RS!
  if (utamaSedangKecelakaan && mot && mot.position && typeof mot.position.x === 'number') {
    u._pernahTemaniKecelakaan = true;
    if (u.slotKursiIdx !== null && typeof aturPenghuniTempatDuduk === 'function') {
      aturPenghuniTempatDuduk('pos_ronda_utama', null, u.slotKursiIdx);
      u.slotKursiIdx = null;
    }
    _aturCangkirHansip(hsp, false, waktu);
    if (!['temani_ke_motor', 'temani_naik_motor', 'temani_medis'].includes(u.fase)) {
      if (['support_kejar', 'kawalan_kembali_curian', 'jemput_berkendara', 'antar_pulang_berdua', 'darurat_tunggu_bonceng'].includes(u.fase)) {
        u.fase = 'temani_medis';
      } else {
        u.fase = 'temani_ke_motor';
        const kdM = (mot.userData && mot.userData.kendaraan) || {};
        const tm = kdM.titikMasuk || { x: 0.95, y: 0, z: -0.18 };
        u.ruteJalan = _buatRuteDariPosHansip(posH, _duniaDariLokalMobilPolisi(mot, tm.x, 0, tm.z, 0), u);
        u.idxRute = 0;
        _resetNavState(u.navState);
      }
      u.waktuFase = 0;
      u.timerHitungUlang = 0;
    }
  }

  if (u.fase === 'siaga') {
    u._pernahTemaniKecelakaan = false;
    _pulihkanSkalaAI(hsp);
    const slotPos = _ambilSlotBangkuPosRonda(hsp, u, opsi);
    u.slotKursiIdx = slotPos.slotIdx;
    if (slotPos.slotIdx !== null && typeof aturPenghuniTempatDuduk === 'function') {
      aturPenghuniTempatDuduk('pos_ronda_utama', hsp, slotPos.slotIdx);
    }
    _aturAktorPosisiAI(hsp, slotPos.x, slotPos.y, slotPos.z, slotPos.rotY);
    u.waktuNgopi += dt;
    _aturCangkirHansip(hsp, true, waktu, u.waktuNgopi);
    if (typeof animasikan === 'function') animasikan(hsp, 'duduk_ngopi', u.waktuNgopi, dt);

    // Keadaan darurat -> keduanya langsung lari menaiki Motor Hansip!
    if (mot && mot.position && typeof mot.position.x === 'number' && adaDarurat && !utamaSedangKecelakaan) {
      _aturCangkirHansip(hsp, false, waktu);
      if (u.slotKursiIdx !== null && typeof aturPenghuniTempatDuduk === 'function') {
        aturPenghuniTempatDuduk('pos_ronda_utama', null, u.slotKursiIdx);
        u.slotKursiIdx = null;
      }
      u.rekanDijemput = uUtama;
      u.fase = 'darurat_ke_motor';
      u.waktuFase = 0;
      const kdM = (mot.userData && mot.userData.kendaraan) || {};
      const tm = kdM.titikMasuk || { x: 0.95, y: 0, z: -0.18 };
      u.ruteJalan = _buatRuteDariPosHansip(posH, _duniaDariLokalMobilPolisi(mot, tm.x, 0, tm.z, 0), u);
      u.idxRute = 0;
      _resetNavState(u.navState);
    } else if (mot && mot.position && typeof mot.position.x === 'number' && utamaSedangPulang && jarakUtamaKePos > 9.5) {
      _aturCangkirHansip(hsp, false, waktu);
      if (u.slotKursiIdx !== null && typeof aturPenghuniTempatDuduk === 'function') {
        aturPenghuniTempatDuduk('pos_ronda_utama', null, u.slotKursiIdx);
        u.slotKursiIdx = null;
      }
      u.rekanDijemput = uUtama;
      u.fase = 'jemput_ke_motor';
      u.waktuFase = 0;
      const kdM = (mot.userData && mot.userData.kendaraan) || {};
      const tm = kdM.titikMasuk || { x: 0.95, y: 0, z: -0.18 };
      u.ruteJalan = _buatRuteDariPosHansip(posH, _duniaDariLokalMobilPolisi(mot, tm.x, 0, tm.z, 0), u);
      u.idxRute = 0;
      _resetNavState(u.navState);
    }
  } else if (u.fase === 'darurat_ke_motor' || u.fase === 'temani_ke_motor' || u.fase === 'jemput_ke_motor') {
    _pulihkanSkalaAI(hsp);
    _aturCangkirHansip(hsp, false, waktu);
    if (!mot || !mot.position) {
      u.fase = 'naik_bangku_pos';
      u.waktuFase = 0;
      return;
    }
    if (u.fase === 'jemput_ke_motor' && !utamaSedangPulang && (!uUtama || uUtama.fase !== 'bonceng_hansip')) {
      u.fase = 'naik_bangku_pos';
      u.waktuFase = 0;
      u.rekanDijemput = null;
      return;
    }
    const kdM = (mot.userData && mot.userData.kendaraan) || {};
    const tm = kdM.titikMasuk || { x: 0.95, y: 0, z: -0.18 };
    const pMot = _duniaDariLokalMobilPolisi(mot, tm.x, 0, tm.z, 0);
    if (Math.hypot(pMot.x - posH.x, pMot.z - posH.z) <= 1.85) {
      u.fase = u.fase === 'darurat_ke_motor' ? 'darurat_naik_motor' : (u.fase === 'temani_ke_motor' ? 'temani_naik_motor' : 'jemput_naik_motor');
      u.waktuFase = 0;
      _resetNavState(u.navState);
    } else {
      const wp = u.ruteJalan[Math.min(u.idxRute, u.ruteJalan.length - 1)] || pMot;
      const res = navigasiLangkahAI(hsp, wp, dt, {
        kecepatan: 6.4, pijakanDasar: opsi.pijakanDasar, aktor: [], pemain: null, kolisi3D: opsi.kolisi3D, stateNav: u.navState
      });
      if (res.sampai && u.idxRute + 1 < u.ruteJalan.length) u.idxRute += 1;
      if (typeof animasikan === 'function') animasikan(hsp, res.menungguPintu ? 'diam' : 'lari', waktu, dt);
    }
  } else if (u.fase === 'darurat_naik_motor' || u.fase === 'temani_naik_motor' || u.fase === 'jemput_naik_motor') {
    _aturCangkirHansip(hsp, false, waktu);
    if (!mot || !mot.position) {
      u.fase = 'naik_bangku_pos';
      u.waktuFase = 0;
      return;
    }
    const hadapM = Math.atan2(mot.position.x - posH.x, mot.position.z - posH.z);
    _aturAktorPosisiAI(hsp, posH.x, posH.y, posH.z, hadapM);
    if (typeof animasikan === 'function') animasikan(hsp, 'masuk_motor', Math.min(1, u.waktuFase / 0.60), dt);
    if (u.waktuFase >= 0.60) {
      if (u.fase === 'temani_naik_motor') {
        u.fase = 'temani_medis';
      } else if (u.fase === 'darurat_naik_motor') {
        u.fase = 'darurat_tunggu_bonceng';
      } else {
        u.fase = 'jemput_berkendara';
      }
      u.waktuFase = 0;
      u.timerHitungUlang = 0;
      u.jalurKendaraan = [];
      u.idxKendaraan = 0;
    }
  } else if (u.fase === 'darurat_tunggu_bonceng') {
    _aturCangkirHansip(hsp, false, waktu);
    if (!mot || !mot.position) {
      u.fase = 'naik_bangku_pos';
      u.waktuFase = 0;
      return;
    }
    _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
    const rekanSiapBonceng = !uUtama || uUtama.fase === 'darurat_bonceng' || !['darurat_ke_motor', 'darurat_naik_motor'].includes(uUtama.fase) || u.waktuFase >= 2.8;
    if (rekanSiapBonceng) {
      if (uUtama && ['darurat_ke_motor', 'darurat_naik_motor'].includes(uUtama.fase)) {
        uUtama.fase = 'darurat_bonceng';
        uUtama.sedangDibonceng = true;
        uUtama.rekanPenjemput = u;
        _tempatkanDiKendaraanAI(uUtama.hansip, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
      }
      u.totalPenjemputan = (u.totalPenjemputan || 0) + 1;
      u.fase = utamaSedangMengembalikan || tindakanUtama === 'kembalikan_curian' ? 'kawalan_kembali_curian' : 'support_kejar';
      u.waktuFase = 0;
      u.timerHitungUlang = 0;
    }
  } else if (u.fase === 'support_kejar') {
    _aturCangkirHansip(hsp, false, waktu);
    if (!mot || !mot.position) {
      u.fase = 'naik_bangku_pos';
      u.waktuFase = 0;
      return;
    }
    if (utamaSedangMengembalikan || (tindakanUtama === 'kembalikan_curian' && vcAktif)) {
      if (uUtama && uUtama.fase === 'darurat_bonceng' && vcAktif) {
        const jVc = Math.hypot(vcAktif.position.x - mot.position.x, vcAktif.position.z - mot.position.z);
        if (jVc <= 6.2) {
          _turunkanHansip1DariBonceng(uUtama, mot, opsi);
          uUtama.kendaraanTarget = vcAktif;
          vcAktif.userData.hansipMengembalikan = true;
          uUtama.fase = 'menuju_kendaraan';
          uUtama.idxRute = 0;
          uUtama.waktuFase = 0;
          _resetNavState(uUtama.navState);
          u.fase = 'kawalan_kembali_curian';
          u.waktuFase = 0;
        } else {
          _kendaraMotorHansipKeTarget(u, mot, vcAktif.position, dt, opsi, 16.5, 5.2);
          _tempatkanDiKendaraanAI(uUtama.hansip, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
        }
      } else {
        u.fase = 'kawalan_kembali_curian';
        u.waktuFase = 0;
      }
      _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
      return;
    }
    if (!adaDarurat || utamaSedangPulang) {
      if (uUtama && uUtama.fase === 'darurat_bonceng') {
        uUtama.fase = 'bonceng_hansip';
        uUtama.sedangDibonceng = true;
        uUtama.rekanPenjemput = u;
        u.jalurKendaraan = _buatJalurMobilPolisi(mot.position, u.posMotorAwal, false);
        u.jalurKendaraan.push({ x: u.posMotorAwal.x, z: u.posMotorAwal.z });
        u.idxKendaraan = 0;
        u.fase = 'antar_pulang_berdua';
        _tempatkanDiKendaraanAI(uUtama.hansip, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
      } else {
        u.rekanDijemput = uUtama;
        u.fase = 'jemput_berkendara';
        u.timerHitungUlang = 0;
      }
      u.waktuFase = 0;
      _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
      return;
    }

    // Jika berboncengan menuju TKP pengejaran -> bawa cepat mendekat ke Penjahat / Mobil Polisi, lalu turunkan Hansip 1
    if (uUtama && uUtama.fase === 'darurat_bonceng') {
      const targetTujuan = (tindakanUtama === 'antar_mobil_polisi_hutan' && uPol && uPol.mobilPolisi)
        ? uPol.mobilPolisi.position
        : (uPol && uPol.penjahat ? _posDuniaAI(uPol.penjahat) : _posDuniaAI(uUtama.hansip));
      const dTujuan = Math.hypot(targetTujuan.x - mot.position.x, targetTujuan.z - mot.position.z);
      const zonaT = typeof temukanZonaBangunanDi === 'function' ? temukanZonaBangunanDi(targetTujuan.x, targetTujuan.z) : null;
      const targetDiAirAtauBangunan = !!(zonaT && zonaT.berdinding) || (typeof diAir === 'function' && diAir(targetTujuan.x, targetTujuan.z));
      const batasTurun = tindakanUtama === 'antar_mobil_polisi_hutan' ? 6.2 : (targetDiAirAtauBangunan ? 15.0 : 9.5);
      if (dTujuan <= batasTurun) {
        _turunkanHansip1DariBonceng(uUtama, mot, opsi);
        if (tindakanUtama === 'antar_mobil_polisi_hutan' && uPol && uPol.mobilPolisi) {
          uUtama.fase = 'jemput_mobil_polisi';
          uUtama.ruteJalan = rencanakanRuteKeluarMasuk(_posDuniaAI(uUtama.hansip), _duniaDariLokalMobilPolisi(uPol.mobilPolisi, 1.55, 0, 0.25, 0));
        } else {
          uUtama.fase = 'bantu_kejar';
          uUtama.ruteJalan = _buatRuteDariPosHansip(_posDuniaAI(uUtama.hansip), targetTujuan, uUtama, true);
        }
        uUtama.idxRute = 0;
        uUtama.waktuFase = 0;
        _resetNavState(uUtama.navState);
      } else {
        _kendaraMotorHansipKeTarget(u, mot, targetTujuan, dt, opsi, 16.5, batasTurun * 0.9);
        if (uUtama.fase === 'darurat_bonceng') {
          _tempatkanDiKendaraanAI(uUtama.hansip, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
        }
      }
    } else if (uUtama) {
      // Hansip 1 sudah turun mengejar/membantu Polisi -> Hansip 2 berkendara motor sebagai support ~8.5m di belakang Hansip 1
      const pTargetDukung = (uPol && uPol.penjahat && uUtama.fase === 'bantu_kejar')
        ? _posDuniaAI(uUtama.hansip)
        : _posDuniaAI(uUtama.hansip);
      const pDukung = {
        x: pTargetDukung.x - Math.sin(uUtama.hansip.rotation ? uUtama.hansip.rotation.y : 0) * 7.5,
        z: pTargetDukung.z - Math.cos(uUtama.hansip.rotation ? uUtama.hansip.rotation.y : 0) * 7.5
      };
      _kendaraMotorHansipKeTarget(u, mot, pDukung, dt, opsi, 14.0, 4.2);
    }
    _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
  } else if (u.fase === 'kawalan_kembali_curian') {
    _aturCangkirHansip(hsp, false, waktu);
    if (!mot || !mot.position) {
      u.fase = 'naik_bangku_pos';
      u.waktuFase = 0;
      return;
    }
    if (uUtama && uUtama.fase === 'darurat_bonceng') {
      if (vcAktif) {
        const dVc = Math.hypot(vcAktif.position.x - mot.position.x, vcAktif.position.z - mot.position.z);
        if (dVc <= 6.2) {
          _turunkanHansip1DariBonceng(uUtama, mot, opsi);
          uUtama.kendaraanTarget = vcAktif;
          vcAktif.userData.hansipMengembalikan = true;
          uUtama.fase = 'menuju_kendaraan';
          uUtama.idxRute = 0;
          uUtama.waktuFase = 0;
          _resetNavState(uUtama.navState);
        } else {
          _kendaraMotorHansipKeTarget(u, mot, vcAktif.position, dt, opsi, 16.5, 5.0);
          _tempatkanDiKendaraanAI(uUtama.hansip, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
        }
        _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
        return;
      } else {
        u.fase = 'antar_pulang_berdua';
        uUtama.fase = 'bonceng_hansip';
        uUtama.sedangDibonceng = true;
        uUtama.rekanPenjemput = u;
        u.jalurKendaraan = _buatJalurMobilPolisi(mot.position, u.posMotorAwal, false);
        u.jalurKendaraan.push({ x: u.posMotorAwal.x, z: u.posMotorAwal.z });
        u.idxKendaraan = 0;
        _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
        _tempatkanDiKendaraanAI(uUtama.hansip, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
        return;
      }
    }
    if (!utamaSedangMengembalikan && !vcAktif) {
      // Kendaraan curian sudah selesai dikembalikan -> langsung jemput Hansip 1 naik motor kembali ke Pos Ronda!
      u.rekanDijemput = uUtama;
      u.fase = 'jemput_berkendara';
      u.waktuFase = 0;
      u.timerHitungUlang = 0;
      _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
      return;
    }
    const targetEscort = (uUtama && uUtama.kendaraanTarget && uUtama.kendaraanTarget.position && (uUtama.fase === 'kembali_parkir' || uUtama.fase === 'naik_kendaraan'))
      ? uUtama.kendaraanTarget
      : vcAktif;
    let ptBelakang = _posDuniaAI(uUtama.hansip);
    if (targetEscort && targetEscort.position) {
      const rotV = targetEscort.rotation ? targetEscort.rotation.y : 0;
      ptBelakang = {
        x: targetEscort.position.x - Math.sin(rotV) * 5.8,
        z: targetEscort.position.z - Math.cos(rotV) * 5.8
      };
    }
    const jBelakang = Math.hypot(ptBelakang.x - mot.position.x, ptBelakang.z - mot.position.z);
    const kecIkut = Math.min(18.5, Math.max(8.5, jBelakang * 1.45));
    _kendaraMotorHansipKeTarget(u, mot, ptBelakang, dt, opsi, kecIkut, 2.2);
    _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
  } else if (u.fase === 'temani_medis') {
    _aturCangkirHansip(hsp, false, waktu);
    if (!mot || !mot.position) {
      u.fase = 'naik_bangku_pos';
      u.waktuFase = 0;
      return;
    }
    const stH1 = (uUtama && typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined')
      ? DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === uUtama.hansip)
      : null;
    const pH1 = uUtama && uUtama.hansip ? _posDuniaAI(uUtama.hansip) : _titikTungguRSuntukMotorHansip();
    const diRSAtauDievakuasi = !uUtama || (pH1.z < -72 && pH1.x > 128) || (stH1 && ['ditangani_medis', 'sembuh_pulang'].includes(stH1.status)) || !uUtama.hansip.visible;

    if (!utamaSedangKecelakaan && uUtama) {
      // Hansip 1 sudah pulih total sehat dari RS!
      const keluarRS = pH1.z >= -92.5 || Math.hypot(pH1.x - mot.position.x, pH1.z - mot.position.z) <= 12.0;
      if (keluarRS) {
        const butuhBantuLagi = ['bantu_kejar_penjahat', 'antar_mobil_polisi_hutan', 'kembalikan_curian'].includes(tindakanUtama);
        if (Math.hypot(pH1.x - mot.position.x, pH1.z - mot.position.z) <= 4.2) {
          u._pernahTemaniKecelakaan = false;
          if (butuhBantuLagi) {
            uUtama.fase = 'darurat_bonceng';
            uUtama.sedangDibonceng = true;
            uUtama.rekanPenjemput = u;
            uUtama.waktuFase = 0;
            u.fase = tindakanUtama === 'kembalikan_curian' ? 'kawalan_kembali_curian' : 'support_kejar';
            _tempatkanDiKendaraanAI(uUtama.hansip, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
          } else {
            uUtama.fase = 'bonceng_hansip';
            uUtama.sedangDibonceng = true;
            uUtama.rekanPenjemput = u;
            uUtama.waktuFase = 0;
            u.rekanDijemput = uUtama;
            u.jalurKendaraan = _buatJalurMobilPolisi(mot.position, u.posMotorAwal, false);
            u.jalurKendaraan.push({ x: u.posMotorAwal.x, z: u.posMotorAwal.z });
            u.idxKendaraan = 0;
            u.fase = 'antar_pulang_berdua';
            _tempatkanDiKendaraanAI(uUtama.hansip, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
          }
          u.waktuFase = 0;
          _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
          return;
        }
        _kendaraMotorHansipKeTarget(u, mot, pH1, dt, opsi, 15.0, 2.8);
      } else {
        _kendaraMotorHansipKeTarget(u, mot, _titikTungguRSuntukMotorHansip(), dt, opsi, 15.5, 1.5);
      }
    } else if (diRSAtauDievakuasi) {
      // Menemani menuju halaman depan RS & menunggu Hansip 1 selesai dirawat
      _kendaraMotorHansipKeTarget(u, mot, _titikTungguRSuntukMotorHansip(), dt, opsi, 19.0, 1.5);
    } else {
    _kendaraMotorHansipKeTarget(u, mot, _titikTungguRSuntukMotorHansip(), dt, opsi, 15.5, 1.5);
    }
    _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
  } else if (u.fase === 'ambil_motor_kantor_polisi') {
    _pulihkanSkalaAI(hsp);
    _aturCangkirHansip(hsp, false, waktu);
    if (!mot || !mot.position) {
      u.fase = 'naik_bangku_pos';
      u.waktuFase = 0;
      return;
    }
    const motSudahDiPolisi = u.statusMotorLaka === 'diamankan_polantas' || (mot.position.z < -150 && !mot.userData?.sedangDiangkutPolantas);
    const tPos = motSudahDiPolisi
      ? { x: mot.position.x, z: mot.position.z }
      : (u.lokasiMotorKantorPolisi || { x: 158.5, z: -169.5 });
    const distMot = Math.hypot(tPos.x - posH.x, tPos.z - posH.z);
    if (motSudahDiPolisi && distMot <= 2.65) {
      // Ambil kembali Motor Patroli Hansip dari area barang bukti Kantor Polisi
      if (mot.userData) {
        mot.userData.kendaraanKecelakaan = false;
        mot.userData.sedangKecelakaan = false;
        mot.userData.sedangDiangkutPolantas = false;
        if (mot.userData.dinamika) {
          mot.userData.dinamika.sedangJatuh = false;
          mot.userData.dinamika.rollJatuh = 0;
        }
        if (mot.userData.kendaraan) mot.userData.kendaraan.rollJatuh = 0;
      }
      if (u.laporanMotorLaka) {
        u.laporanMotorLaka.kendaraanDiambilPemilik = true;
        u.laporanMotorLaka.statusPolisi = 'diambil_hansip_pemilik';
      }
      u.statusMotorLaka = null;
      u.laporanMotorLaka = null;
      u.lokasiMotorKantorPolisi = null;
      u.fase = 'naik_motor_kantor_polisi';
      u.waktuFase = 0;
      _resetNavState(u.navState);
    } else {
      const targetJalan = motSudahDiPolisi ? tPos : { x: 155.5, z: -168.5 };
      if (!u.ruteJalan.length || u.idxRute >= u.ruteJalan.length || Math.hypot(targetJalan.x - (u._lastPosAmbil?.x || 0), targetJalan.z - (u._lastPosAmbil?.z || 0)) > 2.5) {
        u.ruteJalan = rencanakanRuteKeluarMasuk(posH, targetJalan);
        u.idxRute = 0;
        u._lastPosAmbil = { x: targetJalan.x, z: targetJalan.z };
      }
      const wp = u.ruteJalan[Math.min(u.idxRute, u.ruteJalan.length - 1)] || targetJalan;
      const res = navigasiLangkahAI(hsp, wp, dt, {
        kecepatan: 5.8, pijakanDasar: opsi.pijakanDasar, aktor: [], pemain: null, kolisi3D: opsi.kolisi3D, stateNav: u.navState
      });
      if (res.sampai && u.idxRute + 1 < u.ruteJalan.length) u.idxRute += 1;
      if (typeof animasikan === 'function') animasikan(hsp, res.menungguPintu ? 'diam' : 'jalan', waktu, dt);
    }
  } else if (u.fase === 'naik_motor_kantor_polisi') {
    _aturCangkirHansip(hsp, false, waktu);
    if (!mot || !mot.position) {
      u.fase = 'naik_bangku_pos';
      u.waktuFase = 0;
      return;
    }
    const hadapM = Math.atan2(mot.position.x - posH.x, mot.position.z - posH.z);
    _aturAktorPosisiAI(hsp, posH.x, posH.y, posH.z, hadapM);
    if (typeof animasikan === 'function') animasikan(hsp, 'masuk_motor', Math.min(1, u.waktuFase / 0.60), dt);
    if (u.waktuFase >= 0.60) {
      u.waktuFase = 0;
      u.timerHitungUlang = 0;
      u.jalurKendaraan = [];
      u.idxKendaraan = 0;
      if (utamaSedangKecelakaan) {
        u.fase = 'temani_medis';
      } else if (utamaSedangMengembalikan || (tindakanUtama === 'kembalikan_curian' && vcAktif)) {
        u.fase = 'kawalan_kembali_curian';
      } else if (adaDarurat) {
        u.fase = 'support_kejar';
      } else if (utamaSedangPulang) {
        u.rekanDijemput = uUtama;
        u.fase = 'jemput_berkendara';
      } else {
        u.rekanDijemput = null;
        u.jalurKendaraan = _buatJalurMobilPolisi(mot.position, u.posMotorAwal, false);
        u.jalurKendaraan.push({ x: u.posMotorAwal.x, z: u.posMotorAwal.z });
        u.fase = 'antar_pulang_berdua';
      }
      _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
    }
  } else if (u.fase === 'jemput_berkendara') {
    _aturCangkirHansip(hsp, false, waktu);
    if (!mot || !mot.position) {
      u.fase = 'naik_bangku_pos';
      u.waktuFase = 0;
      return;
    }
    const targetRe = u.rekanDijemput || uUtama;
    if (adaDarurat && !utamaSedangPulang) {
      u.fase = utamaSedangMengembalikan || tindakanUtama === 'kembalikan_curian' ? 'kawalan_kembali_curian' : 'support_kejar';
      u.waktuFase = 0;
      _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
      return;
    }
    if (!targetRe || !targetRe.hansip || targetRe.fase !== 'pulang_pos' || targetRe.hanDijedaMedis) {
      u.jalurKendaraan = _buatJalurMobilPolisi(mot.position, u.posMotorAwal, false);
      u.idxKendaraan = 0;
      u.fase = 'antar_pulang_berdua';
      u.waktuFase = 0;
      _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
      return;
    }
    const pTarget = _posDuniaAI(targetRe.hansip);
    const distTemu = Math.hypot(pTarget.x - mot.position.x, pTarget.z - mot.position.z);
    if (distTemu <= 4.15) {
      targetRe.fase = 'bonceng_hansip';
      targetRe.waktuFase = 0;
      targetRe.sedangDibonceng = true;
      targetRe.rekanPenjemput = u;
      _resetNavState(targetRe.navState);
      u.totalPenjemputan = (u.totalPenjemputan || 0) + 1;
      u.jalurKendaraan = _buatJalurMobilPolisi(mot.position, u.posMotorAwal, false);
      u.jalurKendaraan.push({ x: u.posMotorAwal.x, z: u.posMotorAwal.z });
      u.idxKendaraan = 0;
      u.fase = 'antar_pulang_berdua';
      u.waktuFase = 0;
      _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
      _tempatkanDiKendaraanAI(targetRe.hansip, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
      return;
    }
    _kendaraMotorHansipKeTarget(u, mot, pTarget, dt, opsi, 16.0, 2.5);
    _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
  } else if (u.fase === 'antar_pulang_berdua') {
    _aturCangkirHansip(hsp, false, waktu);
    if (!mot || !mot.position) {
      u.fase = 'naik_bangku_pos';
      u.waktuFase = 0;
      return;
    }
    // Jika di tengah jalan pulang ada darurat baru, putar balik langsung bekerja berdua!
    if (adaDarurat && !utamaSedangPulang && uUtama && uUtama.fase === 'bonceng_hansip') {
      uUtama.fase = 'darurat_bonceng';
      uUtama.rekanPenjemput = u;
      u.rekanDijemput = uUtama;
      u.fase = utamaSedangMengembalikan || tindakanUtama === 'kembalikan_curian' ? 'kawalan_kembali_curian' : 'support_kejar';
      u.waktuFase = 0;
      _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
      _tempatkanDiKendaraanAI(uUtama.hansip, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
      return;
    }
    const targetRe = u.rekanDijemput && u.rekanDijemput.sedangDibonceng ? u.rekanDijemput : null;
    const wp = (u.jalurKendaraan && u.jalurKendaraan[Math.min(u.idxKendaraan, u.jalurKendaraan.length - 1)]) || u.posMotorAwal;
    const dx = wp.x - mot.position.x, dz = wp.z - mot.position.z;
    const j = Math.hypot(dx, dz);
    if (j <= 0.95) {
      if (u.jalurKendaraan && u.idxKendaraan + 1 < u.jalurKendaraan.length) {
        u.idxKendaraan += 1;
        _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
        if (targetRe && targetRe.hansip) {
          _tempatkanDiKendaraanAI(targetRe.hansip, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
        }
      } else {
        const yPark = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(u.posMotorAwal.x, u.posMotorAwal.z) ?? 0.1) : 0.1;
        _tegakkanKendaraanAI(mot);
        mot.position.set(u.posMotorAwal.x, yPark, u.posMotorAwal.z);
        if (mot.rotation) { mot.rotation.x = 0; mot.rotation.y = u.posMotorAwal.rotY ?? Math.PI; mot.rotation.z = 0; }
        if (typeof putarRodaMobil === 'function') putarRodaMobil(mot, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: false, sudutWheelie: 0, rollJatuh: 0 });
        const kdM = (mot.userData && mot.userData.kendaraan) || {};
        if (kdM.standar && kdM.standar.rotation) {
          kdM.standar.rotation.x = 0.10;
          kdM.standar.rotation.z = -0.28;
        }
        if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mot);
        _pulihkanSkalaAI(hsp);
        const pTurunSupir = _duniaDariLokalMobilPolisi(mot, 0.95, 0, 0.1, 0);
        const yTurunSupir = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pTurunSupir.x, pTurunSupir.z) ?? yPark) : yPark;
        _aturAktorPosisiAI(hsp, pTurunSupir.x, yTurunSupir, pTurunSupir.z, pTurunSupir.rotY);
        u.fase = 'naik_bangku_pos';
        u.waktuFase = 0;
        if (targetRe && targetRe.hansip) {
          _pulihkanSkalaAI(targetRe.hansip);
          const pTurunBonceng = _duniaDariLokalMobilPolisi(mot, -0.95, 0, -0.45, 0);
          const yTurunBonceng = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pTurunBonceng.x, pTurunBonceng.z) ?? yPark) : yPark;
          _aturAktorPosisiAI(targetRe.hansip, pTurunBonceng.x, yTurunBonceng, pTurunBonceng.z, pTurunBonceng.rotY);
          targetRe.sedangDibonceng = false;
          targetRe.rekanPenjemput = null;
          targetRe.fase = 'naik_bangku_pos';
          targetRe.waktuFase = 0;
        }
        u.rekanDijemput = null;
      }
    } else {
      _tegakkanKendaraanAI(mot);
      const kecP = 16.5;
      const step = Math.min(j, kecP * dt);
      let nx = mot.position.x + (dx / j) * step;
      let nz = mot.position.z + (dz / j) * step;
      const hadapPulang = Math.atan2(dx, dz);
      let ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(nx, nz) ?? mot.position.y) : mot.position.y;
      if (typeof gerakMobilDenganKolisi3D === 'function' && opsi.kolisi3D !== false) {
        const kdM = (mot.userData && mot.userData.kendaraan) || {};
        const r3 = gerakMobilDenganKolisi3D({
          x: mot.position.x, y: mot.position.y, z: mot.position.z, nx, nz,
          rotY: hadapPulang, lebar: kdM.lebar || 0.86, panjang: kdM.panjang || 2.18, tinggi: kdM.tinggi || 1.28,
          kecepatan: kecP, pijakanDasar: opsi.pijakanDasar,
          konteks: { abaikanKendaraan: mot, kolisiAktif: true, waktu: opsi.waktu || 0 }
        });
        if (r3 && Math.hypot(r3.x - mot.position.x, r3.z - mot.position.z) >= step * 0.22) {
          nx = r3.x;
          nz = r3.z;
          if (Number.isFinite(r3.lantaiY)) ny = r3.lantaiY;
        }
      }
      mot.position.set(nx, ny, nz);
      if (mot.rotation) {
        mot.rotation.x = 0;
        mot.rotation.y = hadapPulang;
        mot.rotation.z = 0;
      }
      if (typeof putarRodaMobil === 'function') putarRodaMobil(mot, step, 0, { kecepatan: kecP, aktif: true, lampuAktif: true, rollJatuh: 0, sudutWheelie: 0 });
      if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mot);
      _tempatkanDiKendaraanAI(hsp, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiSupir');
      if (targetRe && targetRe.hansip) {
        _tempatkanDiKendaraanAI(targetRe.hansip, mot, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
      }
    }
  } else if (u.fase === 'naik_bangku_pos') {
    _langkahNaikBangkuPosRonda(u, hsp, posH, dt, waktu, opsi);
  }
}

function _tentukanAksiHansip(uPol, vc, uHan = null) {
  const mob = uPol ? uPol.mobilPolisi : null;
  const jah = uPol ? uPol.penjahat : null;
  const statusJah = typeof ambilStatusTargetPertarungan === 'function'
    ? ambilStatusTargetPertarungan(jah)
    : ((uPol && uPol.statusPertarunganJah) || 'sehat');
  const statusEfektifJah = statusJah !== 'sehat' ? statusJah : ((uPol && uPol.statusPertarunganJah) || 'sehat');
  const takBerdayaMedis = typeof apakahPenjahatTakBerdayaMedis === 'function'
    ? apakahPenjahatTakBerdayaMedis(jah, uPol, statusEfektifJah)
    : ['pingsan', 'tewas', 'ditangani_medis', 'sembuh_pulang'].includes(statusEfektifJah);
  if (takBerdayaMedis) {
    return vc ? 'kembalikan_curian' : 'kembali_pos_ronda';
  }
  const mobilSudahDiHutan = !!(uPol && (uPol.mobilSudahDibawaHansip || (mob && mob.position && mob.position.z >= 164.5 && Math.abs(mob.position.x - 120) < 22)));
  let utamakanAntarMobilHutan = false;
  if (uPol && uPol.fasePol === 'kejar_hutan' && !mobilSudahDiHutan && mob && mob.position && jah && jah.position) {
    const ph = _posDuniaAI(uHan.hansip);
    const pj = _posDuniaAI(jah);
    const jMobJah = Math.hypot(mob.position.x - pj.x, mob.position.z - pj.z);
    const jHMob = Math.hypot(mob.position.x - ph.x, mob.position.z - ph.z);
    const jHJah = Math.hypot(pj.x - ph.x, pj.z - ph.z);
    // Hanya antar mobil bila mobil tertinggal sangat jauh di kota sementara Hansip dekat ke mobil daripada ke Penjahat
    if (jMobJah > 45.0 && jHMob + 10.0 < jHJah) {
      utamakanAntarMobilHutan = true;
    }
  }
  if (typeof tentukanTindakanHansip === 'function') {
    return tentukanTindakanHansip({
      unitPolisi: uPol ? { ...uPol, faseHan: uHan ? uHan.fase : 'siaga', statusPertarunganJah: statusEfektifJah, mobilSudahDibawaHansip: mobilSudahDiHutan } : null,
      penjahat: jah,
      penjahatStatus: statusEfektifJah,
      adaKendaraanCurian: !!vc,
      utamakanAntarMobilHutan
    });
  }
  if (uHan && (uHan.fase === 'tangkap_borgol_hansip' || uHan.fase === 'serahkan_ke_polisi')) {
    return 'serahkan_penjahat_ke_polisi';
  }
  const fasePol = uPol ? uPol.fasePol : 'siaga';
  const faseJah = uPol ? uPol.faseJah : 'patroli';
  const polSedangKejar = ['lari_ke_mobil', 'naik_ke_tkp', 'kejar_hutan'].includes(fasePol);
  const jahSudahTertangkap = ['tertangkap', 'di_mobil', 'antar_sel', 'penjara', 'bebas_keluar'].includes(faseJah);
  if (polSedangKejar && !jahSudahTertangkap) {
    if (utamakanAntarMobilHutan && faseJah !== 'kabur_curian' && faseJah !== 'membobol_kendaraan') {
      return 'antar_mobil_polisi_hutan';
    }
    return 'bantu_kejar_penjahat';
  }
  if (vc) return 'kembalikan_curian';
  return 'santai_ngopi_pos_ronda';
}

function _perbaruiHansipAI(dt, opsi = {}) {
  const waktu = opsi.waktu || 0;
  const uPol = DAFTAR_UNIT_POLISI_AI[0] || null;
  const vcAktif = _cariKendaraanCurianTerbengkalai(opsi);

  for (let i = 0; i < DAFTAR_HANSIP_AI.length; i++) {
    const u = DAFTAR_HANSIP_AI[i];
    const tindakanSkenario = _tentukanAksiHansip(uPol, vcAktif, u);
    const hsp = u.hansip;
    if (!hsp || !hsp.position || typeof hsp.position.x !== 'number') continue;
    const posH = _posDuniaAI(hsp);

    // Batas kewenangan (constraints.js): jika Hansip sendiri terjatuh/pingsan/tewas/dirawat Tim Medis,
    // HENTIKAN semua gerak & animasi tugasnya (PAUSE menunggu Tim Medis), baru lanjut lagi setelah sehat!
    const kewenanganHan = typeof cekKewenanganMenjalankanTugas === 'function'
      ? cekKewenanganMenjalankanTugas('hansip', { karakter: hsp, unitPolisi: uPol })
      : { bolehJalanTugas: true, statusTugas: 'aktif', statusKarakter: 'sehat' };
    if (!kewenanganHan.bolehJalanTugas) {
      u.statusTugas = kewenanganHan.statusTugas;
      u.hanDijedaMedis = true;
      _aturCangkirHansip(hsp, false, waktu);
      if (u.slotKursiIdx !== null && typeof aturPenghuniTempatDuduk === 'function') {
        aturPenghuniTempatDuduk('pos_ronda_utama', null, u.slotKursiIdx);
        u.slotKursiIdx = null;
      }
      if (!u._hanSudahTurunMedis) {
        u._hanSudahTurunMedis = true;
        if (!u.faseSebelumPause) u.faseSebelumPause = u.fase;
        _pulihkanSkalaAI(hsp);
        if (u.peranPos === 'pendamping' && u.motorHansip && u.motorHansip.position && ['darurat_tunggu_bonceng', 'support_kejar', 'kawalan_kembali_curian', 'temani_medis', 'jemput_berkendara', 'antar_pulang_berdua', 'darurat_naik_motor', 'temani_naik_motor', 'jemput_naik_motor'].includes(u.fase)) {
          const motLaka = u.motorHansip;
          if (typeof putarRodaMobil === 'function') putarRodaMobil(motLaka, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: false, rollJatuh: 1.28 });
          if (!motLaka.userData) motLaka.userData = {};
          motLaka.userData.sedangKecelakaan = true;
          motLaka.userData.pemilikHansip = true;
          if (!motLaka.userData.dinamika) motLaka.userData.dinamika = { vx: 0, vz: 0, vRotY: 0, rotJatuh: 0, vRoll: 0 };
          motLaka.userData.dinamika.sedangJatuh = true;
          motLaka.userData.dinamika.rollJatuh = 1.28;
          if (motLaka.userData.kendaraan) motLaka.userData.kendaraan.rollJatuh = 1.28;
          const pTurun2 = _duniaDariLokalMobilPolisi(motLaka, 0.95, 0, -0.18, 0);
          const ny2 = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pTurun2.x, pTurun2.z) ?? 0.1) : 0.1;
          _aturAktorPosisiAI(hsp, pTurun2.x, ny2, pTurun2.z, pTurun2.rotY);

          // Jika Hansip 1 sedang membonceng saat kecelakaan terjadi, turunkan aman agar Hansip 1 tetap bisa lanjut tugas & pulang Pos Ronda
          const u1 = DAFTAR_HANSIP_AI.find(h => h && h !== u && h.peranPos !== 'pendamping' && h.hansip && h.hansip.position && typeof h.hansip.position.x === 'number');
          if (u1 && ['darurat_bonceng', 'bonceng_hansip'].includes(u1.fase)) {
            _turunkanHansip1DariBonceng(u1, motLaka, opsi);
            const aksi1 = _tentukanAksiHansip(uPol, vcAktif, u1);
            if ((aksi1 === 'bantu_kejar_penjahat' || aksi1 === 'antar_mobil_polisi_hutan') && uPol && uPol.penjahat) {
              u1.fase = 'bantu_kejar';
              u1.ruteJalan = _rutePintasanPenjahat(_posDuniaAI(u1.hansip), _posDuniaAI(uPol.penjahat));
            } else if (aksi1 === 'kembalikan_curian' && vcAktif) {
              u1.kendaraanTarget = vcAktif;
              vcAktif.userData.hansipMengembalikan = true;
              u1.fase = 'menuju_kendaraan';
            } else {
              u1.fase = 'pulang_pos';
              u1.ruteJalan = rencanakanRuteKeluarMasuk(_posDuniaAI(u1.hansip), u1.posTanggaDepan);
            }
            u1.idxRute = 0;
            u1.waktuFase = 0;
          }

          u.statusMotorLaka = 'menunggu_polantas';
          if (typeof DAFTAR_LAPORAN_LAKA_POLISI !== 'undefined' && !DAFTAR_LAPORAN_LAKA_POLISI.some(l => l && l.kendaraanMotor === motLaka && !l.kendaraanDiambilPemilik)) {
            const pML = motLaka.position;
            const lapM = {
              id: `laka_${DAFTAR_LAPORAN_LAKA_POLISI.length + 1}`,
              jenisKasus: 'laka_motor_hansip',
              waktuKejadian: Date.now(),
              jenisKendaraan: 'motor',
              lokasi: { x: Math.round(pML.x * 10) / 10, z: Math.round(pML.z * 10) / 10 },
              namaKorban: 'Hansip 2 (Pos Ronda)',
              kondisi: 'pingsan',
              statusPolisi: 'menunggu_tkp',
              catatan: 'Kecelakaan Motor Patroli Hansip; Polisi Lalu Lintas mengamankan motor ke Kantor Polisi.',
              selesaiDicatat: false,
              kendaraanDiamankan: false,
              kendaraanDiambilPemilik: false,
              kendaraanMotor: motLaka,
              unitHansipPendamping: u
            };
            u.laporanMotorLaka = lapM;
            DAFTAR_LAPORAN_LAKA_POLISI.push(lapM);
            const uPT = typeof ambilUnitPolisiLaluLintasSiaga === 'function' ? ambilUnitPolisiLaluLintasSiaga() : null;
            if (uPT && typeof tugaskanPolisiLaluLintasKeTkp === 'function') tugaskanPolisiLaluLintasKeTkp(uPT, lapM);
          }
        } else if ((u.fase === 'naik_kendaraan' || u.fase === 'kembali_parkir') && u.kendaraanTarget && u.kendaraanTarget.position) {
          const vcH = u.kendaraanTarget;
          if (typeof putarRodaMobil === 'function') putarRodaMobil(vcH, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: false, sudutWheelie: 0 });
          if (vcH.userData) vcH.userData.hansipMengembalikan = false;
          const kdC = (vcH.userData && vcH.userData.kendaraan) || {};
          const tm = kdC.titikMasuk || { x: 1.25, y: 0, z: 0 };
          const pTurun = _duniaDariLokalMobilPolisi(vcH, tm.x, 0, tm.z, 0);
          const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pTurun.x, pTurun.z) ?? 0.1) : 0.1;
          _aturAktorPosisiAI(hsp, pTurun.x, ny, pTurun.z, pTurun.rotY);
        } else if ((u.fase === 'naik_mobil_polisi' || u.fase === 'antar_mobil_hutan') && uPol && uPol.mobilPolisi && uPol.mobilPolisi.position) {
          const mobH = uPol.mobilPolisi;
          if (typeof putarRodaMobil === 'function') putarRodaMobil(mobH, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: false });
          const pTurun = _duniaDariLokalMobilPolisi(mobH, 1.55, 0, 0.25, 0);
          const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pTurun.x, pTurun.z) ?? 0.1) : 0.1;
          _aturAktorPosisiAI(hsp, pTurun.x, ny, pTurun.z, pTurun.rotY);
        }
        if ((u.fase === 'tangkap_borgol_hansip' || u.fase === 'serahkan_ke_polisi') && uPol && uPol.ditangkapOleh === 'hansip' && uPol.penjahat) {
          if (uPol.penjahat.userData && uPol.penjahat.userData.alatBorgol) uPol.penjahat.userData.alatBorgol.visible = false;
          uPol.ditangkapOleh = null;
          if (uPol.faseJah === 'tertangkap') uPol.faseJah = 'kabur_hutan';
          if (uPol.fasePol === 'jemput_tangkapan_hansip') uPol.fasePol = 'kejar_hutan';
        }
      }
      continue;
    } else if (u.hanDijedaMedis) {
      // Hansip baru pulih total sehat dari RS
      u.hanDijedaMedis = false;
      u.statusTugas = 'aktif';
      u._hanSudahTurunMedis = false;
      _resetNavState(u.navState);
      if (u.peranPos === 'pendamping' && (u.statusMotorLaka === 'menunggu_polantas' || u.statusMotorLaka === 'diamankan_polantas' || (u.motorHansip && u.motorHansip.userData && u.motorHansip.userData.kendaraanKecelakaan))) {
        // Hansip 2 baru sembuh dan motornya diamankan Polisi Lalu Lintas -> wajib pergi ke Kantor Polisi mengambil motor lalu lanjutkan tugas!
        u.fase = 'ambil_motor_kantor_polisi';
        const targetAmbil = (u.lokasiMotorKantorPolisi || (u.statusMotorLaka === 'diamankan_polantas' && u.motorHansip ? u.motorHansip.position : { x: 158.5, z: -169.5 }));
        u.ruteJalan = rencanakanRuteKeluarMasuk(posH, targetAmbil);
        u.idxRute = 0;
        u.waktuFase = 0;
        u.faseSebelumPause = null;
        continue;
      }
      const pendampingRS = _cariHansipPendampingSiapMotor(u);
      const motRS = pendampingRS ? pendampingRS.motorHansip : null;
      const jKeMotRS = motRS && motRS.position ? Math.hypot(motRS.position.x - posH.x, motRS.position.z - posH.z) : 999;
      if (pendampingRS && pendampingRS.fase === 'temani_medis' && motRS && jKeMotRS <= 14.0 && (posH.z >= -92.5 || posH.x < 134 || posH.x > 166)) {
        if ((tindakanSkenario === 'bantu_kejar_penjahat' || tindakanSkenario === 'antar_mobil_polisi_hutan' || tindakanSkenario === 'kembalikan_curian') && vcAktif !== undefined) {
          u.fase = 'darurat_ke_motor';
          u.rekanPenjemput = pendampingRS;
          u.ruteJalan = [{ x: motRS.position.x, z: motRS.position.z }];
        } else {
          u.fase = 'pulang_pos';
          u.ruteJalan = [{ x: motRS.position.x, z: motRS.position.z }];
        }
      } else if ((tindakanSkenario === 'bantu_kejar_penjahat' || tindakanSkenario === 'antar_mobil_polisi_hutan') && uPol && uPol.penjahat) {
        u.fase = 'bantu_kejar';
        u.ruteJalan = _buatRuteDariPosHansip(posH, _posDuniaAI(uPol.penjahat), u, true);
      } else if (tindakanSkenario === 'kembalikan_curian' && vcAktif) {
        u.kendaraanTarget = vcAktif;
        vcAktif.userData.hansipMengembalikan = true;
        u.fase = 'menuju_kendaraan';
        const kdC = (vcAktif.userData && vcAktif.userData.kendaraan) || {};
        const tm = kdC.titikMasuk || { x: 1.25, y: 0, z: 0 };
        u.ruteJalan = _buatRuteDariPosHansip(posH, _duniaDariLokalMobilPolisi(vcAktif, tm.x, 0, tm.z, 0), u);
      } else {
        u.fase = 'pulang_pos';
        u.ruteJalan = rencanakanRuteKeluarMasuk(posH, u.posTanggaDepan);
      }
      u.faseSebelumPause = null;
      u.idxRute = 0;
      u.waktuFase = 0;
    }
    u.statusTugas = 'aktif';
    u.waktuFase += dt;

    // Hansip ke-2 ('pendamping'): selalu koordinasi dengan Hansip 1 naik Motor Patroli Hansip (support kejar, kawal curian, jemput, & temani RS)
    if (u.peranPos === 'pendamping') {
      _perbaruiHansipPendampingMotorAI(u, dt, waktu, opsi, uPol, vcAktif);
      continue;
    }

    // Keadaan darurat dari Pos Ronda -> jika Hansip 2 + Motor Hansip siap, keduanya langsung menaiki motor bersama!
    const pendampingDarurat = _cariHansipPendampingSiapMotor(u);
    const bolehNaikMotorBerdua = !!(pendampingDarurat && (pendampingDarurat.fase === 'siaga' || pendampingDarurat.fase === 'darurat_ke_motor' || pendampingDarurat.fase === 'darurat_naik_motor' || pendampingDarurat.fase === 'darurat_tunggu_bonceng'));
    if (u.fase === 'siaga' && bolehNaikMotorBerdua && ((tindakanSkenario === 'bantu_kejar_penjahat' && uPol) || (tindakanSkenario === 'antar_mobil_polisi_hutan' && uPol) || (tindakanSkenario === 'kembalikan_curian' && vcAktif))) {
      _aturCangkirHansip(hsp, false, waktu);
      if (u.slotKursiIdx !== null && typeof aturPenghuniTempatDuduk === 'function') {
        aturPenghuniTempatDuduk('pos_ronda_utama', null, u.slotKursiIdx);
        u.slotKursiIdx = null;
      }
      const motDar = pendampingDarurat.motorHansip;
      const pBonc = _duniaDariLokalMobilPolisi(motDar, -0.95, 0, -0.45, 0);
      u.fase = 'darurat_ke_motor';
      u.rekanPenjemput = pendampingDarurat;
      u.ruteJalan = _buatRuteDariPosHansip(posH, pBonc, u);
      u.idxRute = 0;
      u.waktuFase = 0;
      _resetNavState(u.navState);
    } else if (u.fase === 'siaga' && (tindakanSkenario === 'antar_mobil_polisi_hutan' || tindakanSkenario === 'bantu_kejar_penjahat') && uPol) {
      _aturCangkirHansip(hsp, false, waktu);
      if (u.slotKursiIdx !== null && typeof aturPenghuniTempatDuduk === 'function') {
        aturPenghuniTempatDuduk('pos_ronda_utama', null, u.slotKursiIdx);
        u.slotKursiIdx = null;
      }
      if (tindakanSkenario === 'antar_mobil_polisi_hutan' && uPol.mobilPolisi) {
        const pSupirMob = _duniaDariLokalMobilPolisi(uPol.mobilPolisi, 1.55, 0, 0.25, 0);
        u.fase = 'jemput_mobil_polisi';
        u.ruteJalan = _buatRuteDariPosHansip(posH, pSupirMob, u);
      } else if (uPol.penjahat) {
        u.fase = 'bantu_kejar';
        u.ruteJalan = _buatRuteDariPosHansip(posH, _posDuniaAI(uPol.penjahat), u, true);
      }
      u.idxRute = 0;
      u.waktuFase = 0;
      u.timerHitungUlang = 1.0;
      _resetNavState(u.navState);
    }

    if (u.fase === 'darurat_ke_motor') {
      _pulihkanSkalaAI(hsp);
      _aturCangkirHansip(hsp, false, waktu);
      const jemput = u.rekanPenjemput && u.rekanPenjemput.motorHansip ? u.rekanPenjemput : _cariHansipPendampingSiapMotor(u);
      const motD = jemput ? jemput.motorHansip : null;
      if (!jemput || !motD || !motD.position) {
        u.fase = 'bantu_kejar';
        u.waktuFase = 0;
      } else {
        const pBonc = _duniaDariLokalMobilPolisi(motD, -0.95, 0, -0.45, 0);
        if (Math.hypot(pBonc.x - posH.x, pBonc.z - posH.z) <= 2.2) {
          u.fase = 'darurat_naik_motor';
          u.waktuFase = 0;
          _resetNavState(u.navState);
        } else {
          const distLang = Math.hypot(pBonc.x - posH.x, pBonc.z - posH.z);
          if (distLang <= 8.0) {
            u.ruteJalan = [{ x: pBonc.x, z: pBonc.z }];
            u.idxRute = 0;
          }
          const wp = u.ruteJalan[Math.min(u.idxRute, u.ruteJalan.length - 1)] || pBonc;
          const res = navigasiLangkahAI(hsp, wp, dt, {
            kecepatan: 6.4, pijakanDasar: opsi.pijakanDasar, aktor: [], pemain: null, kolisi3D: opsi.kolisi3D, stateNav: u.navState
          });
          if (res.sampai && u.idxRute + 1 < u.ruteJalan.length) u.idxRute += 1;
          if (typeof animasikan === 'function') animasikan(hsp, res.menungguPintu ? 'diam' : 'lari', waktu, dt);
        }
      }
      continue;
    } else if (u.fase === 'darurat_naik_motor') {
      _aturCangkirHansip(hsp, false, waktu);
      const jemput = u.rekanPenjemput && u.rekanPenjemput.motorHansip ? u.rekanPenjemput : _cariHansipPendampingSiapMotor(u);
      const motD = jemput ? jemput.motorHansip : null;
      if (!jemput || !motD || !motD.position) {
        u.fase = 'bantu_kejar';
        u.waktuFase = 0;
      } else {
        const hadapM = Math.atan2(motD.position.x - posH.x, motD.position.z - posH.z);
        _aturAktorPosisiAI(hsp, posH.x, posH.y, posH.z, hadapM);
        if (typeof animasikan === 'function') animasikan(hsp, 'masuk_motor', Math.min(1, u.waktuFase / 0.60), dt);
        if (u.waktuFase >= 0.60) {
          u.fase = 'darurat_bonceng';
          u.sedangDibonceng = true;
          u.rekanPenjemput = jemput;
          u.waktuFase = 0;
          _tempatkanDiKendaraanAI(hsp, motD, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
        }
      }
      continue;
    } else if (u.fase === 'darurat_bonceng') {
      _aturCangkirHansip(hsp, false, waktu);
      const jemput = u.rekanPenjemput && u.rekanPenjemput.motorHansip ? u.rekanPenjemput : null;
      if (jemput && jemput.motorHansip && ['darurat_ke_motor', 'darurat_naik_motor', 'darurat_tunggu_bonceng', 'support_kejar', 'kawalan_kembali_curian', 'antar_pulang_berdua', 'temani_medis'].includes(jemput.fase)) {
        _tempatkanDiKendaraanAI(hsp, jemput.motorHansip, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
      } else {
        u.sedangDibonceng = false;
        u.rekanPenjemput = null;
        _pulihkanSkalaAI(hsp);
        if (tindakanSkenario === 'kembalikan_curian' && vcAktif) {
          u.kendaraanTarget = vcAktif;
          vcAktif.userData.hansipMengembalikan = true;
          u.fase = 'menuju_kendaraan';
        } else if (uPol && uPol.penjahat && ['bantu_kejar_penjahat', 'antar_mobil_polisi_hutan'].includes(tindakanSkenario)) {
          u.fase = 'bantu_kejar';
        } else {
          u.fase = 'pulang_pos';
          u.ruteJalan = rencanakanRuteKeluarMasuk(posH, u.posTanggaDepan);
        }
        u.idxRute = 0;
        u.waktuFase = 0;
      }
      continue;
    }

    if (u.fase === 'siaga') {
      _pulihkanSkalaAI(hsp);
      const slotPos = _ambilSlotBangkuPosRonda(hsp, u, opsi);
      u.slotKursiIdx = slotPos.slotIdx;
      if (slotPos.slotIdx !== null && typeof aturPenghuniTempatDuduk === 'function') {
        aturPenghuniTempatDuduk('pos_ronda_utama', hsp, slotPos.slotIdx);
      }
      _aturAktorPosisiAI(hsp, slotPos.x, slotPos.y, slotPos.z, slotPos.rotY);
      u.waktuNgopi += dt;
      _aturCangkirHansip(hsp, true, waktu, u.waktuNgopi);
      if (typeof animasikan === 'function') animasikan(hsp, 'duduk_ngopi', u.waktuNgopi, dt);

      // Jika Penjahat sudah tertangkap/diborgol & ada kendaraan curian -> kembalikan dulu!
      if (tindakanSkenario === 'kembalikan_curian' && vcAktif) {
        _aturCangkirHansip(hsp, false, waktu);
        if (u.slotKursiIdx !== null && typeof aturPenghuniTempatDuduk === 'function') {
          aturPenghuniTempatDuduk('pos_ronda_utama', null, u.slotKursiIdx);
          u.slotKursiIdx = null;
        }
        u.kendaraanTarget = vcAktif;
        vcAktif.userData.hansipMengembalikan = true;
        u.fase = 'menuju_kendaraan';
        u.waktuFase = 0;
        const kdC = (vcAktif.userData && vcAktif.userData.kendaraan) || {};
        const tm = kdC.titikMasuk || { x: 1.25, y: 0, z: 0 };
        const pMasuk = _duniaDariLokalMobilPolisi(vcAktif, tm.x, 0, tm.z, 0);
        u.ruteJalan = _buatRuteDariPosHansip(posH, pMasuk, u);
        u.idxRute = 0;
        u.timerHitungUlang = 1.4;
        _resetNavState(u.navState);
      }
    } else if (u.fase === 'bantu_kejar') {
      _pulihkanSkalaAI(hsp);
      _aturCangkirHansip(hsp, false, waktu);
      // Begitu Polisi turun mengejar masuk Hutan & Mobil Polisi masih di jalan -> segera jemput & bawakan Mobil Polisi ke Hutan!
      if (tindakanSkenario === 'antar_mobil_polisi_hutan' && uPol && uPol.mobilPolisi) {
        const pSupirMob = _duniaDariLokalMobilPolisi(uPol.mobilPolisi, 1.55, 0, 0.25, 0);
        u.fase = 'jemput_mobil_polisi';
        u.ruteJalan = rencanakanRuteKeluarMasuk(posH, pSupirMob);
        u.idxRute = 0;
        u.waktuFase = 0;
        u.timerHitungUlang = 1.0;
        _resetNavState(u.navState);
      } else if (tindakanSkenario !== 'bantu_kejar_penjahat' || !uPol || !uPol.penjahat) {
        if (vcAktif) {
          u.kendaraanTarget = vcAktif;
          vcAktif.userData.hansipMengembalikan = true;
          u.fase = 'menuju_kendaraan';
          const kdC = (vcAktif.userData && vcAktif.userData.kendaraan) || {};
          const tm = kdC.titikMasuk || { x: 1.25, y: 0, z: 0 };
          u.ruteJalan = rencanakanRuteKeluarMasuk(posH, _duniaDariLokalMobilPolisi(vcAktif, tm.x, 0, tm.z, 0));
        } else {
          u.fase = 'pulang_pos';
          u.ruteJalan = rencanakanRuteKeluarMasuk(posH, u.posTanggaDepan);
        }
        u.idxRute = 0;
        u.waktuFase = 0;
        u.timerHitungUlang = 1.2;
        _resetNavState(u.navState);
      } else {
        const jah = uPol.penjahat;
        const pJah = _posDuniaAI(jah);
        let stJahPT = null;
        if (typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined') {
          stJahPT = DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === jah) || null;
        }
        const jahTakBerdaya = !!(stJahPT && stJahPT.status !== 'sehat');
        const bisaTangkapLangsung = !jahTakBerdaya && !['tertangkap', 'di_mobil', 'antar_sel', 'penjara', 'bebas_keluar'].includes(uPol.faseJah);
        const tangkapHansip = () => {
          if ((uPol.faseJah === 'kabur_curian' || uPol.faseJah === 'membobol_kendaraan') && uPol.kendaraanCurian && uPol.kendaraanCurian.position) {
            const kdC = (uPol.kendaraanCurian.userData && uPol.kendaraanCurian.userData.kendaraan) || {};
            if (typeof putarRodaMobil === 'function') putarRodaMobil(uPol.kendaraanCurian, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: false, sudutWheelie: 0 });
            _pulihkanSkalaAI(jah);
            const pTurun = _duniaDariLokalMobilPolisi(uPol.kendaraanCurian, kdC.titikMasuk ? kdC.titikMasuk.x : 1.35, 0, 0, 0);
            _aturAktorPosisiAI(jah, pTurun.x, pJah.y, pTurun.z, pJah.rotY);
          }
          const polSebelumnyaDiMobil = uPol.fasePol === 'naik_ke_tkp';
          u.fase = 'tangkap_borgol_hansip';
          u.waktuFase = 0;
          uPol.faseJah = 'tertangkap';
          uPol.ditangkapOleh = 'hansip';
          uPol.waktuFaseJah = 0;
          uPol.polSedangMenyetirHansip = polSebelumnyaDiMobil;
          uPol.fasePol = 'jemput_tangkapan_hansip';
          uPol.waktuFasePol = 0;
          if (jah.userData && jah.userData.alatBorgol) jah.userData.alatBorgol.visible = true;
          _resetNavState(u.navState);
          _resetNavState(uPol.navPol);
        };
        if (bisaTangkapLangsung && _apakahDekatKolisiPenjahat(hsp, jah, 2.55, 0.78)) {
          tangkapHansip();
        } else {
          u.timerHitungUlang -= dt;
          if (!u.ruteJalan.length || u.idxRute >= u.ruteJalan.length || u.timerHitungUlang <= 0) {
            u.ruteJalan = _buatRuteDariPosHansip(posH, pJah, u, true);
            u.idxRute = 0;
            u.timerHitungUlang = 0.65;
          }
          const wp = u.ruteJalan[Math.min(u.idxRute, u.ruteJalan.length - 1)] || pJah;
          // Kecualikan collider Penjahat agar Hansip bisa langsung mencapai titik terdekat di belakang Penjahat & menangkapnya
          const aktorKejarH = _saringAktorTanpa(opsi.aktor, jah);
          const res = navigasiLangkahAI(hsp, wp, dt, {
            kecepatan: 7.8, kecepatanBerenang: 5.4, bisaBerenang: true,
            pijakanDasar: opsi.pijakanDasar, aktor: aktorKejarH, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navState, radiusSampai: 0.45
          });
          if (res.sampai && u.idxRute + 1 < u.ruteJalan.length) u.idxRute += 1;
          if (typeof animasikan === 'function') animasikan(hsp, res.sedangBerenang ? 'berenang' : (res.menungguPintu ? 'diam' : 'lari'), waktu, dt);
          if (bisaTangkapLangsung && _apakahDekatKolisiPenjahat(hsp, jah, 2.55, 0.78)) {
            tangkapHansip();
          }
        }
      }
    } else if (u.fase === 'tangkap_borgol_hansip') {
      _pulihkanSkalaAI(hsp);
      _aturCangkirHansip(hsp, false, waktu);
      const jah = uPol ? uPol.penjahat : null;
      const mob = uPol ? uPol.mobilPolisi : null;
      const jahMedis = typeof apakahPenjahatTakBerdayaMedis === 'function' ? apakahPenjahatTakBerdayaMedis(jah, uPol) : false;
      if (!jah || !jah.position || !uPol || jahMedis) {
        if (jah && jah.userData && jah.userData.alatBorgol) jah.userData.alatBorgol.visible = false;
        if (uPol && uPol.ditangkapOleh === 'hansip') uPol.ditangkapOleh = null;
        if (vcAktif) {
          u.kendaraanTarget = vcAktif;
          vcAktif.userData.hansipMengembalikan = true;
          u.fase = 'menuju_kendaraan';
          const kdC = (vcAktif.userData && vcAktif.userData.kendaraan) || {};
          const tm = kdC.titikMasuk || { x: 1.25, y: 0, z: 0 };
          u.ruteJalan = rencanakanRuteKeluarMasuk(posH, _duniaDariLokalMobilPolisi(vcAktif, tm.x, 0, tm.z, 0));
        } else {
          u.fase = 'pulang_pos';
          u.ruteJalan = rencanakanRuteKeluarMasuk(posH, u.posTanggaDepan);
        }
        u.idxRute = 0;
        u.waktuFase = 0;
        _resetNavState(u.navState);
      } else {
        const pJah = _posDuniaAI(jah);
        const hadapJ = Math.atan2(pJah.x - posH.x, pJah.z - posH.z);
        _aturAktorPosisiAI(hsp, posH.x, posH.y, posH.z, hadapJ);
        _aturAktorPosisiAI(jah, pJah.x, pJah.y, pJah.z, hadapJ + Math.PI);
        const pr = Math.min(1, u.waktuFase / 0.95);
        if (typeof animasikan === 'function') {
          animasikan(hsp, 'tangkap_borgol', pr, dt);
          animasikan(jah, 'terborgol_diam', waktu, dt);
        }
        if (u.waktuFase >= 0.95) {
          const polObj = uPol.polisi;
          const pTargetSerah = polObj && polObj.position ? _posDuniaAI(polObj) : (mob ? _duniaDariLokalMobilPolisi(mob, -1.75, 0, -0.78, Math.PI / 2) : uPol.posMobilAwal);
          u.fase = 'serahkan_ke_polisi';
          u.waktuFase = 0;
          u.ruteJalan = _rutePintasanPenjahat(pJah, pTargetSerah);
          u.idxRute = 0;
          _resetNavState(u.navState);
          _resetNavState(uPol.navJah);
        }
      }
    } else if (u.fase === 'serahkan_ke_polisi') {
      _pulihkanSkalaAI(hsp);
      _aturCangkirHansip(hsp, false, waktu);
      const jah = uPol ? uPol.penjahat : null;
      const polObj = uPol ? uPol.polisi : null;
      const mob = uPol ? uPol.mobilPolisi : null;
      const sudahDiambilPolisi = !uPol || ['giring_ke_mobil', 'masukkan_ke_mobil', 'bawa_ke_kantor', 'keluar_mobil_kantor', 'antar_ke_sel'].includes(uPol.fasePol) || ['di_mobil', 'antar_sel', 'penjara', 'bebas_keluar'].includes(uPol.faseJah);
      let stJahSerah = null;
      if (jah && typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined') {
        stJahSerah = DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === jah) || null;
      }
      const jahMedisSerah = typeof apakahPenjahatTakBerdayaMedis === 'function' ? apakahPenjahatTakBerdayaMedis(jah, uPol) : false;
      if (sudahDiambilPolisi || !jah || !jah.position || jahMedisSerah || (stJahSerah && stJahSerah.status !== 'sehat')) {
        if ((jahMedisSerah || (stJahSerah && stJahSerah.status !== 'sehat')) && jah && jah.userData && jah.userData.alatBorgol) {
          jah.userData.alatBorgol.visible = false;
        }
        if (jahMedisSerah && uPol && uPol.ditangkapOleh === 'hansip') uPol.ditangkapOleh = null;
        if (vcAktif) {
          u.kendaraanTarget = vcAktif;
          vcAktif.userData.hansipMengembalikan = true;
          u.fase = 'menuju_kendaraan';
          const kdC = (vcAktif.userData && vcAktif.userData.kendaraan) || {};
          const tm = kdC.titikMasuk || { x: 1.25, y: 0, z: 0 };
          u.ruteJalan = rencanakanRuteKeluarMasuk(posH, _duniaDariLokalMobilPolisi(vcAktif, tm.x, 0, tm.z, 0));
        } else {
          u.fase = 'pulang_pos';
          u.ruteJalan = rencanakanRuteKeluarMasuk(posH, u.posTanggaDepan);
        }
        u.idxRute = 0;
        u.waktuFase = 0;
        _resetNavState(u.navState);
      } else {
        const pPolPos = polObj && polObj.position ? _posDuniaAI(polObj) : (mob ? _duniaDariLokalMobilPolisi(mob, -1.75, 0, -0.78, Math.PI / 2) : uPol.posMobilAwal);
        const pjNow = _posDuniaAI(jah);
        const jJahKePol = Math.hypot(pjNow.x - pPolPos.x, pjNow.z - pPolPos.z);
        // Bila Polisi masih di atas 6.5m & tidak sedang mengemudi jauh, Hansip berjalan pelan membawa Penjahat menyongsong Polisi;
        // setelah Polisi sudah mendekat <= 6.5m, Hansip menahan tahanan di tempat untuk serah-terima langsung
        if (jJahKePol > 6.5 && !uPol.polSedangMenyetirHansip) {
          u.timerHitungUlang -= dt;
          if (!u.ruteJalan.length || u.idxRute >= u.ruteJalan.length || u.timerHitungUlang <= 0) {
            u.ruteJalan = _rutePintasanPenjahat(pjNow, pPolPos);
            u.idxRute = 0;
            u.timerHitungUlang = 0.65;
          }
          const wp = u.ruteJalan[Math.min(u.idxRute, u.ruteJalan.length - 1)] || pPolPos;
          const aktorSerahH = _saringAktorTanpa(_saringAktorTanpa(opsi.aktor, hsp), polObj);
          const hj = navigasiLangkahAI(jah, wp, dt, {
            kecepatan: 4.2, kecepatanBerenang: 4.0, bisaBerenang: true,
            pijakanDasar: opsi.pijakanDasar, aktor: aktorSerahH, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: uPol.navJah, radiusSampai: 0.75
          });
          if (hj.sampai && u.idxRute + 1 < u.ruteJalan.length) u.idxRute += 1;
          const pjPas = _posDuniaAI(jah);
          const hadapJah = pjPas.rotY || 0;
          const targetH = { x: pjPas.x - Math.sin(hadapJah) * 0.95, z: pjPas.z - Math.cos(hadapJah) * 0.95 };
          const jHKeTarget = Math.hypot(targetH.x - posH.x, targetH.z - posH.z);
          const hh = navigasiLangkahAI(hsp, targetH, dt, {
            kecepatan: jHKeTarget <= 2.4 ? Math.max(4.5, jHKeTarget / Math.max(0.05, dt)) : 6.4,
            kecepatanBerenang: 4.8, bisaBerenang: true,
            pijakanDasar: opsi.pijakanDasar, aktor: [], pemain: null,
            kolisi3D: opsi.kolisi3D, stateNav: u.navState, radiusSampai: jHKeTarget <= 2.4 ? 0.12 : 0.45
          });
          _aturAktorPosisiAI(hsp, hh.x !== undefined ? hh.x : posH.x, hh.y !== undefined ? hh.y : posH.y, hh.z !== undefined ? hh.z : posH.z, hadapJah);
          if (typeof animasikan === 'function') {
            animasikan(jah, hj.sedangBerenang ? 'berenang' : (hj.menungguPintu ? 'terborgol_diam' : 'terborgol_jalan'), waktu, dt);
            animasikan(hsp, hh.sedangBerenang ? 'berenang' : (hj.menungguPintu ? 'diam' : 'giring_polisi'), waktu, dt);
          }
        } else {
          // Polisi sudah dekat: Hansip menjaga Penjahat menghadap Polisi siap menyerahkannya
          const hadapPol = Math.atan2(pPolPos.x - posH.x, pPolPos.z - posH.z);
          _aturAktorPosisiAI(hsp, posH.x, posH.y, posH.z, hadapPol);
          _aturAktorPosisiAI(jah, pjNow.x, pjNow.y, pjNow.z, Math.atan2(pPolPos.x - pjNow.x, pPolPos.z - pjNow.z));
          if (typeof animasikan === 'function') {
            animasikan(jah, 'terborgol_diam', waktu, dt);
            animasikan(hsp, 'diam', waktu, dt);
          }
        }
      }
    } else if (u.fase === 'jemput_mobil_polisi') {
      _pulihkanSkalaAI(hsp);
      _aturCangkirHansip(hsp, false, waktu);
      const mob = uPol ? uPol.mobilPolisi : null;
      if (tindakanSkenario !== 'antar_mobil_polisi_hutan' || !mob || !mob.position) {
        if (vcAktif && tindakanSkenario === 'kembalikan_curian') {
          u.kendaraanTarget = vcAktif;
          vcAktif.userData.hansipMengembalikan = true;
          u.fase = 'menuju_kendaraan';
          const kdC = (vcAktif.userData && vcAktif.userData.kendaraan) || {};
          const tm = kdC.titikMasuk || { x: 1.25, y: 0, z: 0 };
          u.ruteJalan = rencanakanRuteKeluarMasuk(posH, _duniaDariLokalMobilPolisi(vcAktif, tm.x, 0, tm.z, 0));
        } else {
          u.fase = 'pulang_pos';
          u.ruteJalan = rencanakanRuteKeluarMasuk(posH, u.posTanggaDepan);
        }
        u.idxRute = 0;
        u.waktuFase = 0;
        _resetNavState(u.navState);
      } else {
        const pSupirMob = _duniaDariLokalMobilPolisi(mob, 1.55, 0, 0.25, 0);
        if (Math.hypot(pSupirMob.x - posH.x, pSupirMob.z - posH.z) <= 2.3) {
          u.fase = 'naik_mobil_polisi';
          u.waktuFase = 0;
          _resetNavState(u.navState);
        } else {
          u.timerHitungUlang -= dt;
          if (!u.ruteJalan.length || u.idxRute >= u.ruteJalan.length || u.timerHitungUlang <= 0) {
            u.ruteJalan = _buatRuteDariPosHansip(posH, pSupirMob, u);
            u.idxRute = 0;
            u.timerHitungUlang = 1.1;
          }
          const wp = u.ruteJalan[Math.min(u.idxRute, u.ruteJalan.length - 1)] || pSupirMob;
          const res = navigasiLangkahAI(hsp, wp, dt, {
            kecepatan: 7.6, pijakanDasar: opsi.pijakanDasar, aktor: opsi.aktor, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navState
          });
          if (res.sampai && u.idxRute + 1 < u.ruteJalan.length) u.idxRute += 1;
          if (typeof animasikan === 'function') animasikan(hsp, res.menungguPintu ? 'diam' : 'lari', waktu, dt);
        }
      }
    } else if (u.fase === 'naik_mobil_polisi') {
      _aturCangkirHansip(hsp, false, waktu);
      const mob = uPol ? uPol.mobilPolisi : null;
      if (tindakanSkenario !== 'antar_mobil_polisi_hutan' || !mob || !mob.position) {
        u.fase = 'pulang_pos';
        u.ruteJalan = rencanakanRuteKeluarMasuk(posH, u.posTanggaDepan);
        u.idxRute = 0;
        u.waktuFase = 0;
      } else {
        const polDataH = mob.userData && mob.userData.mobilPolisi;
        const pSupirMob = _duniaDariLokalMobilPolisi(mob, 1.55, 0, 0.25, 0);
        const pr = Math.min(1, u.waktuFase / 0.80);
        if (polDataH && typeof polDataH.aturPintuSupir === 'function') polDataH.aturPintuSupir(Math.sin(pr * Math.PI));
        _aturAktorPosisiAI(hsp, pSupirMob.x, posH.y, pSupirMob.z, Math.atan2(mob.position.x - posH.x, mob.position.z - posH.z));
        if (typeof animasikan === 'function') animasikan(hsp, 'masuk_mobil', pr, dt);
        if (u.waktuFase >= 0.80) {
          if (polDataH && typeof polDataH.aturPintuSupir === 'function') polDataH.aturPintuSupir(0);
          if (polDataH && typeof polDataH.aturSirine === 'function') polDataH.aturSirine(true);
          u.fase = 'antar_mobil_hutan';
          u.waktuFase = 0;
          u.jalurKendaraan = _jalurMobilPolisiKeHutan(mob.position);
          u.idxKendaraan = 0;
        }
      }
    } else if (u.fase === 'antar_mobil_hutan') {
      _aturCangkirHansip(hsp, false, waktu);
      const mob = uPol ? uPol.mobilPolisi : null;
      if (!mob || !mob.position) {
        _pulihkanSkalaAI(hsp);
        u.fase = 'pulang_pos';
        u.ruteJalan = rencanakanRuteKeluarMasuk(posH, u.posTanggaDepan);
        u.idxRute = 0;
        u.waktuFase = 0;
      } else if (tindakanSkenario !== 'antar_mobil_polisi_hutan' && tindakanSkenario !== 'bantu_kejar_penjahat') {
        // Penjahat sudah lebih dulu diborgol -> berhenti di posisi aman & langsung turun serahkan mobil ke Polisi
        if (typeof putarRodaMobil === 'function') putarRodaMobil(mob, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: true });
        if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mob);
        if (uPol) uPol.mobilSudahDibawaHansip = true;
        _pulihkanSkalaAI(hsp);
        u.fase = 'turun_mobil_hutan';
        u.waktuFase = 0;
      } else {
        const pt = u.jalurKendaraan[Math.min(u.idxKendaraan, u.jalurKendaraan.length - 1)] || TITIK_PARKIR_POLISI_HUTAN;
        const dx = pt.x - mob.position.x, dz = pt.z - mob.position.z;
        const j = Math.hypot(dx, dz);
        if (j <= 0.70) {
          if (u.idxKendaraan + 1 < u.jalurKendaraan.length) {
            u.idxKendaraan += 1;
            _tempatkanDiKursiMobilPolisi(hsp, mob, 'kursiSupir', 'duduk', waktu, dt);
          } else {
            const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(TITIK_PARKIR_POLISI_HUTAN.x, TITIK_PARKIR_POLISI_HUTAN.z) ?? mob.position.y) : mob.position.y;
            mob.position.set(TITIK_PARKIR_POLISI_HUTAN.x, ny, TITIK_PARKIR_POLISI_HUTAN.z);
            if (mob.rotation) mob.rotation.y = TITIK_PARKIR_POLISI_HUTAN.rotY;
            if (typeof putarRodaMobil === 'function') putarRodaMobil(mob, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: true });
            if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mob);
            if (uPol) uPol.mobilSudahDibawaHansip = true;
            _pulihkanSkalaAI(hsp);
            u.fase = 'turun_mobil_hutan';
            u.waktuFase = 0;
          }
        } else {
          const kecAntar = 20.0;
          const step = Math.min(j, kecAntar * dt);
          const nx = mob.position.x + (dx / j) * step;
          const nz = mob.position.z + (dz / j) * step;
          const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(nx, nz) ?? mob.position.y) : mob.position.y;
          mob.position.set(nx, ny, nz);
          if (mob.rotation) mob.rotation.y = Math.atan2(dx, dz);
          if (typeof putarRodaMobil === 'function') putarRodaMobil(mob, step, 0, { kecepatan: kecAntar, aktif: true, lampuAktif: true });
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mob);
          _tempatkanDiKursiMobilPolisi(hsp, mob, 'kursiSupir', 'duduk', waktu, dt);
        }
      }
    } else if (u.fase === 'turun_mobil_hutan') {
      _pulihkanSkalaAI(hsp);
      _aturCangkirHansip(hsp, false, waktu);
      const mob = uPol ? uPol.mobilPolisi : null;
      const polDataH = mob && mob.userData && mob.userData.mobilPolisi;
      const pr = Math.min(1, u.waktuFase / 0.70);
      if (mob && mob.position) {
        const pTurun = _duniaDariLokalMobilPolisi(mob, 1.55, 0, 0.25, 0);
        const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pTurun.x, pTurun.z) ?? 0.1) : 0.1;
        if (polDataH && typeof polDataH.aturPintuSupir === 'function') polDataH.aturPintuSupir(Math.sin(pr * Math.PI));
        _aturAktorPosisiAI(hsp, pTurun.x, ny, pTurun.z, pTurun.rotY);
        if (typeof animasikan === 'function') animasikan(hsp, 'keluar_mobil', pr, dt);
      }
      if (u.waktuFase >= 0.70) {
        if (polDataH && typeof polDataH.aturPintuSupir === 'function') polDataH.aturPintuSupir(0);
        if (tindakanSkenario === 'bantu_kejar_penjahat' && uPol && uPol.penjahat) {
          u.fase = 'bantu_kejar';
          u.ruteJalan = rencanakanRuteKeluarMasuk(_posDuniaAI(hsp), _posDuniaAI(uPol.penjahat));
        } else if (tindakanSkenario === 'kembalikan_curian' && vcAktif) {
          u.kendaraanTarget = vcAktif;
          vcAktif.userData.hansipMengembalikan = true;
          u.fase = 'menuju_kendaraan';
          const kdC = (vcAktif.userData && vcAktif.userData.kendaraan) || {};
          const tm = kdC.titikMasuk || { x: 1.25, y: 0, z: 0 };
          u.ruteJalan = rencanakanRuteKeluarMasuk(_posDuniaAI(hsp), _duniaDariLokalMobilPolisi(vcAktif, tm.x, 0, tm.z, 0));
        } else {
          u.fase = 'pulang_pos';
          u.ruteJalan = rencanakanRuteKeluarMasuk(_posDuniaAI(hsp), u.posTanggaDepan);
        }
        u.idxRute = 0;
        u.waktuFase = 0;
        u.timerHitungUlang = 1.0;
        _resetNavState(u.navState);
      }
    } else if (u.fase === 'menuju_kendaraan') {
      _aturCangkirHansip(hsp, false, waktu);
      let vc = u.kendaraanTarget;
      // Jika kendaraan curian hilang/terlalu jauh tak valid, cek ulang kendaraan curian lain yang masih terbengkalai
      if (!vc || !vc.position || !vc.userData || !vc.userData.sedangHilangCurian || !Number.isFinite(vc.position.x)) {
        const pengganti = _cariKendaraanCurianTerbengkalai(opsi);
        if (pengganti) {
          vc = pengganti;
          u.kendaraanTarget = pengganti;
          pengganti.userData.hansipMengembalikan = true;
          u.posVcTarget = null;
        }
      }
      if (!vc || !vc.position || !vc.userData || !vc.userData.sedangHilangCurian) {
        u.kendaraanTarget = null;
        u.posVcTarget = null;
        u.fase = 'pulang_pos';
        u.waktuFase = 0;
        u.ruteJalan = rencanakanRuteKeluarMasuk(posH, u.posTanggaDepan);
        u.idxRute = 0;
        _resetNavState(u.navState);
      } else {
        // Pulihkan posisi kendaraan jika tertabrak lalu lintas hingga miring parah atau terperosok
        if ((vc.rotation && (Math.abs(vc.rotation.x || 0) > 0.25 || Math.abs(vc.rotation.z || 0) > 0.25)) || vc.position.y < -0.35) {
          const nyV = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(vc.position.x, vc.position.z) ?? 0.1) : 0.1;
          vc.position.y = Math.max(0.05, nyV);
          if (vc.rotation) { vc.rotation.x = 0; vc.rotation.z = 0; }
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(vc);
        }
        const kdC = (vc.userData && vc.userData.kendaraan) || {};
        const tm = kdC.titikMasuk || { x: 1.25, y: 0, z: 0 };
        const pMasuk = _duniaDariLokalMobilPolisi(vc, tm.x, 0, tm.z, 0);
        const distMasuk = Math.hypot(pMasuk.x - posH.x, pMasuk.z - posH.z);
        const distPusatVc = Math.hypot(vc.position.x - posH.x, vc.position.z - posH.z);
        const macetDekatVc = (u.navState && u.navState.timerStuck >= 0.75) && distPusatVc <= 4.6;
        if (distMasuk <= 2.75 || distPusatVc <= 3.15 || macetDekatVc) {
          u.posVcTarget = null;
          u.fase = 'naik_kendaraan';
          u.waktuFase = 0;
          _resetNavState(u.navState);
        } else {
          // Lacak posisi aktual kendaraan bila tertabrak & bergeser oleh lalu lintas agar Hansip tidak lari di tempat menuju posisi lama
          const pergeseranVc = u.posVcTarget
            ? Math.hypot(vc.position.x - u.posVcTarget.x, vc.position.z - u.posVcTarget.z)
            : 999;
          u.timerHitungUlang -= dt;
          if (distMasuk <= 14.0) {
            u.ruteJalan = [{ x: pMasuk.x, z: pMasuk.z }];
            u.idxRute = 0;
            u.posVcTarget = { x: vc.position.x, z: vc.position.z };
          } else if (pergeseranVc > 1.35 || !u.ruteJalan.length || u.idxRute >= u.ruteJalan.length) {
            u.ruteJalan = _buatRuteDariPosHansip(posH, pMasuk, u);
            u.idxRute = 0;
            u.timerHitungUlang = 1.4;
            u.posVcTarget = { x: vc.position.x, z: vc.position.z };
            if (pergeseranVc > 1.35) _resetNavState(u.navState);
          }
          const wp = u.ruteJalan[Math.min(u.idxRute, u.ruteJalan.length - 1)] || pMasuk;
          const dekatiVc = distPusatVc <= 6.5;
          const res = navigasiLangkahAI(hsp, wp, dt, {
            kecepatan: 6.4,
            pijakanDasar: opsi.pijakanDasar,
            aktor: dekatiVc ? [] : opsi.aktor,
            pemain: dekatiVc ? null : opsi.pemain,
            kolisi3D: dekatiVc ? false : opsi.kolisi3D,
            stateNav: u.navState
          });
          if (res.sampai && u.idxRute + 1 < u.ruteJalan.length) u.idxRute += 1;
          if (typeof animasikan === 'function') animasikan(hsp, res.menungguPintu ? 'diam' : 'lari', waktu, dt);
        }
      }
    } else if (u.fase === 'naik_kendaraan') {
      _aturCangkirHansip(hsp, false, waktu);
      const vc = u.kendaraanTarget;
      if (!vc || !vc.position || !vc.userData || !vc.userData.posisiAsalCurian) {
        u.fase = 'pulang_pos';
        u.ruteJalan = rencanakanRuteKeluarMasuk(posH, u.posTanggaDepan);
        u.idxRute = 0;
        u.waktuFase = 0;
      } else {
        const kdC = (vc.userData && vc.userData.kendaraan) || {};
        const animMasuk = kdC.jenis === 'skuter' ? 'masuk_skuter' : (kdC.jenis === 'motor' ? 'masuk_motor' : 'masuk_mobil');
        const pr = Math.min(1, u.waktuFase / 0.90);
        const hadapV = Math.atan2(vc.position.x - posH.x, vc.position.z - posH.z);
        _aturAktorPosisiAI(hsp, posH.x, posH.y, posH.z, hadapV);
        if (typeof animasikan === 'function') animasikan(hsp, animMasuk, pr, dt);
        if (u.waktuFase >= 0.90) {
          u.fase = 'kembali_parkir';
          u.waktuFase = 0;
          const asal = vc.userData.posisiAsalCurian;
          u.jalurKendaraan = [{ x: vc.position.x, z: vc.position.z }];
          if (typeof cariRuteJalan === 'function') {
            const rK = cariRuteJalan(vc.position, asal);
            if (rK && Array.isArray(rK.titik)) {
              for (let k = 0; k < rK.titik.length; k++) u.jalurKendaraan.push({ x: rK.titik[k].x, z: rK.titik[k].z });
            }
          }
          u.jalurKendaraan.push({ x: asal.x, z: asal.z });
          u.idxKendaraan = 0;
        }
      }
    } else if (u.fase === 'kembali_parkir') {
      _aturCangkirHansip(hsp, false, waktu);
      const vc = u.kendaraanTarget;
      if (!vc || !vc.position || !vc.userData || !vc.userData.posisiAsalCurian) {
        _pulihkanSkalaAI(hsp);
        u.fase = 'pulang_pos';
        u.ruteJalan = rencanakanRuteKeluarMasuk(posH, u.posTanggaDepan);
        u.idxRute = 0;
        u.waktuFase = 0;
      } else {
        const kdC = (vc.userData && vc.userData.kendaraan) || {};
        const asal = vc.userData.posisiAsalCurian;
        const animKendara = kdC.jenis === 'skuter' ? 'duduk_skuter' : (kdC.jenis === 'motor' ? 'duduk_motor' : 'duduk');
        const kecPulang = (kdC.jenis === 'motor' || kdC.jenis === 'skuter') ? 14.0 : 16.0;
        const pt = u.jalurKendaraan[Math.min(u.idxKendaraan, u.jalurKendaraan.length - 1)] || asal;
        const dx = pt.x - vc.position.x, dz = pt.z - vc.position.z;
        const j = Math.hypot(dx, dz);
        if (j <= 0.75) {
          if (u.idxKendaraan + 1 < u.jalurKendaraan.length) {
            u.idxKendaraan += 1;
          } else {
            vc.position.set(asal.x, asal.y, asal.z);
            if (vc.rotation) vc.rotation.y = asal.rotY || 0;
            if (typeof putarRodaMobil === 'function') putarRodaMobil(vc, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: false, sudutWheelie: 0 });
            if (kdC.standar && kdC.standar.rotation) {
              kdC.standar.rotation.x = 0.10;
              kdC.standar.rotation.z = -0.28;
            }
            if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(vc);
            u.fase = 'turun_parkir';
            u.waktuFase = 0;
          }
        } else {
          const step = Math.min(j, kecPulang * dt);
          const nx = vc.position.x + (dx / j) * step;
          const nz = vc.position.z + (dz / j) * step;
          const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(nx, nz) ?? vc.position.y) : vc.position.y;
          const hadapBaru = Math.atan2(dx, dz);
          let deltaSudut = vc.rotation ? ((hadapBaru - (vc.rotation.y || 0)) % (Math.PI * 2)) : 0;
          if (deltaSudut > Math.PI) deltaSudut -= Math.PI * 2;
          if (deltaSudut < -Math.PI) deltaSudut += Math.PI * 2;
          vc.position.set(nx, ny, nz);
          if (vc.rotation) vc.rotation.y = hadapBaru;
          if (typeof putarRodaMobil === 'function') putarRodaMobil(vc, step, 0, { kecepatan: kecPulang, aktif: true, lampuAktif: true });
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(vc);
          const paramDuduk = (kdC.jenis === 'motor' || kdC.jenis === 'skuter')
            ? { miring: Math.max(-0.22, Math.min(0.22, deltaSudut * 1.6)), wheelie: 0 }
            : waktu;
          _tempatkanDiKendaraanAI(hsp, vc, animKendara, paramDuduk, dt);
        }
      }
    } else if (u.fase === 'turun_parkir') {
      _aturCangkirHansip(hsp, false, waktu);
      const vc = u.kendaraanTarget;
      _pulihkanSkalaAI(hsp);
      if (vc && vc.position) {
        const kdC = (vc.userData && vc.userData.kendaraan) || {};
        const pTurun = _duniaDariLokalMobilPolisi(vc, kdC.titikMasuk ? kdC.titikMasuk.x : 1.35, 0, 0, 0);
        const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pTurun.x, pTurun.z) ?? 0.1) : 0.1;
        _aturAktorPosisiAI(hsp, pTurun.x, ny, pTurun.z, pTurun.rotY);
        const animKeluar = kdC.jenis === 'skuter' ? 'keluar_skuter' : (kdC.jenis === 'motor' ? 'keluar_motor' : 'keluar_mobil');
        if (typeof animasikan === 'function') animasikan(hsp, animKeluar, Math.min(1, u.waktuFase / 0.80), dt);
        if (u.waktuFase >= 0.80) {
          vc.userData.sedangHilangCurian = false;
          vc.userData.hansipMengembalikan = false;
          // Bila motor curian ini milik pengendara yang kecelakaan dan sudah dikembalikan ke Kantor Polisi,
          // tandai motor telah tiba di Kantor Polisi agar pemilik yang menunggu dapat melapor ke Polisi Lalu Lintas!
          const entriTrKembali = vc.userData.kendaraanAI
            || (typeof DAFTAR_KENDARAAN_TRAFFIC_AI !== 'undefined' ? DAFTAR_KENDARAAN_TRAFFIC_AI.find(k => k && k.kendaraan === vc) : null);
          if (entriTrKembali && (vc.userData.dicuriSaatPemilikLaka || entriTrKembali.dicuriSaatLaka)) {
            entriTrKembali.motorSudahDiKantorPolisi = true;
            entriTrKembali.lokasiAmankanPolisi = { x: vc.position.x, y: vc.position.y, z: vc.position.z };
            vc.userData.kendaraanKecelakaan = true;
            vc.userData.sedangKecelakaan = false;
            if (entriTrKembali.laporanAktif) {
              entriTrKembali.laporanAktif.kendaraanDiamankan = true;
              entriTrKembali.laporanAktif.lokasiAmankan = { x: vc.position.x, z: vc.position.z };
            }
          }
          u.totalDikembalikan += 1;
          u.kendaraanTarget = null;
          const masihAda = _cariKendaraanCurianTerbengkalai(opsi);
          if (masihAda) {
            u.kendaraanTarget = masihAda;
            masihAda.userData.hansipMengembalikan = true;
            u.fase = 'menuju_kendaraan';
            const kdN = (masihAda.userData && masihAda.userData.kendaraan) || {};
            const tmN = kdN.titikMasuk || { x: 1.25, y: 0, z: 0 };
            u.ruteJalan = rencanakanRuteKeluarMasuk(_posDuniaAI(hsp), _duniaDariLokalMobilPolisi(masihAda, tmN.x, 0, tmN.z, 0));
          } else {
            u.fase = 'pulang_pos';
            u.ruteJalan = rencanakanRuteKeluarMasuk(_posDuniaAI(hsp), u.posTanggaDepan);
          }
          u.idxRute = 0;
          u.waktuFase = 0;
          _resetNavState(u.navState);
        }
      } else {
        u.fase = 'pulang_pos';
        u.ruteJalan = rencanakanRuteKeluarMasuk(_posDuniaAI(hsp), u.posTanggaDepan);
        u.idxRute = 0;
        u.waktuFase = 0;
      }
    } else if (u.fase === 'pulang_pos') {
      _pulihkanSkalaAI(hsp);
      _aturCangkirHansip(hsp, false, waktu);
      if ((tindakanSkenario === 'antar_mobil_polisi_hutan' || tindakanSkenario === 'bantu_kejar_penjahat') && uPol) {
        if (tindakanSkenario === 'antar_mobil_polisi_hutan' && uPol.mobilPolisi) {
          u.fase = 'jemput_mobil_polisi';
          u.ruteJalan = rencanakanRuteKeluarMasuk(posH, _duniaDariLokalMobilPolisi(uPol.mobilPolisi, 1.55, 0, 0.25, 0));
        } else if (uPol.penjahat) {
          u.fase = 'bantu_kejar';
          u.ruteJalan = rencanakanRuteKeluarMasuk(posH, _posDuniaAI(uPol.penjahat));
        }
        u.idxRute = 0;
        u.waktuFase = 0;
        _resetNavState(u.navState);
        continue;
      }
      if (tindakanSkenario === 'kembalikan_curian' && vcAktif) {
        u.kendaraanTarget = vcAktif;
        vcAktif.userData.hansipMengembalikan = true;
        u.fase = 'menuju_kendaraan';
        const kdC = (vcAktif.userData && vcAktif.userData.kendaraan) || {};
        const tm = kdC.titikMasuk || { x: 1.25, y: 0, z: 0 };
        u.ruteJalan = rencanakanRuteKeluarMasuk(posH, _duniaDariLokalMobilPolisi(vcAktif, tm.x, 0, tm.z, 0));
        u.idxRute = 0;
        u.waktuFase = 0;
        _resetNavState(u.navState);
        continue;
      }
      const wp = u.ruteJalan[Math.min(u.idxRute, u.ruteJalan.length - 1)] || u.posTanggaDepan;
      const res = navigasiLangkahAI(hsp, wp, dt, {
        kecepatan: 4.8, pijakanDasar: opsi.pijakanDasar, aktor: opsi.aktor, pemain: opsi.pemain, kolisi3D: opsi.kolisi3D, stateNav: u.navState
      });
      if (typeof animasikan === 'function') animasikan(hsp, res.menungguPintu ? 'diam' : 'jalan', waktu, dt);
      if (res.sampai) {
        if (u.idxRute + 1 < u.ruteJalan.length) u.idxRute += 1;
        else {
          u.fase = 'naik_bangku_pos';
          u.waktuFase = 0;
          _resetNavState(u.navState);
        }
      }
    } else if (u.fase === 'bonceng_hansip') {
      _aturCangkirHansip(hsp, false, waktu);
      const jemput = u.rekanPenjemput && u.rekanPenjemput.motorHansip ? u.rekanPenjemput : null;
      if (jemput && jemput.motorHansip && (jemput.fase === 'antar_pulang_berdua' || jemput.fase === 'jemput_berkendara')) {
        _tempatkanDiKendaraanAI(hsp, jemput.motorHansip, 'duduk_motor', { miring: 0, wheelie: 0 }, dt, 'kursiPenumpang');
      } else {
        u.sedangDibonceng = false;
        u.rekanPenjemput = null;
        _pulihkanSkalaAI(hsp);
        u.fase = 'pulang_pos';
        u.ruteJalan = rencanakanRuteKeluarMasuk(posH, u.posTanggaDepan);
        u.idxRute = 0;
        u.waktuFase = 0;
      }
    } else if (u.fase === 'naik_bangku_pos') {
      _langkahNaikBangkuPosRonda(u, hsp, posH, dt, waktu, opsi);
    }
  }
}

// Picu aksi Penjahat menebar ranjau paku di jalan raya (UI / skenario)
function picuPenjahatTebarPaku(opsi = {}) {
  const tx = typeof opsi.x === 'number' ? opsi.x : undefined;
  const tz = typeof opsi.z === 'number' ? opsi.z : -8.0;
  let ranjau = null;
  if (typeof tebarRanjauPaku === 'function') {
    ranjau = tebarRanjauPaku(tx, tz, { pelaku: 'Penjahat', denganRambu: Boolean(opsi.denganRambu) });
  }
  const u = (typeof DAFTAR_UNIT_POLISI_AI !== 'undefined')
    ? DAFTAR_UNIT_POLISI_AI.find(item => item && item.penjahat && (item.faseJah === 'patroli' || item.faseJah === 'bebas_keluar'))
    : null;
  if (u && ranjau && opsi.gerakkanPenjahat !== false) {
    u.faseJah = 'tebar_paku';
    u.timerTebarPaku = 0;
    u._pakuSudahDijatuhkan = true; // sudah langsung ditaruh agar langsung tampak & bisa diuji
    u._targetPaku = { x: ranjau.x, z: ranjau.z };
    if (u.penjahat.position && opsi.dekat) {
      u.penjahat.position.set(ranjau.x, 0.14, ranjau.z - 1.2);
    }
  }
  return ranjau
    ? { ok: true, id: ranjau.id, x: ranjau.x, z: ranjau.z, totalAktif: typeof DAFTAR_RANJAU_PAKU !== 'undefined' ? DAFTAR_RANJAU_PAKU.length : 1 }
    : { ok: false, alasan: 'Sistem tambal ban belum siap.' };
}


