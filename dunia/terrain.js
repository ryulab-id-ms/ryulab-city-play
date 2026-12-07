// ============================================================================
// PENGATUR TERRAIN & TANAH PIJAKAN DASAR (dunia/terrain.js)
// Mengatur kontur tanah dasar, perbukitan bergelombang, pegunungan utama
// (Gunung Barat & jajaran Pegunungan Selatan di belakang Kebun Teh dan Hutan
// Pinus), perataan lahan/koridor jalan, alur sungai/danau, serta pewarnaan
// ketinggian lereng & jaring 3D tanah peta besar.
// ============================================================================

const ATURAN_TERRAIN = {
  lebarPeta: 800,
  segmenPeta: 200,
  tinggiDasar: 3.0,
  mukaAir: -1.2,
  batasKakiBatu: 26,
  batasSaljuPuncak: 68
};

// Daftar puncak gunung [nama, x, z, radius kaki, tinggi puncak, eksponen lereng]
const DAFTAR_GUNUNG = [
  { nama: 'Gunung Barat', x: -265, z: -265, radius: 160, tinggi: 95, pangkat: 1.6 },
  { nama: 'Gunung Teh', x: -55, z: 340, radius: 145, tinggi: 82, pangkat: 1.55 },
  { nama: 'Puncak Selatan', x: 42, z: 360, radius: 140, tinggi: 92, pangkat: 1.5 },
  { nama: 'Gunung Pinus', x: 148, z: 350, radius: 135, tinggi: 78, pangkat: 1.55 },
  { nama: 'Bukit Tenggara', x: 255, z: 335, radius: 110, tinggi: 46, pangkat: 1.6 }
];

function halusTerrain(k) {
  k = Math.min(1, Math.max(0, k));
  return k * k * (3 - 2 * k);
}

// Cache tinggi simpul jaring terrain 201x201 (langkah 4m, -400..400) agar tinggiJaringTanah O(1) dan bit-identik!
let _cacheGridTerrain = null;
let _cacheGridRefLokasi = null;
let _cacheGridRefJalan = 0;

function _cekSimpulGridTerrain(x, z, daftarLokasi, daftarAliran, posKolam) {
  if (x < -400 || x > 400 || z < -400 || z > 400) return -1;
  const rx = (x + 400) * 0.25;
  const rz = (z + 400) * 0.25;
  const ix = rx | 0;
  const iz = rz | 0;
  if (ix !== rx || iz !== rz) return -1;
  if (typeof LOKASI_PETA !== 'undefined' && daftarLokasi !== LOKASI_PETA) return -1;
  if (typeof ALIRAN !== 'undefined' && daftarAliran !== ALIRAN) return -1;
  if (typeof KOLAM !== 'undefined' && posKolam !== KOLAM) return -1;
  const jmlJalan = typeof JALAN !== 'undefined' ? JALAN.length : 0;
  if (!_cacheGridTerrain || _cacheGridRefLokasi !== daftarLokasi || _cacheGridRefJalan !== jmlJalan) {
    _cacheGridTerrain = new Float64Array(201 * 201);
    _cacheGridTerrain.fill(NaN);
    _cacheGridRefLokasi = daftarLokasi;
    _cacheGridRefJalan = jmlJalan;
  }
  return iz * 201 + ix;
}

// Hitung elevasi dasar tanah di koordinat (x, z) termasuk kontur gunung, sungai, danau, dan perataan lahan/jalan
function hitungTinggiTerrainDasar(x, z, konteks = {}) {
  const daftarLokasi = konteks.lokasiPeta || (typeof LOKASI_PETA !== 'undefined' ? LOKASI_PETA : []);
  const fSungaiZ = konteks.sungaiZ || (typeof sungaiZ === 'function' ? sungaiZ : (() => 40));
  const daftarAliran = konteks.aliran || (typeof ALIRAN !== 'undefined' ? ALIRAN : []);
  const posKolam = konteks.kolam || (typeof KOLAM !== 'undefined' ? KOLAM : [-197, -197]);

  const idxGrid = _cekSimpulGridTerrain(x, z, daftarLokasi, daftarAliran, posKolam);
  if (idxGrid >= 0) {
    const tersimpan = _cacheGridTerrain[idxGrid];
    if (tersimpan === tersimpan) return tersimpan; // bukan NaN -> O(1) hit!
  }

  let h = ATURAN_TERRAIN.tinggiDasar
    + 2.4 * Math.sin(x * 0.025) * Math.cos(z * 0.021)
    + 1.2 * Math.sin(x * 0.047 + z * 0.039);

  // Bentuk gunung utama & rangkaian gunung di belakang Kebun Teh dan Hutan Pinus
  for (let i = 0; i < DAFTAR_GUNUNG.length; i++) {
    const gm = DAFTAR_GUNUNG[i];
    const g = Math.max(0, 1 - Math.hypot(x - gm.x, z - gm.z) / gm.radius);
    if (g > 0) {
      const punggungan = 1 + 0.09 * Math.sin(x * 0.048 + z * 0.034 + i * 1.3);
      h += gm.tinggi * Math.pow(g, gm.pangkat) * punggungan;
    }
  }

  for (let i = 0; i < daftarLokasi.length; i++) {
    const L = daftarLokasi[i];
    if (!L.r) continue;
    const jarakKotak = Math.max(Math.abs(x - L.x), Math.abs(z - L.z)) - (L.r + 3);
    h *= halusTerrain(jarakKotak / 14);
  }

  if (typeof ratakanMedanJalan === 'function') {
    h = ratakanMedanJalan(x, z, h, halusTerrain);
  }

  const s = 1 - halusTerrain((Math.abs(z - fSungaiZ(x)) - 6) / 9);
  const d = 1 - halusTerrain((Math.hypot(x + 240, z - 190) - 42) / 14);
  let air = Math.max(s, d);

  if (typeof jarakRuas === 'function') {
    for (let tIdx = 0; tIdx < daftarAliran.length; tIdx++) {
      const t = daftarAliran[tIdx];
      for (let i = 1; i < t.length; i++) {
        air = Math.max(air, 1 - halusTerrain((jarakRuas(x, z, t[i - 1], t[i]) - 4) / 9));
      }
    }
  }

  const kx = x - posKolam[0], kz = z - posKolam[1], jk = Math.hypot(kx, kz);
  const keGunung = jk ? Math.max(0, -(kx + kz) / (jk * Math.SQRT2)) : 0;
  air = Math.max(air, 1 - halusTerrain((jk - 11) / (13 - 10 * halusTerrain(keGunung * 1.6))));

  // Pantai Pasir Putih & teluk laut berombak kecil di belakang Danau dekat kaki Gunung Teh (x: -335..-175, z: 246..385)
  const mPantaiX = halusTerrain((x - (-342)) / 18) * halusTerrain(((-168) - x) / 18);
  const mPantaiPasirZ = halusTerrain((z - 238) / 10) * halusTerrain((312 - z) / 10);
  const mPasir = mPantaiX * mPantaiPasirZ;
  if (mPasir > 0) {
    const targetPasir = 0.52 - Math.max(0, z - 248) * 0.011;
    h = h * (1 - mPasir) + targetPasir * mPasir;
  }
  const mLautZ = halusTerrain((z - 299) / 11) * halusTerrain((392 - z) / 10);
  air = Math.max(air, mPantaiX * mLautZ);

  const hasilTinggi = h * (1 - air) - 4 * air;
  if (idxGrid >= 0) _cacheGridTerrain[idxGrid] = hasilTinggi;
  return hasilTinggi;
}

// Tentukan warna vertex permukaan terrain berdasarkan ketinggian, pantai pasir, tebing air terjun, & puncak gunung
function ambilWarnaTerrain(x, z, h, opsi = {}) {
  const mukaAir = opsi.mukaAir !== undefined ? opsi.mukaAir : ATURAN_TERRAIN.mukaAir;
  const posKolam = opsi.kolam || (typeof KOLAM !== 'undefined' ? KOLAM : [-197, -197]);
  const tebing = h > 1 && Math.hypot(x - posKolam[0], z - posKolam[1]) < 25;
  if (x >= -332 && x <= -178 && z >= 242 && z <= 316 && h < 3.5) return 0xf5edd9;
  if (h < mukaAir + 0.8) return 0xb9a574;
  if (tebing) return 0x6f6a60;
  if (h > ATURAN_TERRAIN.batasSaljuPuncak) return 0xf1f4f4;
  if (h > ATURAN_TERRAIN.batasKakiBatu) return 0x7d7a6f;
  return 0x5f8f42;
}

// Bangun jaring 3D permukaan terrain & lapisan air sungai/danau untuk Peta besar
function buatJaringTerrainPeta(THREE, grup, opsi = {}) {
  const fungsiTinggi = opsi.fungsiTinggi || hitungTinggiTerrainDasar;
  const mukaAir = opsi.mukaAir !== undefined ? opsi.mukaAir : ATURAN_TERRAIN.mukaAir;
  const ukuran = ATURAN_TERRAIN.lebarPeta;
  const seg = ATURAN_TERRAIN.segmenPeta;

  const tanah = new THREE.PlaneGeometry(ukuran, ukuran, seg, seg);
  tanah.rotateX(-Math.PI / 2);
  const p = tanah.attributes.position;
  const warna = [];
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const px = p.getX(i), pz = p.getZ(i);
    const h = fungsiTinggi(px, pz);
    p.setY(i, h);
    c.setHex(ambilWarnaTerrain(px, pz, h, { mukaAir, kolam: opsi.kolam }));
    warna.push(c.r, c.g, c.b);
  }
  tanah.setAttribute('color', new THREE.Float32BufferAttribute(warna, 3));
  tanah.computeVertexNormals();
  const meshTanah = new THREE.Mesh(tanah, new THREE.MeshLambertMaterial({ vertexColors: true }));
  meshTanah.position.set(0, 0, 0);
  grup.add(meshTanah);

  const air = new THREE.PlaneGeometry(ukuran, ukuran);
  air.rotateX(-Math.PI / 2);
  const meshAir = new THREE.Mesh(air, new THREE.MeshLambertMaterial({ color: 0x3f8fc4, transparent: true, opacity: 0.78, side: THREE.DoubleSide }));
  meshAir.position.set(0, mukaAir, 0);
  grup.add(meshAir);

  return { meshTanah, meshAir };
}

