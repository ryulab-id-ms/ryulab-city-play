// ============================================================================
// PENGATUR BENTUK & KURVA JALAN DINAMIS (dunia/bentuk_jalan.js)
// Menyediakan pembentuk kurva spline kontinu (jalan raya melengkung, tikungan L
// konsentris, simpang tiga/empat bebas z-fighting, apron sambung ke pondasi,
// tutup ujung ber-bahu bevel, serta penampang elevasi tepi sungai/bukit).
// ============================================================================

const ATURAN_BENTUK_JALAN = {
  segmenKurva: 12,
  segmenSimpangL: 12,
  segmenSudutFillet: 10,
  langkahLurus: 2.2,
  langkahSetapak: 1.0,
  radiusSudutSimpang: 4.4,
  radiusTikunganRaya: 10.5,
  radiusTikunganTol: 14.0,
  radiusTikunganSetapak: 7.5
};

// Bangun poliline kurva halus kontinu ber-fillet kuadratik aman untuk jalan lurus & berkelok dinamis
function haluskanKurvaJalan(titik, radius = 10.0, segmen = 12) {
  if (!Array.isArray(titik) || titik.length < 3) return titik ? titik.slice() : [];

  const hasil = [titik[0]];
  for (let i = 1; i < titik.length - 1; i++) {
    const [ax, az] = titik[i - 1];
    const [bx, bz] = titik[i];
    const [cx, cz] = titik[i + 1];
    const v1x = ax - bx, v1z = az - bz;
    const v2x = cx - bx, v2z = cz - bz;
    const l1 = Math.hypot(v1x, v1z);
    const l2 = Math.hypot(v2x, v2z);
    if (l1 < 0.5 || l2 < 0.5) {
      hasil.push([bx, bz]);
      continue;
    }
    const dot = (v1x * v2x + v1z * v2z) / (l1 * l2);
    if (dot < -0.992) {
      hasil.push([bx, bz]);
      continue;
    }
    const skala = dot < -0.7 ? 0.48 : 0.44;
    const r = Math.min(radius, l1 * skala, l2 * skala);
    const p0x = bx + (v1x / l1) * r, p0z = bz + (v1z / l1) * r;
    const p2x = bx + (v2x / l2) * r, p2z = bz + (v2z / l2) * r;
    for (let s = 0; s <= segmen; s++) {
      const t = s / segmen;
      const u = 1 - t;
      const qx = u * u * p0x + 2 * u * t * bx + t * t * p2x;
      const qz = u * u * p0z + 2 * u * t * bz + t * t * p2z;
      const terakhir = hasil[hasil.length - 1];
      if (!terakhir || Math.hypot(qx - terakhir[0], qz - terakhir[1]) > 0.25) {
        hasil.push([qx, qz]);
      }
    }
  }
  const ujung = titik[titik.length - 1];
  const terakhir = hasil[hasil.length - 1];
  if (!terakhir || Math.hypot(ujung[0] - terakhir[0], ujung[1] - terakhir[1]) > 0.25) {
    hasil.push(ujung);
  } else {
    hasil[hasil.length - 1] = ujung;
  }
  return hasil;
}

// Cacah polyline kurva dengan kepadatan titik presisi di batas simpangan dan tanjakan jembatan
function cacahKurvaBentukJalan(titik, panjangLangkah = 2.2, batasX = [], batasZ = []) {
  const padat = [];
  for (let i = 1; i < titik.length; i++) {
    const [ax, az] = titik[i - 1];
    const [bx, bz] = titik[i];
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.01) continue;
    const tList = [0, 1];
    const n = Math.max(1, Math.ceil(len / panjangLangkah));
    for (let k = 1; k < n; k++) tList.push(k / n);
    if (Math.abs(bx - ax) > 0.5) {
      for (const tx of batasX) {
        const u = (tx - ax) / (bx - ax);
        if (u > 0.001 && u < 0.999) tList.push(u);
      }
    }
    if (Math.abs(bz - az) > 0.5) {
      for (const tz of batasZ) {
        const u = (tz - az) / (bz - az);
        if (u > 0.001 && u < 0.999) tList.push(u);
      }
    }
    tList.sort((u, v) => u - v);
    const awal = i === 1 ? 0 : 1;
    let prev = -1;
    for (let idx = awal; idx < tList.length; idx++) {
      const f = tList[idx];
      if (f - prev < 1e-4) continue;
      prev = f;
      const px = ax + (bx - ax) * f, pz = az + (bz - az) * f;
      const terakhir = padat[padat.length - 1];
      const adalahBatas = (Math.abs(bx - ax) > 0.5 && batasX.some(tx => Math.abs(px - tx) < 0.05))
        || (Math.abs(bz - az) > 0.5 && batasZ.some(tz => Math.abs(pz - tz) < 0.05));
      if (terakhir && !adalahBatas && idx < tList.length - 1 && Math.hypot(px - terakhir[0], pz - terakhir[1]) < 0.35) {
        continue;
      }
      padat.push([px, pz]);
    }
  }
  return padat;
}

// Hitung vektor normal tepi (-tz, tx) sepanjang kurva jalan
function hitungFrameKurvaJalan(pts) {
  const normal = [];
  for (let i = 0; i < pts.length; i++) {
    let tx = 0, tz = 0;
    if (i > 0) {
      const dx = pts[i][0] - pts[i - 1][0], dz = pts[i][1] - pts[i - 1][1];
      const l = Math.hypot(dx, dz) || 1;
      tx += dx / l; tz += dz / l;
    }
    if (i < pts.length - 1) {
      const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1];
      const l = Math.hypot(dx, dz) || 1;
      tx += dx / l; tz += dz / l;
    }
    const tl = Math.hypot(tx, tz) || 1;
    tx /= tl; tz /= tl;
    normal.push([-tz, tx]);
  }
  return normal;
}

// Cek apakah simpul simpangan merupakan belokan 2-lengan siku L (mis. sudut belakang Perumahan)
function adalahTikunganLSimpang(sp) {
  const jumlahH = (sp.barat ? 1 : 0) + (sp.timur ? 1 : 0);
  const jumlahV = (sp.utara ? 1 : 0) + (sp.selatan ? 1 : 0);
  return jumlahH === 1 && jumlahV === 1;
}

// Bangun tikungan 2-lengan L melengkung konsentris mulus pada tepi dalam, luar, bahu, dan marka
function bangunTikunganLBentukJalan(alat, sp, cfg, opsi) {
  const { segiEmpat } = alat;
  const { radiusSudut, lebarBahu, turunBahu, warnaBahu, yS, catatKolisi } = opsi;
  const R = radiusSudut;
  const hw = Math.max(sp.hwX, sp.hwZ);
  const sx = sp.timur ? 1 : -1;
  const sz = sp.selatan ? 1 : -1;
  const cx = sp.x + sx * (hw + R);
  const cz = sp.z + sz * (hw + R);
  const rIn = R;
  const rOut = R + hw * 2;
  const rMid = (rIn + rOut) * 0.5;
  const seg = ATURAN_BENTUK_JALAN.segmenSimpangL;
  const pt = (ang, rad) => [cx - sx * Math.cos(ang) * rad, cz - sz * Math.sin(ang) * rad];
  const offAsp = cfg.offset - 1;

  for (let k = 0; k < seg; k++) {
    const a0 = (k / seg) * (Math.PI / 2);
    const a1 = ((k + 1) / seg) * (Math.PI / 2);
    const [i0x, i0z] = pt(a0, rIn), [i1x, i1z] = pt(a1, rIn);
    const [o0x, o0z] = pt(a0, rOut), [o1x, o1z] = pt(a1, rOut);
    segiEmpat(cfg.warna, offAsp, [i0x, yS, i0z], [i1x, yS, i1z], [o0x, yS, o0z], [o1x, yS, o1z]);

    // Bahu dalam & bahu luar melengkung konsentris mulus tanpa siku tajam
    const rBahuIn = Math.max(0.35, rIn - lebarBahu);
    const rBahuOut = rOut + lebarBahu;
    const [bi0x, bi0z] = pt(a0, rBahuIn), [bi1x, bi1z] = pt(a1, rBahuIn);
    const [bo0x, bo0z] = pt(a0, rBahuOut), [bo1x, bo1z] = pt(a1, rBahuOut);
    segiEmpat(warnaBahu, offAsp + 2, [i0x, yS, i0z], [i1x, yS, i1z], [bi0x, yS + turunBahu, bi0z], [bi1x, yS + turunBahu, bi1z]);
    segiEmpat(warnaBahu, offAsp + 2, [o0x, yS, o0z], [o1x, yS, o1z], [bo0x, yS + turunBahu, bo0z], [bo1x, yS + turunBahu, bo1z]);

    // Marka tepi putih dalam & luar melengkung menerus
    const [gi0x, gi0z] = pt(a0, rIn + 0.25), [gi1x, gi1z] = pt(a1, rIn + 0.25);
    const [gi2x, gi2z] = pt(a0, rIn + 0.47), [gi3x, gi3z] = pt(a1, rIn + 0.47);
    segiEmpat(0xeef1ec, -5, [gi0x, yS + 0.045, gi0z], [gi1x, yS + 0.045, gi1z], [gi2x, yS + 0.045, gi2z], [gi3x, yS + 0.045, gi3z]);

    const [go0x, go0z] = pt(a0, rOut - 0.47), [go1x, go1z] = pt(a1, rOut - 0.47);
    const [go2x, go2z] = pt(a0, rOut - 0.25), [go3x, go3z] = pt(a1, rOut - 0.25);
    segiEmpat(0xeef1ec, -5, [go0x, yS + 0.045, go0z], [go1x, yS + 0.045, go1z], [go2x, yS + 0.045, go2z], [go3x, yS + 0.045, go3z]);

    if (k % 2 === 0) {
      const [gm0x, gm0z] = pt(a0, rMid - 0.14), [gm1x, gm1z] = pt(a1, rMid - 0.14);
      const [gm2x, gm2z] = pt(a0, rMid + 0.14), [gm3x, gm3z] = pt(a1, rMid + 0.14);
      segiEmpat(0xf5f5eb, -5, [gm0x, yS + 0.05, gm0z], [gm1x, yS + 0.05, gm1z], [gm2x, yS + 0.05, gm2z], [gm3x, yS + 0.05, gm3z]);
    }

    if (catatKolisi && k % 3 === 0) {
      const aA = (k / seg) * (Math.PI / 2);
      const aB = (Math.min(seg, k + 3) / seg) * (Math.PI / 2);
      const [pAx, pAz] = pt(aA, rMid);
      const [pBx, pBz] = pt(aB, rMid);
      const lenSeg = Math.hypot(pBx - pAx, pBz - pAz);
      if (lenSeg > 0.3) {
        catatKolisi((pAx + pBx) * 0.5, yS - 0.35, (pAz + pBz) * 0.5, hw * 2, 0.35, lenSeg + 0.5, {
          kategori: 'jalan',
          rotY: Math.atan2(pBx - pAx, pBz - pAz)
        });
      }
    }
  }
}

// Bangun dek persimpangan 3/4-lengan terpadu (bebas z-fighting) beserta lengkungan fillet sudut
function bangunDekSimpangBentukJalan(alat, sp, cfg, opsi) {
  if (adalahTikunganLSimpang(sp)) {
    bangunTikunganLBentukJalan(alat, sp, cfg, opsi);
    return;
  }
  const { segiEmpat, segiTiga } = alat;
  const { radiusSudut, lebarBahu, turunBahu, warnaBahu, yS, catatKolisi } = opsi;
  const R = radiusSudut;
  const hwX = sp.hwX, hwZ = sp.hwZ;
  const warnaAsp = cfg.warna;
  const offAsp = cfg.offset - 1;

  if (catatKolisi) {
    catatKolisi(sp.x, yS - 0.35, sp.z, (hwX + R) * 2, 0.35, (hwZ + R) * 2, { kategori: 'jalan' });
  }

  const x0 = sp.x - hwX - (sp.barat ? R : 0);
  const x1 = sp.x + hwX + (sp.timur ? R : 0);
  const z0 = sp.z - hwZ - (sp.utara ? R : 0);
  const z1 = sp.z + hwZ + (sp.selatan ? R : 0);
  segiEmpat(warnaAsp, offAsp,
    [sp.x - hwX, yS, sp.z - hwZ], [sp.x + hwX, yS, sp.z - hwZ],
    [sp.x - hwX, yS, sp.z + hwZ], [sp.x + hwX, yS, sp.z + hwZ]
  );
  if (sp.barat) segiEmpat(warnaAsp, offAsp, [x0, yS, sp.z - hwZ], [sp.x - hwX, yS, sp.z - hwZ], [x0, yS, sp.z + hwZ], [sp.x - hwX, yS, sp.z + hwZ]);
  if (sp.timur) segiEmpat(warnaAsp, offAsp, [sp.x + hwX, yS, sp.z - hwZ], [x1, yS, sp.z - hwZ], [sp.x + hwX, yS, sp.z + hwZ], [x1, yS, sp.z + hwZ]);
  if (sp.utara) segiEmpat(warnaAsp, offAsp, [sp.x - hwX, yS, z0], [sp.x - hwX, yS, sp.z - hwZ], [sp.x + hwX, yS, z0], [sp.x + hwX, yS, sp.z - hwZ]);
  if (sp.selatan) segiEmpat(warnaAsp, offAsp, [sp.x - hwX, yS, sp.z + hwZ], [sp.x - hwX, yS, z1], [sp.x + hwX, yS, sp.z + hwZ], [sp.x + hwX, yS, z1]);

  const sudutInfo = [
    { sx: 1, sz: -1, lenganA: sp.timur, lenganB: sp.utara },
    { sx: 1, sz: 1, lenganA: sp.timur, lenganB: sp.selatan },
    { sx: -1, sz: 1, lenganA: sp.barat, lenganB: sp.selatan },
    { sx: -1, sz: -1, lenganA: sp.barat, lenganB: sp.utara }
  ];
  const segC = ATURAN_BENTUK_JALAN.segmenSudutFillet;
  for (const sd of sudutInfo) {
    if (!(sd.lenganA && sd.lenganB)) continue;
    const cx = sp.x + sd.sx * (hwX + R);
    const cz = sp.z + sd.sz * (hwZ + R);
    const pt = (ang, rad) => [cx - sd.sx * Math.cos(ang) * rad, cz - sd.sz * Math.sin(ang) * rad];
    const [px0, pz0] = [sp.x + sd.sx * hwX, sp.z + sd.sz * hwZ];
    for (let k = 0; k < segC; k++) {
      const t0 = (k / segC) * (Math.PI / 2);
      const t1 = ((k + 1) / segC) * (Math.PI / 2);
      const [ax, az] = pt(t0, R), [bx, bz] = pt(t1, R);
      segiTiga(warnaAsp, offAsp, [px0, yS, pz0], [ax, yS, az], [bx, yS, bz]);
      const rOut = Math.max(0.4, R - lebarBahu);
      const [ox0, oz0] = pt(t0, rOut), [ox1, oz1] = pt(t1, rOut);
      segiEmpat(warnaBahu, offAsp + 2, [ax, yS, az], [bx, yS, bz], [ox0, yS + turunBahu, oz0], [ox1, yS + turunBahu, oz1]);
      const [gx0, gz0] = pt(t0, R + 0.25), [gx1, gz1] = pt(t1, R + 0.25);
      const [gx2, gz2] = pt(t0, R + 0.47), [gx3, gz3] = pt(t1, R + 0.47);
      segiEmpat(0xeef1ec, -5, [gx0, yS + 0.045, gz0], [gx1, yS + 0.045, gz1], [gx2, yS + 0.045, gz2], [gx3, yS + 0.045, gz3]);
    }
  }

  if (!sp.utara) {
    const xa = sp.x - hwX - (sp.barat ? R : lebarBahu), xb = sp.x + hwX + (sp.timur ? R : lebarBahu);
    segiEmpat(warnaBahu, offAsp + 2, [xa, yS + turunBahu, sp.z - hwZ - lebarBahu], [xb, yS + turunBahu, sp.z - hwZ - lebarBahu], [xa, yS, sp.z - hwZ], [xb, yS, sp.z - hwZ]);
    segiEmpat(0xeef1ec, -5, [xa, yS + 0.045, sp.z - hwZ + 0.25], [xb, yS + 0.045, sp.z - hwZ + 0.25], [xa, yS + 0.045, sp.z - hwZ + 0.47], [xb, yS + 0.045, sp.z - hwZ + 0.47]);
  }
  if (!sp.selatan) {
    const xa = sp.x - hwX - (sp.barat ? R : lebarBahu), xb = sp.x + hwX + (sp.timur ? R : lebarBahu);
    segiEmpat(warnaBahu, offAsp + 2, [xa, yS, sp.z + hwZ], [xb, yS, sp.z + hwZ], [xa, yS + turunBahu, sp.z + hwZ + lebarBahu], [xb, yS + turunBahu, sp.z + hwZ + lebarBahu]);
    segiEmpat(0xeef1ec, -5, [xa, yS + 0.045, sp.z + hwZ - 0.47], [xb, yS + 0.045, sp.z + hwZ - 0.47], [xa, yS + 0.045, sp.z + hwZ - 0.25], [xb, yS + 0.045, sp.z + hwZ - 0.25]);
  }
  if (!sp.barat) {
    const za = sp.z - hwZ - (sp.utara ? R : lebarBahu), zb = sp.z + hwZ + (sp.selatan ? R : lebarBahu);
    segiEmpat(warnaBahu, offAsp + 2, [sp.x - hwX - lebarBahu, yS + turunBahu, za], [sp.x - hwX - lebarBahu, yS + turunBahu, zb], [sp.x - hwX, yS, za], [sp.x - hwX, yS, zb]);
    segiEmpat(0xeef1ec, -5, [sp.x - hwX + 0.25, yS + 0.045, za], [sp.x - hwX + 0.25, yS + 0.045, zb], [sp.x - hwX + 0.47, yS + 0.045, za], [sp.x - hwX + 0.47, yS + 0.045, zb]);
  }
  if (!sp.timur) {
    const za = sp.z - hwZ - (sp.utara ? R : lebarBahu), zb = sp.z + hwZ + (sp.selatan ? R : lebarBahu);
    segiEmpat(warnaBahu, offAsp + 2, [sp.x + hwX, yS, za], [sp.x + hwX, yS, zb], [sp.x + hwX + lebarBahu, yS + turunBahu, za], [sp.x + hwX + lebarBahu, yS + turunBahu, zb]);
    segiEmpat(0xeef1ec, -5, [sp.x + hwX - 0.47, yS + 0.045, za], [sp.x + hwX - 0.47, yS + 0.045, zb], [sp.x + hwX - 0.25, yS + 0.045, za], [sp.x + hwX - 0.25, yS + 0.045, zb]);
  }
}
