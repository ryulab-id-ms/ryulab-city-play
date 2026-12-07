// ============================================================================
// ATURAN KHUSUS JALAN, JALAN SETAPAK, JEMBATAN, DAN PERSIMPANGAN
// Mengatur jaringan jalan, perataan medan, ketinggian pijakan, dan pembuatan
// jaring jalan 3D tanpa z-fighting atau tumpang tindih setapak di atas aspal.
// ============================================================================

const JENIS_JALAN = {
  tol: { lebar: 20, warna: 0x3a3f45, angkat: 0.26, offset: -4 },
  raya: { lebar: 10.4, warna: 0x4a4e53, angkat: 0.20, offset: -3 },
  setapak: { lebar: 2.6, warna: 0xa98a62, angkat: 0.085, offset: -2 }
};

const ANGKAT = {
  tol: JENIS_JALAN.tol.angkat,
  raya: JENIS_JALAN.raya.angkat,
  setapak: JENIS_JALAN.setapak.angkat
};

const DAFTAR_JALAN = [];
// Jaringan jalan aktif [jenis, titik-titik [x, z]] — diisi oleh tiap berkas di dunia/jalan/*.js
const JALAN = [];

function daftarkanJalan(def) {
  if (!def || !def.jenis || !Array.isArray(def.titik)) return def;
  DAFTAR_JALAN.push(def);
  JALAN.push([def.jenis, def.titik]);
  return def;
}

// Cari informasi jalan (nama & lokasi file .js) pada koordinat (x, z)
function cariJalanDiTitik(x, z) {
  let terbaik = null;
  let jarakTerbaik = Infinity;
  for (let d = 0; d < DAFTAR_JALAN.length; d++) {
    const def = DAFTAR_JALAN[d];
    const cfg = JENIS_JALAN[def.jenis];
    if (!cfg) continue;
    const daftar = _titikHalusRuas(def.jenis, def.titik);
    const batas = cfg.lebar * 0.5 + 0.9;
    for (let i = 1; i < daftar.length; i++) {
      const dist = jarakRuas(x, z, daftar[i - 1], daftar[i]);
      if (dist <= batas && dist < jarakTerbaik) {
        jarakTerbaik = dist;
        terbaik = def;
      }
    }
  }
  return terbaik;
}

const X_JEMBATAN = [0, 200];
// Jembatan horizontal melintasi anak sungai (mis. penghubung jalan utama dekat Pos Ronda menuju Pemakaman)
const JEMBATAN_HORISONTAL = [
  { id: 'jembatan_pemakaman', nama: 'Jembatan Pemakaman', x: -172, z: -26, setengahPanjang: 18, setengahLebar: 5.4, jenis: 'beton' }
];

function jarakRuas(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const len2 = dx * dx + dz * dz;
  if (len2 < 1e-8) return Math.hypot(x - a[0], z - a[1]);
  const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / len2));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}

const diJembatan = (x, z) =>
  (typeof sungaiZ === 'function' && X_JEMBATAN.some(j => Math.abs(x - j) < 5.2 && Math.abs(z - sungaiZ(j)) < 19)) ||
  JEMBATAN_HORISONTAL.some(jh => Math.abs(x - jh.x) < jh.setengahPanjang && Math.abs(z - jh.z) < jh.setengahLebar);

// Tinggi mulus jalur pendekatan jembatan (tanjakan aspal 6m di ujung jembatan agar kendaraan/karakter tidak tersandung)
function tinggiPendekatanJembatan(x, z) {
  if (typeof sungaiZ === 'function') {
    for (let i = 0; i < X_JEMBATAN.length; i++) {
      const xj = X_JEMBATAN[i];
      if (Math.abs(x - xj) > 5.4) continue;
      const dz = Math.abs(z - sungaiZ(xj));
      if (dz < 19) return 0.60;
      if (dz <= 25) {
        const f = 1 - (dz - 19) / 6;
        const sm = f * f * (3 - 2 * f);
        return ANGKAT.raya + (0.60 - ANGKAT.raya) * sm;
      }
    }
  }
  for (let i = 0; i < JEMBATAN_HORISONTAL.length; i++) {
    const jh = JEMBATAN_HORISONTAL[i];
    if (Math.abs(z - jh.z) > jh.setengahLebar + 0.2) continue;
    const dx = Math.abs(x - jh.x);
    if (dx < jh.setengahPanjang) return 0.60;
    if (dx <= jh.setengahPanjang + 6) {
      const f = 1 - (dx - jh.setengahPanjang) / 6;
      const sm = f * f * (3 - 2 * f);
      return ANGKAT.raya + (0.60 - ANGKAT.raya) * sm;
    }
  }
  return null;
}

// Tinggi tepat pada segitiga jaring PlaneGeometry(800, 800, 200, 200)
function tinggiJaringTanah(x, z, fungsiTinggi) {
  const cx = Math.min(399.9, Math.max(-400, x));
  const cz = Math.min(399.9, Math.max(-400, z));
  const i = Math.floor((cx + 400) / 4), j = Math.floor((cz + 400) / 4);
  const x0 = i * 4 - 400, z0 = j * 4 - 400;
  const fx = (cx - x0) / 4, fz = (cz - z0) / 4;
  const b = fungsiTinggi(x0, z0 + 4), d = fungsiTinggi(x0 + 4, z0);
  if (fx + fz <= 1) {
    const a = fungsiTinggi(x0, z0);
    return a + (d - a) * fx + (b - a) * fz;
  }
  const c2 = fungsiTinggi(x0 + 4, z0 + 4);
  return c2 + (b - c2) * (1 - fx) + (d - c2) * (1 - fz);
}

const _cacheRuasHalus = new WeakMap();
function _infoRuasJalan(jenis, t) {
  let c = _cacheRuasHalus.get(t);
  if (c && c.jenis === jenis) return c;
  const def = DAFTAR_JALAN.find(d => d.titik === t);
  const rKustom = def && def.radiusTikungan;
  let halus = t;
  if (jenis === 'setapak' && typeof haluskanJalurSetapak === 'function') {
    halus = haluskanJalurSetapak(t, rKustom || 7.5);
  } else if (jenis !== 'setapak' && typeof haluskanJalurJalanRaya === 'function') {
    const r = rKustom || (jenis === 'tol' ? 14.0 : 9.0);
    halus = haluskanJalurJalanRaya(t, r, 10);
  }
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < halus.length; i++) {
    const px = halus[i][0], pz = halus[i][1];
    if (px < minX) minX = px; if (px > maxX) maxX = px;
    if (pz < minZ) minZ = pz; if (pz > maxZ) maxZ = pz;
  }
  for (let i = 0; i < t.length; i++) {
    const px = t[i][0], pz = t[i][1];
    if (px < minX) minX = px; if (px > maxX) maxX = px;
    if (pz < minZ) minZ = pz; if (pz > maxZ) maxZ = pz;
  }
  const setengah = (JENIS_JALAN[jenis] ? JENIS_JALAN[jenis].lebar : 6) * 0.5;
  c = { jenis, halus, asli: t, minX, maxX, minZ, maxZ, setengah };
  _cacheRuasHalus.set(t, c);
  return c;
}

function _titikHalusRuas(jenis, t) {
  return _infoRuasJalan(jenis, t).halus;
}

// Ratakan medan untuk jalan raya dan tol (setapak mengikuti kontur bukit)
function ratakanMedanJalan(x, z, h, fungsiHalus) {
  for (let jIdx = 0; jIdx < JALAN.length; jIdx++) {
    const jenis = JALAN[jIdx][0], t = JALAN[jIdx][1];
    if (jenis === 'setapak') continue;
    const info = _infoRuasJalan(jenis, t);
    const pad = info.setengah + 14.5;
    if (x < info.minX - pad || x > info.maxX + pad || z < info.minZ - pad || z > info.maxZ + pad) continue;
    const daftar = info.halus;
    const batas = info.setengah + 4.2;
    for (let i = 1; i < daftar.length; i++) {
      h *= fungsiHalus((jarakRuas(x, z, daftar[i - 1], daftar[i]) - batas) / 10);
    }
  }
  return h;
}

// Tinggi permukaan pijakan di jalan (prioritas jembatan & jalan besar lebih tinggi dari setapak, 1:1 dengan mesh visual)
function tinggiDiJalan(x, z, fungsiTinggi) {
  const hJemb = tinggiPendekatanJembatan(x, z);
  if (hJemb !== null) return hJemb;
  for (let jIdx = 0; jIdx < JALAN.length; jIdx++) {
    const jenis = JALAN[jIdx][0], t = JALAN[jIdx][1];
    const info = _infoRuasJalan(jenis, t);
    const setengah = info.setengah;
    if (x < info.minX - setengah || x > info.maxX + setengah || z < info.minZ - setengah || z > info.maxZ + setengah) continue;
    const halus = info.halus;
    for (let i = 1; i < halus.length; i++) {
      if (jarakRuas(x, z, halus[i - 1], halus[i]) < setengah) {
        const dasar = jenis === 'setapak' ? tinggiJaringTanah(x, z, fungsiTinggi) : Math.max(fungsiTinggi(x, z), 0);
        return dasar + ANGKAT[jenis];
      }
    }
    for (let i = 1; i < t.length; i++) {
      if (jarakRuas(x, z, t[i - 1], t[i]) < setengah) {
        const dasar = jenis === 'setapak' ? tinggiJaringTanah(x, z, fungsiTinggi) : Math.max(fungsiTinggi(x, z), 0);
        return dasar + ANGKAT[jenis];
      }
    }
  }
  return null;
}

// Kumpulkan titik pusat persimpangan jalan raya/tol (tempat 2 koridor saling memotong/bertemu)
function temukanPersimpanganJalanBesar() {
  const simpul = [];
  const segmen = [];
  for (const [jenis, t] of JALAN) {
    if (jenis === 'setapak') continue;
    for (let i = 1; i < t.length; i++) {
      segmen.push({ jenis, ax: t[i - 1][0], az: t[i - 1][1], bx: t[i][0], bz: t[i][1] });
    }
  }
  const adaRuasDi = (px, pz, abaikanTol = false) => {
    for (let s = 0; s < segmen.length; s++) {
      const sg = segmen[s];
      if (abaikanTol && sg.jenis === 'tol') continue;
      if (jarakRuas(px, pz, [sg.ax, sg.az], [sg.bx, sg.bz]) < 2.0) return sg.jenis;
    }
    return null;
  };
  const tambahSimpul = (ix, iz) => {
    if (simpul.some(p => Math.hypot(p.x - ix, p.z - iz) < 6)) return;
    const u = !!adaRuasDi(ix, iz - 10), s = !!adaRuasDi(ix, iz + 10);
    const b = adaRuasDi(ix - 10, iz), t = adaRuasDi(ix + 10, iz);
    if ((u || s) && (b || t)) {
      const jHor = b || t;
      simpul.push({
        x: ix, z: iz,
        hwX: JENIS_JALAN.raya.lebar / 2,
        hwZ: (JENIS_JALAN[jHor] || JENIS_JALAN.raya).lebar / 2,
        jenisHor: jHor,
        utara: u, selatan: s, barat: !!b, timur: !!t
      });
    }
  };
  for (let i = 0; i < segmen.length; i++) {
    for (let j = i + 1; j < segmen.length; j++) {
      const a = segmen[i], b = segmen[j];
      const aHor = Math.abs(a.az - a.bz) < 0.5 && Math.abs(a.ax - a.bx) > 2;
      const bVer = Math.abs(b.ax - b.bx) < 0.5 && Math.abs(b.az - b.bz) > 2;
      const bHor = Math.abs(b.az - b.bz) < 0.5 && Math.abs(b.ax - b.bx) > 2;
      const aVer = Math.abs(a.ax - a.bx) < 0.5 && Math.abs(a.az - a.bz) > 2;
      if (aHor && bVer) {
        const minX = Math.min(a.ax, a.bx) - 1, maxX = Math.max(a.ax, a.bx) + 1;
        const minZ = Math.min(b.az, b.bz) - 1, maxZ = Math.max(b.az, b.bz) + 1;
        if (b.ax >= minX && b.ax <= maxX && a.az >= minZ && a.az <= maxZ) tambahSimpul(b.ax, a.az);
      } else if (bHor && aVer) {
        const minX = Math.min(b.ax, b.bx) - 1, maxX = Math.max(b.ax, b.bx) + 1;
        const minZ = Math.min(a.az, a.bz) - 1, maxZ = Math.max(a.az, a.bz) + 1;
        if (a.ax >= minX && a.ax <= maxX && b.az >= minZ && b.az <= maxZ) tambahSimpul(a.ax, b.az);
      }
    }
  }
  return simpul;
}

// Cek apakah titik (x, z) berada di dalam area persimpangan dua jalan raya/tol
function diPersimpanganJalanBesar(x, z) {
  let kena = 0;
  for (const [jenis, t] of JALAN) {
    if (jenis === 'setapak') continue;
    const daftar = _titikHalusRuas(jenis, t);
    for (let i = 1; i < daftar.length; i++) {
      if (jarakRuas(x, z, daftar[i - 1], daftar[i]) < JENIS_JALAN[jenis].lebar / 2 + 0.6) {
        kena++;
        if (kena >= 2) return true;
        break; // satu hit per polyline
      }
    }
  }
  return false;
}

// Bangun seluruh jaring jalan raya, jalan setapak halus, marka, dan jembatan
function buatJaringanJalan(THREE, grup, { tinggiTanah, fungsiSungaiZ, bahan }) {
  function benda(geo, mat, x, y, z) {
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, y, z);
    grup.add(o);
    return o;
  }

  const kumpulan = new Map();
  function segiEmpat(warna, offset, a, b, c2, d) {
    const kunci = `${warna}:${offset}`;
    if (!kumpulan.has(kunci)) kumpulan.set(kunci, { warna, offset, titik: [] });
    kumpulan.get(kunci).titik.push(...a, ...b, ...c2, ...c2, ...b, ...d);
  }
  function segiTiga(warna, offset, a, b, c2) {
    const kunci = `${warna}:${offset}`;
    if (!kumpulan.has(kunci)) kumpulan.set(kunci, { warna, offset, titik: [] });
    kumpulan.get(kunci).titik.push(...a, ...b, ...c2);
  }

  const matJalan = new Map();
  const ambilMatJalan = (warna, offset) => {
    const kunci = `${warna}:${offset}`;
    if (!matJalan.has(kunci)) {
      matJalan.set(kunci, new THREE.MeshLambertMaterial({
        color: warna,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: offset,
        polygonOffsetUnits: offset
      }));
    }
    return matJalan.get(kunci);
  };

  const alat = { benda, segiEmpat, segiTiga, ambilMatJalan };

  if (typeof buatJalanRaya === 'function') {
    buatJalanRaya(THREE, alat, {
      daftarJalan: JALAN,
      aturanJenis: JENIS_JALAN,
      tinggiTanah,
      fungsiDiJembatan: diJembatan,
      fungsiDiPersimpangan: diPersimpanganJalanBesar,
      bahan
    });
  }

  if (typeof buatJalanSetapak === 'function') {
    buatJalanSetapak(THREE, alat, {
      daftarJalan: JALAN,
      aturanJenis: JENIS_JALAN,
      tinggiTanah,
      fungsiJaringTanah: tinggiJaringTanah,
      fungsiDiJembatan: diJembatan,
      bahan
    });
  }

  for (const { warna, offset, titik } of kumpulan.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(titik, 3));
    g.computeVertexNormals();
    benda(g, ambilMatJalan(warna, offset), 0, 0, 0);
  }

  return buatPlangDanPenandaJalan(THREE, grup, { tinggiTanah, bahan });
}

// Bangun plang nama jalan fisik 3D (selalu terlihat) serta grup Penanda Jalan (simpul & label file .js)
function buatPlangDanPenandaJalan(THREE, grup, { tinggiTanah, bahan }) {
  const grupPenanda = new THREE.Group();
  grupPenanda.visible = false;
  grup.add(grupPenanda);

  if (typeof document === 'undefined' || !DAFTAR_JALAN.length) return grupPenanda;

  const catatKolisi = typeof tambahKolisi3D === 'function' ? tambahKolisi3D : null;
  const geoTitik = new THREE.SphereGeometry(0.45, 10, 8);
  const warnaLatarJenis = { tol: '#154d9c', raya: '#0e6b43', setapak: '#8a5a2b' };

  const buatSpritePenanda = (barisAtas, barisBawah, warna) => {
    const k = document.createElement('canvas');
    k.width = 512;
    k.height = 128;
    const g = k.getContext('2d');
    g.fillStyle = '#111a1d';
    g.fillRect(0, 0, 512, 128);
    g.fillStyle = warna;
    g.fillRect(0, 0, 512, 10);
    g.fillStyle = '#ffffff';
    g.font = 'bold 34px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(barisAtas, 256, 48);
    g.fillStyle = '#9be7c4';
    g.font = 'bold 23px monospace';
    g.fillText(barisBawah, 256, 94);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(k) }));
    s.scale.set(12.5, 3.1, 1);
    return s;
  };

  const cariSegmenTerdekat = (x, z, titik) => {
    let bestDx = 1, bestDz = 0, bestD = Infinity;
    for (let i = 1; i < titik.length; i++) {
      const a = titik[i - 1], b = titik[i];
      const dist = jarakRuas(x, z, a, b);
      if (dist < bestD) {
        bestD = dist;
        bestDx = b[0] - a[0];
        bestDz = b[1] - a[1];
      }
    }
    const l = Math.hypot(bestDx, bestDz) || 1;
    return [bestDx / l, bestDz / l];
  };

  for (const def of DAFTAR_JALAN) {
    const cfg = JENIS_JALAN[def.jenis] || JENIS_JALAN.raya;
    const daftarPos = Array.isArray(def.plang) && def.plang.length ? def.plang : [def.titik[0]];

    for (const [ax, az] of daftarPos) {
      const [tx, tz] = cariSegmenTerdekat(ax, az, def.titik);
      const nx = -tz, nz = tx;
      const bahu = def.jenis === 'setapak' ? 0.55 : (def.jenis === 'raya' ? 2.45 : 1.5);
      const geser = cfg.lebar * 0.5 + bahu + 0.35;
      let px = ax + nx * geser;
      let pz = az + nz * geser;
      // Coba sisi seberang jika sisi pertama jatuh ke air atau mengenai persimpangan/bangunan
      if (tinggiTanah(px, pz) < -0.5 || diPersimpanganJalanBesar(px, pz) || diJembatan(px, pz)) {
        px = ax - nx * geser;
        pz = az - nz * geser;
      }
      const yT = tinggiTanah(px, pz);
      if (yT < -0.5 || diJembatan(px, pz)) continue;

      if (typeof buatProperti === 'function' && typeof DAFTAR_PROPERTI !== 'undefined' && DAFTAR_PROPERTI.plangJalan) {
        buatProperti('plangJalan', THREE, grup, {
          x: px, y: yT, z: pz,
          putarY: Math.atan2(nx, nz) + 0.25,
          nama: def.nama, berkas: def.berkas, jenis: def.jenis
        });
      }

      if (catatKolisi) {
        catatKolisi(px, yT, pz, 0.42, 3.3, 0.42, { kategori: 'objek' });
      }

      const spLabel = buatSpritePenanda(def.nama, def.berkas, warnaLatarJenis[def.jenis] || '#0e6b43');
      spLabel.position.set(ax, Math.max(yT, 0) + 6.2, az);
      grupPenanda.add(spLabel);
    }

    // Penanda titik koordinat simpul tiap ruas jalan untuk memudahkan identifikasi titik perbaikan
    const matTitik = bahan(def.jenis === 'tol' ? 0x3b82f6 : def.jenis === 'raya' ? 0x22c55e : 0xf59e0b);
    for (let k = 0; k < def.titik.length; k++) {
      const [vx, vz] = def.titik[k];
      const yV = Math.max(tinggiTanah(vx, vz), 0) + cfg.angkat;
      const pin = new THREE.Mesh(geoTitik, matTitik);
      pin.position.set(vx, yV + 1.2, vz);
      grupPenanda.add(pin);
      const tagSimpul = buatSpritePenanda(`${def.id} [${k}]`, `[${vx}, ${vz}]`, warnaLatarJenis[def.jenis] || '#0e6b43');
      tagSimpul.scale.set(7.2, 1.8, 1);
      tagSimpul.position.set(vx, yV + 3.0, vz);
      grupPenanda.add(tagSimpul);
    }
  }

  return grupPenanda;
}

// Bangun diorama mini 3D tiap jalan lengkap dengan plang nama & berkasnya untuk menu Etalase Jalan
function buatModelJalanEtalase(THREE, defAtauId) {
  const def = typeof defAtauId === 'string'
    ? (DAFTAR_JALAN.find(d => d.id === defAtauId || d.nama === defAtauId) || DAFTAR_JALAN[0])
    : (defAtauId || DAFTAR_JALAN[0]);
  const grup = new THREE.Group();
  if (!def) return grup;

  const cfg = JENIS_JALAN[def.jenis] || JENIS_JALAN.raya;
  const bahan = w => new THREE.MeshLambertMaterial({ color: w, side: THREE.DoubleSide });
  const tambahKotak = (w, h, d, warna, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bahan(warna));
    m.position.set(x, y, z);
    if (ry && m.rotation) m.rotation.y = ry;
    grup.add(m);
    return m;
  };

  // Landasan rumput mini
  const lebarLandasan = def.jenis === 'tol' ? 24 : 20;
  const dalamLandasan = 18;
  tambahKotak(lebarLandasan, 0.24, dalamLandasan, 0x5f8f42, 0, -0.12, 0);

  // Bentuk geometri jalan mini representatif (mengikuti kelokan asli bila poliline > 2 titik)
  const raw = _titikHalusRuas(def.jenis, def.titik);
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const [x, z] of raw) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  const cx = (minX + maxX) * 0.5, cz = (minZ + maxZ) * 0.5;
  const span = Math.max(maxX - minX, maxZ - minZ, 1);
  const targetSpan = 14.5;
  const skala = def.titik.length <= 2 ? (targetSpan / span) : Math.min(0.18, targetSpan / span);
  const norm = raw.map(([x, z]) => [(x - cx) * skala, (z - cz) * skala]);
  // Pastikan panjang total cukup jelas di etalase
  const pts = [];
  if (def.titik.length <= 2) {
    const dx = norm[norm.length - 1][0] - norm[0][0];
    const dz = norm[norm.length - 1][1] - norm[0][1];
    const horizontal = Math.abs(dx) >= Math.abs(dz);
    for (let k = -4; k <= 4; k++) {
      pts.push(horizontal ? [k * 1.9, 0] : [0, k * 1.7]);
    }
  } else {
    for (let i = 0; i < norm.length; i += Math.max(1, Math.floor(norm.length / 18))) {
      pts.push(norm[i]);
    }
    if (pts[pts.length - 1] !== norm[norm.length - 1]) pts.push(norm[norm.length - 1]);
  }

  const lebarMini = def.jenis === 'tol' ? 7.2 : def.jenis === 'raya' ? 4.8 : 2.2;
  const bahuMini = def.jenis === 'setapak' ? 0.42 : 0.62;
  const tinggiMini = def.jenis === 'tol' ? 0.16 : def.jenis === 'raya' ? 0.13 : 0.08;
  const warnaBahu = def.jenis === 'setapak' ? 0x8d7653 : 0x7a8088;

  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const dx = bx - ax, dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const mx = (ax + bx) * 0.5, mz = (az + bz) * 0.5;
    const ry = Math.atan2(dx, dz);
    tambahKotak(lebarMini + bahuMini * 2, tinggiMini * 0.72, len + 0.18, warnaBahu, mx, tinggiMini * 0.32, mz, ry);
    tambahKotak(lebarMini, tinggiMini, len + 0.16, cfg.warna, mx, tinggiMini * 0.5, mz, ry);
    if (def.jenis === 'setapak') {
      tambahKotak(lebarMini * 0.5, tinggiMini + 0.012, len + 0.12, 0xb19168, mx, tinggiMini * 0.51, mz, ry);
    } else {
      const tp = lebarMini * 0.5 - 0.24;
      for (const s of [-1, 1]) {
        const ox = mx + Math.cos(ry) * s * tp;
        const oz = mz - Math.sin(ry) * s * tp;
        tambahKotak(0.14, tinggiMini + 0.02, len + 0.10, 0xeef1ec, ox, tinggiMini * 0.51, oz, ry);
      }
      if (i % 2 === 0) {
        tambahKotak(0.16, tinggiMini + 0.024, Math.min(len * 0.7, 1.2), 0xf5f5eb, mx, tinggiMini * 0.51, mz, ry);
      }
      if (def.jenis === 'tol') {
        tambahKotak(0.28, tinggiMini + 0.03, len + 0.10, 0xe8b923, mx, tinggiMini * 0.52, mz, ry);
      }
    }
  }

  // Plang Nama Jalan berdiri rapi di tepi ruas etalase
  const idxMid = Math.floor(pts.length / 2);
  const pm = pts[idxMid] || [0, 0];
  const pn = pts[Math.min(pts.length - 1, idxMid + 1)] || [1, 0];
  const tx = pn[0] - pm[0], tz = pn[1] - pm[1];
  const tl = Math.hypot(tx, tz) || 1;
  const nx = -tz / tl, nz = tx / tl;
  const jarakPlang = lebarMini * 0.5 + bahuMini + 1.05;
  if (typeof buatProperti === 'function' && typeof DAFTAR_PROPERTI !== 'undefined' && DAFTAR_PROPERTI.plangJalan) {
    buatProperti('plangJalan', THREE, grup, {
      x: pm[0] + nx * jarakPlang,
      y: 0,
      z: pm[1] + nz * jarakPlang,
      putarY: Math.atan2(nx, nz) + 0.25,
      nama: def.nama,
      berkas: def.berkas,
      jenis: def.jenis,
      tanpaLOD: true
    });
  }

  return grup;
}
