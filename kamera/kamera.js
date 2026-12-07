// ============================================================================
// ATURAN LENGKAP POV, PERGERAKAN, DAN INTERAKSI KAMERA (3D Proyek Animasi)
// Mengatur perilaku kamera terhadap rasio layar 9:16, karakter, objek/bangunan,
// medan/air, transisi adegan, preset shot/lensa, serta input sentuh/mouse.
// ============================================================================

const ATURAN_KAMERA = {
  // 1. Standar proyeksi & layar 9:16
  proyeksi: {
    rasioTarget: 9 / 16,
    fov: {
      orbit: 35,
      keliling: 35,
      ikuti: 38,
      pov1: 62,        // lebih lebar agar pandangan mata di layar 9:16 tidak terasa sempit
      bahu: 42,
      bahuKiri: 42,
      depan: 46,
      samping: 32,
      rendah: 46,
      objek: 35,
      atas: 35,
      drone: 44,
      sinematik: 32,
      ikan: 48
    },
    presetLensa: {
      auto: { nama: 'Otomatis', fov: null },
      lebar: { nama: 'Lebar (58°)', fov: 58 },
      normal: { nama: 'Normal (35°)', fov: 35 },
      tele: { nama: 'Tele (24°)', fov: 24 }
    },
    tambahanFovLari: 4,     // pelebaran FOV halus saat karakter berlari
    nearDasar: 1,
    nearPov: 0.18,          // dekat untuk POV orang pertama tanpa z-fighting ekstrem
    nearJauh: 20,           // dipakai saat jarak > batasNearJauh di peta besar
    batasNearJauh: 300,
    far: 5000
  },

  // 2. Daftar mode POV yang didukung
  mode: {
    orbit: {
      nama: 'Orbit Bebas',
      deskripsi: 'Mengitari titik fokus secara sferis (etalase & inspeksi bebas).',
      jarakDefault: 6.5,
      jarakMin: 0.65,
      jarakMaks: 260,
      jarakMaksPeta: 2200,
      tinggiMin: -0.15,
      tinggiMax: 0.9,
      tinggiDefault: 0.1,
      kemudiKarakter: true
    },
    keliling: {
      nama: 'Putar Otomatis',
      deskripsi: 'Mengitari karakter atau objek secara otomatis untuk showcase 360°.',
      jarakDefault: 6.5,
      jarakMin: 0.65,
      jarakMaks: 260,
      jarakMaksPeta: 2200,
      tinggiMin: -0.15,
      tinggiMax: 0.95,
      tinggiDefault: 0.18,
      kecepatanPutar: 0.45,
      kemudiKarakter: false
    },
    ikuti: {
      nama: 'Ikuti Belakang',
      deskripsi: 'Third-person mengikuti belakang/samping karakter dengan redaman halus.',
      jarakDefault: 7.5,
      jarakMin: 2.6,
      jarakMaks: 60,
      jarakMaksPeta: 2200,
      tinggiMin: -0.05,
      tinggiMax: 0.95,
      tinggiDefault: 0.25,
      offsetArahKarakter: Math.PI,
      kemudiKarakter: true
    },
    pov1: {
      nama: 'POV Mata',
      deskripsi: 'First-person tepat di posisi mata karakter; kepala karakter disembunyikan.',
      jarakDefault: 0.1,
      jarakMin: 0.1,
      jarakMaks: 0.1,
      tinggiMin: -0.55,     // batas menunduk (rad)
      tinggiMax: 0.65,      // batas mendongak (rad)
      tinggiDefault: 0.02,
      jarakPandang: 14,
      sembunyikanKepala: true,
      kemudiKarakter: true
    },
    bahu: {
      nama: 'POV Bahu Kanan',
      deskripsi: 'Over-the-shoulder di belakang bahu kanan karakter.',
      jarakDefault: 2.8,
      jarakMin: 1.8,
      jarakMaks: 6.5,
      tinggiMin: -0.25,
      tinggiMax: 0.55,
      tinggiDefault: 0.12,
      geserSamping: 0.55,
      geserFokusSamping: 0.32,
      tinggiFokus: 1.52,
      offsetArahKarakter: Math.PI,
      kemudiKarakter: true
    },
    bahuKiri: {
      nama: 'POV Bahu Kiri',
      deskripsi: 'Over-the-shoulder di belakang bahu kiri karakter (untuk dialog dua arah).',
      jarakDefault: 2.8,
      jarakMin: 1.8,
      jarakMaks: 6.5,
      tinggiMin: -0.25,
      tinggiMax: 0.55,
      tinggiDefault: 0.12,
      geserSamping: -0.55,
      geserFokusSamping: -0.32,
      tinggiFokus: 1.52,
      offsetArahKarakter: Math.PI,
      kemudiKarakter: true
    },
    depan: {
      nama: 'POV Depan (Vlog)',
      deskripsi: 'Menghadap langsung ke wajah karakter saat diam maupun berjalan.',
      jarakDefault: 3.4,
      jarakMin: 1.8,
      jarakMaks: 10,
      tinggiMin: -0.2,
      tinggiMax: 0.55,
      tinggiDefault: 0.1,
      tinggiFokus: 1.55,
      offsetArahKarakter: 0,
      kemudiKarakter: false
    },
    samping: {
      nama: 'Tampak Samping',
      deskripsi: 'Sudut profil samping 90° untuk mengamati langkah, gerak, dan siluet.',
      jarakDefault: 7.2,
      jarakMin: 2.5,
      jarakMaks: 30,
      tinggiMin: -0.1,
      tinggiMax: 0.6,
      tinggiDefault: 0.08,
      offsetArahKarakter: Math.PI / 2,
      kemudiKarakter: false
    },
    rendah: {
      nama: 'Sudut Rendah',
      deskripsi: 'Low-angle dari bawah mendongak ke atas untuk kesan megah/dramatis.',
      jarakDefault: 4.8,
      jarakMin: 2.4,
      jarakMaks: 45,
      jarakMaksPeta: 160,
      tinggiMin: -0.42,
      tinggiMax: 0.25,
      tinggiDefault: -0.2,
      tinggiFokus: 1.38,
      kelonggaranTanahMin: 0.35,
      kemudiKarakter: true
    },
    objek: {
      nama: 'Inspeksi Objek',
      deskripsi: 'Memfokuskan objek/bangunan dengan jarak otomatis sesuai bingkai 9:16.',
      jarakDefault: 24,
      jarakMin: 3,
      jarakMaks: 220,
      jarakMaksPeta: 220,
      tinggiMin: 0.05,
      tinggiMax: 1.05,
      tinggiDefault: 0.32,
      marginBingkai: 1.38,  // kelonggaran ruang di sekeliling objek
      kemudiKarakter: false
    },
    atas: {
      nama: 'Dari Atas',
      deskripsi: 'Pandangan tinggi untuk membaca tata letak wilayah dan jalur.',
      jarakDefault: 95,
      jarakMin: 20,
      jarakMaks: 2200,
      jarakMaksPeta: 2200,
      tinggiMin: 0.65,
      tinggiMax: 1.38,
      tinggiDefault: 1.05,
      kemudiKarakter: true
    },
    drone: {
      nama: 'Drone Panorama',
      deskripsi: 'Terbang miring luas sambil mengorbit wilayah secara perlahan.',
      jarakDefault: 65,
      jarakMin: 18,
      jarakMaks: 450,
      jarakMaksPeta: 600,
      tinggiMin: 0.25,
      tinggiMax: 1.1,
      tinggiDefault: 0.55,
      kecepatanPutar: 0.18,
      kemudiKarakter: false
    },
    sinematik: {
      nama: 'Sinematik',
      deskripsi: 'Kamera adegan terarah berbasis keyframe & transisi halus (Tahap 5).',
      jarakDefault: 8,
      jarakMin: 2,
      jarakMaks: 400,
      tinggiMin: -0.3,
      tinggiMax: 1.1,
      tinggiDefault: 0.2,
      kemudiKarakter: false
    },
    ikan: {
      nama: 'Kamera Ikan (Dalam Air)',
      deskripsi: 'POV bawah air Danau mengikuti pergerakan ikan berenang dan perlawanan saat strike.',
      jarakDefault: 2.35,
      jarakMin: 0.9,
      jarakMaks: 14,
      jarakMaksPeta: 14,
      tinggiMin: -0.35,
      tinggiMax: 0.48,
      tinggiDefault: 0.14,
      tinggiFokus: 0.04,
      offsetArahKarakter: Math.PI,
      dalamAir: true,
      kemudiKarakter: false
    }
  },

  // 3. Preset framing / jarak shot terhadap karakter
  shot: {
    auto: { nama: 'Shot: Otomatis' },
    closeup: { nama: 'Close-up (Wajah)', jarak: 2.4, tinggi: 0.05, tinggiFokus: 2.05 },
    medium: { nama: 'Medium (Pinggang)', jarak: 3.9, tinggi: 0.08, tinggiFokus: 1.5 },
    full: { nama: 'Full (Seluruh Badan)', jarak: 6.5, tinggi: 0.1, tinggiFokus: 1.15 },
    wide: { nama: 'Wide (Lingkungan)', jarak: 14, tinggi: 0.24, tinggiFokus: 1.2 }
  },

  // 4. Aturan kamera terhadap karakter
  karakter: {
    tinggiFokusDasar: 1.2,      // pusat dada/leher pada karakter tinggi = 1
    tinggiMataDasar: 2.25,      // tinggi mata dari telapak kaki (karakter.js)
    majuMataDasar: 0.42,        // offset depan wajah agar tidak berimpit dengan badan
    // Ayunan langkah halus untuk POV orang pertama (berdasarkan waktu & fase gerak)
    ayunLangkah: {
      diam: { frekuensi: 2.2, amplitudoY: 0.006, amplitudoX: 0 },
      lambai: { frekuensi: 2.2, amplitudoY: 0.006, amplitudoX: 0 },
      jalan: { frekuensi: 6, amplitudoY: 0.025, amplitudoX: 0.012 },
      lari: { frekuensi: 11, amplitudoY: 0.05, amplitudoX: 0.024 }
    }
  },

  // 5. Aturan kamera terhadap objek, bangunan, medan, dan air
  lingkungan: {
    kelonggaranTanahDunia: 1.3,  // jarak minimum kamera di atas permukaan tanah Kebun teh
    kelonggaranTanahPeta: 2.0,   // jarak minimum kamera di atas permukaan tanah Peta besar
    kelonggaranAir: 1.2,         // kamera dilarang menyelam di bawah MUKA_AIR + nilai ini
    paddingHalangan: 0.6,        // jarak aman kamera di depan dinding RINTANGAN
    batasTinggiHalangan: 24,     // RINTANGAN diabaikan saat kamera tinggi di atas bangunan
    batasJarakHalangan: 120,     // RINTANGAN diabaikan pada pandangan peta jauh
    batasJarakFokusPeta: 300     // di atas jarak ini pada peta besar, fokus kembali ke pusat (0,0,0)
  },

  // 6. Aturan pergerakan, peredaman (smoothing), dan transisi
  gerak: {
    redamanPosisi: 10,           // kecepatan kejar posisi kamera (eksponensial, bebas FPS)
    redamanFokus: 12,            // kecepatan kejar titik fokus
    redamanSudut: 12,            // kecepatan putar halus
    redamanJarak: 10,            // kecepatan perubahan zoom
    redamanFov: 8,               // kecepatan perubahan FOV
    redamanIkutiArah: 3.8,       // seberapa cepat kamera menyelaraskan arah terhadap karakter
    durasiTransisiDefault: 0.65  // detik untuk transisi terencana (mis. pindah lokasi/objek)
  },

  // 7. Aturan sensitivitas kontrol input pengguna
  kontrol: {
    sensitivitasPutarX: 0.01,
    sensitivitasPutarY: 0.005,
    sensitivitasRoda: 0.005,
    sensitivitasPovX: 0.0075,
    sensitivitasPovY: 0.0045
  }
};

// ============================================================================
// UTILITAS & PENGONTROL KAMERA
// ============================================================================

function batasiNilai(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function halusKurva(t) {
  t = batasiNilai(t, 0, 1);
  return t * t * (3 - 2 * t);
}

// Normalisasi selisih sudut ke rentang [-PI, PI] agar putaran mengambil lintasan terpendek
function selisihSudut(target, saatIni) {
  let d = (target - saatIni) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

// Hitung jarak ideal agar kotak objek (w, h, d) muat penuh dalam layar 9:16
function hitungJarakObjek(ukuran, aspect, fovDerajat, margin) {
  const w = Math.max(1, ukuran.w || 1);
  const h = Math.max(1, ukuran.h || 1);
  const d = Math.max(1, ukuran.d || 1);
  const m = margin || ATURAN_KAMERA.mode.objek.marginBingkai;
  const radV = (fovDerajat * Math.PI) / 180;
  const tanV = Math.tan(radV / 2);
  const tanH = tanV * Math.max(0.25, aspect);
  const lebarTampak = Math.max(w, d);
  const jarakV = (h * 0.5 * m) / tanV;
  const jarakH = (lebarTampak * 0.5 * m) / tanH;
  return Math.max(jarakV, jarakH) + Math.min(w, d) * 0.5;
}

// Cek perpotongan segmen 2D (fx,fz)->(kx,kz) dengan daftar kotak RINTANGAN [rx, rz, w, d].
// Mengembalikan faktor t terkecil dalam (0.05, 1) jika terhalang, atau 1 jika bebas.
function potongHalangan(fx, fz, kx, kz, rintangan, padding) {
  if (!rintangan || !rintangan.length) return 1;
  const dx = kx - fx;
  const dz = kz - fz;
  if (Math.hypot(dx, dz) < 0.01) return 1;
  let tTerdekat = 1;
  const pad = padding ?? ATURAN_KAMERA.lingkungan.paddingHalangan;

  for (let i = 0; i < rintangan.length; i++) {
    const item = rintangan[i];
    const rx = Array.isArray(item) ? item[0] : item.x;
    const rz = Array.isArray(item) ? item[1] : item.z;
    const w = Array.isArray(item) ? item[2] : item.w;
    const d = Array.isArray(item) ? item[3] : item.d;
    const hx = w / 2 + pad;
    const hz = d / 2 + pad;
    const minX = rx - hx, maxX = rx + hx;
    const minZ = rz - hz, maxZ = rz + hz;

    // Abaikan jika titik fokus sendiri sudah berada di dalam kotak
    if (fx >= minX && fx <= maxX && fz >= minZ && fz <= maxZ) continue;

    let tMin = 0, tMax = 1;
    if (Math.abs(dx) < 1e-6) {
      if (fx < minX || fx > maxX) continue;
    } else {
      let t1 = (minX - fx) / dx, t2 = (maxX - fx) / dx;
      if (t1 > t2) { const s = t1; t1 = t2; t2 = s; }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) continue;
    }

    if (Math.abs(dz) < 1e-6) {
      if (fz < minZ || fz > maxZ) continue;
    } else {
      let t1 = (minZ - fz) / dz, t2 = (maxZ - fz) / dz;
      if (t1 > t2) { const s = t1; t1 = t2; t2 = s; }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) continue;
    }

    if (tMin > 0.05 && tMin < tTerdekat) tTerdekat = tMin;
  }
  return tTerdekat;
}

// Buat lintasan keyframe sinematik otomatis mengelilingi titik pusat
function buatSinematikOtomatis(pusat, radius) {
  const r = Math.max(4, radius || 7);
  const cx = pusat.x || 0, cy = pusat.y || 1.2, cz = pusat.z || 0;
  return [
    { durasi: 2.8, fokus: [cx, cy + 0.1, cz], posisi: [cx + r * 0.7, cy + r * 0.15, cz + r * 0.85], fov: 36 },
    { durasi: 2.8, fokus: [cx, cy + 0.25, cz], posisi: [cx - r * 0.85, cy + r * 0.35, cz + r * 0.45], fov: 30 },
    { durasi: 2.8, fokus: [cx, cy + 0.15, cz], posisi: [cx - r * 0.4, cy + r * 0.65, cz - r * 0.9], fov: 38 },
    { durasi: 2.8, fokus: [cx, cy + 0.1, cz], posisi: [cx + r * 0.7, cy + r * 0.15, cz + r * 0.85], fov: 36 }
  ];
}

function buatPengontrolKamera(THREE, kamera, opsiAwal = {}) {
  const A = ATURAN_KAMERA;
  const state = {
    mode: opsiAwal.mode || 'orbit',
    shot: 'auto',
    fovKustom: null,         // angka jika user mengunci lensa (lebar/normal/tele), null = otomatis
    putarOtomatis: false,    // override putar otomatis untuk mode non-keliling
    sudut: opsiAwal.sudut ?? 0.35,
    tinggi: opsiAwal.tinggi ?? 0.1,
    jarak: opsiAwal.jarak ?? 6.5,
    targetSudut: opsiAwal.sudut ?? 0.35,
    targetTinggi: opsiAwal.tinggi ?? 0.1,
    targetJarak: opsiAwal.jarak ?? 6.5,
    fov: A.proyeksi.fov.orbit,
    targetFov: A.proyeksi.fov.orbit,
    fokus: { x: 0, y: 1.1, z: 0 },
    posisi: { x: 0, y: 1.8, z: 6.5 },
    siap: false,
    diPeta: false,
    ruanganAktif: null,      // objek ruangan aktif saat karakter masuk interior bangunan
    jarakLuarSebelumRuang: null,
    fokusObjek: null,        // { x, y, z, w, h, d } jika sedang inspeksi objek
    kepalaTersembunyi: null, // referensi sendi.kepala yang disembunyikan saat pov1
    guncangan: { sisa: 0, durasi: 0, intensitas: 0 },
    sinematik: null          // { daftar, waktu, ulang, selesai, otomatis }
  };

  function aturanModeAktif() {
    return A.mode[state.mode] || A.mode.orbit;
  }

  function batasJarak(diPeta) {
    const m = aturanModeAktif();
    let min = m.jarakMin ?? 2.2;
    let max = diPeta ? (m.jarakMaksPeta ?? m.jarakMaks ?? 2200) : (m.jarakMaks ?? 45);
    if (diPeta && state.ruanganAktif && typeof ATURAN_KAMERA_RUANGAN !== 'undefined' && state.mode !== 'objek') {
      min = Math.max(min, ATURAN_KAMERA_RUANGAN.jarakMin);
      max = Math.min(max, ATURAN_KAMERA_RUANGAN.jarakMax);
    }
    return [min, max];
  }

  function batasTinggi() {
    const m = aturanModeAktif();
    let tMin = m.tinggiMin ?? -0.15;
    let tMax = m.tinggiMax ?? 0.9;
    if (state.diPeta && state.ruanganAktif && typeof ATURAN_KAMERA_RUANGAN !== 'undefined' && state.mode !== 'objek') {
      tMin = Math.max(tMin, ATURAN_KAMERA_RUANGAN.tinggiMin);
      tMax = Math.min(tMax, ATURAN_KAMERA_RUANGAN.tinggiMax);
    }
    return [tMin, tMax];
  }

  function pulihkanKepala() {
    if (state.kepalaTersembunyi) {
      state.kepalaTersembunyi.visible = true;
      state.kepalaTersembunyi = null;
    }
  }

  function kelolaVisibilitasKepala(karakter, paksaPov1 = false) {
    const perluSembunyi = (paksaPov1 || state.mode === 'pov1') && A.mode.pov1.sembunyikanKepala;
    const kepala = karakter && karakter.userData && karakter.userData.sendi ? karakter.userData.sendi.kepala : null;
    if (!perluSembunyi || !kepala) {
      pulihkanKepala();
      return;
    }
    if (state.kepalaTersembunyi && state.kepalaTersembunyi !== kepala) pulihkanKepala();
    kepala.visible = false;
    state.kepalaTersembunyi = kepala;
  }

  function aturMode(modeBaru, opsi = {}) {
    if (!A.mode[modeBaru]) modeBaru = 'orbit';
    const sebelumnya = state.mode;
    state.mode = modeBaru;
    if (opsi.diPeta !== undefined) state.diPeta = !!opsi.diPeta;
    if (modeBaru !== 'objek' && !opsi.pertahankanObjek) state.fokusObjek = null;
    if (modeBaru !== 'sinematik') state.sinematik = null;
    if (modeBaru !== 'pov1') pulihkanKepala();

    const m = aturanModeAktif();
    if (opsi.jarak !== undefined) state.targetJarak = opsi.jarak;
    else if (m.jarakDefault !== undefined && modeBaru !== sebelumnya) state.targetJarak = m.jarakDefault;

    if (opsi.tinggi !== undefined) state.targetTinggi = opsi.tinggi;
    else if (m.tinggiDefault !== undefined && modeBaru !== sebelumnya) state.targetTinggi = m.tinggiDefault;

    if (opsi.sudut !== undefined) state.targetSudut = opsi.sudut;

    const [jMin, jMax] = batasJarak(state.diPeta);
    const [tMin, tMax] = batasTinggi();
    state.targetJarak = batasiNilai(state.targetJarak, jMin, jMax);
    state.targetTinggi = batasiNilai(state.targetTinggi, tMin, tMax);
    state.targetFov = state.fovKustom ?? (A.proyeksi.fov[modeBaru] || A.proyeksi.fov.orbit);

    if (opsi.instan) {
      state.sudut = state.targetSudut;
      state.tinggi = state.targetTinggi;
      state.jarak = state.targetJarak;
      state.fov = state.targetFov;
      state.siap = false;
    }
  }

  function aturKeadaan(opsi = {}) {
    if (opsi.diPeta !== undefined) state.diPeta = !!opsi.diPeta;
    if (opsi.sudut !== undefined) state.targetSudut = opsi.sudut;
    if (opsi.tinggi !== undefined) {
      const [tMin, tMax] = batasTinggi();
      state.targetTinggi = batasiNilai(opsi.tinggi, tMin, tMax);
    }
    if (opsi.jarak !== undefined) {
      const [jMin, jMax] = batasJarak(state.diPeta);
      state.targetJarak = batasiNilai(opsi.jarak, jMin, jMax);
    }
    if (opsi.fov !== undefined) state.targetFov = opsi.fov;
    if (opsi.instan) {
      state.sudut = state.targetSudut;
      state.tinggi = state.targetTinggi;
      state.jarak = state.targetJarak;
      state.fov = state.targetFov;
      state.siap = false;
    }
  }

  function aturShot(namaShot, skala = 1) {
    if (!A.shot[namaShot]) namaShot = 'auto';
    state.shot = namaShot;
    const s = A.shot[namaShot];
    if (namaShot === 'auto') return;
    if (state.mode === 'pov1' || state.mode === 'sinematik') aturMode('orbit');
    const j = s.jarak * (namaShot === 'wide' ? 1 : skala);
    aturKeadaan({ jarak: j, tinggi: s.tinggi });
  }

  function aturFov(nilaiFov) {
    state.fovKustom = typeof nilaiFov === 'number' && Number.isFinite(nilaiFov)
      ? batasiNilai(nilaiFov, 18, 85)
      : null;
  }

  function aturPutarOtomatis(aktif) {
    state.putarOtomatis = !!aktif;
  }

  function fokusKeObjek(objek, opsi = {}) {
    if (!objek) return;
    const kotak = {
      x: objek.x || 0,
      y: objek.y || 0,
      z: objek.z || 0,
      w: objek.w || (objek.r ? objek.r * 2 : 10),
      h: objek.h || 8,
      d: objek.d || (objek.r ? objek.r * 2 : 10)
    };
    state.fokusObjek = kotak;
    const fov = state.fovKustom ?? A.proyeksi.fov.objek;
    const jarakIdeal = opsi.jarak ?? hitungJarakObjek(kotak, kamera.aspect || A.proyeksi.rasioTarget, fov, opsi.margin);
    aturMode('objek', {
      pertahankanObjek: true,
      jarak: jarakIdeal,
      tinggi: opsi.tinggi ?? A.mode.objek.tinggiDefault,
      sudut: opsi.sudut ?? 0,
      diPeta: opsi.diPeta ?? state.diPeta,
      instan: !!opsi.instan
    });
  }

  function putar(dx, dy) {
    if (state.mode === 'sinematik') return;
    const k = A.kontrol;
    const sx = state.mode === 'pov1' ? k.sensitivitasPovX : k.sensitivitasPutarX;
    const sy = state.mode === 'pov1' ? k.sensitivitasPovY : k.sensitivitasPutarY;
    const [tMin, tMax] = batasTinggi();
    state.targetSudut -= dx * sx;
    state.targetTinggi = batasiNilai(state.targetTinggi + dy * sy, tMin, tMax);
    if (state.mode === 'orbit' || state.mode === 'pov1') {
      state.sudut = state.targetSudut;
      state.tinggi = state.targetTinggi;
    }
  }

  function zoom(nilai, adalahFaktor = false) {
    if (state.mode === 'pov1' || state.mode === 'sinematik') return;
    const [jMin, jMax] = batasJarak(state.diPeta);
    const baru = adalahFaktor
      ? state.targetJarak * nilai
      : state.targetJarak + nilai * A.kontrol.sensitivitasRoda;
    state.targetJarak = batasiNilai(baru, jMin, jMax);
    state.shot = 'auto';
    if (state.mode === 'orbit') state.jarak = state.targetJarak;
  }

  function guncang(intensitas = 0.25, durasi = 0.5) {
    state.guncangan = { intensitas, durasi: Math.max(0.05, durasi), sisa: Math.max(0.05, durasi) };
  }

  // Keyframe sinematik: [{ durasi, fokus: [x,y,z], posisi: [x,y,z], fov }]
  function putarSinematik(daftar, opsi = {}) {
    if (!daftar || !daftar.length) return;
    aturMode('sinematik');
    state.sinematik = { daftar, waktu: 0, ulang: !!opsi.ulang, selesai: opsi.selesai || null, otomatis: !!opsi.otomatis };
  }

  function hentikanSinematik(modeKembali = 'orbit') {
    state.sinematik = null;
    aturMode(modeKembali);
  }

  function reset(opsi = {}) {
    state.shot = 'auto';
    state.fovKustom = null;
    state.putarOtomatis = false;
    const m = aturanModeAktif();
    aturMode(state.mode, {
      diPeta: opsi.diPeta ?? state.diPeta,
      sudut: opsi.sudut ?? 0.35,
      tinggi: opsi.tinggi ?? m.tinggiDefault ?? 0.1,
      jarak: opsi.jarak ?? m.jarakDefault ?? 6.5,
      instan: !!opsi.instan
    });
  }

  function faktorHalus(kecepatan, dt) {
    if (!state.siap || dt <= 0) return 1;
    return 1 - Math.exp(-kecepatan * dt);
  }

  function perbarui(dt, konteks = {}) {
    state.diPeta = !!konteks.diPeta;
    const karakter = konteks.karakter || null;
    const gerak = konteks.gerak || 'diam';
    const waktu = konteks.waktu || 0;
    const mAktif = aturanModeAktif();
    kelolaVisibilitasKepala(karakter);

    // 1. Mode sinematik: jika belum ada keyframe, buat lintasan otomatis mengelilingi target
    if (state.mode === 'sinematik') {
      if (!state.sinematik) {
        const pusat = state.fokusObjek
          ? state.fokusObjek
          : karakter
            ? { x: karakter.position.x, y: karakter.position.y + 1.2 * (karakter.scale.y || 1), z: karakter.position.z }
            : (konteks.fokusDefault || { x: 0, y: 1.1, z: 0 });
        const rad = state.diPeta && !state.fokusObjek ? 18 : 6.5;
        state.sinematik = { daftar: buatSinematikOtomatis(pusat, rad), waktu: 0, ulang: true, selesai: null, otomatis: true };
      }
      const s = state.sinematik;
      s.waktu += dt;
      let tTotal = 0;
      let segmen = null;
      for (let i = 0; i < s.daftar.length - 1; i++) {
        const dur = Math.max(0.01, s.daftar[i].durasi || 2);
        if (s.waktu <= tTotal + dur) {
          segmen = { a: s.daftar[i], b: s.daftar[i + 1], k: halusKurva((s.waktu - tTotal) / dur) };
          break;
        }
        tTotal += dur;
      }
      if (!segmen) {
        if (s.ulang) { s.waktu = 0; segmen = { a: s.daftar[0], b: s.daftar[1] || s.daftar[0], k: 0 }; }
        else {
          const akhir = s.daftar[s.daftar.length - 1];
          segmen = { a: akhir, b: akhir, k: 1 };
          if (typeof s.selesai === 'function') { const cb = s.selesai; s.selesai = null; cb(); }
        }
      }
      const { a, b, k } = segmen;
      const fx = a.fokus[0] + (b.fokus[0] - a.fokus[0]) * k;
      const fy = a.fokus[1] + (b.fokus[1] - a.fokus[1]) * k;
      const fz = a.fokus[2] + (b.fokus[2] - a.fokus[2]) * k;
      const px = a.posisi[0] + (b.posisi[0] - a.posisi[0]) * k;
      const py = a.posisi[1] + (b.posisi[1] - a.posisi[1]) * k;
      const pz = a.posisi[2] + (b.posisi[2] - a.posisi[2]) * k;
      const fovDasar = state.fovKustom ?? (a.fov || A.proyeksi.fov.sinematik);
      const fovAkhir = state.fovKustom ?? (b.fov || a.fov || A.proyeksi.fov.sinematik);
      const fovTarget = fovDasar + (fovAkhir - fovDasar) * k;

      state.fokus = { x: fx, y: fy, z: fz };
      state.posisi = { x: px, y: py, z: pz };
      state.fov += (fovTarget - state.fov) * faktorHalus(A.gerak.redamanFov, dt);
      terapkanKeKamera(dt, konteks, !s.otomatis);
      state.siap = true;
      return { arahMaju: state.sudut + Math.PI, kemudiKarakter: false, fokus: state.fokus, posisi: state.posisi };
    }

    // 2. Putar otomatis (mode keliling/drone atau toggle putarOtomatis)
    const lajuPutar = mAktif.kecepatanPutar ?? (state.putarOtomatis && state.mode !== 'pov1' ? 0.38 : 0);
    if (lajuPutar) state.targetSudut += lajuPutar * dt;

    // 3. Penyelarasan sudut otomatis terhadap karakter/ikan (seragam lewat offsetArahKarakter)
    if (mAktif.offsetArahKarakter !== undefined && karakter) {
      const selaluSelaras = state.mode === 'depan' || state.mode === 'samping' || state.mode === 'ikan';
      if (selaluSelaras || gerak === 'jalan' || gerak === 'lari') {
        const tujuanSudut = karakter.rotation.y + mAktif.offsetArahKarakter;
        state.targetSudut += selisihSudut(tujuanSudut, state.targetSudut) * faktorHalus(A.gerak.redamanIkutiArah, dt);
      }
    }

    // 3b. Deteksi & terapkan aturan kamera dalam ruangan (jika karakter berada di interior)
    const ruangSekarang = (state.diPeta && karakter && typeof ruanganAktif === 'function')
      ? ruanganAktif(karakter.position.x, karakter.position.y, karakter.position.z)
      : null;
    const masukBaru = !!(ruangSekarang && state.ruanganAktif !== ruangSekarang);
    if (masukBaru && state.ruanganAktif === null) {
      state.jarakLuarSebelumRuang = state.targetJarak;
    } else if (!ruangSekarang && state.ruanganAktif !== null) {
      if (state.jarakLuarSebelumRuang !== null) {
        state.targetJarak = state.jarakLuarSebelumRuang;
        state.jarakLuarSebelumRuang = null;
      }
    }
    state.ruanganAktif = ruangSekarang;

    let infoRuang = null;
    if (ruangSekarang && typeof sesuaikanKameraRuangan === 'function') {
      infoRuang = sesuaikanKameraRuangan({
        state,
        kamera,
        ruangan: ruangSekarang,
        masukBaru,
        rintangan3D: typeof RINTANGAN_3D !== 'undefined' ? RINTANGAN_3D : null,
        rintangan2D: konteks.rintangan
      });
    }

    // 4. Interpolasi halus sudut, tinggi, jarak, dan FOV
    const fSudut = faktorHalus(A.gerak.redamanSudut, dt);
    const fJarak = faktorHalus(A.gerak.redamanJarak, dt);
    const fFov = faktorHalus(A.gerak.redamanFov, dt);

    state.sudut += selisihSudut(state.targetSudut, state.sudut) * fSudut;
    state.tinggi += (state.targetTinggi - state.tinggi) * fSudut;
    state.jarak += (state.targetJarak - state.jarak) * fJarak;

    let fovTujuan = state.fovKustom ?? (A.proyeksi.fov[state.mode] || A.proyeksi.fov.orbit);
    if (!state.fovKustom && gerak === 'lari' && (state.mode === 'ikuti' || state.mode === 'pov1' || state.mode === 'bahu' || state.mode === 'bahuKiri')) {
      fovTujuan += A.proyeksi.tambahanFovLari;
    }
    if (infoRuang && !state.fovKustom && state.mode !== 'pov1') {
      fovTujuan = Math.max(fovTujuan, infoRuang.fovMinimal);
      if (masukBaru && !state.siap) state.fov = fovTujuan;
    }
    state.targetFov = fovTujuan;
    state.fov += (state.targetFov - state.fov) * fFov;

    // 5. Hitung titik fokus & posisi target berdasarkan mode aktif
    const skala = karakter ? (karakter.scale.y || 1) : 1;
    const pKar = karakter ? karakter.position : { x: 0, y: 0, z: 0 };
    const arahKar = karakter ? karakter.rotation.y : 0;

    let fx = 0, fy = A.karakter.tinggiFokusDasar, fz = 0;
    let kx = 0, ky = 0, kz = 0;

    if (state.mode === 'pov1' && karakter) {
      const ayun = A.karakter.ayunLangkah[gerak] || A.karakter.ayunLangkah.diam;
      const fase = waktu * ayun.frekuensi;
      const bobY = Math.sin(fase * 2) * ayun.amplitudoY * skala;
      const bobX = Math.cos(fase) * ayun.amplitudoX * skala;

      const arahPandang = state.sudut + Math.PI;
      const tinggiMata = A.karakter.tinggiMataDasar * skala + bobY;
      const majuMata = A.karakter.majuMataDasar * skala;
      const kananX = Math.cos(arahPandang), kananZ = -Math.sin(arahPandang);

      kx = pKar.x + Math.sin(arahPandang) * majuMata + kananX * bobX;
      kz = pKar.z + Math.cos(arahPandang) * majuMata + kananZ * bobX;
      ky = pKar.y + tinggiMata;

      const pandang = A.mode.pov1.jarakPandang;
      fx = kx + Math.sin(arahPandang) * Math.cos(state.tinggi) * pandang;
      fz = kz + Math.cos(arahPandang) * Math.cos(state.tinggi) * pandang;
      fy = ky + Math.sin(state.tinggi) * pandang;
    } else {
      if (state.mode === 'objek' && state.fokusObjek) {
        fx = state.fokusObjek.x;
        fy = state.fokusObjek.y;
        fz = state.fokusObjek.z;
      } else if (state.diPeta && state.jarak > A.lingkungan.batasJarakFokusPeta) {
        fx = 0; fy = 0; fz = 0;
      } else if (karakter) {
        const shotFokus = state.shot !== 'auto' && A.shot[state.shot] ? A.shot[state.shot].tinggiFokus : null;
        const tinggiFokus = shotFokus ?? mAktif.tinggiFokus ?? A.karakter.tinggiFokusDasar;
        fx = pKar.x;
        fy = pKar.y + tinggiFokus * skala;
        fz = pKar.z;
        if (mAktif.geserFokusSamping) {
          const geserF = mAktif.geserFokusSamping * skala;
          fx += Math.cos(state.sudut) * geserF;
          fz -= Math.sin(state.sudut) * geserF;
        }
      } else if (konteks.fokusDefault) {
        fx = konteks.fokusDefault.x;
        fy = konteks.fokusDefault.y;
        fz = konteks.fokusDefault.z;
      }

      kx = fx + Math.sin(state.sudut) * Math.cos(state.tinggi) * state.jarak;
      kz = fz + Math.cos(state.sudut) * Math.cos(state.tinggi) * state.jarak;
      ky = fy + Math.sin(state.tinggi) * state.jarak;

      if (mAktif.geserSamping) {
        const geserK = mAktif.geserSamping * skala;
        kx += Math.cos(state.sudut) * geserK;
        kz -= Math.sin(state.sudut) * geserK;
      }

      // Penghindaran dinding bangunan: di dalam ruangan memakai penjaga batas cembung mulus agar putar manual bebas glitch
      if (infoRuang && typeof jagaBatasDalamRuangan === 'function') {
        const terjaga = jagaBatasDalamRuangan(kx, ky, kz, fx, fy, fz, infoRuang.ruangan, dt, state);
        kx = terjaga.x;
        ky = terjaga.y;
        kz = terjaga.z;
      } else if (konteks.rintangan && state.jarak < A.lingkungan.batasJarakHalangan && ky < A.lingkungan.batasTinggiHalangan) {
        const tAman = potongHalangan(fx, fz, kx, kz, konteks.rintangan, A.lingkungan.paddingHalangan);
        if (tAman < 1) {
          kx = fx + (kx - fx) * tAman;
          ky = fy + (ky - fy) * tAman;
          kz = fz + (kz - fz) * tAman;
        }
      }
    }

    // 6. Redaman posisi & fokus (orbit/pov1 tetap tajam saat drag)
    const cepat = state.mode === 'orbit' || state.mode === 'pov1';
    const fFokus = cepat ? 1 : faktorHalus(A.gerak.redamanFokus, dt);
    const fPos = cepat ? 1 : faktorHalus(A.gerak.redamanPosisi, dt);

    state.fokus.x += (fx - state.fokus.x) * fFokus;
    state.fokus.y += (fy - state.fokus.y) * fFokus;
    state.fokus.z += (fz - state.fokus.z) * fFokus;
    state.posisi.x += (kx - state.posisi.x) * fPos;
    state.posisi.y += (ky - state.posisi.y) * fPos;
    state.posisi.z += (kz - state.posisi.z) * fPos;

    terapkanKeKamera(dt, konteks, false);
    state.siap = true;
    return {
      arahMaju: state.sudut + Math.PI,
      kemudiKarakter: !!mAktif.kemudiKarakter,
      arahKarakter: arahKar,
      fokus: state.fokus,
      posisi: state.posisi
    };
  }

  function terapkanTargetFilm(dt, targetFilm, konteks = {}) {
    state.diPeta = !!konteks.diPeta;
    const isPov1 = !!targetFilm.isPov1;
    kelolaVisibilitasKepala(konteks.karakter || null, isPov1);

    const fx = targetFilm.fokus.x, fy = targetFilm.fokus.y, fz = targetFilm.fokus.z;
    let kx = targetFilm.posisi.x, ky = targetFilm.posisi.y, kz = targetFilm.posisi.z;
    const j = Math.hypot(kx - fx, kz - fz);
    state.targetJarak = j;
    state.jarak = j;

    const ruangFilm = (state.diPeta && typeof ruanganAktif === 'function')
      ? ruanganAktif(fx, fy, fz)
      : null;
    state.ruanganAktif = ruangFilm;
    if (!isPov1 && ruangFilm && typeof jagaBatasDalamRuangan === 'function') {
      const terjaga = jagaBatasDalamRuangan(kx, ky, kz, fx, fy, fz, ruangFilm, dt, state);
      kx = terjaga.x; ky = terjaga.y; kz = terjaga.z;
    } else if (!isPov1 && konteks.rintangan && j < A.lingkungan.batasJarakHalangan && ky < A.lingkungan.batasTinggiHalangan) {
      const tAman = potongHalangan(fx, fz, kx, kz, konteks.rintangan, A.lingkungan.paddingHalangan);
      if (tAman < 1) {
        kx = fx + (kx - fx) * tAman;
        ky = fy + (ky - fy) * tAman;
        kz = fz + (kz - fz) * tAman;
      }
    }

    const instan = !!targetFilm.instan || !state.siap || dt <= 0;
    const fF = instan ? 1 : faktorHalus(targetFilm.redamanFokus ?? A.gerak.redamanFokus, dt);
    const fP = instan ? 1 : faktorHalus(targetFilm.redamanPos ?? A.gerak.redamanPosisi, dt);
    const fFov = instan ? 1 : faktorHalus(A.gerak.redamanFov, dt);

    state.fokus.x += (fx - state.fokus.x) * fF;
    state.fokus.y += (fy - state.fokus.y) * fF;
    state.fokus.z += (fz - state.fokus.z) * fF;
    state.posisi.x += (kx - state.posisi.x) * fP;
    state.posisi.y += (ky - state.posisi.y) * fP;
    state.posisi.z += (kz - state.posisi.z) * fP;
    state.fov += ((targetFilm.fov ?? A.proyeksi.fov.sinematik) - state.fov) * fFov;

    terapkanKeKamera(dt, konteks, isPov1, isPov1);
    state.siap = true;
    return { fokus: state.fokus, posisi: state.posisi };
  }

  function terapkanKeKamera(dt, konteks, abaikanTanah, paksaPov1 = false) {
    let px = state.posisi.x;
    let py = state.posisi.y;
    let pz = state.posisi.z;
    let fx = state.fokus.x;
    let fy = state.fokus.y;
    let fz = state.fokus.z;
    const isPov1 = paksaPov1 || state.mode === 'pov1';

    // Penghindaran tanah dan permukaan air (atau mode kamera bawah air khusus melihat ikan)
    if (!abaikanTanah && !isPov1) {
      const mAktif = aturanModeAktif();
      if (mAktif.dalamAir) {
        if (typeof konteks.tinggiTanah === 'function') {
          const hKameraAir = konteks.tinggiTanah(px, pz);
          if (Number.isFinite(hKameraAir)) py = Math.max(py, hKameraAir + 0.16);
        }
        if (konteks.mukaAir !== undefined && fy < konteks.mukaAir) {
          py = Math.min(py, konteks.mukaAir - 0.10);
        }
      } else {
        if (typeof konteks.tinggiTanah === 'function') {
          const kelonggaran = mAktif.kelonggaranTanahMin ?? (state.diPeta ? A.lingkungan.kelonggaranTanahPeta : A.lingkungan.kelonggaranTanahDunia);
          const hKamera = konteks.tinggiTanah(px, pz);
          if (Number.isFinite(hKamera)) py = Math.max(py, hKamera + kelonggaran);
        } else if (mAktif.kelonggaranTanahMin !== undefined) {
          py = Math.max(py, mAktif.kelonggaranTanahMin);
        }
        if (konteks.mukaAir !== undefined) {
          py = Math.max(py, konteks.mukaAir + A.lingkungan.kelonggaranAir);
        }
      }
    }

    // Guncangan kamera (mis. untuk efek kejadian longsor Tahap 5)
    if (state.guncangan.sisa > 0) {
      state.guncangan.sisa = Math.max(0, state.guncangan.sisa - dt);
      const rasio = state.guncangan.sisa / state.guncangan.durasi;
      const amp = state.guncangan.intensitas * rasio * rasio;
      const gx = (Math.random() - 0.5) * 2 * amp;
      const gy = (Math.random() - 0.5) * 2 * amp;
      const gz = (Math.random() - 0.5) * 2 * amp;
      px += gx; py += gy; pz += gz;
      fx += gx * 0.5; fy += gy * 0.5; fz += gz * 0.5;
    }

    // Presisi depth buffer (LOD near/far dinamis) & update FOV
    let dekat, jauh = A.proyeksi.far;
    if (typeof hitungRentangKameraLOD === 'function') {
      const r = hitungRentangKameraLOD(state.jarak, {
        isPov1,
        dalamRuangan: !!state.ruanganAktif,
        diPeta: state.diPeta,
        nearPov: A.proyeksi.nearPov
      });
      dekat = r.near;
      jauh = r.far;
    } else {
      dekat = isPov1
        ? A.proyeksi.nearPov
        : (state.diPeta && state.jarak > A.proyeksi.batasNearJauh ? A.proyeksi.nearJauh : ((state.ruanganAktif || state.jarak < 4) ? 0.08 : A.proyeksi.nearDasar));
    }

    let ubahProyeksi = false;
    if (Math.abs(kamera.near - dekat) > 1e-4) { kamera.near = dekat; ubahProyeksi = true; }
    if (Math.abs(kamera.far - jauh) > 1) { kamera.far = jauh; ubahProyeksi = true; }
    if (Math.abs(kamera.fov - state.fov) > 0.05) { kamera.fov = state.fov; ubahProyeksi = true; }
    if (ubahProyeksi) kamera.updateProjectionMatrix();

    kamera.position.set(px, py, pz);
    kamera.lookAt(fx, fy, fz);
  }

  return {
    state,
    aturMode,
    aturKeadaan,
    aturShot,
    aturFov,
    aturPutarOtomatis,
    fokusKeObjek,
    putar,
    zoom,
    guncang,
    putarSinematik,
    hentikanSinematik,
    reset,
    terapkanTargetFilm,
    perbarui
  };
}
