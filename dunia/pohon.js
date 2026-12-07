// ============================================================================
// GENERATOR POHON 3D REALISTIS & HEMAT DRAW CALL (dunia/pohon.js)
// - Mengganti bentuk kerucut kaku sederhana dengan geometri organik terpadu
//   (batang berakar banir + cabang + tajuk cemara 5 tingkat berlekuk alami /
//   tajuk pohon rindang 9 rumpun daun / pohon ranting kering berliku).
// - Menggunakan Vertex Colors (ambient occlusion & gradasi sinar matahari)
//   serta BufferGeometry tunggal tergabung sehingga ratusan pohon dirender
//   dalam 2-3 Draw Call saja via THREE.InstancedMesh!
// ============================================================================

const ATURAN_POHON = {
  cemara: {
    tingkatTajuk: 5,
    kelopakPerTingkat: 9,
    tinggiTotal: 7.4,
    paletVariasi: [0xffffff, 0xf2fce8, 0xe4f5dd, 0xf8fff0, 0xdcefd4]
  },
  rindang: {
    jumlahRumpunDaun: 9,
    jumlahCabang: 4,
    tinggiTotal: 5.2,
    paletVariasi: [0xffffff, 0xf4fce3, 0xe8f5e0, 0xfdfce8, 0xdff0d8]
  },
  kering: {
    jumlahCabang: 5,
    tinggiTotal: 4.8
  }
};

const _cacheGeoPohon = new WeakMap();

function _ambilCacheGeoPohon(THREE) {
  let c = _cacheGeoPohon.get(THREE);
  if (!c) {
    c = new Map();
    _cacheGeoPohon.set(THREE, c);
  }
  return c;
}

function _hexKeRgbPohon(hex) {
  return [
    ((hex >> 16) & 255) / 255,
    ((hex >> 8) & 255) / 255,
    (hex & 255) / 255
  ];
}

function _pushSegitigaPohon(pos, col, a, b, c, ca, cb, cc) {
  pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  col.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2]);
}

function _putarTitikEuler(x, y, z, rx, ry, rz) {
  // Rotasi Z -> X -> Y (cukup untuk cabang, akar, dan rumpun daun miring)
  const cz = Math.cos(rz), sz = Math.sin(rz);
  let x1 = x * cz - y * sz;
  let y1 = x * sz + y * cz;
  let z1 = z;

  const cx = Math.cos(rx), sx = Math.sin(rx);
  let y2 = y1 * cx - z1 * sx;
  let z2 = y1 * sx + z1 * cx;
  let x2 = x1;

  const cy = Math.cos(ry), sy = Math.sin(ry);
  return [
    x2 * cy + z2 * sy,
    y2,
    -x2 * sy + z2 * cy
  ];
}

// Tambah segmen tabung meruncing (batang utama, akar banir, atau cabang) dengan gradasi warna kulit kayu
function _tambahTabungPohon(pos, col, opsi) {
  const {
    ox = 0, oy = 0, oz = 0,
    rBawah = 0.25, rAtas = 0.14, tinggi = 2.0, segmen = 7,
    rx = 0, ry = 0, rz = 0,
    warnaBawah = 0x4a311e, warnaAtas = 0x6b4a31,
    tutupAtas = false, variasiR = 0
  } = opsi;
  const cB = _hexKeRgbPohon(warnaBawah);
  const cA = _hexKeRgbPohon(warnaAtas);
  const cincinB = [];
  const cincinA = [];

  for (let i = 0; i < segmen; i++) {
    const ang = (i / segmen) * Math.PI * 2;
    const fluk = variasiR > 0 ? (1 + variasiR * Math.sin(ang * 3 + 0.5)) : 1;
    const pB = _putarTitikEuler(Math.cos(ang) * rBawah * fluk, 0, Math.sin(ang) * rBawah * fluk, rx, ry, rz);
    const pA = _putarTitikEuler(Math.cos(ang) * rAtas, tinggi, Math.sin(ang) * rAtas, rx, ry, rz);
    cincinB.push([ox + pB[0], oy + pB[1], oz + pB[2]]);
    cincinA.push([ox + pA[0], oy + pA[1], oz + pA[2]]);
  }

  for (let i = 0; i < segmen; i++) {
    const j = (i + 1) % segmen;
    // Sedikit variasi terang-gelap antar sisi kulit kayu agar tidak tampak rata polos
    const sh = 0.90 + 0.16 * (0.5 + 0.5 * Math.cos((i / segmen) * Math.PI * 2 + 0.8));
    const cbS = [cB[0] * sh, cB[1] * sh, cB[2] * sh];
    const caS = [cA[0] * sh, cA[1] * sh, cA[2] * sh];
    _pushSegitigaPohon(pos, col, cincinB[i], cincinA[i], cincinB[j], cbS, caS, cbS);
    _pushSegitigaPohon(pos, col, cincinB[j], cincinA[i], cincinA[j], cbS, caS, caS);
  }

  if (tutupAtas) {
    const puncak = _putarTitikEuler(0, tinggi, 0, rx, ry, rz);
    const pT = [ox + puncak[0], oy + puncak[1], oz + puncak[2]];
    for (let i = 0; i < segmen; i++) {
      const j = (i + 1) % segmen;
      _pushSegitigaPohon(pos, col, cincinA[i], pT, cincinA[j], cA, cA, cA);
    }
  }
}

// Tambah 1 tingkat tajuk ranting cemara berlekuk organik (bukan kerucut polos!)
// Setiap tingkat punya tepian zig-zag menjuntai seperti dahan jarum pinus asli + sisi bawah gelap (AO)
function _tambahTingkatCemara(pos, col, opsi) {
  const {
    yDasar = 2.0, tinggi = 2.0, rLuar = 1.9, rDalam = 1.15, rPuncak = 0.28,
    kelopak = 9, fase = 0, juntai = 0.28,
    warnaGelap = 0x153b25, warnaTengah = 0x24613b, warnaUjung = 0x3b8a4e
  } = opsi;

  const cG = _hexKeRgbPohon(warnaGelap);
  const cT = _hexKeRgbPohon(warnaTengah);
  const cU = _hexKeRgbPohon(warnaUjung);
  const pusatBawah = [0, yDasar + tinggi * 0.12, 0];
  const puncakAtas = [0, yDasar + tinggi, 0];

  const totalSudut = kelopak * 2;
  const tepi = [];
  const atas = [];
  for (let i = 0; i < totalSudut; i++) {
    const ang = fase + (i / totalSudut) * Math.PI * 2;
    const adalahUjung = (i % 2 === 0);
    const variasi = 0.90 + 0.20 * Math.sin(i * 2.17 + fase * 3.1);
    const r = (adalahUjung ? rLuar : rDalam) * variasi;
    const dy = adalahUjung ? -juntai * variasi : tinggi * 0.14;
    tepi.push([Math.cos(ang) * r, yDasar + dy, Math.sin(ang) * r]);
    atas.push([Math.cos(ang) * rPuncak, yDasar + tinggi * 0.94, Math.sin(ang) * rPuncak]);
  }

  for (let i = 0; i < totalSudut; i++) {
    const j = (i + 1) % totalSudut;
    const uI = (i % 2 === 0);
    const uJ = (j % 2 === 0);
    const cI = uI ? cU : cT;
    const cJ = uJ ? cU : cT;
    const cAtas = [
      (cT[0] * 0.4 + cU[0] * 0.6),
      (cT[1] * 0.4 + cU[1] * 0.6),
      (cT[2] * 0.4 + cU[2] * 0.6)
    ];

    // Lereng atas dahan jarum cemara (menangkap cahaya matahari)
    if (rPuncak > 0.04) {
      _pushSegitigaPohon(pos, col, tepi[i], atas[i], tepi[j], cI, cAtas, cJ);
      _pushSegitigaPohon(pos, col, tepi[j], atas[i], atas[j], cJ, cAtas, cAtas);
    } else {
      _pushSegitigaPohon(pos, col, tepi[i], puncakAtas, tepi[j], cI, cU, cJ);
    }

    // Sisi bawah dahan cemara (gelap ambient occlusion agar volume 3D terasa nyata saat dilihat dari bawah!)
    _pushSegitigaPohon(pos, col, tepi[j], pusatBawah, tepi[i], cG, cG, cG);
  }
}

// Tambah 1 rumpun daun organik bergelombang (oksahedron/bola terskulp ringan, bukan bola halus kaku)
function _tambahRumpunDaun(pos, col, opsi) {
  const {
    cx = 0, cy = 3.0, cz = 0,
    rx = 1.0, ry = 0.78, rz = 1.0,
    segLon = 7, segLat = 4, benih = 1.0,
    warnaBawah = 0x1b4d24, warnaTengah = 0x2e7d32, warnaAtas = 0x52b048
  } = opsi;

  const cB = _hexKeRgbPohon(warnaBawah);
  const cT = _hexKeRgbPohon(warnaTengah);
  const cA = _hexKeRgbPohon(warnaAtas);

  const hitungTitik = (latIdx, lonIdx) => {
    const v = latIdx / segLat; // 0 (bawah) .. 1 (atas)
    const phi = (v - 0.5) * Math.PI;
    const theta = (lonIdx / segLon) * Math.PI * 2;
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    // Perturbasi organik halus agar siluet daun bergelombang alami seperti kumpulan helai daun
    const gumpal = 1.0 + 0.14 * Math.sin(theta * 3 + benih * 2.7 + phi * 2.0) * Math.cos(phi * 2.2 - benih);
    const px = cx + Math.cos(theta) * cosP * rx * gumpal;
    const py = cy + sinP * ry * (sinP < 0 ? 0.82 : 1.05) * gumpal; // dasar tajuk sedikit lebih pipih alami
    const pz = cz + Math.sin(theta) * cosP * rz * gumpal;

    // Gradasi warna vertikal: bawah teduh gelap -> tengah hijau rimbun -> puncak cerah terkena matahari
    const t = Math.max(0, Math.min(1, (sinP + 1) * 0.5));
    const cOut = t < 0.5
      ? [
          cB[0] + (cT[0] - cB[0]) * (t * 2),
          cB[1] + (cT[1] - cB[1]) * (t * 2),
          cB[2] + (cT[2] - cB[2]) * (t * 2)
        ]
      : [
          cT[0] + (cA[0] - cT[0]) * ((t - 0.5) * 2),
          cT[1] + (cA[1] - cT[1]) * ((t - 0.5) * 2),
          cT[2] + (cA[2] - cT[2]) * ((t - 0.5) * 2)
        ];
    return { p: [px, py, pz], c: cOut };
  };

  for (let lat = 0; lat < segLat; lat++) {
    for (let lon = 0; lon < segLon; lon++) {
      const lonNext = (lon + 1) % segLon;
      const p00 = hitungTitik(lat, lon);
      const p10 = hitungTitik(lat + 1, lon);
      const p01 = hitungTitik(lat, lonNext);
      const p11 = hitungTitik(lat + 1, lonNext);
      if (lat > 0) {
        _pushSegitigaPohon(pos, col, p00.p, p10.p, p01.p, p00.c, p10.c, p01.c);
      }
      if (lat < segLat - 1) {
        _pushSegitigaPohon(pos, col, p01.p, p10.p, p11.p, p01.c, p10.c, p11.c);
      }
    }
  }
}

function _finalisasiGeoPohon(THREE, pos, col, jenis) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  geo.userData = { adalahGeometriPohonRealistis: true, jenisPohon: jenis, jumlahSegitiga: Math.floor(pos.length / 9) };
  return geo;
}

// 1. Batang Cemara/Pinus realistis: akar banir (3 tonjolan) + batang berlapis sedikit melengkung + cabang penopang tajuk
function buatGeometriBatangCemara(THREE, opsi = {}) {
  const kunci = `batang_cemara_${opsi.warnaGelap || 0x3b2618}_${opsi.warnaTerang || 0x6f4b30}`;
  const cache = _ambilCacheGeoPohon(THREE);
  if (cache.has(kunci)) return cache.get(kunci);

  const wBawah = opsi.warnaGelap || 0x3f291a;
  const wTengah = opsi.warnaTengah || 0x5c3d26;
  const wAtas = opsi.warnaTerang || 0x734f34;
  const pos = [];
  const col = [];

  // Pangkal batang berlekuk akar banir
  _tambahTabungPohon(pos, col, {
    oy: -0.15, rBawah: 0.44, rAtas: 0.30, tinggi: 0.95, segmen: 7,
    warnaBawah: wBawah, warnaAtas: wTengah, variasiR: 0.16
  });
  // Batang utama menjulang ke dalam tajuk
  _tambahTabungPohon(pos, col, {
    oy: 0.78, rBawah: 0.30, rAtas: 0.19, tinggi: 2.35, segmen: 7,
    rz: 0.025, warnaBawah: wTengah, warnaAtas: wAtas
  });
  // Bagian batang atas meruncing (intip di celah dahan)
  _tambahTabungPohon(pos, col, {
    ox: -0.06, oy: 3.10, rBawah: 0.19, rAtas: 0.08, tinggi: 2.20, segmen: 6,
    rz: -0.02, warnaBawah: wTengah, warnaAtas: wAtas, tutupAtas: true
  });

  // 3 akar banir menyebar mencengkeram tanah
  for (let i = 0; i < 3; i++) {
    const a = i * (Math.PI * 2 / 3) + 0.4;
    _tambahTabungPohon(pos, col, {
      ox: Math.cos(a) * 0.26, oy: -0.10, oz: Math.sin(a) * 0.26,
      rBawah: 0.18, rAtas: 0.09, tinggi: 0.72, segmen: 5,
      ry: -a, rz: 0.56, warnaBawah: wBawah, warnaAtas: wTengah
    });
  }

  // 3 ranting dahan bawah yang terlihat dari bawah kanopi
  for (let i = 0; i < 3; i++) {
    const a = i * (Math.PI * 2 / 3) + 1.1;
    _tambahTabungPohon(pos, col, {
      ox: Math.cos(a) * 0.12, oy: 2.15 + i * 0.22, oz: Math.sin(a) * 0.12,
      rBawah: 0.09, rAtas: 0.04, tinggi: 1.05, segmen: 5,
      ry: -a, rz: -0.85, warnaBawah: wTengah, warnaAtas: wAtas
    });
  }

  const geo = _finalisasiGeoPohon(THREE, pos, col, 'batang_cemara');
  cache.set(kunci, geo);
  return geo;
}

// 2. Tajuk Cemara/Pinus realistis: 5 tingkat dahan jarum berlekuk organik (TIDAK berbentuk 1 kerucut rata!)
function buatGeometriDaunCemara(THREE, opsi = {}) {
  const kunci = `daun_cemara_${opsi.warnaGelap || 0x153b25}_${opsi.warnaTengah || 0x24613b}_${opsi.warnaUjung || 0x3b8a4e}`;
  const cache = _ambilCacheGeoPohon(THREE);
  if (cache.has(kunci)) return cache.get(kunci);

  const wG = opsi.warnaGelap || 0x153b25;
  const wT = opsi.warnaTengah || 0x24613b;
  const wU = opsi.warnaUjung || 0x3c8c4e;
  const pos = [];
  const col = [];

  const tingkat = [
    { yDasar: 2.05, tinggi: 1.85, rLuar: 2.28, rDalam: 1.38, rPuncak: 0.72, kelopak: 9, fase: 0.00, juntai: 0.34 },
    { yDasar: 3.15, tinggi: 1.75, rLuar: 1.92, rDalam: 1.15, rPuncak: 0.58, kelopak: 9, fase: 0.35, juntai: 0.30 },
    { yDasar: 4.25, tinggi: 1.60, rLuar: 1.50, rDalam: 0.88, rPuncak: 0.42, kelopak: 8, fase: 0.72, juntai: 0.25 },
    { yDasar: 5.25, tinggi: 1.45, rLuar: 1.06, rDalam: 0.62, rPuncak: 0.24, kelopak: 7, fase: 1.15, juntai: 0.18 },
    { yDasar: 6.12, tinggi: 1.38, rLuar: 0.64, rDalam: 0.36, rPuncak: 0.00, kelopak: 6, fase: 1.50, juntai: 0.12 }
  ];

  for (let i = 0; i < tingkat.length; i++) {
    const t = tingkat[i];
    _tambahTingkatCemara(pos, col, {
      ...t,
      warnaGelap: wG,
      warnaTengah: wT,
      warnaUjung: wU
    });
  }

  const geo = _finalisasiGeoPohon(THREE, pos, col, 'daun_cemara');
  cache.set(kunci, geo);
  return geo;
}

// 3. Batang Pohon Rindang / Tropis: akar banir + batang utama sedikit melengkung + 4 cabang Y menyebar
function buatGeometriBatangRindang(THREE, opsi = {}) {
  const kunci = `batang_rindang_${opsi.warnaGelap || 0x452d1d}_${opsi.warnaTerang || 0x735036}`;
  const cache = _ambilCacheGeoPohon(THREE);
  if (cache.has(kunci)) return cache.get(kunci);

  const wB = opsi.warnaGelap || 0x452d1d;
  const wT = opsi.warnaTengah || 0x62422b;
  const wA = opsi.warnaTerang || 0x785337;
  const pos = [];
  const col = [];

  _tambahTabungPohon(pos, col, {
    oy: -0.10, rBawah: 0.36, rAtas: 0.22, tinggi: 0.85, segmen: 7,
    warnaBawah: wB, warnaAtas: wT, variasiR: 0.18
  });
  _tambahTabungPohon(pos, col, {
    oy: 0.72, rBawah: 0.22, rAtas: 0.15, tinggi: 1.75, segmen: 7,
    rz: 0.04, rx: 0.02, warnaBawah: wT, warnaAtas: wA
  });

  // 3 akar banir
  for (let i = 0; i < 3; i++) {
    const a = i * (Math.PI * 2 / 3) + 0.2;
    _tambahTabungPohon(pos, col, {
      ox: Math.cos(a) * 0.22, oy: -0.08, oz: Math.sin(a) * 0.22,
      rBawah: 0.14, rAtas: 0.07, tinggi: 0.62, segmen: 5,
      ry: -a, rz: 0.58, warnaBawah: wB, warnaAtas: wT
    });
  }

  // 4 cabang utama menyebar menopang tajuk daun rindang
  const cabang = [
    { rx: 0.22, ry: 0.2, rz: 0.58, t: 1.35, y: 2.18 },
    { rx: -0.25, ry: 1.7, rz: -0.56, t: 1.32, y: 2.24 },
    { rx: 0.54, ry: 3.1, rz: 0.18, t: 1.25, y: 2.15 },
    { rx: -0.50, ry: 4.8, rz: -0.22, t: 1.28, y: 2.30 }
  ];
  for (const cb of cabang) {
    _tambahTabungPohon(pos, col, {
      ox: -0.05, oy: cb.y, oz: 0.02,
      rBawah: 0.11, rAtas: 0.055, tinggi: cb.t, segmen: 6,
      rx: cb.rx, ry: cb.ry, rz: cb.rz,
      warnaBawah: wT, warnaAtas: wA, tutupAtas: true
    });
  }

  const geo = _finalisasiGeoPohon(THREE, pos, col, 'batang_rindang');
  cache.set(kunci, geo);
  return geo;
}

// 4. Tajuk Pohon Rindang / Tropis: 9 rumpun daun organik asimetris bertingkat dengan gradasi sinar matahari
function buatGeometriDaunRindang(THREE, opsi = {}) {
  const kunci = `daun_rindang_${opsi.warnaBawah || 0x1b4d24}_${opsi.warnaTengah || 0x2e7d32}_${opsi.warnaAtas || 0x56b64c}`;
  const cache = _ambilCacheGeoPohon(THREE);
  if (cache.has(kunci)) return cache.get(kunci);

  const wB = opsi.warnaBawah || 0x1b4d24;
  const wT = opsi.warnaTengah || 0x2e7d32;
  const wA = opsi.warnaAtas || 0x56b64c;
  const pos = [];
  const col = [];

  const rumpun = [
    // Inti tajuk tengah
    { cx: 0.00, cy: 3.55, cz: 0.00, rx: 1.18, ry: 0.92, rz: 1.15, b: 1.1 },
    // Lingkaran rumpun cabang bawah-samping (lebar teduh)
    { cx: -1.08, cy: 3.15, cz: 0.35, rx: 0.96, ry: 0.74, rz: 0.92, b: 2.3 },
    { cx: 1.05, cy: 3.22, cz: -0.32, rx: 0.98, ry: 0.76, rz: 0.94, b: 3.7 },
    { cx: 0.25, cy: 3.18, cz: 1.02, rx: 0.92, ry: 0.70, rz: 0.90, b: 4.5 },
    { cx: -0.30, cy: 3.20, cz: -1.00, rx: 0.94, ry: 0.72, rz: 0.92, b: 5.9 },
    // Rumpun bahu atas yang membulat alami
    { cx: -0.68, cy: 3.92, cz: -0.46, rx: 0.84, ry: 0.68, rz: 0.82, b: 6.4 },
    { cx: 0.72, cy: 3.96, cz: 0.44, rx: 0.86, ry: 0.70, rz: 0.84, b: 7.2 },
    { cx: -0.18, cy: 4.10, cz: 0.62, rx: 0.78, ry: 0.64, rz: 0.76, b: 8.1 },
    // Puncak mahkota daun cerah
    { cx: 0.06, cy: 4.42, cz: -0.08, rx: 0.88, ry: 0.66, rz: 0.86, b: 9.3 }
  ];

  for (let i = 0; i < rumpun.length; i++) {
    const r = rumpun[i];
    _tambahRumpunDaun(pos, col, {
      cx: r.cx, cy: r.cy, cz: r.cz,
      rx: r.rx, ry: r.ry, rz: r.rz,
      segLon: 6, segLat: 4, benih: r.b,
      warnaBawah: wB, warnaTengah: wT, warnaAtas: wA
    });
  }

  const geo = _finalisasiGeoPohon(THREE, pos, col, 'daun_rindang');
  cache.set(kunci, geo);
  return geo;
}

// 5. Pohon Kering / Angker Berliku (untuk Hutan Keramat — 1 BufferGeometry, 1 Draw Call untuk semua pohon kering!)
function buatGeometriPohonKering(THREE) {
  const kunci = 'pohon_kering_keramat';
  const cache = _ambilCacheGeoPohon(THREE);
  if (cache.has(kunci)) return cache.get(kunci);

  const pos = [];
  const col = [];
  const wG = 0x261c17;
  const wT = 0x3b2c23;
  const wA = 0x4f3d31;

  _tambahTabungPohon(pos, col, {
    oy: -0.12, rBawah: 0.36, rAtas: 0.22, tinggi: 1.50, segmen: 6,
    rz: 0.08, warnaBawah: wG, warnaAtas: wT, variasiR: 0.18
  });
  _tambahTabungPohon(pos, col, {
    ox: -0.12, oy: 1.35, rBawah: 0.22, rAtas: 0.13, tinggi: 1.65, segmen: 6,
    rz: -0.12, rx: 0.06, warnaBawah: wT, warnaAtas: wA, tutupAtas: true
  });
  // 5 cabang ranting kering mencuat dramatis
  const ranting = [
    { ox: -0.06, oy: 2.15, oz: 0, rx: 0.22, ry: 0.4, rz: -0.78, t: 1.65, rB: 0.10, rA: 0.03 },
    { ox: -0.10, oy: 2.35, oz: 0, rx: -0.35, ry: 2.1, rz: 0.72, t: 1.55, rB: 0.09, rA: 0.03 },
    { ox: -0.02, oy: 2.65, oz: 0.04, rx: 0.68, ry: 3.6, rz: -0.25, t: 1.35, rB: 0.08, rA: 0.025 },
    { ox: -0.08, oy: 2.85, oz: -0.04, rx: -0.62, ry: 5.0, rz: 0.35, t: 1.20, rB: 0.07, rA: 0.02 },
    { ox: 0.65, oy: 2.95, oz: 0.25, rx: 0.15, ry: 0.8, rz: -0.35, t: 0.85, rB: 0.045, rA: 0.015 }
  ];
  for (const rt of ranting) {
    _tambahTabungPohon(pos, col, {
      ox: rt.ox, oy: rt.oy, oz: rt.oz,
      rBawah: rt.rB, rAtas: rt.rA, tinggi: rt.t, segmen: 5,
      rx: rt.rx, ry: rt.ry, rz: rt.rz,
      warnaBawah: wT, warnaAtas: wA, tutupAtas: true
    });
  }

  const geo = _finalisasiGeoPohon(THREE, pos, col, 'pohon_kering');
  cache.set(kunci, geo);
  return geo;
}

// Helper praktis memasang sekelompok pohon realistis menggunakan InstancedMesh (hanya 2 Draw Call untuk ratusan pohon!)
function buatInstancedPohonRealistis(THREE, induk, daftar, opsi = {}) {
  if (!THREE || !induk || !Array.isArray(daftar) || !daftar.length) return null;
  const jenis = opsi.jenis || 'cemara';
  const geoBatang = jenis === 'rindang'
    ? buatGeometriBatangRindang(THREE, opsi.batang)
    : buatGeometriBatangCemara(THREE, opsi.batang);
  const geoDaun = jenis === 'rindang'
    ? buatGeometriDaunRindang(THREE, opsi.daun)
    : buatGeometriDaunCemara(THREE, opsi.daun);

  const matBatang = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
  const matDaun = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
  const paletVar = (ATURAN_POHON[jenis] && ATURAN_POHON[jenis].paletVariasi) || [0xffffff];

  const mBatang = new THREE.InstancedMesh(geoBatang, matBatang, daftar.length);
  const mDaun = new THREE.InstancedMesh(geoDaun, matDaun, daftar.length);
  const bantu = new THREE.Object3D();
  const warna = typeof THREE.Color === 'function' ? new THREE.Color() : null;

  for (let i = 0; i < daftar.length; i++) {
    const d = daftar[i];
    const x = d.x ?? d[0] ?? 0;
    const y = d.y ?? d[1] ?? 0;
    const z = d.z ?? d[2] ?? 0;
    const s = d.s ?? d[3] ?? 1;
    const sx = d.sx ?? s;
    const sy = d.sy ?? s;
    const sz = d.sz ?? s;
    const ry = d.putar ?? d[4] ?? (i * 1.618);
    bantu.position.set(x, y, z);
    bantu.scale.set(sx, sy, sz);
    bantu.rotation.set(0, ry, 0);
    bantu.updateMatrix();
    mBatang.setMatrixAt(i, bantu.matrix);
    mDaun.setMatrixAt(i, bantu.matrix);
    if (warna && typeof mDaun.setColorAt === 'function') {
      const hexVar = d.tint ?? paletVar[i % paletVar.length];
      mDaun.setColorAt(i, warna.setHex(hexVar));
    }
  }
  if (mBatang.instanceMatrix) mBatang.instanceMatrix.needsUpdate = true;
  if (mDaun.instanceMatrix) mDaun.instanceMatrix.needsUpdate = true;
  if (mDaun.instanceColor) mDaun.instanceColor.needsUpdate = true;

  mBatang.frustumCulled = false;
  mDaun.frustumCulled = false;
  induk.add(mBatang);
  induk.add(mDaun);
  return { batang: mBatang, daun: mDaun, jumlah: daftar.length };
}

