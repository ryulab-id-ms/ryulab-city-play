// ============================================================================
// ATURAN & GENERATOR DAUN BUAH / TANAMAN 3D (daun.js)
// Mengelola profil siluet, kelengkungan, urat daun, dan jenis daun (oval/apel, jeruk, anggur menjari)
// ============================================================================

const ATURAN_DAUN = {
  jenis: {
    oval: {
      nama: 'Daun Oval (Apel)',
      panjangDefault: 0.070,
      lebarDefault: 0.042,
      warnaDefault: 0x3b8f42,
      tulangDefault: 0x6bc45e,
      lengkungAtas: 0.09,
      juntaiUjung: 0.13,
      lipatanV: 0.22,
      segmenX: 10,
      segmenZ: 6
    },
    jeruk: {
      nama: 'Daun Jeruk Ramping',
      panjangDefault: 0.068,
      lebarDefault: 0.034,
      warnaDefault: 0x3a943f,
      tulangDefault: 0x73d466,
      lengkungAtas: 0.08,
      juntaiUjung: 0.11,
      lipatanV: 0.24,
      ramping: true,
      segmenX: 10,
      segmenZ: 6
    },
    anggur: {
      nama: 'Daun Anggur Menjari (5 Cuping)',
      panjangDefault: 0.096,
      lebarDefault: 0.096,
      warnaDefault: 0x438f3d,
      tulangDefault: 0x79c964,
      tepiGigi: 0.036,
      cekungPangkal: 0.28,
      lengkungMangkuk: 0.10,
      segmenX: 16,
      segmenZ: 16
    }
  }
};

function buatGeometriDaun(THREE, namaJenis, aturan) {
  const sx = aturan.segmenX || 10;
  const sz = aturan.segmenZ || 6;
  const gg = new THREE.BoxGeometry(1, 0.032, 1, sx, 1, sz);
  const pos = gg.attributes && gg.attributes.position;
  if (!pos || typeof pos.getX !== 'function' || !Number.isFinite(pos.getX(0))) return gg;

  if (namaJenis === 'anggur') {
    // Pemetaan bujur sangkar ke cakram lalu dibentuk daun menjari 5 cuping bertakik jantung
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      const dx = px * 2;
      const dz = pz * 2;
      const s = Math.max(Math.abs(dx), Math.abs(dz));
      const pjg = Math.hypot(dx, dz) || 1;
      const cx = s > 1e-5 ? (dx / pjg) * s : 0;
      const cz = s > 1e-5 ? (dz / pjg) * s : 0;
      const theta = Math.atan2(cz, cx);
      const absT = Math.abs(theta);

      // 5 cuping utama (tengah 0, samping ±0.78 rad, pangkal ±1.48 rad) + lekuk pangkal ±PI + gerigi tepi
      const cupingTengah = 0.36 * Math.exp(-Math.pow(absT / 0.38, 2));
      const cupingSamping = 0.24 * Math.exp(-Math.pow((absT - 0.78) / 0.27, 2));
      const cupingPangkal = 0.17 * Math.exp(-Math.pow((absT - 1.48) / 0.25, 2));
      const takikPangkal = aturan.cekungPangkal * Math.exp(-Math.pow((Math.PI - absT) / 0.52, 2));
      const gerigi = (aturan.tepiGigi || 0.035) * Math.cos(18 * theta) * (absT < 2.5 ? 1 : 0.2);

      const radiusMenjari = Math.max(0.14, 0.50 + cupingTengah + cupingSamping + cupingPangkal - takikPangkal + gerigi);
      const xBaru = 0.30 + cx * radiusMenjari * 0.56;
      const zBaru = cz * radiusMenjari * 0.56;
      const lengkung = (0.06 * s - (aturan.lengkungMangkuk || 0.10) * s * s) + 0.025 * Math.sin(absT * 5) * s * s;
      const yBaru = py * (0.45 + 0.55 * Math.max(0, 1 - s * 0.5)) + lengkung;
      pos.setXYZ(i, xBaru, yBaru, zBaru);
    }
  } else {
    // Daun oval / jeruk: pangkal sempit menempel ke tangkai, tengah lebar, ujung lancip + lipatan tulang V
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      const u = Math.max(0, Math.min(1, px + 0.5));
      const profilDasar = Math.sin(Math.pow(u, aturan.ramping ? 0.74 : 0.68) * Math.PI);
      const profil = profilDasar * (1 - (aturan.ramping ? 0.20 : 0.14) * u) + (u < 0.08 ? 0.05 : 0);
      const zBaru = pz * profil;
      const lengkung = (aturan.lengkungAtas || 0.09) * Math.sin(u * Math.PI) - (aturan.juntaiUjung || 0.13) * u * u;
      const lipatV = Math.abs(pz) * (aturan.lipatanV || 0.22) * profil;
      pos.setXYZ(i, u, py * Math.max(0.35, profil) + lengkung + lipatV, zBaru);
    }
  }

  if (typeof gg.computeVertexNormals === 'function') gg.computeVertexNormals();
  return gg;
}

function buatTeksturDaun(THREE, namaJenis, hexWarna, hexTulang) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = hexWarna;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = hexTulang;

  if (namaJenis === 'anggur') {
    // 5 tulang daun menjari dari pangkal tangkai di sisi kiri-tengah
    const ox = 26, oy = 64;
    ctx.fillRect(ox, oy - 2, 92, 4);
    for (const kemiringan of [-0.55, -0.25, 0.25, 0.55]) {
      for (let t = 4; t <= 80; t += 4) {
        const px = ox + t * Math.cos(kemiringan);
        const py = oy + t * Math.sin(kemiringan);
        ctx.fillRect(px, py - 1.5, 5, 3);
      }
    }
  } else {
    ctx.fillRect(0, 62, 118, 4);
    for (let vx = 18; vx <= 98; vx += 18) {
      ctx.fillRect(vx, 32, 3, 28);
      ctx.fillRect(vx, 68, 3, 28);
    }
  }
  return new THREE.CanvasTexture(c);
}

function buatDaun(THREE, induk, opsi = {}, alat = {}) {
  const namaJenis = ATURAN_DAUN.jenis[opsi.jenis] ? opsi.jenis : 'oval';
  const aturan = ATURAN_DAUN.jenis[namaJenis];
  const panjang = opsi.panjang || aturan.panjangDefault;
  const lebar = opsi.lebar || aturan.lebarDefault;
  const warna = opsi.warna || aturan.warnaDefault;
  const tulang = opsi.tulang || aturan.tulangDefault;

  const wad = new THREE.Group();
  wad.position.set(opsi.x || 0, opsi.y || 0, opsi.z || 0);
  wad.rotation.set(opsi.rx || 0, opsi.ry || 0, opsi.rz || 0);

  const kunciGeo = `daun:${namaJenis}`;
  const gDaun = typeof alat.geo === 'function'
    ? alat.geo(kunciGeo, () => buatGeometriDaun(THREE, namaJenis, aturan))
    : buatGeometriDaun(THREE, namaJenis, aturan);

  const hexW = '#' + (typeof warna === 'number' ? warna.toString(16).padStart(6, '0') : '3b8f42');
  const hexT = '#' + (typeof tulang === 'number' ? tulang.toString(16).padStart(6, '0') : '62b858');
  let matDaun = typeof alat.bahan === 'function'
    ? alat.bahan(warna)
    : new THREE.MeshLambertMaterial({ color: warna });

  if (typeof document !== 'undefined' && typeof THREE.CanvasTexture === 'function') {
    const kMat = `daun:${namaJenis}:${hexW}:${hexT}`;
    if (alat.bahanMap && alat.bahanMap.has(kMat)) {
      matDaun = alat.bahanMap.get(kMat);
    } else {
      matDaun = new THREE.MeshLambertMaterial({ map: buatTeksturDaun(THREE, namaJenis, hexW, hexT) });
      if (alat.bahanMap) alat.bahanMap.set(kMat, matDaun);
    }
  }

  const helaian = new THREE.Mesh(gDaun, matDaun);
  helaian.scale.set(panjang, panjang, lebar);
  wad.add(helaian);

  // Gagang pangkal daun (petiole) halus menempel di tangkai tanpa menembus helaian
  const gGagang = typeof alat.geo === 'function'
    ? alat.geo('daunPetiole', () => new THREE.CylinderGeometry(0.04, 0.05, 1, 6))
    : new THREE.CylinderGeometry(0.04, 0.05, 1, 6);
  const mGagang = typeof alat.bahan === 'function'
    ? alat.bahan(tulang)
    : new THREE.MeshLambertMaterial({ color: tulang });
  const gagang = new THREE.Mesh(gGagang, mGagang);
  const tangkaiPanjang = panjang * (namaJenis === 'anggur' ? 0.24 : 0.16);
  gagang.scale.set(lebar * 0.9, tangkaiPanjang, lebar * 0.9);
  gagang.rotation.z = -Math.PI / 2;
  gagang.position.set(namaJenis === 'anggur' ? tangkaiPanjang * 0.42 : 0.002, 0, 0);
  wad.add(gagang);

  if (induk) induk.add(wad);
  return wad;
}
