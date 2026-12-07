// ============================================================================
// ATURAN JALUR JALAN, NAVIGASI ANTAR LOKASI, DAN POV KAMERA FILM
// Mengatur agar karakter berjalan/berlari tetap di atas jalur JALAN (tol, raya,
// setapak, jembatan), mencari rute terpendek antar lokasi, serta menyutradarai
// POV kamera agar tampak seperti adegan film.
// ============================================================================

const ATURAN_JALUR = {
  marginTepi: 0.55,          // jarak aman dari tepi luar aspal/setapak
  toleransiSimpang: 0.6,     // radius penggabungan simpul persimpangan jalan
  jarakTiba: 0.75,           // jarak dianggap tiba di titik belok / tujuan
  jarakAntisipasiBelok: 5.5, // mulai menoleh halus sebelum tikungan jalan
  jarakPerlambatan: 8.5,     // perlambatan otomatis dari lari -> jalan saat hampir tiba
  kecepatan: {
    diam: 0,
    jalan: 4.5,
    lari: 13.5
  },
  lajur: {
    tengah: 0,
    kanan: 0.58,             // posisi tengah lajur kanan jalan 2 jalur (aman dalam badan jalan)
    kiri: -0.58
  }
};

const ATURAN_KAMERA_FILM = {
  gaya: {
    otomatis: {
      nama: 'Sutradara Otomatis',
      deskripsi: 'Merangkai shot film otomatis: pembuka, tracking samping, bahu, hingga kedatangan.'
    },
    pelacakan: {
      nama: 'Tracking Samping',
      deskripsi: 'Kamera dolly sejajar di sisi jalan dengan ruang pandang (lead room) di depan karakter.',
      jarak: 6.4,
      tinggi: 1.55,
      sudutSamping: 1.15,    // serong depan-samping agar ekspresi & jalan tetap terbaca
      ruangDepan: 1.6,
      fov: 34
    },
    bahu: {
      nama: 'Bahu Steadicam',
      deskripsi: 'Over-the-shoulder rapat dengan goyangan Steadicam lembut dan lensa tele ringan.',
      jarak: 3.1,
      tinggi: 1.72,
      geserSamping: 0.62,
      ruangDepan: 3.2,
      fov: 36,
      ampSteadicam: 0.03
    },
    depan: {
      nama: 'Walk & Talk (Depan)',
      deskripsi: 'Dolly mundur di depan wajah karakter sambil berjalan menyusuri jalan.',
      jarak: 4.2,
      tinggi: 1.58,
      geserSamping: 0.35,
      fov: 40
    },
    pov1: {
      nama: 'POV Mata (Jalan)',
      deskripsi: 'Sudut pandang orang pertama menatap ke tikungan jalan di depan.',
      ruangDepan: 7.5,
      fov: 62
    },
    helikopter: {
      nama: 'Aerial / Drone Film',
      deskripsi: 'Kamera udara miring mengikuti alur perjalanan dari ketinggian.',
      jarak: 32,
      tinggi: 18,
      sudutBelakang: 0.45,
      ruangDepan: 4.5,
      fov: 42
    }
  },
  // Pembagian fase otomatis untuk gaya 'otomatis' berdasarkan progres rute (0..1)
  faseOtomatis: [
    { batas: 0.16, nama: 'Pembuka (Establishing)', mode: 'establishing', fov: 40, redamanPos: 6, redamanFokus: 8 },
    { batas: 0.56, nama: 'Tracking Samping', mode: 'pelacakan', fov: 33, redamanPos: 7, redamanFokus: 10 },
    { batas: 0.84, nama: 'Bahu (Lead-in)', mode: 'bahu', fov: 37, redamanPos: 8, redamanFokus: 10 },
    { batas: 1.01, nama: 'Kedatangan (Arrival)', mode: 'kedatangan', fov: 28, redamanPos: 5, redamanFokus: 7 }
  ]
};

// ============================================================================
// UTILITAS GEOMETRI & GRAF JALAN
// ============================================================================

function proyeksiSegmen2D(x, z, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const len2 = dx * dx + dz * dz;
  if (len2 < 1e-8) return { x: ax, z: az, t: 0, jarak: Math.hypot(x - ax, z - az) };
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / len2));
  const px = ax + dx * t, pz = az + dz * t;
  return { x: px, z: pz, t, jarak: Math.hypot(x - px, z - pz) };
}

function potongSegmen2D(ax, az, bx, bz, cx, cz, dx, dz) {
  const rX = bx - ax, rZ = bz - az;
  const sX = dx - cx, sZ = dz - cz;
  const denom = rX * sZ - rZ * sX;
  if (Math.abs(denom) < 1e-6) return null;
  const qpx = cx - ax, qpz = cz - az;
  const t = (qpx * sZ - qpz * sX) / denom;
  const u = (qpx * rZ - qpz * rX) / denom;
  if (t >= -1e-4 && t <= 1 + 1e-4 && u >= -1e-4 && u <= 1 + 1e-4) {
    const tc = Math.min(1, Math.max(0, t));
    const uc = Math.min(1, Math.max(0, u));
    return { t: tc, u: uc, x: ax + rX * tc, z: az + rZ * tc };
  }
  return null;
}

// Bangun graf jalan dari daftar JALAN, otomatis membelah setiap persimpangan X dan T
function bangunGrafJalan(daftarJalan = (typeof JALAN !== 'undefined' ? JALAN : [])) {
  const segmenAwal = [];
  for (const [jenis, titik] of daftarJalan) {
    for (let i = 1; i < titik.length; i++) {
      segmenAwal.push({
        jenis,
        ax: titik[i - 1][0], az: titik[i - 1][1],
        bx: titik[i][0], bz: titik[i][1],
        potongan: [0, 1]
      });
    }
  }

  // Kumpulkan semua titik potong antar segmen maupun persimpangan T (ujung menyentuh ruas lain)
  for (let i = 0; i < segmenAwal.length; i++) {
    const s1 = segmenAwal[i];
    for (let j = i + 1; j < segmenAwal.length; j++) {
      const s2 = segmenAwal[j];
      const p = potongSegmen2D(s1.ax, s1.az, s1.bx, s1.bz, s2.ax, s2.az, s2.bx, s2.bz);
      if (p) {
        s1.potongan.push(p.t);
        s2.potongan.push(p.u);
      }
      for (const [ux, uz] of [[s1.ax, s1.az], [s1.bx, s1.bz]]) {
        const pr = proyeksiSegmen2D(ux, uz, s2.ax, s2.az, s2.bx, s2.bz);
        if (pr.jarak < 0.35) s2.potongan.push(pr.t);
      }
      for (const [ux, uz] of [[s2.ax, s2.az], [s2.bx, s2.bz]]) {
        const pr = proyeksiSegmen2D(ux, uz, s1.ax, s1.az, s1.bx, s1.bz);
        if (pr.jarak < 0.35) s1.potongan.push(pr.t);
      }
    }
  }

  const simpul = [];
  const sisi = [];
  const tetangga = [];
  const ambilSimpul = (x, z) => {
    for (let i = 0; i < simpul.length; i++) {
      if (Math.hypot(simpul[i].x - x, simpul[i].z - z) < ATURAN_JALUR.toleransiSimpang) return i;
    }
    simpul.push({ x, z });
    tetangga.push([]);
    return simpul.length - 1;
  };

  for (const s of segmenAwal) {
    const urut = s.potongan.slice().sort((a, b) => a - b);
    const unik = [urut[0]];
    for (let k = 1; k < urut.length; k++) {
      const p0 = unik[unik.length - 1], p1 = urut[k];
      if (Math.hypot((s.bx - s.ax) * (p1 - p0), (s.bz - s.az) * (p1 - p0)) > 0.4) unik.push(p1);
    }
    for (let k = 1; k < unik.length; k++) {
      const t0 = unik[k - 1], t1 = unik[k];
      const u = ambilSimpul(s.ax + (s.bx - s.ax) * t0, s.az + (s.bz - s.az) * t0);
      const v = ambilSimpul(s.ax + (s.bx - s.ax) * t1, s.az + (s.bz - s.az) * t1);
      if (u === v) continue;
      const panjang = Math.hypot(simpul[v].x - simpul[u].x, simpul[v].z - simpul[u].z);
      const ada = tetangga[u].some(e => e.ke === v);
      if (!ada) {
        const lebar = (typeof JENIS_JALAN !== 'undefined' && JENIS_JALAN[s.jenis]) ? JENIS_JALAN[s.jenis].lebar : 6;
        const id = sisi.length;
        sisi.push({ id, u, v, jenis: s.jenis, lebar, panjang });
        tetangga[u].push({ ke: v, bobot: panjang, sisiId: id });
        tetangga[v].push({ ke: u, bobot: panjang, sisiId: id });
      }
    }
  }

  return { simpul, sisi, tetangga };
}

let _grafJalanCache = null;
function grafJalan() {
  if (!_grafJalanCache) _grafJalanCache = bangunGrafJalan();
  return _grafJalanCache;
}

// Cari titik terdekat di atas jaringan JALAN dari koordinat (x, z)
function titikTerdekatDiJalan(x, z, graf = grafJalan()) {
  let terbaik = null;
  for (const s of graf.sisi) {
    const a = graf.simpul[s.u], b = graf.simpul[s.v];
    const pr = proyeksiSegmen2D(x, z, a.x, a.z, b.x, b.z);
    if (!terbaik || pr.jarak < terbaik.jarak) {
      terbaik = { x: pr.x, z: pr.z, t: pr.t, jarak: pr.jarak, sisi: s };
    }
  }
  return terbaik;
}

// Cek apakah koordinat (x, z) masih berada di dalam badan jalan (atau jembatan)
function diDalamJalan(x, z, margin = ATURAN_JALUR.marginTepi) {
  if (typeof diJembatan === 'function' && diJembatan(x, z)) return true;
  const t = titikTerdekatDiJalan(x, z);
  if (!t) return false;
  return t.jarak <= Math.max(0.4, t.sisi.lebar / 2 - margin);
}

// Jaga posisi (x, z) agar tidak keluar dari lebar jalur jalan
function jepitKeJalan(x, z, margin = ATURAN_JALUR.marginTepi) {
  const t = titikTerdekatDiJalan(x, z);
  if (!t) return { x, z, jenis: 'raya', diJalan: false };
  const batas = Math.max(0.35, t.sisi.lebar / 2 - margin);
  if (t.jarak <= batas) return { x, z, jenis: t.sisi.jenis, diJalan: true };
  const k = Math.max(0, batas - 0.001) / (t.jarak || 1);
  return {
    x: t.x + (x - t.x) * k,
    z: t.z + (z - t.z) * k,
    jenis: t.sisi.jenis,
    diJalan: true
  };
}

// Selesaikan input lokasi (nama dari LOKASI_PETA, indeks, atau {x, z}) menjadi titik koordinat
function selesaikanTitik(target) {
  if (target && typeof target === 'object' && Number.isFinite(target.x) && Number.isFinite(target.z)) {
    return { x: target.x, z: target.z, nama: target.nama || '' };
  }
  if (typeof LOKASI_PETA !== 'undefined') {
    if (typeof target === 'number' && LOKASI_PETA[target]) return LOKASI_PETA[target];
    if (typeof target === 'string') {
      const cocok = LOKASI_PETA.find(L => L.nama.toLowerCase() === target.toLowerCase());
      if (cocok) return cocok;
    }
  }
  return null;
}

// Cari rute terpendek di atas jaringan jalan (Dijkstra) dari asal ke tujuan
function cariRuteJalan(asal, tujuan, opsi = {}) {
  const pAsal = selesaikanTitik(asal);
  const pTujuan = selesaikanTitik(tujuan);
  if (!pAsal || !pTujuan) return null;

  const graf = opsi.graf || grafJalan();
  const prAsal = titikTerdekatDiJalan(pAsal.x, pAsal.z, graf);
  const prTujuan = titikTerdekatDiJalan(pTujuan.x, pTujuan.z, graf);
  if (!prAsal || !prTujuan) return null;

  const nBase = graf.simpul.length;
  const idAsal = nBase;
  const idTujuan = nBase + 1;
  const simpul = graf.simpul.concat([{ x: prAsal.x, z: prAsal.z }, { x: prTujuan.x, z: prTujuan.z }]);
  const adj = graf.tetangga.map(lst => lst.slice());
  adj.push([], []);

  const sambungVirtual = (idV, pr) => {
    const s = pr.sisi;
    const wU = pr.t * s.panjang;
    const wV = (1 - pr.t) * s.panjang;
    adj[idV].push({ ke: s.u, bobot: wU, jenis: s.jenis, lebar: s.lebar });
    adj[s.u].push({ ke: idV, bobot: wU, jenis: s.jenis, lebar: s.lebar });
    adj[idV].push({ ke: s.v, bobot: wV, jenis: s.jenis, lebar: s.lebar });
    adj[s.v].push({ ke: idV, bobot: wV, jenis: s.jenis, lebar: s.lebar });
  };
  sambungVirtual(idAsal, prAsal);
  sambungVirtual(idTujuan, prTujuan);

  // Jika asal & tujuan berada di segmen jalan yang sama, sambungkan langsung
  if (prAsal.sisi.id === prTujuan.sisi.id) {
    const s = prAsal.sisi;
    const dLangsung = Math.hypot(prTujuan.x - prAsal.x, prTujuan.z - prAsal.z);
    adj[idAsal].push({ ke: idTujuan, bobot: dLangsung, jenis: s.jenis, lebar: s.lebar });
  }

  const dist = new Array(simpul.length).fill(Infinity);
  const prev = new Array(simpul.length).fill(-1);
  const prevInfo = new Array(simpul.length).fill(null);
  const visited = new Array(simpul.length).fill(false);
  dist[idAsal] = 0;

  for (let step = 0; step < simpul.length; step++) {
    let u = -1, best = Infinity;
    for (let i = 0; i < simpul.length; i++) {
      if (!visited[i] && dist[i] < best) { best = dist[i]; u = i; }
    }
    if (u === -1 || u === idTujuan) break;
    visited[u] = true;
    for (const e of adj[u]) {
      const nd = dist[u] + e.bobot;
      if (nd < dist[e.ke]) {
        dist[e.ke] = nd;
        prev[e.ke] = u;
        prevInfo[e.ke] = e;
      }
    }
  }

  if (!Number.isFinite(dist[idTujuan])) return null;

  const jalurId = [];
  for (let cur = idTujuan; cur !== -1; cur = prev[cur]) jalurId.push(cur);
  jalurId.reverse();

  const geserFraksi = ATURAN_JALUR.lajur[opsi.lajur] ?? 0;
  const titikJalan = jalurId.map((id, idx) => {
    const info = idx > 0 ? prevInfo[id] : prevInfo[jalurId[1]];
    const jenis = info && info.jenis ? info.jenis : prAsal.sisi.jenis;
    const lebar = info && info.lebar ? info.lebar : prAsal.sisi.lebar;
    return { x: simpul[id].x, z: simpul[id].z, jenis, lebar };
  });

  // Geser lajur (kanan/kiri) hanya pada titik lurus tanpa melewati batas badan jalan
  if (geserFraksi !== 0 && titikJalan.length >= 2) {
    for (let i = 0; i < titikJalan.length; i++) {
      const a = titikJalan[Math.max(0, i - 1)];
      const b = titikJalan[Math.min(titikJalan.length - 1, i + 1)];
      const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len, nz = dx / len; // normal kanan relatif terhadap arah maju
      const ofset = geserFraksi * Math.max(0, titikJalan[i].lebar / 2 - ATURAN_JALUR.marginTepi);
      const terjepit = jepitKeJalan(titikJalan[i].x + nx * ofset, titikJalan[i].z + nz * ofset);
      titikJalan[i].x = terjepit.x;
      titikJalan[i].z = terjepit.z;
    }
  }

  // Buang titik berdekatan berlebihan
  const titik = [titikJalan[0]];
  for (let i = 1; i < titikJalan.length; i++) {
    const akhir = titik[titik.length - 1];
    if (Math.hypot(titikJalan[i].x - akhir.x, titikJalan[i].z - akhir.z) > 0.35 || i === titikJalan.length - 1) {
      titik.push(titikJalan[i]);
    }
  }

  const kumulatif = [0];
  for (let i = 1; i < titik.length; i++) {
    kumulatif.push(kumulatif[i - 1] + Math.hypot(titik[i].x - titik[i - 1].x, titik[i].z - titik[i - 1].z));
  }

  return {
    asal: pAsal,
    tujuan: pTujuan,
    titik,
    kumulatif,
    totalJarak: kumulatif[kumulatif.length - 1],
    jarakMasukJalan: prAsal.jarak
  };
}

// ============================================================================
// PENGARAH PERJALANAN & SUTRADARA KAMERA FILM
// ============================================================================

function buatPengarahPerjalanan(opsiAwal = {}) {
  const state = {
    aktif: false,
    rute: null,
    indeks: 0,
    sudahDiJalan: false,
    gayaGerak: opsiAwal.gayaGerak || 'jalan', // 'jalan' | 'lari'
    gayaFilm: opsiAwal.gayaFilm || 'otomatis',
    ketatDiJalan: opsiAwal.ketatDiJalan !== false,
    faseTerakhir: '',
    waktuFilm: 0,
    selesai: null,
    progres: 0
  };

  function aturGayaFilm(gaya) {
    if (ATURAN_KAMERA_FILM.gaya[gaya]) state.gayaFilm = gaya;
  }

  function aturGayaGerak(gaya) {
    state.gayaGerak = gaya === 'lari' ? 'lari' : 'jalan';
  }

  function mulaiKeLokasi({ asal, tujuan, gayaGerak, gayaFilm, lajur, ketatDiJalan, selesai }) {
    const rute = cariRuteJalan(asal, tujuan, { lajur: lajur || 'kanan' });
    if (!rute || !rute.titik.length) return null;
    state.rute = rute;
    state.indeks = rute.titik.length > 1 ? 1 : 0;
    state.sudahDiJalan = rute.jarakMasukJalan <= ATURAN_JALUR.marginTepi + 1.2;
    if (gayaGerak) aturGayaGerak(gayaGerak);
    if (gayaFilm) aturGayaFilm(gayaFilm);
    if (ketatDiJalan !== undefined) state.ketatDiJalan = !!ketatDiJalan;
    state.faseTerakhir = '';
    state.waktuFilm = 0;
    state.progres = 0;
    state.selesai = typeof selesai === 'function' ? selesai : null;
    state.aktif = true;
    return rute;
  }

  function hentikan() {
    state.aktif = false;
    state.rute = null;
    state.faseTerakhir = '';
  }

  function sudutTerpendek(target, saatIni) {
    let d = (target - saatIni) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  // Hitung target posisi & fokus kamera film berdasarkan aturan ATURAN_KAMERA_FILM
  function hitungKameraFilm(karakter, progres, arahGerak, gayaGerakAktif, dt) {
    state.waktuFilm += dt;
    const px = karakter.position.x, py = karakter.position.y, pz = karakter.position.z;
    const skala = karakter.scale.y || 1;
    const majuX = Math.sin(arahGerak), majuZ = Math.cos(arahGerak);
    const kananX = Math.cos(arahGerak), kananZ = -Math.sin(arahGerak);

    let modeShot = state.gayaFilm;
    let fov = (ATURAN_KAMERA_FILM.gaya[modeShot] || {}).fov || 35;
    let redamanPos = 8, redamanFokus = 10, cutInstan = false;

    if (modeShot === 'otomatis') {
      const f = ATURAN_KAMERA_FILM.faseOtomatis.find(item => progres <= item.batas) || ATURAN_KAMERA_FILM.faseOtomatis[3];
      modeShot = f.mode;
      fov = f.fov;
      redamanPos = f.redamanPos;
      redamanFokus = f.redamanFokus;
      if (state.faseTerakhir && state.faseTerakhir !== f.nama) cutInstan = true;
      state.faseTerakhir = f.nama;
    } else {
      state.faseTerakhir = (ATURAN_KAMERA_FILM.gaya[modeShot] || {}).nama || modeShot;
    }

    if (gayaGerakAktif === 'lari' && modeShot !== 'kedatangan') fov += 4;

    const G = ATURAN_KAMERA_FILM.gaya;
    const t = state.waktuFilm;
    const ayunX = Math.sin(t * 1.7) * (G.bahu.ampSteadicam || 0.03);
    const ayunY = Math.cos(t * 2.3) * (G.bahu.ampSteadicam || 0.03) * 0.7;

    if (modeShot === 'pov1') {
      const tinggiMata = (typeof ATURAN_KAMERA !== 'undefined' ? ATURAN_KAMERA.karakter.tinggiMataDasar : 2.25) * skala;
      const majuMata = (typeof ATURAN_KAMERA !== 'undefined' ? ATURAN_KAMERA.karakter.majuMataDasar : 0.42) * skala;
      const bobY = Math.sin(t * (gayaGerakAktif === 'lari' ? 22 : 12)) * (gayaGerakAktif === 'lari' ? 0.045 : 0.022) * skala;
      return {
        isPov1: true,
        fov: G.pov1.fov,
        instan: true,
        posisi: { x: px + majuX * majuMata, y: py + tinggiMata + bobY, z: pz + majuZ * majuMata },
        fokus: { x: px + majuX * G.pov1.ruangDepan, y: py + tinggiMata * 0.94, z: pz + majuZ * G.pov1.ruangDepan }
      };
    }

    if (modeShot === 'establishing') {
      return {
        isPov1: false, fov, redamanPos, redamanFokus, instan: cutInstan,
        fokus: { x: px + majuX * 2.2, y: py + 1.3 * skala, z: pz + majuZ * 2.2 },
        posisi: { x: px + majuX * 9 + kananX * 7, y: py + 5.2, z: pz + majuZ * 9 + kananZ * 7 }
      };
    }

    if (modeShot === 'kedatangan') {
      const tTujuan = state.rute ? state.rute.tujuan : { x: px + majuX * 5, z: pz + majuZ * 5 };
      const fx = (px + tTujuan.x) * 0.5, fz = (pz + tTujuan.z) * 0.5;
      return {
        isPov1: false, fov, redamanPos, redamanFokus, instan: cutInstan,
        fokus: { x: fx, y: py + 1.6 * skala, z: fz },
        posisi: { x: px - majuX * 5.2 + kananX * 4.4, y: py + 2.4, z: pz - majuZ * 5.2 + kananZ * 4.4 }
      };
    }

    if (modeShot === 'pelacakan') {
      const p = G.pelacakan;
      const sx = Math.sin(p.sudutSamping), cx = Math.cos(p.sudutSamping);
      return {
        isPov1: false, fov, redamanPos, redamanFokus, instan: cutInstan,
        fokus: { x: px + majuX * p.ruangDepan, y: py + 1.35 * skala, z: pz + majuZ * p.ruangDepan },
        posisi: { x: px + kananX * (p.jarak * sx) + majuX * (p.jarak * cx), y: py + p.tinggi, z: pz + kananZ * (p.jarak * sx) + majuZ * (p.jarak * cx) }
      };
    }

    if (modeShot === 'bahu') {
      const p = G.bahu;
      return {
        isPov1: false, fov, redamanPos, redamanFokus, instan: cutInstan,
        fokus: { x: px + majuX * p.ruangDepan + kananX * 0.25, y: py + 1.45 * skala, z: pz + majuZ * p.ruangDepan + kananZ * 0.25 },
        posisi: { x: px - majuX * p.jarak + kananX * (p.geserSamping + ayunX), y: py + p.tinggi + ayunY, z: pz - majuZ * p.jarak + kananZ * (p.geserSamping + ayunX) }
      };
    }

    if (modeShot === 'depan') {
      const p = G.depan;
      return {
        isPov1: false, fov, redamanPos, redamanFokus, instan: cutInstan,
        fokus: { x: px, y: py + 1.45 * skala, z: pz },
        posisi: { x: px + majuX * p.jarak + kananX * p.geserSamping, y: py + p.tinggi, z: pz + majuZ * p.jarak + kananZ * p.geserSamping }
      };
    }

    // helikopter / aerial
    const p = G.helikopter;
    return {
      isPov1: false, fov: p.fov, redamanPos: 4, redamanFokus: 6, instan: cutInstan,
      fokus: { x: px + majuX * p.ruangDepan, y: py + 1.2 * skala, z: pz + majuZ * p.ruangDepan },
      posisi: { x: px - majuX * p.jarak + kananX * (p.jarak * p.sudutBelakang), y: py + p.tinggi, z: pz - majuZ * p.jarak + kananZ * (p.jarak * p.sudutBelakang) }
    };
  }

  function perbarui(dt, karakter, konteks = {}) {
    if (!state.aktif || !state.rute || !karakter) return null;
    const r = state.rute;
    const titik = r.titik;

    // 1. Jika baru mulai dari luar jalan, masuki dulu titik awal jalan r.titik[0]
    let target;
    if (!state.sudahDiJalan) {
      target = titik[0];
      if (Math.hypot(target.x - karakter.position.x, target.z - karakter.position.z) <= ATURAN_JALUR.jarakTiba) {
        state.sudahDiJalan = true;
      }
    } else {
      target = titik[state.indeks] || titik[titik.length - 1];
      while (state.indeks < titik.length - 1 && Math.hypot(target.x - karakter.position.x, target.z - karakter.position.z) <= ATURAN_JALUR.jarakTiba) {
        state.indeks++;
        target = titik[state.indeks];
      }
    }

    // Hitung sisa jarak untuk progres & perlambatan alami sebelum tiba
    const keTarget = Math.hypot(target.x - karakter.position.x, target.z - karakter.position.z);
    let sisaJarak = keTarget;
    if (state.sudahDiJalan) {
      sisaJarak += Math.max(0, r.totalJarak - (r.kumulatif[state.indeks] || r.totalJarak));
    } else {
      sisaJarak += r.totalJarak;
    }
    const totalSemua = Math.max(1, r.totalJarak + r.jarakMasukJalan);
    state.progres = Math.min(1, Math.max(0, 1 - sisaJarak / totalSemua));

    // Tiba di tujuan akhir
    if (state.sudahDiJalan && state.indeks >= titik.length - 1 && keTarget <= ATURAN_JALUR.jarakTiba) {
      // Hadapkan karakter ke lokasi tujuan saat berhenti
      const arahAkhir = Math.atan2(r.tujuan.x - karakter.position.x, r.tujuan.z - karakter.position.z);
      if (Math.hypot(r.tujuan.x - karakter.position.x, r.tujuan.z - karakter.position.z) > 0.3) {
        karakter.rotation.y = arahAkhir;
      }
      if (typeof konteks.animasikan === 'function') konteks.animasikan(karakter, 'diam', konteks.waktu || 0);
      const targetKam = hitungKameraFilm(karakter, 1, karakter.rotation.y, 'diam', dt);
      if (konteks.pengontrolKamera) konteks.pengontrolKamera.terapkanTargetFilm(dt, targetKam, konteks);
      state.aktif = false;
      const cb = state.selesai;
      state.selesai = null;
      if (cb) cb(r);
      return { selesai: true, progres: 1, gerak: 'diam', fase: state.faseTerakhir, rute: r };
    }

    // 2. Perlambatan dari lari -> jalan di ujung rute agar tiba secara sinematik
    let gerakAktual = state.gayaGerak;
    if (gerakAktual === 'lari' && sisaJarak < ATURAN_JALUR.jarakPerlambatan) gerakAktual = 'jalan';
    const laju = ATURAN_JALUR.kecepatan[gerakAktual] || ATURAN_JALUR.kecepatan.jalan;

    const arahTarget = Math.atan2(target.x - karakter.position.x, target.z - karakter.position.z);
    const langkah = Math.min(keTarget, laju * dt);
    let nx = karakter.position.x + Math.sin(arahTarget) * langkah;
    let nz = karakter.position.z + Math.cos(arahTarget) * langkah;

    // Wajib patuhi batas jalan setelah berada di atas jalur jalan
    if (state.sudahDiJalan && state.ketatDiJalan) {
      const dijepit = jepitKeJalan(nx, nz);
      nx = dijepit.x;
      nz = dijepit.z;
    }

    const ny = typeof konteks.pijakan === 'function' ? konteks.pijakan(nx, nz) : null;
    if (ny !== null && ny !== undefined) {
      karakter.position.set(nx, ny, nz);
    } else if (state.sudahDiJalan) {
      const paman = titikTerdekatDiJalan(nx, nz);
      const yAman = typeof konteks.pijakan === 'function' && paman ? konteks.pijakan(paman.x, paman.z) : null;
      if (yAman !== null && yAman !== undefined) karakter.position.set(paman.x, yAman, paman.z);
    }

    // Putar tubuh halus + antisipasi tikungan untuk kamera
    karakter.rotation.y += sudutTerpendek(arahTarget, karakter.rotation.y) * Math.min(1, 10 * dt);
    let arahPandang = karakter.rotation.y;
    if (state.sudahDiJalan && state.indeks < titik.length - 1 && keTarget < ATURAN_JALUR.jarakAntisipasiBelok) {
      const berikut = titik[state.indeks + 1];
      const arahBerikut = Math.atan2(berikut.x - target.x, berikut.z - target.z);
      const bobotBelok = 1 - keTarget / ATURAN_JALUR.jarakAntisipasiBelok;
      arahPandang += sudutTerpendek(arahBerikut, arahPandang) * bobotBelok * 0.65;
    }

    if (typeof konteks.animasikan === 'function') {
      konteks.animasikan(karakter, gerakAktual, konteks.waktu || 0);
    }

    const targetKam = hitungKameraFilm(karakter, state.progres, arahPandang, gerakAktual, dt);
    if (konteks.pengontrolKamera) {
      konteks.pengontrolKamera.terapkanTargetFilm(dt, targetKam, konteks);
    }

    return {
      selesai: false,
      progres: state.progres,
      gerak: gerakAktual,
      fase: state.faseTerakhir,
      rute: r
    };
  }

  return {
    state,
    aturGayaFilm,
    aturGayaGerak,
    mulaiKeLokasi,
    hentikan,
    sedangBerjalan: () => state.aktif,
    perbarui
  };
}

