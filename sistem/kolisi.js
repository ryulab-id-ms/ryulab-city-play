// ============================================================================
// SISTEM KOLISI 3D (KARAKTER, BANGUNAN, DINDING, ATAP, PINTU, DAN OBJEK)
// Mengatur agar karakter tidak menembus dinding/bangunan/objek/karakter lain,
// dapat mendarat di atas objek, terbentur atap saat lompat, terdorong keluar
// bila terjepit, serta menyediakan visualisasi Preview Kolisi 3D.
// ============================================================================

const ATURAN_KOLISI = {
  aktif: true,
  radiusKarakter: typeof ATURAN_PROPORSI !== 'undefined' ? ATURAN_PROPORSI.radiusMeshDasar : 0.56,
  tinggiKarakter: typeof ATURAN_PROPORSI !== 'undefined' ? ATURAN_PROPORSI.tinggiMeshDasar : 2.64,
  toleransiNaik: 0.06,     // toleransi sangat kecil agar sisi samping objek tidak ditembus saat lompat
  toleransiNaikLantai: 0.28, // trotoar, pondasi, jalan aspal (0.20-0.26m) & tangga rendah tetap nyaman dinaiki
  toleransiPijak: 0.14,    // jarak snap mendarat di atas permukaan objek
  tinggiDefault2D: 20,     // tinggi asumsi untuk RINTANGAN 2D yang belum punya kotak 3D khusus
  batasPeta: 388           // batas tepi dunia peta besar agar karakter tidak keluar peta
};

const BAGIAN_HUMANOID_DEFAULT = {
  pinggul: { w: 0.50, h: 0.24, d: 0.32 },
  badan: { w: 0.62, h: 0.68, d: 0.44 },
  ransel: { w: 0.48, h: 0.56, d: 0.34 },
  kepala: { w: 0.94, h: 0.86, d: 0.90 },
  lenganAtas: { w: 0.22, h: 0.38, d: 0.22 },
  lenganBawah: { w: 0.20, h: 0.46, d: 0.20 },
  paha: { w: 0.25, h: 0.46, d: 0.25 },
  betis: { w: 0.21, h: 0.42, d: 0.21 },
  sepatu: { w: 0.22, h: 0.16, d: 0.35 }
};

function _eulerXYZMat(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  return [
    cy * cz, -cy * sz, sy,
    cx * sz + sx * sy * cz, cx * cz - sx * sy * sz, -sx * cy,
    sx * sz - cx * sy * cz, sx * cz + cx * sy * sz, cx * cy
  ];
}

function _mulMat3(a, b) {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
    a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
    a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
    a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
    a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
    a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
    a[6] * b[2] + a[7] * b[5] + a[8] * b[8]
  ];
}

function _transformTitik(pos, rotM, lx, ly, lz) {
  return [
    pos[0] + rotM[0] * lx + rotM[1] * ly + rotM[2] * lz,
    pos[1] + rotM[3] * lx + rotM[4] * ly + rotM[5] * lz,
    pos[2] + rotM[6] * lx + rotM[7] * ly + rotM[8] * lz
  ];
}

function _langkahSendi(parentFrame, ox, oy, oz, rotObj, skala, defRx = 0, defRy = 0, defRz = 0) {
  const pos = _transformTitik(parentFrame.pos, parentFrame.rotM, ox * skala, oy * skala, oz * skala);
  const rx = rotObj && Number.isFinite(rotObj.x) ? rotObj.x : defRx;
  const ry = rotObj && Number.isFinite(rotObj.y) ? rotObj.y : defRy;
  const rz = rotObj && Number.isFinite(rotObj.z) ? rotObj.z : defRz;
  return { pos, rotM: _mulMat3(parentFrame.rotM, _eulerXYZMat(rx, ry, rz)) };
}

// Hitung 14 kotak kolisi 3D bagian tubuh humanoid terartikulasi (13 jika tanpa ransel)
// menggunakan kinematika maju penuh agar mengikuti persis gerak sendi pinggul, badan,
// leher/kepala, bahu/siku, & paha/lutut/sepatu selama diam, berjalan, berlari, melambai, & melompat.
function hitungKotakHumanoid(x, yKaki, z, skala = 1, rotY = 0, sendi = null, punyaRansel = true) {
  const def = (typeof ATURAN_PROPORSI !== 'undefined' && ATURAN_PROPORSI.bagianHumanoid)
    ? ATURAN_PROPORSI.bagianHumanoid
    : BAGIAN_HUMANOID_DEFAULT;
  const akarFrame = { pos: [x, yKaki, z], rotM: _eulerXYZMat(0, rotY, 0) };

  const jPinggul = sendi && sendi.pinggul;
  const pinggulY = jPinggul && jPinggul.position && Number.isFinite(jPinggul.position.y) ? jPinggul.position.y : 1.0;
  const pinggul = _langkahSendi(akarFrame, 0, pinggulY, 0, jPinggul && jPinggul.rotation, skala);
  const badan = _langkahSendi(pinggul, 0, 0.08, 0, sendi && sendi.badan && sendi.badan.rotation, skala);
  const leher = _langkahSendi(badan, 0, 0.72, 0, sendi && sendi.leher && sendi.leher.rotation, skala);
  const kepala = _langkahSendi(leher, 0, 0.44, 0, sendi && sendi.kepala && sendi.kepala.rotation, skala);

  const hasil = [];
  const tambahSegmen = (nama, kelompok, frame, lx, ly, lz, ukuran) => {
    const dim = ukuran || BAGIAN_HUMANOID_DEFAULT[nama];
    const lw = dim.w * skala;
    const lh = dim.h * skala;
    const ld = dim.d * skala;
    const pusat = _transformTitik(frame.pos, frame.rotM, lx * skala, ly * skala, lz * skala);
    const m = frame.rotM;
    const wRot = Math.abs(m[0]) * lw + Math.abs(m[1]) * lh + Math.abs(m[2]) * ld;
    const hRot = Math.abs(m[3]) * lw + Math.abs(m[4]) * lh + Math.abs(m[5]) * ld;
    const dRot = Math.abs(m[6]) * lw + Math.abs(m[7]) * lh + Math.abs(m[8]) * ld;
    hasil.push({
      nama,
      kelompok,
      cx: pusat[0],
      cy: pusat[1],
      cz: pusat[2],
      lw,
      lh,
      ld,
      rotM: m,
      x: pusat[0],
      z: pusat[2],
      yMin: pusat[1] - hRot * 0.5,
      yMax: pusat[1] + hRot * 0.5,
      w: wRot,
      d: dRot
    });
  };

  tambahSegmen('pinggul', 'badan', pinggul, 0, 0, 0, def.pinggul);
  tambahSegmen('badan', 'badan', badan, 0, 0.36, 0, def.badan);
  if (punyaRansel !== false) {
    tambahSegmen('ransel', 'badan', badan, 0, 0.36, -0.35, def.ransel);
  }
  tambahSegmen('kepala', 'kepala', kepala, 0, 0.02, 0, def.kepala);

  for (const [labelSisi, kunciSendi, sisi] of [['Kiri', 'lenganKiri', 1], ['Kanan', 'lenganKanan', -1]]) {
    const ls = sendi && sendi[kunciSendi];
    const bahu = _langkahSendi(badan, sisi * 0.40, 0.60, 0, ls && ls.bahu && ls.bahu.rotation, skala, 0, 0, sisi * 0.12);
    const siku = _langkahSendi(bahu, 0, -0.34, 0, ls && ls.siku && ls.siku.rotation, skala);
    tambahSegmen('lenganAtas' + labelSisi, 'lengan', bahu, 0, -0.17, 0, def.lenganAtas);
    tambahSegmen('lenganBawah' + labelSisi, 'lengan', siku, 0, -0.21, 0, def.lenganBawah);
  }

  for (const [labelSisi, kunciSendi, sisi] of [['Kiri', 'kakiKiri', 1], ['Kanan', 'kakiKanan', -1]]) {
    const ks = sendi && sendi[kunciSendi];
    const paha = _langkahSendi(pinggul, sisi * 0.14, -0.05, 0, ks && ks.paha && ks.paha.rotation, skala);
    const lutut = _langkahSendi(paha, 0, -0.44, 0, ks && ks.lutut && ks.lutut.rotation, skala);
    tambahSegmen('paha' + labelSisi, 'kaki', paha, 0, -0.22, 0, def.paha);
    tambahSegmen('betis' + labelSisi, 'kaki', lutut, 0, -0.20, 0, def.betis);
    tambahSegmen('sepatu' + labelSisi, 'kaki', lutut, 0, -0.445, 0.06, def.sepatu);
  }

  return hasil;
}

// Daftar kotak kolisi 3D: { x, yMin, yMax, z, w, h, d, aktif }
const RINTANGAN_3D = [];

// Spatial Hash Grid 2D (ukuran sel 16m) untuk mempercepat query kolisi 2.100+ kotak O(2162) -> O(~12)!
const UKURAN_SEL_KOLISI = 16;
const _gridStatisKolisi = new Map();
const _boxDinamisKolisi = [];
let _jumlahTerindeksKolisi = 0;
let _stempelQueryKolisi = 0;

function _kunciSelKolisi(gx, gz) {
  return ((gx + 2048) << 12) | (gz + 2048);
}

function _adalahBoxTergolongDinamisGrid(b) {
  return Boolean(b && (b.dinamis || b.kendaraan || b.dapatDigeser || b.objekMesh));
}

function _daftarkanBoxKeGrid(b) {
  if (!b) return;
  if (_adalahBoxTergolongDinamisGrid(b)) {
    if (!b._diDaftarDinamis) {
      b._diDaftarDinamis = true;
      _boxDinamisKolisi.push(b);
    }
    return;
  }
  const hw = (Number(b.w) || 1) * 0.5 + 0.5;
  const hd = (Number(b.d) || 1) * 0.5 + 0.5;
  const x0 = Math.floor(((Number(b.x) || 0) - hw) / UKURAN_SEL_KOLISI);
  const x1 = Math.floor(((Number(b.x) || 0) + hw) / UKURAN_SEL_KOLISI);
  const z0 = Math.floor(((Number(b.z) || 0) - hd) / UKURAN_SEL_KOLISI);
  const z1 = Math.floor(((Number(b.z) || 0) + hd) / UKURAN_SEL_KOLISI);
  for (let gx = x0; gx <= x1; gx++) {
    for (let gz = z0; gz <= z1; gz++) {
      const k = _kunciSelKolisi(gx, gz);
      let sel = _gridStatisKolisi.get(k);
      if (!sel) {
        sel = [];
        _gridStatisKolisi.set(k, sel);
      }
      sel.push(b);
    }
  }
}

function _tandaiBoxDinamisGrid(b) {
  if (!b) return;
  b.dinamis = true;
  if (!b._diDaftarDinamis) {
    b._diDaftarDinamis = true;
    _boxDinamisKolisi.push(b);
  }
}

function _sinkronGridKolisi3D() {
  const n = RINTANGAN_3D.length;
  if (n === _jumlahTerindeksKolisi) return;
  if (n < _jumlahTerindeksKolisi) {
    _gridStatisKolisi.clear();
    _boxDinamisKolisi.length = 0;
    for (let i = 0; i < n; i++) {
      if (RINTANGAN_3D[i]) RINTANGAN_3D[i]._diDaftarDinamis = false;
    }
    _jumlahTerindeksKolisi = 0;
  }
  for (let i = _jumlahTerindeksKolisi; i < n; i++) {
    _daftarkanBoxKeGrid(RINTANGAN_3D[i]);
  }
  _jumlahTerindeksKolisi = n;
}

function ambilStatistikGridKolisi() {
  _sinkronGridKolisi3D();
  return {
    ukuranSel: UKURAN_SEL_KOLISI,
    jumlahSel: _gridStatisKolisi.size,
    jumlahStatis: Math.max(0, RINTANGAN_3D.length - _boxDinamisKolisi.length),
    jumlahDinamis: _boxDinamisKolisi.length,
    totalBox: RINTANGAN_3D.length
  };
}

function tambahKolisi3D(x, yMin, z, w, h, d, opsi = {}) {
  const entri = {
    x,
    yMin,
    yMax: yMin + h,
    z,
    w,
    h,
    d,
    rotY: Number.isFinite(opsi.rotY) ? opsi.rotY : 0,
    kemiringan: !!opsi.kemiringan,
    dinamis: !!opsi.dinamis,
    aktif: opsi.aktif !== false,
    kategori: opsi.kategori || (h < 3.8 && yMin < 2 ? 'objek' : 'bangunan')
  };
  RINTANGAN_3D.push(entri);
  if (_jumlahTerindeksKolisi === RINTANGAN_3D.length - 1) {
    _daftarkanBoxKeGrid(entri);
    _jumlahTerindeksKolisi = RINTANGAN_3D.length;
  }
  return entri;
}

function _numKolisi(v, def = 0) {
  return typeof v === 'number' && Number.isFinite(v) ? v : def;
}

function _transformDuniaKarakter(obj) {
  if (!obj || typeof obj === 'function' || !obj.position) return null;
  let x = _numKolisi(obj.position.x, 0);
  let y = _numKolisi(obj.position.y, 0);
  let z = _numKolisi(obj.position.z, 0);
  let rotY = _numKolisi(obj.rotation && obj.rotation.y, 0);
  let sk = _numKolisi(obj.scale && obj.scale.y, 1);
  let cur = obj.parent;
  const sudah = new Set([obj]);
  let batas = 0;
  while (cur && typeof cur !== 'function' && !sudah.has(cur) && batas++ < 16) {
    sudah.add(cur);
    const psk = _numKolisi(cur.scale && cur.scale.y, 1);
    const pry = _numKolisi(cur.rotation && cur.rotation.y, 0);
    const c = Math.cos(pry), s = Math.sin(pry);
    const nx = (x * c + z * s) * psk + _numKolisi(cur.position && cur.position.x, 0);
    const ny = y * psk + _numKolisi(cur.position && cur.position.y, 0);
    const nz = (-x * s + z * c) * psk + _numKolisi(cur.position && cur.position.z, 0);
    x = nx; y = ny; z = nz;
    rotY += pry;
    sk *= psk;
    cur = cur.parent;
  }
  return { x, y, z, rotY, sk };
}

function _kumpulkanKarakterUnik(karakterAtauDaftar, aktor) {
  const hasil = [];
  const sudah = new Set();
  const tambah = (item) => {
    const m = item && (item.mesh || item);
    if (!m || !m.position || sudah.has(m)) return;
    sudah.add(m);
    hasil.push(m);
  };
  if (Array.isArray(karakterAtauDaftar)) {
    for (let i = 0; i < karakterAtauDaftar.length; i++) tambah(karakterAtauDaftar[i]);
  } else if (karakterAtauDaftar) {
    tambah(karakterAtauDaftar);
  }
  if (Array.isArray(aktor)) {
    for (let i = 0; i < aktor.length; i++) tambah(aktor[i]);
  }
  return hasil;
}

function kumpulkanKotak3D(konteks = {}) {
  const daftar = [];
  const adaBatas = typeof konteks._pusatX === 'number' && typeof konteks._pusatZ === 'number' && typeof konteks._radiusCari === 'number';
  const cx = adaBatas ? konteks._pusatX : 0;
  const cz = adaBatas ? konteks._pusatZ : 0;
  const rad = adaBatas ? konteks._radiusCari : Infinity;

  // 1. Kotak 3D eksplisit (dinding, atap, kanopi, meja, rak, showcase, komputer, kendaraan, NPC)
  // Gunakan Spatial Hash Grid O(~12) bila query terbatas pada radius lokal sekitar aktor/mobil!
  if (adaBatas && !konteks.rintangan3D) {
    _sinkronGridKolisi3D();
    _stempelQueryKolisi = (_stempelQueryKolisi + 1) | 0;
    if (_stempelQueryKolisi === 0) _stempelQueryKolisi = 1;
    const tag = _stempelQueryKolisi;
    const x0 = Math.floor((cx - rad) / UKURAN_SEL_KOLISI);
    const x1 = Math.floor((cx + rad) / UKURAN_SEL_KOLISI);
    const z0 = Math.floor((cz - rad) / UKURAN_SEL_KOLISI);
    const z1 = Math.floor((cz + rad) / UKURAN_SEL_KOLISI);
    for (let gx = x0; gx <= x1; gx++) {
      for (let gz = z0; gz <= z1; gz++) {
        const sel = _gridStatisKolisi.get(_kunciSelKolisi(gx, gz));
        if (!sel) continue;
        for (let i = 0; i < sel.length; i++) {
          const b = sel[i];
          if (b._qTag === tag) continue;
          b._qTag = tag;
          if (b.aktif === false) continue;
          if (konteks.abaikanKendaraan && b.kendaraan === konteks.abaikanKendaraan) continue;
          if (Math.abs(b.x - cx) > rad + b.w * 0.5 || Math.abs(b.z - cz) > rad + b.d * 0.5) continue;
          daftar.push(b);
        }
      }
    }
    for (let i = 0; i < _boxDinamisKolisi.length; i++) {
      const b = _boxDinamisKolisi[i];
      if (!b || b._qTag === tag) continue;
      b._qTag = tag;
      if (b.aktif === false) continue;
      if (konteks.abaikanKendaraan && b.kendaraan === konteks.abaikanKendaraan) continue;
      if (Math.abs(b.x - cx) > rad + b.w * 0.5 + 1.5 || Math.abs(b.z - cz) > rad + b.d * 0.5 + 1.5) continue;
      daftar.push(b);
    }
  } else {
    const sumber3D = konteks.rintangan3D || RINTANGAN_3D;
    for (let i = 0; i < sumber3D.length; i++) {
      const b = sumber3D[i];
      if (b.aktif === false) continue;
      if (konteks.abaikanKendaraan && b.kendaraan === konteks.abaikanKendaraan) continue;
      if (adaBatas && (Math.abs(b.x - cx) > rad + b.w * 0.5 || Math.abs(b.z - cz) > rad + b.d * 0.5)) continue;
      daftar.push(b);
    }
  }

  // 2. Pintu dinamis (hanya aktif saat tertutup)
  const sumberPintu = konteks.rintanganPintu || (typeof RINTANGAN_PINTU !== 'undefined' ? RINTANGAN_PINTU : null);
  if (sumberPintu) {
    for (let i = 0; i < sumberPintu.length; i++) {
      const p = sumberPintu[i];
      if (!p.aktif) continue;
      if (adaBatas && (Math.abs(p.x - cx) > rad + p.w * 0.5 || Math.abs(p.z - cz) > rad + p.d * 0.5)) continue;
      daftar.push({ x: p.x, yMin: -2, yMax: p.yMax ?? 4.9, z: p.z, w: p.w, d: p.d, kategori: 'pintu' });
    }
  }

  // 3. Rintangan 2D bangunan lain yang belum memiliki kotak 3D khusus
  const sumber2D = konteks.rintangan2D || (typeof RINTANGAN !== 'undefined' ? RINTANGAN : null);
  if (sumber2D && !konteks.abaikan2D) {
    const t2d = konteks.tinggi2D ?? ATURAN_KOLISI.tinggiDefault2D;
    for (let i = 0; i < sumber2D.length; i++) {
      const r = sumber2D[i];
      if (r[4] && r[4].punya3D) continue;
      if (adaBatas && (Math.abs(r[0] - cx) > rad + r[2] * 0.5 || Math.abs(r[1] - cz) > rad + r[3] * 0.5)) continue;
      daftar.push({ x: r[0], yMin: -2, yMax: t2d, z: r[1], w: r[2], d: r[3], kategori: 'bangunan' });
    }
  }

  // 4. Karakter/aktor tambahan: pre-culling jarak XZ SEBELUM hitungKotakHumanoid (hemat 98% kalkulasi kinematika!)
  if (konteks.aktor) {
    const radAktor = rad + 1.8;
    for (let i = 0; i < konteks.aktor.length; i++) {
      const a = konteks.aktor[i];
      if (!a || a === konteks.abaikanAktor) continue;
      const meshA = a.mesh || a;
      if (!meshA || meshA === konteks.abaikanAktor) continue;
      const tr = _transformDuniaKarakter(meshA);
      if (!tr) continue;
      if (adaBatas && (Math.abs(tr.x - cx) > radAktor || Math.abs(tr.z - cz) > radAktor)) continue;
      const ud = meshA.userData || a.userData || {};
      const bagianA = hitungKotakHumanoid(tr.x, tr.y, tr.z, tr.sk, tr.rotY, ud.sendi, ud.punyaRansel !== false);
      for (let j = 0; j < bagianA.length; j++) {
        const bp = bagianA[j];
        daftar.push({
          x: bp.x,
          yMin: bp.yMin,
          yMax: bp.yMax,
          z: bp.z,
          w: bp.w,
          d: bp.d,
          namaBagian: bp.nama,
          kategori: 'karakter'
        });
      }
    }
  }

  return daftar;
}

function _ambilDimensiOBB(b) {
  const kd = b && b.kendaraan && b.kendaraan.userData && b.kendaraan.userData.kendaraan;
  if (kd) {
    return {
      w: kd.lebar || b.wAsli || b.w || 1.96,
      d: kd.panjang || b.dAsli || b.d || 4.30,
      rotY: _numKolisi(b.kendaraan.rotation && b.kendaraan.rotation.y, b.rotY || 0)
    };
  }
  return {
    w: b.wAsli || b.w || 1,
    d: b.dAsli || b.d || 1,
    rotY: _numKolisi(b.rotY, 0)
  };
}

// Uji tumpang-tindih OBB 2D sejati (Separating Axis Theorem) & kembalikan vektor dorong minimum (nx, nz mengarah dari B ke A)
function ujiOBB2D(ax, az, aw, ad, aRot = 0, bx = 0, bz = 0, bw = 1, bd = 1, bRot = 0) {
  const ca = Math.cos(aRot), sa = Math.sin(aRot);
  const cb = Math.cos(bRot), sb = Math.sin(bRot);
  const aUx = [ca, -sa], aUz = [sa, ca];
  const bUx = [cb, -sb], bUz = [sb, cb];
  const dx = ax - bx, dz = az - bz;
  const ahw = aw * 0.5, ahd = ad * 0.5;
  const bhw = bw * 0.5, bhd = bd * 0.5;

  const sumbu = [aUx, aUz, bUx, bUz];
  let minOverlap = Infinity;
  let bestNx = 0, bestNz = 0;

  for (let i = 0; i < 4; i++) {
    const ux = sumbu[i][0], uz = sumbu[i][1];
    const rA = Math.abs(aUx[0] * ux + aUx[1] * uz) * ahw + Math.abs(aUz[0] * ux + aUz[1] * uz) * ahd;
    const rB = Math.abs(bUx[0] * ux + bUx[1] * uz) * bhw + Math.abs(bUz[0] * ux + bUz[1] * uz) * bhd;
    const proyeksi = dx * ux + dz * uz;
    const overlap = (rA + rB) - Math.abs(proyeksi);
    if (overlap <= 0) return { tumpang: false, kedalaman: 0, nx: 0, nz: 0 };
    if (overlap < minOverlap) {
      minOverlap = overlap;
      const tanda = proyeksi >= 0 ? 1 : -1;
      bestNx = ux * tanda;
      bestNz = uz * tanda;
    }
  }
  return { tumpang: true, kedalaman: minOverlap, nx: bestNx, nz: bestNz };
}

function tumpangKotakXZ(a, b) {
  if (b.rotY || a.rotY) {
    const db = _ambilDimensiOBB(b);
    return ujiOBB2D(a.x, a.z, a.w, a.d, a.rotY || 0, b.x, b.z, db.w, db.d, db.rotY).tumpang;
  }
  return Math.abs(a.x - b.x) < (a.w + b.w) * 0.5 && Math.abs(a.z - b.z) < (a.d + b.d) * 0.5;
}

// Cek apakah salah satu bagian tubuh humanoid (kaki, tangan, badan, kepala) terhalang secara horizontal
function terhalangHorizontalHumanoid(bagian, kotak) {
  for (let p = 0; p < bagian.length; p++) {
    const bp = bagian[p];
    const isKaki = bp.kelompok === 'kaki';
    for (let i = 0; i < kotak.length; i++) {
      const b = kotak[i];
      if (b.kategori === 'jalan') continue;
      const tolNaik = isKaki && b.kategori === 'lantai' ? ATURAN_KOLISI.toleransiNaikLantai : ATURAN_KOLISI.toleransiNaik;
      const yBawah = bp.yMin + (isKaki ? tolNaik : 0.02);
      const yAtas = bp.yMax - 0.02;
      if (yAtas <= b.yMin || yBawah >= b.yMax) continue;
      if (tumpangKotakXZ(bp, b)) return true;
    }
  }
  return false;
}

// Dorong seluruh karakter keluar jika salah satu bagian (tangan, kaki, kepala, badan) bertumpukan dengan benda solid
function dorongKeluarKolisi3D(x, yKaki, z, skalaOrR, tinggiOrKotak, kotakOrRot, rotYMungkin = 0, sendiMungkin = null, punyaRansel = true) {
  // Mendukung pemanggilan lama (x, yKaki, z, r, tinggi, kotak) & pemanggilan baru berbasis humanoid
  const modeLama = Array.isArray(kotakOrRot) && typeof tinggiOrKotak === 'number';
  const kotak = modeLama ? kotakOrRot : tinggiOrKotak;
  const skala = modeLama ? (tinggiOrKotak / (ATURAN_KOLISI.tinggiKarakter || 2.64)) : (skalaOrR || 1);
  const rotY = modeLama ? 0 : (rotYMungkin || 0);
  const sendi = modeLama ? null : sendiMungkin;
  const pakaiRansel = modeLama ? true : (punyaRansel !== false);

  let fx = x, fz = z;
  for (let pass = 0; pass < 2; pass++) {
    const bagian = hitungKotakHumanoid(fx, yKaki, fz, skala, rotY, sendi, pakaiRansel);
    let dorongX = 0, dorongZ = 0;
    for (let p = 0; p < bagian.length; p++) {
      const bp = bagian[p];
      const isKaki = bp.kelompok === 'kaki';
      for (let i = 0; i < kotak.length; i++) {
        const b = kotak[i];
        if (b.kategori === 'lantai' || b.kategori === 'jalan') continue;
        const yBawah = bp.yMin + (isKaki ? ATURAN_KOLISI.toleransiNaik : 0.02);
        const yAtas = bp.yMax - 0.02;
        if (yAtas <= b.yMin || yBawah >= b.yMax) continue;
        const dx = bp.x - b.x, dz = bp.z - b.z;
        const batasX = (bp.w + b.w) * 0.5, batasZ = (bp.d + b.d) * 0.5;
        if (Math.abs(dx) < batasX && Math.abs(dz) < batasZ) {
          const sisaX = batasX - Math.abs(dx) + 0.015;
          const sisaZ = batasZ - Math.abs(dz) + 0.015;
          if (sisaX < sisaZ) dorongX = Math.abs(sisaX) > Math.abs(dorongX) ? (dx >= 0 ? sisaX : -sisaX) : dorongX;
          else dorongZ = Math.abs(sisaZ) > Math.abs(dorongZ) ? (dz >= 0 ? sisaZ : -sisaZ) : dorongZ;
        }
      }
    }
    fx += dorongX;
    fz += dorongZ;
    if (dorongX === 0 && dorongZ === 0) break;
  }
  return { x: fx, z: fz };
}

// Cari pijakan tertinggi di bawah kedua sepatu humanoid (tanah/jalan + trotoar + atas meja/objek)
function hitungLantaiHumanoid(x, yKaki, z, skala, rotY, sendi, pijakanDasar, kotak, punyaRansel = true) {
  const dasar = typeof pijakanDasar === 'function' ? pijakanDasar(x, z) : 0;
  if (dasar === null || dasar === undefined) return null;
  let terbaik = dasar;
  const bagian = hitungKotakHumanoid(x, yKaki, z, skala, rotY, sendi, punyaRansel);
  const kaki = bagian.filter(bp => bp.nama === 'sepatuKiri' || bp.nama === 'sepatuKanan');
  for (let i = 0; i < kotak.length; i++) {
    const b = kotak[i];
    if (b.kategori === 'karakter' || b.kemiringan) continue;
    const isLantai = b.kategori === 'lantai' || b.kategori === 'jalan';
    const tolPijak = isLantai ? ATURAN_KOLISI.toleransiNaikLantai : ATURAN_KOLISI.toleransiPijak;
    if (yKaki + tolPijak < b.yMax) continue;
    for (let k = 0; k < kaki.length; k++) {
      const kf = { x: kaki[k].x, z: kaki[k].z, w: kaki[k].w * 0.85, d: kaki[k].d * 0.85 };
      if (tumpangKotakXZ(kf, b) && b.yMax > terbaik) {
        terbaik = b.yMax;
      }
    }
  }
  return terbaik;
}

// Cari batas langit-langit terendah tepat di atas badan, lengan terangkat, atau kepala
function hitungAtapHumanoid(x, yKaki, z, skala, rotY, sendi, kotak, punyaRansel = true) {
  let atap = Infinity;
  const bagian = hitungKotakHumanoid(x, yKaki, z, skala, rotY, sendi, punyaRansel);
  for (let p = 0; p < bagian.length; p++) {
    const bp = bagian[p];
    if (bp.kelompok === 'kaki' || bp.nama === 'pinggul') continue;
    const cek = { x: bp.x, z: bp.z, w: bp.w * 0.85, d: bp.d * 0.85 };
    for (let i = 0; i < kotak.length; i++) {
      const b = kotak[i];
      if (b.kategori === 'lantai' || b.kategori === 'jalan' || !tumpangKotakXZ(cek, b)) continue;
      if (b.yMin >= yKaki + ATURAN_KOLISI.toleransiPijak && b.yMin < atap) {
        atap = b.yMin;
      }
    }
  }
  return Number.isFinite(atap) ? atap : null;
}

// Selesaikan satu langkah gerak 3D berbasis kolisi penuh seluruh bagian tubuh humanoid
function gerakDenganKolisi3D({ x, y, z, nx, nz, skala = 1, pijakanDasar, konteks = {} }) {
  const skalaEfektif = skala || 1;
  const rotY = konteks.rotY || 0;
  const sendi = konteks.sendi || null;
  const punyaRansel = konteks.punyaRansel !== false;
  const bagianDasar = hitungKotakHumanoid(0, 0, 0, skalaEfektif, rotY, sendi, punyaRansel);
  const tinggi = bagianDasar.length
    ? bagianDasar.reduce((mx, p) => Math.max(mx, p.yMax), 0)
    : ATURAN_KOLISI.tinggiKarakter * skalaEfektif;

  if (konteks.batasPeta !== false && !konteks.abaikan2D) {
    nx = Math.max(-ATURAN_KOLISI.batasPeta, Math.min(ATURAN_KOLISI.batasPeta, nx));
    nz = Math.max(-ATURAN_KOLISI.batasPeta, Math.min(ATURAN_KOLISI.batasPeta, nz));
  }

  const cekDasarFisik = (tx, tz) => {
    if (typeof ambilTinggiDasarFisik === 'function') {
      return ambilTinggiDasarFisik(tx, tz, { ...konteks, pijakanDasar });
    }
    return typeof pijakanDasar === 'function' ? pijakanDasar(tx, tz) : 0;
  };

  if (!ATURAN_KOLISI.aktif || konteks.kolisiAktif === false) {
    const dasar = cekDasarFisik(nx, nz);
    const perm = typeof evaluasiPermukaanFisik === 'function' ? evaluasiPermukaanFisik(nx, nz, { ...konteks, pijakanDasar }) : null;
    return {
      x: dasar !== null && dasar !== undefined ? nx : x,
      z: dasar !== null && dasar !== undefined ? nz : z,
      lantaiY: dasar !== null && dasar !== undefined ? dasar : y,
      atapY: null,
      tinggiKarakter: tinggi,
      terbenturDinding: false,
      permukaan: perm
    };
  }

  const kotak = kumpulkanKotak3D({
    ...konteks,
    _pusatX: (x + nx) * 0.5,
    _pusatZ: (z + nz) * 0.5,
    _radiusCari: Math.hypot(nx - x, nz - z) * 0.5 + 3.4 * skalaEfektif
  });

  // Pastikan seluruh kaki, tangan, badan, & kepala tidak terjepit di dalam benda solid saat diam/memutar/melompat
  const awalAman = dorongKeluarKolisi3D(x, y, z, skalaEfektif, kotak, undefined, rotY, sendi, punyaRansel);
  const ax = awalAman.x, az = awalAman.z;

  let fx = nx, fz = nz;
  let terbenturDinding = false;

  const bisaBerenang = !!(konteks && konteks.bisaBerenang);
  const dasarAir = (typeof MUKA_AIR !== 'undefined' ? MUKA_AIR : -0.6) - 1.4;
  const cekPosisi = (tx, tz) => {
    const dasar = cekDasarFisik(tx, tz);
    if ((dasar === null || dasar === undefined) && !bisaBerenang) return false;
    const bag = hitungKotakHumanoid(tx, y, tz, skalaEfektif, rotY, sendi, punyaRansel);
    return !terhalangHorizontalHumanoid(bag, kotak);
  };

  if (!cekPosisi(fx, fz)) {
    terbenturDinding = true;
    if (cekPosisi(fx, az)) {
      fz = az;
    } else if (cekPosisi(ax, fz)) {
      fx = ax;
    } else {
      fx = ax;
      fz = az;
    }
  }

  const perm = typeof evaluasiPermukaanFisik === 'function' ? evaluasiPermukaanFisik(fx, fz, { ...konteks, pijakanDasar }) : null;
  const lantaiY = hitungLantaiHumanoid(
    fx, y, fz, skalaEfektif, rotY, sendi,
    (tx, tz) => {
      const d = cekDasarFisik(tx, tz);
      return (d === null || d === undefined) ? (bisaBerenang ? dasarAir : null) : d;
    },
    kotak, punyaRansel
  );
  const atapY = hitungAtapHumanoid(fx, y, fz, skalaEfektif, rotY, sendi, kotak, punyaRansel);

  return {
    x: fx,
    z: fz,
    lantaiY: lantaiY !== null ? lantaiY : y,
    atapY,
    tinggiKarakter: tinggi,
    terbenturDinding,
    permukaan: perm
  };
}

// Sinkronkan ukuran & posisi kotak kolisi kendaraan di RINTANGAN_3D saat mobil bergerak/berputar
function sinkronKotakKendaraan(mobil) {
  const b = mobil && mobil.userData && mobil.userData.kolisi;
  const kd = mobil && mobil.userData && mobil.userData.kendaraan;
  if (!b || !kd || !mobil.position) return null;
  const rotY = _numKolisi(mobil.rotation && mobil.rotation.y, 0);
  const wDasar = kd.lebar || 1.96;
  const pDasar = kd.panjang || 4.30;
  const tDasar = kd.tinggi || 1.54;
  const c = Math.abs(Math.cos(rotY));
  const s = Math.abs(Math.sin(rotY));
  b.x = _numKolisi(mobil.position.x, 0);
  b.z = _numKolisi(mobil.position.z, 0);
  b.yMin = _numKolisi(mobil.position.y, 0);
  b.yMax = b.yMin + tDasar;
  b.h = tDasar;
  b.wAsli = wDasar;
  b.dAsli = pDasar;
  b.w = wDasar * c + pDasar * s;
  b.d = wDasar * s + pDasar * c;
  b.rotY = rotY;
  _tandaiBoxDinamisGrid(b);
  return b;
}

// Sinkronkan ukuran & posisi kotak kolisi properti dinamis non-kendaraan yang dapat digeser
function sinkronKotakObjek(objek, kotak) {
  const b = kotak || (objek && objek.userData && objek.userData.kolisi);
  if (!b || !objek || !objek.position) return null;
  const rotY = _numKolisi(objek.rotation && objek.rotation.y, 0);
  const wDasar = b.wAsli || b.w || 0.85;
  const pDasar = b.dAsli || b.d || 0.85;
  const hDasar = Number.isFinite(b.h) ? b.h : (b.yMax - b.yMin);
  b.wAsli = wDasar;
  b.dAsli = pDasar;
  b.x = _numKolisi(objek.position.x, 0);
  b.z = _numKolisi(objek.position.z, 0);
  b.yMin = _numKolisi(objek.position.y, 0);
  b.yMax = b.yMin + hDasar;
  b.rotY = rotY;
  _tandaiBoxDinamisGrid(b);
  return b;
}

function _adalahBoxDinamis(b) {
  if (!b || b.terkunci) return false;
  if (b.kendaraan) {
    const kd = b.kendaraan.userData && b.kendaraan.userData.kendaraan;
    return !(kd && kd.tidakKendarai);
  }
  return !!(b.dapatDigeser && b.objekMesh);
}

// Selesaikan satu langkah gerak 3D kendaraan dengan OBB 2D, dorong & geser kendaraan/objek dinamis tanpa stuck, anti-tembus tebing, keselarasan 4 roda, & fisika masuk air
function gerakMobilDenganKolisi3D({ x, y, z, nx, nz, rotY = 0, lebar = 1.96, panjang = 4.30, tinggi = 1.54, lebarSumbu, panjangSumbu, kecepatan = 0, massa, pijakanDasar, konteks = {} }) {
  if (konteks.batasPeta !== false && !konteks.abaikan2D) {
    nx = Math.max(-ATURAN_KOLISI.batasPeta + 2, Math.min(ATURAN_KOLISI.batasPeta - 2, nx));
    nz = Math.max(-ATURAN_KOLISI.batasPeta + 2, Math.min(ATURAN_KOLISI.batasPeta - 2, nz));
  }

  const bacaMedan4Roda = (tx, tz, ryMedan = rotY, opts = {}) => {
    if (typeof hitungOrientasiMedan4Roda === 'function') {
      return hitungOrientasiMedan4Roda(tx, tz, ryMedan, {
        waktu: konteks.waktu || 0,
        lebarSumbu: opts.lebarSumbu || lebarSumbu || Math.max(0.36, lebar * 0.85),
        panjangSumbu: opts.panjangSumbu || panjangSumbu || Math.max(1.1, panjang * 0.62)
      }, { ...konteks, pijakanDasar });
    }
    const dasar = typeof pijakanDasar === 'function' ? pijakanDasar(tx, tz) : 0;
    if (dasar === null || dasar === undefined) return null;
    return { yTarget: dasar, pitchTarget: 0, rollTarget: 0, tinggiDasar: dasar, kedalaman: 0, diAir: false, mengapung: false, bedaTinggiTepi: 0 };
  };

  if (!ATURAN_KOLISI.aktif || konteks.kolisiAktif === false) {
    const orient = bacaMedan4Roda(nx, nz);
    return {
      x: orient ? nx : x,
      z: orient ? nz : z,
      lantaiY: orient ? orient.yTarget : y,
      pitchTarget: orient ? orient.pitchTarget : 0,
      rollTarget: orient ? orient.rollTarget : 0,
      diAir: orient ? orient.diAir : false,
      mengapung: orient ? orient.mengapung : false,
      kedalaman: orient ? orient.kedalaman : 0,
      terbentur: !orient,
      benturStatis: !orient,
      daftarTumbukan: []
    };
  }

  const batasUndakanTebing = (typeof ATURAN_PHYSICS !== 'undefined' && ATURAN_PHYSICS.kendaraan.batasUndakanTebing) || 1.35;
  const batasTanjakan = (typeof ATURAN_PHYSICS !== 'undefined' && ATURAN_PHYSICS.kendaraan.batasTanjakan) || 1.15;
  const orientAwal = bacaMedan4Roda(x, z);
  const kotak = kumpulkanKotak3D({
    ...konteks,
    _pusatX: (x + nx) * 0.5,
    _pusatZ: (z + nz) * 0.5,
    _radiusCari: Math.hypot(nx - x, nz - z) * 0.5 + Math.max(lebar, panjang) + 7.5
  });

  const cekPojokTebingCuram = (tx, tz, orient, ryCek = rotY, wCek = lebar, pCek = panjang, refX = x, refZ = z, orientRef = orientAwal) => {
    if (!orient) return true;
    const c = Math.cos(ryCek), s = Math.sin(ryCek);
    const hw = wCek * 0.48, hl = pCek * 0.48;
    const pDasar = (px, pz) => typeof ambilTinggiDasarFisik === 'function'
      ? ambilTinggiDasarFisik(px, pz, { ...konteks, pijakanDasar })
      : (typeof pijakanDasar === 'function' ? pijakanDasar(px, pz) : 0);
    for (const [lx, lz] of [[hw, hl], [-hw, hl], [hw, -hl], [-hw, -hl]]) {
      const wx = tx + lx * c + lz * s;
      const wz = tz - lx * s + lz * c;
      const hp = pDasar(wx, wz);
      if (hp === null || hp === undefined) return true;
      const naik = hp - orient.yTarget;
      if (naik > batasUndakanTebing) return true;
    }
    const yAwalRef = orientRef ? orientRef.tinggiDasar : y;
    const jarakLangkah = Math.hypot(tx - refX, tz - refZ);
    if (jarakLangkah > 0.02 && (orient.tinggiDasar - yAwalRef) / jarakLangkah > batasTanjakan && orient.tinggiDasar - yAwalRef > 0.45) {
      return true;
    }
    return false;
  };

  // Cek penghalang statis (bangunan, pohon, tiang, palang terkunci, batas peta, & tebing curam) berbasis OBB 2D sejati
  const infoHalanganStatis = (tx, tz, ryCek = rotY, wCek = lebar, pCek = panjang, tCek = tinggi, kecualikanBox = null, refX = x, refZ = z, orientRef = orientAwal) => {
    if (konteks.batasPeta !== false && !konteks.abaikan2D) {
      if (Math.abs(tx) > ATURAN_KOLISI.batasPeta - 2 || Math.abs(tz) > ATURAN_KOLISI.batasPeta - 2) {
        return { terhalang: true, nx: tx > 0 ? -1 : 1, nz: 0, box: null };
      }
    }
    const orient = bacaMedan4Roda(tx, tz, ryCek);
    if (!orient) return { terhalang: true, nx: Math.sign(x - tx) || 0, nz: Math.sign(z - tz) || 1, box: null };
    if (cekPojokTebingCuram(tx, tz, orient, ryCek, wCek, pCek, refX, refZ, orientRef)) {
      return { terhalang: true, nx: Math.sign(refX - tx) || 0, nz: Math.sign(refZ - tz) || 1, box: null };
    }
    const yBawah = orient.yTarget + 0.28;
    const yAtas = orient.yTarget + tCek - 0.05;
    for (let i = 0; i < kotak.length; i++) {
      const b = kotak[i];
      if (b === kecualikanBox || _adalahBoxDinamis(b)) continue;
      if (b.kategori === 'lantai' || b.kategori === 'jalan') continue;
      if (yAtas <= b.yMin || yBawah >= b.yMax) continue;
      const db = _ambilDimensiOBB(b);
      const res = ujiOBB2D(tx, tz, wCek, pCek, ryCek, b.x, b.z, db.w, db.d, db.rotY);
      if (res.tumpang) return { terhalang: true, nx: res.nx, nz: res.nz, kedalaman: res.kedalaman, box: b };
    }
    return { terhalang: false };
  };

  let fx = nx, fz = nz;
  let terbentur = false;
  let benturStatis = false;
  let normalStatisX = 0, normalStatisZ = 0;
  let boxStatis = null;

  const cekStatisAwal = infoHalanganStatis(fx, fz);
  if (cekStatisAwal.terhalang) {
    terbentur = true;
    benturStatis = true;
    normalStatisX = cekStatisAwal.nx || 0;
    normalStatisZ = cekStatisAwal.nz || 0;
    boxStatis = cekStatisAwal.box || null;
    if (!infoHalanganStatis(fx, z).terhalang) {
      fz = z;
    } else if (!infoHalanganStatis(x, fz).terhalang) {
      fx = x;
    } else {
      // Coba geser tangensial sepanjang bidang tumbukan agar tidak menempel mati pada sudut miring
      const txTang = -normalStatisZ, tzTang = normalStatisX;
      const dxGerak = nx - x, dzGerak = nz - z;
      const proj = dxGerak * txTang + dzGerak * tzTang;
      const sx = x + txTang * proj, sz = z + tzTang * proj;
      if (Math.hypot(txTang, tzTang) > 0.1 && !infoHalanganStatis(sx, sz).terhalang) {
        fx = sx; fz = sz;
      } else {
        fx = x; fz = z;
      }
    }
  }

  // Selesaikan tabrakan dengan kendaraan/objek dinamis: geser objek + kotak kolisinya tanpa membuat macet/stuck
  const daftarTumbukan = [];
  const vAx = Math.sin(rotY) * kecepatan;
  const vAz = Math.cos(rotY) * kecepatan;
  const mA = Number.isFinite(massa) ? massa : (typeof ambilMassaKendaraan === 'function' ? ambilMassaKendaraan(konteks.abaikanKendaraan) : 1350);

  if (konteks.dorongDinamis !== false) {
    const orientSaatIni = bacaMedan4Roda(fx, fz) || orientAwal || { yTarget: y };
    const yBawahA = orientSaatIni.yTarget + 0.18;
    const yAtasA = orientSaatIni.yTarget + tinggi;

    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < kotak.length; i++) {
        const b = kotak[i];
        if (!_adalahBoxDinamis(b)) continue;
        if (yAtasA <= b.yMin || yBawahA >= b.yMax) continue;
        const db = _ambilDimensiOBB(b);
        const obb = ujiOBB2D(fx, fz, lebar, panjang, rotY, b.x, b.z, db.w, db.d, db.rotY);
        if (!obb.tumpang) continue;

        terbentur = true;
        const objB = b.kendaraan || b.objekMesh;
        const kdB = objB && objB.userData && objB.userData.kendaraan;
        const mB = typeof ambilMassaKendaraan === 'function' ? ambilMassaKendaraan(objB) : (kdB ? 1350 : 45);
        const targetGeser = obb.kedalaman + 0.04;
        const dirBx = -obb.nx, dirBz = -obb.nz;
        let fracB = 0;

        if (objB && objB.position) {
          objB.userData = objB.userData || {};
          if (!objB.userData.dinamika) objB.userData.dinamika = { vx: 0, vz: 0, vRotY: 0, rotJatuh: 0, vRoll: 0 };
          const dinB = objB.userData.dinamika;
          const bRot = _numKolisi(objB.rotation && objB.rotation.y, b.rotY || 0);
          const bH = kdB ? (kdB.tinggi || 1.54) : (b.yMax - b.yMin);
          const orientB0 = bacaMedan4Roda(objB.position.x, objB.position.z, bRot, { lebarSumbu: db.w * 0.8, panjangSumbu: db.d * 0.6 });

          // Cari fraksi terbesar B dapat digeser tanpa menembus tembok/bangunan statis
          for (const fr of [1.0, 0.72, 0.45, 0.22]) {
            const bxBaru = objB.position.x + dirBx * targetGeser * fr;
            const bzBaru = objB.position.z + dirBz * targetGeser * fr;
            if (!infoHalanganStatis(bxBaru, bzBaru, bRot, db.w, db.d, bH, b, objB.position.x, objB.position.z, orientB0).terhalang) {
              fracB = fr;
              const orientB1 = bacaMedan4Roda(bxBaru, bzBaru, bRot, { lebarSumbu: db.w * 0.8, panjangSumbu: db.d * 0.6 });
              const yBBaru = orientB1 ? orientB1.yTarget : objB.position.y;
              objB.position.set(bxBaru, yBBaru, bzBaru);
              if (objB.rotation && orientB1 && kdB) {
                objB.rotation.x = orientB1.pitchTarget;
                objB.rotation.z = orientB1.rollTarget;
              }
              break;
            }
          }

          // Hitung transfer impuls kecepatan & torsi putar yang realistis
          const imp = typeof hitungImpulsTabrakanKendaraan === 'function'
            ? hitungImpulsTabrakanKendaraan({
                mA, vAx, vAz, mB, vBx: dinB.vx || 0, vBz: dinB.vz || 0,
                nx: obb.nx, nz: obb.nz, xA: fx, zA: fz, xB: objB.position.x, zB: objB.position.z
              })
            : { vBx: dirBx * Math.max(2.5, Math.abs(kecepatan) * 0.6), vBz: dirBz * Math.max(2.5, Math.abs(kecepatan) * 0.6), impulsYawB: 0, kekuatanBenturan: Math.abs(kecepatan) };

          if (fracB > 0) {
            dinB.vx = imp.vBx * fracB;
            dinB.vz = imp.vBz * fracB;
            dinB.vRotY = (dinB.vRotY || 0) + (imp.impulsYawB || 0) * fracB;
            if (kdB && typeof putarRodaMobil === 'function') {
              const distB = targetGeser * fracB;
              const arahMajuB = (dirBx * Math.sin(bRot) + dirBz * Math.cos(bRot)) >= 0 ? 1 : -1;
              putarRodaMobil(objB, distB * arahMajuB, 0, { kecepatan: Math.hypot(dinB.vx, dinB.vz), aktif: false });
            }
            if (kdB && (kdB.jenis === 'motor' || kdB.jenis === 'skuter') && imp.kekuatanBenturan >= 3.8 && !dinB.sedangJatuh) {
              dinB.sedangJatuh = true;
              dinB.arahRollJatuh = (imp.impulsYawB >= 0 ? 1 : -1);
            }
            if (kdB) sinkronKotakKendaraan(objB);
            else sinkronKotakObjek(objB, b);
          }

          daftarTumbukan.push({
            jenis: kdB ? 'kendaraan' : 'objek',
            target: objB,
            kotak: b,
            nx: obb.nx,
            nz: obb.nz,
            kedalaman: obb.kedalaman,
            tergeserB: targetGeser * fracB,
            kekuatan: imp.kekuatanBenturan,
            massaB: mB
          });
        }

        // Pastikan kendaraan A juga bebas dari tumpang-tindih (terutama bila B tertahan tembok)
        const sisaDorongA = targetGeser * (1 - fracB) + 0.015;
        if (sisaDorongA > 0) {
          const axBaru = fx + obb.nx * sisaDorongA;
          const azBaru = fz + obb.nz * sisaDorongA;
          if (!infoHalanganStatis(axBaru, azBaru).terhalang) {
            fx = axBaru;
            fz = azBaru;
          } else {
            // Dorong sepanjang komponen aman X atau Z agar kendaraan pengemudi tetap bebas keluar tanpa stuck
            if (!infoHalanganStatis(axBaru, fz).terhalang) fx = axBaru;
            else if (!infoHalanganStatis(fx, azBaru).terhalang) fz = azBaru;
          }
        }
      }
    }
  }

  const orientAkhir = bacaMedan4Roda(fx, fz);
  return {
    x: fx,
    z: fz,
    lantaiY: orientAkhir ? orientAkhir.yTarget : y,
    pitchTarget: orientAkhir ? orientAkhir.pitchTarget : 0,
    rollTarget: orientAkhir ? orientAkhir.rollTarget : 0,
    diAir: orientAkhir ? orientAkhir.diAir : false,
    mengapung: orientAkhir ? orientAkhir.mengapung : false,
    kedalaman: orientAkhir ? orientAkhir.kedalaman : 0,
    terbentur,
    benturStatis,
    normalStatisX,
    normalStatisZ,
    boxStatis,
    daftarTumbukan
  };
}

// Perbarui simulasi fisika kendaraan/properti dinamis di dunia (terdorong tabrakan berantai & motor terjatuh)
function perbaruiSemuaKendaraanDinamis(dt, daftarKendaraan = [], konteks = {}) {
  const langkah = Math.max(0.001, Math.min(0.05, dt || 0.016));
  const T = typeof ATURAN_PHYSICS !== 'undefined' ? ATURAN_PHYSICS.tumbukan : { gesekanKendaraanTerdorong: 11.5, gesekanMotorJatuh: 6.4 };
  const daftarAktif = [];
  const pijakanDasar = konteks.pijakanDasar || konteks.pijakan;

  const prosesObjek = (obj, isKendaraan) => {
    if (!obj || !obj.position || obj === konteks.abaikanKendaraan) return;
    const din = obj.userData && obj.userData.dinamika;
    if (!din) return;
    const kd = isKendaraan && obj.userData ? obj.userData.kendaraan : null;
    const speed = Math.hypot(din.vx || 0, din.vz || 0);
    const rotSpeed = Math.abs(din.vRotY || 0);
    const perluRoll = kd && din.sedangJatuh && Math.abs((kd.rollJatuh || 0) - (din.arahRollJatuh || 1) * 1.32) > 0.01;
    const perluPulih = kd && !din.sedangJatuh && Math.abs(kd.rollJatuh || 0) > 0.005;

    if (speed < 0.04 && rotSpeed < 0.02 && !perluRoll && !perluPulih) {
      din.vx = 0; din.vz = 0; din.vRotY = 0;
      if (perluPulih && kd) { kd.rollJatuh = 0; }
      return;
    }

    const x0 = obj.position.x, y0 = obj.position.y, z0 = obj.position.z;
    const ry0 = _numKolisi(obj.rotation && obj.rotation.y, 0);
    const ryBaru = ry0 + (din.vRotY || 0) * langkah;
    if (obj.rotation) obj.rotation.y = ryBaru;

    const nx = x0 + (din.vx || 0) * langkah;
    const nz = z0 + (din.vz || 0) * langkah;

    const kol = obj.userData.kolisi;
    const wObj = kd ? (kd.lebar || 1.96) : (kol && (kol.wAsli || kol.w) || 0.85);
    const pObj = kd ? (kd.panjang || 4.30) : (kol && (kol.dAsli || kol.d) || 0.85);
    const hObj = kd ? (kd.tinggi || 1.54) : (kol ? (kol.yMax - kol.yMin) : 1.5);

    const res = gerakMobilDenganKolisi3D({
      x: x0, y: y0, z: z0, nx, nz, rotY: ryBaru,
      lebar: wObj, panjang: pObj, tinggi: hObj,
      lebarSumbu: kd && kd.lebarSumbu,
      panjangSumbu: kd && kd.panjangSumbu,
      kecepatan: speed,
      massa: typeof ambilMassaKendaraan === 'function' ? ambilMassaKendaraan(obj) : 1350,
      pijakanDasar,
      konteks: { ...konteks, abaikanKendaraan: obj }
    });

    obj.position.set(res.x, res.lantaiY, res.z);
    if (res.benturStatis) {
      const pantul = 0.25;
      if (res.x === x0) din.vx = -(din.vx || 0) * pantul;
      if (res.z === z0) din.vz = -(din.vz || 0) * pantul;
      din.vRotY = (din.vRotY || 0) * 0.4;
    }

    if (kd) {
      if (obj.rotation) {
        obj.rotation.x += ((res.pitchTarget || 0) - (obj.rotation.x || 0)) * Math.min(1, 12 * langkah);
        obj.rotation.z += ((res.rollTarget || 0) - (obj.rotation.z || 0)) * Math.min(1, 12 * langkah);
      }
      if (din.sedangJatuh) {
        const targetRoll = (din.arahRollJatuh || 1) * 1.32;
        kd.rollJatuh = (kd.rollJatuh || 0) + (targetRoll - (kd.rollJatuh || 0)) * Math.min(1, 10.5 * langkah);
      } else if (kd.rollJatuh) {
        kd.rollJatuh *= Math.max(0, 1 - 12 * langkah);
      }
      const dist = Math.hypot(res.x - x0, res.z - z0);
      const arahSpin = ((res.x - x0) * Math.sin(ryBaru) + (res.z - z0) * Math.cos(ryBaru)) >= 0 ? 1 : -1;
      if (typeof putarRodaMobil === 'function') {
        putarRodaMobil(obj, dist * arahSpin, kd.sudutStir || 0, {
          kecepatan: speed,
          aktif: false,
          rollJatuh: kd.rollJatuh || 0,
          sudutWheelie: 0
        });
      }
      sinkronKotakKendaraan(obj);
    } else {
      sinkronKotakObjek(obj, kol);
    }

    const gesek = (din.sedangJatuh ? T.gesekanMotorJatuh : T.gesekanKendaraanTerdorong) * (res.diAir ? 1.45 : 1.0);
    if (speed <= gesek * langkah) {
      din.vx = 0; din.vz = 0;
    } else {
      const rasio = (speed - gesek * langkah) / speed;
      din.vx *= rasio;
      din.vz *= rasio;
    }
    din.vRotY = Math.abs(din.vRotY || 0) <= 6 * langkah ? 0 : din.vRotY * Math.max(0, 1 - 5.5 * langkah);

    if (speed > 0.25) {
      daftarAktif.push({
        kendaraan: obj,
        kecepatan: speed,
        sedangJatuh: !!din.sedangJatuh,
        benturan: res.benturStatis || (res.daftarTumbukan && res.daftarTumbukan.length > 0),
        diAir: !!res.diAir
      });
    }
  };

  if (Array.isArray(daftarKendaraan)) {
    for (let i = 0; i < daftarKendaraan.length; i++) prosesObjek(daftarKendaraan[i], true);
  }
  if (Array.isArray(RINTANGAN_3D)) {
    for (let i = 0; i < RINTANGAN_3D.length; i++) {
      const b = RINTANGAN_3D[i];
      if (b.dapatDigeser && b.objekMesh) prosesObjek(b.objekMesh, false);
    }
  }
  return daftarAktif;
}

// ============================================================================
// VISUALISASI PREVIEW KOLISI 3D (WIREFRAME & KOTAK PEMBATAS)
// ============================================================================

function buatPreviewKolisi(THREE) {
  const grup = new THREE.Group();
  grup.visible = false;

  const grupStatis = new THREE.Group();
  const grupPintu = new THREE.Group();
  const grupKarakter = new THREE.Group();
  grup.add(grupStatis, grupPintu, grupKarakter);

  const geoKotak = new THREE.BoxGeometry(1, 1, 1);
  const geoGaris = typeof THREE.EdgesGeometry === 'function' ? new THREE.EdgesGeometry(geoKotak) : geoKotak;

  const warnaKategori = {
    bangunan: 0xe0483e, // merah: dinding, atap, kanopi, bangunan, pagar jembatan
    objek: 0xf2c14e,    // kuning: meja kasir, rak, showcase, tiang penanda, kendaraan
    alam: 0x10b981,     // hijau toska: batang pohon, tenda, batu, api unggun
    pintu: 0x38bdf8,    // biru: pintu fungsional
    ruangan: 0xa855f7,  // ungu: zona kamera ruangan
    jalan: 0xf97316,    // oranye: koridor jalan raya, tol, jembatan, jalan setapak
    lantai: 0x06b6d4,   // sian: dasar pondasi lahan, pelat lantai, tangga
    karakter: 0x38c96b  // hijau cerah: kotak kolisi karakter
  };

  const bahanIsi = {};
  const bahanTepi = {};
  function ambilBahan(warna, opacity) {
    const kunci = warna + '_' + opacity;
    if (!bahanIsi[kunci]) {
      bahanIsi[kunci] = new THREE.MeshBasicMaterial({
        color: warna, transparent: true, opacity, depthWrite: false
      });
    }
    if (!bahanTepi[warna] && typeof THREE.LineBasicMaterial === 'function') {
      bahanTepi[warna] = new THREE.LineBasicMaterial({ color: warna });
    }
    return { isi: bahanIsi[kunci], tepi: bahanTepi[warna] };
  }

  function buatWire(w, h, d, warna, opacity = 0.14) {
    const wadah = new THREE.Group();
    const { isi: mIsi, tepi: mTepi } = ambilBahan(warna, opacity);
    const sw = Math.max(0.05, w || 0.05);
    const sh = Math.max(0.05, h || 0.05);
    const sd = Math.max(0.05, d || 0.05);
    const isi = new THREE.Mesh(geoKotak, mIsi);
    isi.scale.set(sw, sh, sd);
    wadah.add(isi);
    if (typeof THREE.LineSegments === 'function' && mTepi) {
      const tepi = new THREE.LineSegments(geoGaris, mTepi);
      tepi.scale.set(sw, sh, sd);
      wadah.add(tepi);
    }
    return wadah;
  }

  // 14 kotak kolisi artikulasi humanoid mengikuti tiap segmen rangka karakter (13 jika tanpa ransel)
  const warnaBagian = {
    pinggul: 0x22c55e,
    badan: 0x22c55e,
    ransel: 0x16a34a,
    kepala: 0x4ade80,
    lenganAtasKiri: 0x84cc16,
    lenganBawahKiri: 0xa3e635,
    lenganAtasKanan: 0x84cc16,
    lenganBawahKanan: 0xa3e635,
    pahaKiri: 0x10b981,
    betisKiri: 0x34d399,
    sepatuKiri: 0x059669,
    pahaKanan: 0x10b981,
    betisKanan: 0x34d399,
    sepatuKanan: 0x059669
  };
  const poolRigHumanoid = [];
  const m4Temp = typeof THREE.Matrix4 === 'function' ? new THREE.Matrix4() : null;

  function ambilRigHumanoid(indeks) {
    while (poolRigHumanoid.length <= indeks) {
      const wadahRig = new THREE.Group();
      const kotakBagian = {};
      for (const [namaB, col] of Object.entries(warnaBagian)) {
        const w = buatWire(1, 1, 1, col, 0.16);
        wadahRig.add(w);
        kotakBagian[namaB] = w;
      }
      grupKarakter.add(wadahRig);
      poolRigHumanoid.push({ grup: wadahRig, kotakBagian });
    }
    return poolRigHumanoid[indeks];
  }

  let sudahBangun = false;
  let daftarWirePintu = [];
  let daftarWireDinamis = [];

  function bangunUlang(konteks = {}) {
    if (Array.isArray(grupStatis.children)) {
      for (let i = grupStatis.children.length - 1; i >= 0; i--) grupStatis.remove(grupStatis.children[i]);
    }
    if (Array.isArray(grupPintu.children)) {
      for (let i = grupPintu.children.length - 1; i >= 0; i--) grupPintu.remove(grupPintu.children[i]);
    }
    daftarWirePintu = [];
    daftarWireDinamis = [];

    const abaikanSemuaPeta = konteks.hanyaPeta === false;

    // 1. Kotak 3D eksplisit (termasuk kotak penanda lantai pondasi & koridor jalan)
    const s3 = Array.isArray(konteks.rintangan3D) ? konteks.rintangan3D : (abaikanSemuaPeta ? [] : RINTANGAN_3D);
    for (const b of s3) {
      const kd = b.kendaraan && b.kendaraan.userData && b.kendaraan.userData.kendaraan;
      if (kd) {
        const w = buatWire(kd.lebar || 1.96, kd.tinggi || 1.54, kd.panjang || 4.30, warnaKategori[b.kategori] || warnaKategori.objek, 0.14);
        w.position.set(b.x, (b.yMin + b.yMax) / 2, b.z);
        if (w.rotation) w.rotation.y = _numKolisi(b.kendaraan.rotation && b.kendaraan.rotation.y, 0);
        grupStatis.add(w);
        daftarWireDinamis.push({ ref: b, kendaraan: b.kendaraan, mesh: w, tinggi: kd.tinggi || 1.54 });
        continue;
      }
      const h = Number.isFinite(b.h) ? b.h : (b.yMax - b.yMin);
      const op = (b.kategori === 'jalan' || b.kategori === 'lantai') ? 0.08 : 0.12;
      const w = buatWire(b.w, h, b.d, warnaKategori[b.kategori] || warnaKategori.bangunan, op);
      w.position.set(b.x, (b.yMin + b.yMax) / 2, b.z);
      if (b.rotY && w.rotation) w.rotation.y = b.rotY;
      grupStatis.add(w);
      if (b.dinamis || b.dapatDigeser) {
        if (b.dinamis) w.visible = b.aktif !== false;
        daftarWireDinamis.push({ ref: b, mesh: w, jenis: b.objekMesh ? 'objek' : 'aktif', objekMesh: b.objekMesh || null, tinggi: h });
      }
    }

    // 2. Kotak 2D bangunan lain
    if (!abaikanSemuaPeta && !konteks.abaikan2D && typeof RINTANGAN !== 'undefined') {
      for (const r of RINTANGAN) {
        if (r[4] && r[4].punya3D) continue;
        const t = 6;
        const w = buatWire(r[2], t, r[3], warnaKategori.bangunan, 0.08);
        w.position.set(r[0], t / 2, r[1]);
        grupStatis.add(w);
      }
    }

    // 3. Zona ruangan kamera indoor (jika ada)
    const daftarRuang = Array.isArray(konteks.ruangan) ? konteks.ruangan : (!abaikanSemuaPeta && typeof DAFTAR_RUANGAN !== 'undefined' ? DAFTAR_RUANGAN : []);
    for (const rm of daftarRuang) {
      const w = buatWire(rm.w, rm.tinggiPlafon, rm.d, warnaKategori.ruangan, 0.04);
      w.position.set(rm.x, (rm.yDasar || 0) + rm.tinggiPlafon / 2, rm.z);
      grupStatis.add(w);
    }

    // 4. Pintu dinamis
    if (!abaikanSemuaPeta && typeof RINTANGAN_PINTU !== 'undefined' && !konteks.abaikan2D) {
      for (const p of RINTANGAN_PINTU) {
        const w = buatWire(p.w, p.yMax || 4.9, p.d, warnaKategori.pintu, 0.22);
        w.position.set(p.x, (p.yMax || 4.9) / 2, p.z);
        grupPintu.add(w);
        daftarWirePintu.push({ ref: p, mesh: w });
      }
    }

    sudahBangun = true;
  }

  function perbarui(karakterAtauDaftar, konteks = {}) {
    if (!grup.visible) return;
    if (!sudahBangun || konteks.bangunUlang) bangunUlang(konteks);
    for (const rig of poolRigHumanoid) {
      rig.grup.visible = false;
      for (const wm of Object.values(rig.kotakBagian)) wm.visible = false;
    }
    const daftarKar = _kumpulkanKarakterUnik(karakterAtauDaftar, konteks.aktor);
    for (let idx = 0; idx < daftarKar.length; idx++) {
      const kar = daftarKar[idx];
      const tr = _transformDuniaKarakter(kar);
      if (!tr) continue;
      const rig = ambilRigHumanoid(idx);
      rig.grup.visible = true;
      const ud = kar.userData || {};
      const bag = hitungKotakHumanoid(
        tr.x,
        tr.y,
        tr.z,
        tr.sk,
        tr.rotY,
        ud.sendi,
        ud.punyaRansel !== false
      );
      for (const b of bag) {
        const wm = rig.kotakBagian[b.nama];
        if (!wm) continue;
        wm.visible = true;
        wm.scale.set(b.lw, b.lh, b.ld);
        wm.position.set(b.cx, b.cy, b.cz);
        if (m4Temp && wm.quaternion && typeof wm.quaternion.setFromRotationMatrix === 'function') {
          const r = b.rotM;
          m4Temp.set(
            r[0], r[1], r[2], 0,
            r[3], r[4], r[5], 0,
            r[6], r[7], r[8], 0,
            0, 0, 0, 1
          );
          wm.quaternion.setFromRotationMatrix(m4Temp);
        }
      }
    }
    for (const item of daftarWirePintu) {
      item.mesh.visible = item.ref.aktif;
    }
    for (const item of daftarWireDinamis) {
      if (item.jenis === 'aktif') {
        item.mesh.visible = item.ref.aktif !== false;
        continue;
      }
      if (item.jenis === 'objek') {
        const o = item.objekMesh;
        if (!o || !o.position) continue;
        item.mesh.position.set(o.position.x, o.position.y + (item.tinggi || 1.2) * 0.5, o.position.z);
        if (item.mesh.rotation && o.rotation) item.mesh.rotation.y = o.rotation.y;
        continue;
      }
      const m = item.kendaraan;
      if (!m || !m.position) continue;
      item.mesh.position.set(m.position.x, m.position.y + item.tinggi * 0.5, m.position.z);
      if (item.mesh.rotation && m.rotation) item.mesh.rotation.y = m.rotation.y;
    }
  }

  function setTampil(tampil, konteks = {}) {
    grup.visible = !!tampil;
    if (grup.visible) bangunUlang(konteks);
  }

  function statistik(hanyaPeta = true, aktor = null, karakterAtauDaftar = null) {
    const daftarKar = _kumpulkanKarakterUnik(karakterAtauDaftar, aktor);
    let jmlTubuh = 0;
    for (let i = 0; i < daftarKar.length; i++) {
      const ud = daftarKar[i].userData;
      jmlTubuh += hitungKotakHumanoid(0, 0, 0, 1, 0, ud && ud.sendi, ud ? ud.punyaRansel !== false : true).length;
    }
    if (!hanyaPeta) {
      return {
        total: jmlTubuh,
        kotak3D: 0,
        kotak2D: 0,
        tubuh: jmlTubuh,
        karakter: daftarKar.length,
        bangunan: 0,
        objek: 0,
        alam: 0,
        jalan: 0,
        lantai: 0,
        pintu: 0,
        aktif: ATURAN_KOLISI.aktif
      };
    }
    let jmlBangunan3D = 0;
    let jmlObjek3D = 0;
    let jmlAlam3D = 0;
    let jmlJalan3D = 0;
    let jmlLantai3D = 0;
    for (let i = 0; i < RINTANGAN_3D.length; i++) {
      const kat = RINTANGAN_3D[i].kategori;
      if (kat === 'objek') jmlObjek3D++;
      else if (kat === 'alam') jmlAlam3D++;
      else if (kat === 'jalan') jmlJalan3D++;
      else if (kat === 'lantai') jmlLantai3D++;
      else jmlBangunan3D++;
    }
    const s3 = RINTANGAN_3D.length;
    const s2 = typeof RINTANGAN !== 'undefined' ? RINTANGAN.filter(r => !(r[4] && r[4].punya3D)).length : 0;
    const sp = typeof RINTANGAN_PINTU !== 'undefined' ? RINTANGAN_PINTU.length : 0;
    return {
      total: s3 + s2 + sp + jmlTubuh,
      kotak3D: s3,
      kotak2D: s2,
      tubuh: jmlTubuh,
      karakter: daftarKar.length,
      bangunan: jmlBangunan3D + s2,
      objek: jmlObjek3D,
      alam: jmlAlam3D,
      jalan: jmlJalan3D,
      lantai: jmlLantai3D,
      pintu: sp,
      aktif: ATURAN_KOLISI.aktif
    };
  }

  return { grup, bangunUlang, perbarui, setTampil, statistik };
}
