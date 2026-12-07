// Properti Motor Patroli Khusus Hansip ('motorHansip', panjang ~2.18m, tinggi ~1.28m, tinggi jok ~0.85m)
// Desain motor patroli Pos Ronda yang proporsional & realistis: rangka trellis terbuka, mesin bersirip,
// tangki terpahat hijau tua + strip emas, shroud radiator, jok tandem 2 tingkat, box samping patroli,
// lampu strobo kuning bertiang di rak belakang, garpu USD emas, spakbor, windshield patroli, & suspensi aktif.
const _geoMotorHansipCache = new WeakMap();

function _ambilGeometriMotorHansip(THREE) {
  if (_geoMotorHansipCache.has(THREE)) return _geoMotorHansipCache.get(THREE);
  const res = { tangki: null, shroud: null, buritan: null, jok: null, kedok: null };
  if (typeof THREE.Shape !== 'function' || typeof THREE.ExtrudeGeometry !== 'function') {
    _geoMotorHansipCache.set(THREE, res);
    return res;
  }

  const buatEkstrusi = (titik, kedalaman, tebalBevel = 0.024, ukuranBevel = 0.018) => {
    const s = new THREE.Shape();
    s.moveTo(titik[0][0], titik[0][1]);
    for (let i = 1; i < titik.length; i++) s.lineTo(titik[i][0], titik[i][1]);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: kedalaman,
      bevelEnabled: tebalBevel > 0,
      bevelThickness: tebalBevel,
      bevelSize: ukuranBevel,
      bevelSegments: 4
    });
    if (typeof g.translate === 'function') g.translate(0, 0, -kedalaman * 0.5);
    if (typeof g.computeVertexNormals === 'function') g.computeVertexNormals();
    if (typeof g.rotateY === 'function') g.rotateY(-Math.PI / 2);
    return g;
  };

  // Tangki patroli terpahat kokoh menyambung mulus ke jok pengendara (y: 0.78..1.05, z: -0.06..+0.46)
  res.tangki = buatEkstrusi([
    [-0.06, 0.78], [0.12, 0.77], [0.36, 0.83], [0.46, 0.92],
    [0.44, 0.99], [0.32, 1.05], [0.18, 1.06], [0.04, 0.97], [-0.05, 0.86]
  ], 0.24, 0.042, 0.032);

  // Shroud radiator & penutup samping mesin
  res.shroud = buatEkstrusi([
    [0.10, 0.65], [0.34, 0.62], [0.51, 0.75], [0.49, 0.86], [0.40, 0.93], [0.18, 0.84]
  ], 0.28, 0.022, 0.016);

  // Buritan ekor patroli menyatu ke dudukan pannier & rak belakang
  res.buritan = buatEkstrusi([
    [-0.96, 0.89], [-0.62, 0.79], [-0.20, 0.77], [-0.08, 0.84],
    [-0.38, 0.88], [-0.70, 0.95], [-0.94, 0.96]
  ], 0.19, 0.022, 0.018);

  // Jok kulit tandem bertingkat (pengendara z ~ -0.22 y ~0.85, pembonceng z ~ -0.58 y ~0.94)
  res.jok = buatEkstrusi([
    [-0.78, 0.86], [-0.42, 0.83], [-0.08, 0.80], [-0.02, 0.84],
    [-0.28, 0.85], [-0.46, 0.94], [-0.76, 0.94]
  ], 0.22, 0.022, 0.018);

  // Kedok lampu depan touring patroli
  res.kedok = buatEkstrusi([
    [-0.14, 0.75], [0.05, 0.74], [0.14, 0.82], [0.13, 0.91], [0.05, 0.98], [-0.14, 0.95]
  ], 0.19, 0.024, 0.018);

  _geoMotorHansipCache.set(THREE, res);
  return res;
}

tambahProperti('motorHansip', (g, opsi, { THREE, benda, bahan, kotak, tabung, kerucut, cincin, kanvas }) => {
  const hijauHansip = opsi.warna || 0x245d34;
  const emas = 0xd9a62e;
  const gelap = 0x181c22;
  const trimAbu = 0x2a313c;
  const logam = 0xd2d8de;
  const jokWarna = 0x1e2228;
  const geo = _ambilGeometriMotorHansip(THREE);

  const radiusRoda = 0.33;
  const zPorosBelakang = -0.72;
  const porosWheelie = new THREE.Group();
  porosWheelie.position.set(0, radiusRoda, zPorosBelakang);
  g.add(porosWheelie);

  const bodi = new THREE.Group();
  bodi.position.set(0, -radiusRoda, -zPorosBelakang);
  porosWheelie.add(bodi);
  if (g.rotation) g.rotation.order = 'YXZ';

  // Roda berongga 5-palang lengkap cakram rem & pita emas pelek
  const buatRodaMotor = (induk, lebarBan, sisiRem = -1) => {
    const spin = new THREE.Group();
    induk.add(spin);

    const ban = cincin(spin, 0.255, 0.075, 10, 24, 0x171a1f, 0, 0, 0);
    ban.rotation.y = Math.PI / 2;
    ban.scale.set(1, 1, lebarBan / 0.14);

    const pelekLuar = cincin(spin, 0.195, 0.017, 8, 22, 0x3b434e, 0, 0, 0);
    pelekLuar.rotation.y = Math.PI / 2;

    for (const rotPita of [0, Math.PI]) {
      const pita = cincin(spin, 0.205, 0.007, 6, 12, emas, 0, 0, 0, Math.PI * 0.52);
      pita.rotation.y = Math.PI / 2;
      pita.rotation.x = rotPita;
    }

    const hub = tabung(spin, 0.056, 0.056, lebarBan * 0.85, 12, trimAbu, 0, 0, 0);
    hub.rotation.z = Math.PI / 2;

    for (let p = 0; p < 5; p++) {
      const a = (p * Math.PI * 2) / 5;
      const palang = kotak(spin, lebarBan * 0.36, 0.15, 0.026, logam, 0, Math.cos(a) * 0.115, Math.sin(a) * 0.115);
      palang.rotation.x = a;
    }

    const cakram = cincin(spin, 0.115, 0.020, 4, 18, 0xb8c2cc, sisiRem * (lebarBan * 0.56), 0, 0);
    cakram.rotation.y = Math.PI / 2;
    cakram.scale.set(1, 1, 0.35);
    for (let b = 0; b < 5; b++) {
      const ab = (b * Math.PI * 2) / 5;
      tabung(spin, 0.009, 0.009, 0.018, 6, emas, sisiRem * (lebarBan * 0.56), Math.cos(ab) * 0.072, Math.sin(ab) * 0.072).rotation.z = Math.PI / 2;
    }
    kotak(induk, 0.036, 0.075, 0.058, 0xdc2626, sisiRem * (lebarBan * 0.56), 0.045, -0.105);
    return spin;
  };

  // 1. Rangka trellis besi terbuka, blok mesin bersirip, tangki terpahat, jok tandem, & pijakan kaki tepat di kaki pengendara/pembonceng
  kotak(bodi, 0.22, 0.28, 0.38, trimAbu, 0, 0.44, 0.12);
  for (let fy = 0; fy < 5; fy++) {
    kotak(bodi, 0.27, 0.022, 0.24, logam, 0, 0.43 + fy * 0.044, 0.15);
  }
  for (const sx of [-1, 1]) {
    kotak(bodi, 0.048, 0.17, 0.24, gelap, sx * 0.13, 0.35, 0.08);
    // Rangka utama & sub-frame menyambung rapat tangki, mesin, & buritan tanpa celah kosong
    kotak(bodi, 0.028, 0.036, 0.56, 0x164e2e, sx * 0.125, 0.71, 0.10).rotation.x = -0.26;
    kotak(bodi, 0.026, 0.032, 0.46, 0x164e2e, sx * 0.120, 0.57, -0.02).rotation.x = 0.56;
    kotak(bodi, 0.028, 0.034, 0.56, trimAbu, sx * 0.110, 0.74, -0.45).rotation.x = -0.22;
    kotak(bodi, 0.022, 0.28, 0.034, trimAbu, sx * 0.110, 0.61, -0.24);
    // Crashbar besi pelindung mesin samping kiri-kanan (ciri khas motor patroli)
    tabung(bodi, 0.014, 0.014, 0.32, 8, logam, sx * 0.21, 0.48, 0.30).rotation.x = 0.28;
    tabung(bodi, 0.013, 0.013, 0.14, 6, logam, sx * 0.16, 0.56, 0.34).rotation.z = Math.PI / 2;

    // Footpeg pengendara (x=±0.24, y=0.36, z=-0.06) & pembonceng (x=±0.22, y=0.46, z=-0.46)
    tabung(bodi, 0.013, 0.013, 0.11, 6, logam, sx * 0.22, 0.36, -0.06).rotation.z = Math.PI / 2;
    kotak(bodi, 0.048, 0.024, 0.060, gelap, sx * 0.27, 0.36, -0.06);
    tabung(bodi, 0.012, 0.012, 0.10, 6, logam, sx * 0.20, 0.46, -0.46).rotation.z = Math.PI / 2;
    kotak(bodi, 0.042, 0.020, 0.052, gelap, sx * 0.25, 0.46, -0.46);
  }
  kotak(bodi, 0.26, 0.22, 0.045, gelap, 0, 0.55, 0.42).rotation.x = -0.28; // radiator depan
  kotak(bodi, 0.23, 0.11, 0.38, gelap, 0, 0.26, 0.16);                    // undercowl bawah mesin

  // Pegas monoshock belakang emas
  const pegasBelakang = new THREE.Group();
  pegasBelakang.position.set(0, 0.64, -0.26);
  pegasBelakang.rotation.x = 0.46;
  tabung(pegasBelakang, 0.018, 0.018, 0.28, 8, logam, 0, -0.14, 0);
  for (let r = 0; r < 5; r++) {
    const lilitan = cincin(pegasBelakang, 0.034, 0.010, 6, 12, emas, 0, -0.04 - r * 0.044, 0);
    lilitan.rotation.x = Math.PI / 2;
  }
  bodi.add(pegasBelakang);

  if (geo.tangki) {
    benda(bodi, geo.tangki, bahan(hijauHansip), 0, 0, 0);
    benda(bodi, geo.shroud, bahan(hijauHansip), 0, 0, 0);
    benda(bodi, geo.buritan, bahan(hijauHansip), 0, 0, 0);
    benda(bodi, geo.jok, bahan(jokWarna), 0, 0, 0);
  } else {
    kotak(bodi, 0.30, 0.25, 0.48, hijauHansip, 0, 0.90, 0.18);
    kotak(bodi, 0.31, 0.22, 0.38, hijauHansip, 0, 0.76, 0.28);
    kotak(bodi, 0.24, 0.17, 0.80, hijauHansip, 0, 0.85, -0.54);
    kotak(bodi, 0.25, 0.12, 0.74, jokWarna, 0, 0.86, -0.38);
  }
  // Tutup tangki krom + strip emas samping tangki
  kotak(bodi, 0.13, 0.045, 0.17, logam, 0, 1.03, 0.24);
  for (const sx of [-1, 1]) {
    kotak(bodi, 0.016, 0.055, 0.38, emas, sx * 0.142, 0.90, 0.20);
  }

  // Twin side pannier box patroli menempel rapat pada sub-frame belakang + stiker HANSIP + behel & tiang lampu patroli
  for (const sx of [-1, 1]) {
    kotak(bodi, 0.16, 0.22, 0.36, trimAbu, sx * 0.20, 0.76, -0.78);
    kotak(bodi, 0.17, 0.05, 0.37, hijauHansip, sx * 0.20, 0.86, -0.78);
    kotak(bodi, 0.172, 0.025, 0.35, emas, sx * 0.20, 0.83, -0.78);
    const stiker = kanvas(bodi, 0.30, 0.10, '#245d34', (ctx, cw, ch) => {
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('HANSIP', cw / 2, ch / 2);
    }, sx * 0.285, 0.76, -0.78, [120, 40]);
    stiker.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
  }
  // Rak besi chrome belakang + tiang & lampu strobo patroli kuning (terpasang menempel kuat ke buritan)
  kotak(bodi, 0.24, 0.030, 0.20, logam, 0, 0.96, -0.94);
  for (const sx of [-0.10, 0.10]) {
    kotak(bodi, 0.026, 0.026, 0.24, logam, sx, 0.94, -0.82);
  }
  const tiangPatroli = tabung(bodi, 0.020, 0.024, 0.24, 8, logam, 0.06, 1.08, -0.98);
  const lampuPatroli = tabung(bodi, 0.052, 0.058, 0.13, 12, 0xfacc15, 0.06, 1.22, -0.98, { emissive: 0xca8a04 });
  kotak(bodi, 0.11, 0.03, 0.11, gelap, 0.06, 1.15, -0.98);

  // 2. Spakbor belakang, plat nomor HANSIP, lampu rem LED & pendar rem
  const platMotor = kanvas(bodi, 0.16, 0.095, '#164e2e', (ctx, cw, ch) => {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    if (typeof ctx.strokeRect === 'function') ctx.strokeRect(4, 4, cw - 8, ch - 8);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HANSIP 01', cw / 2, ch / 2);
  }, 0, 0.69, -1.03, [160, 96]);
  platMotor.rotation.y = Math.PI;
  platMotor.rotation.x = 0.28;
  kotak(bodi, 0.04, 0.20, 0.045, gelap, 0, 0.79, -0.97).rotation.x = 0.48;

  const matLampuRem = new THREE.MeshLambertMaterial({ color: 0xdc2626, emissive: 0x3b080d });
  const lampuRem = benda(bodi, new THREE.BoxGeometry(0.16, 0.058, 0.042), matLampuRem, 0, 0.91, -0.99);
  const pendarRem = typeof buatHaloRem === 'function'
    ? buatHaloRem(THREE, bodi, { x: 0, y: 0.91, z: -1.02, ukuran: 0.56, warna: 0xff223d, opacity: 0.78 })
    : (() => {
        const p = kerucut(bodi, 0.34, 1.15, 12, 0xff2b43, 0, 0.90, -1.56, { emissive: 0xff1e38, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide });
        p.rotation.x = Math.PI / 2;
        p.visible = false;
        return p;
      })();
  for (const sx of [-1, 1]) {
    kotak(bodi, 0.042, 0.026, 0.026, 0xf59e0b, sx * 0.12, 0.84, -0.99, { emissive: 0xb45309 });
  }

  // 3. Leher knalpot melengkung & silencer krom samping kanan + api turbo
  tabung(bodi, 0.024, 0.026, 0.52, 8, 0x9ca3af, 0.16, 0.30, -0.02).rotation.x = Math.PI / 2 - 0.12;
  tabung(bodi, 0.046, 0.054, 0.52, 10, logam, 0.20, 0.44, -0.50).rotation.x = Math.PI / 2 - 0.26;
  tabung(bodi, 0.048, 0.048, 0.07, 10, gelap, 0.20, 0.51, -0.74).rotation.x = Math.PI / 2 - 0.26;
  const apiTurbo = kerucut(bodi, 0.048, 0.30, 8, 0x38bdf8, 0.20, 0.56, -0.92, {
    emissive: 0x0ea5e9,
    opacity: 0.88,
    depthWrite: false
  });
  apiTurbo.rotation.x = -Math.PI / 2 - 0.26;
  apiTurbo.visible = false;

  // 4. Lengan ayun & roda belakang + hugger spakbor
  const lenganAyun = new THREE.Group();
  lenganAyun.position.set(0, radiusRoda, -0.72);
  g.add(lenganAyun);
  const rodaBelakang = buatRodaMotor(lenganAyun, 0.165, 1);
  for (const sx of [-1, 1]) {
    kotak(lenganAyun, 0.045, 0.06, 0.56, trimAbu, sx * 0.115, 0.03, 0.26).rotation.x = -0.08;
  }
  kotak(lenganAyun, 0.18, 0.04, 0.28, gelap, 0, 0.35, 0.08).rotation.x = -0.35;

  // 5. Standar samping lipat keluar saat parkir (rotX=0.10, rotZ=-0.28), terlipat rata saat dinaiki
  const standar = new THREE.Group();
  standar.position.set(-0.16, 0.34, -0.06);
  tabung(standar, 0.013, 0.011, 0.35, 6, logam, 0, -0.175, 0);
  kotak(standar, 0.05, 0.016, 0.06, gelap, 0, -0.345, 0);
  standar.rotation.set(0.10, 0, -0.28);
  bodi.add(standar);

  // 6. Rakitan kemudi depan, USD fork emas, spakbor depan, kedok lampu patroli, visor bening, spidometer, setang & handgrip presisi di tangan pengendara
  const porosKemudi = new THREE.Group();
  porosKemudi.position.set(0, -radiusRoda, 0.74 - zPorosBelakang);
  porosWheelie.add(porosKemudi);

  const wadahDepan = new THREE.Group();
  wadahDepan.position.set(0, radiusRoda, 0);
  porosKemudi.add(wadahDepan);
  const rodaDepan = buatRodaMotor(wadahDepan, 0.125, -1);
  for (const sx of [-1, 1]) {
    const stanchion = tabung(wadahDepan, 0.020, 0.020, 0.42, 8, logam, sx * 0.105, 0.18, -0.07);
    stanchion.rotation.x = -0.38;
  }
  kotak(wadahDepan, 0.16, 0.045, 0.40, hijauHansip, 0, 0.34, 0.02).rotation.x = 0.06; // spakbor depan hijau hansip

  const forkAtasGrup = new THREE.Group();
  porosKemudi.add(forkAtasGrup);
  for (const sx of [-1, 1]) {
    const forkAtas = tabung(forkAtasGrup, 0.028, 0.028, 0.44, 8, emas, sx * 0.105, 0.82, -0.19);
    forkAtas.rotation.x = -0.38;
  }
  kotak(forkAtasGrup, 0.26, 0.036, 0.11, gelap, 0, 1.01, -0.26).rotation.x = -0.38;
  kotak(forkAtasGrup, 0.25, 0.032, 0.10, gelap, 0, 0.72, -0.15).rotation.x = -0.38;

  if (geo.kedok) {
    benda(forkAtasGrup, geo.kedok, bahan(hijauHansip), 0, 0, -0.02);
  } else {
    kotak(forkAtasGrup, 0.22, 0.22, 0.20, hijauHansip, 0, 0.85, -0.06).rotation.x = -0.25;
  }
  const matLampuDepan = new THREE.MeshLambertMaterial({ color: 0xf8fafc, emissive: 0x3b4858 });
  const lampuDepan = benda(forkAtasGrup, new THREE.BoxGeometry(0.16, 0.10, 0.044), matLampuDepan, 0, 0.84, 0.10);
  const sorotDepan = typeof buatBerkasVolumetrik === 'function'
    ? buatBerkasVolumetrik(THREE, forkAtasGrup, { x: 0, y: 0.84, z: 0.12, radiusDekat: 0.09, radiusJauh: 0.92, panjang: 5.0, warna: 0xfff6d2, opacity: 0.24, kemiringan: 0.12 })
    : (() => {
        const k = kerucut(forkAtasGrup, 0.76, 4.5, 14, 0xfff8cf, 0, 0.66, 2.34, { emissive: 0xfef3c7, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
        k.rotation.x = -Math.PI / 2 - 0.06;
        k.visible = false;
        return k;
      })();
  kotak(forkAtasGrup, 0.19, 0.022, 0.04, emas, 0, 0.91, 0.09, { emissive: 0xca8a04 }); // strip alis kuning
  kotak(forkAtasGrup, 0.24, 0.22, 0.02, 0xbae6fd, 0, 1.07, -0.05, { opacity: 0.56, depthWrite: false }).rotation.x = -0.58; // windshield patroli tinggi
  kotak(forkAtasGrup, 0.14, 0.07, 0.03, 0x22d3ee, 0, 1.01, -0.14, { emissive: 0x0e7490 }).rotation.x = -0.68;

  // Setang tepat berada pada jangkauan tangan pose 'duduk_motor' (±0.31, 1.105, -0.36 lokal -> z=+0.38 dunia)
  kotak(forkAtasGrup, 0.56, 0.032, 0.036, logam, 0, 1.105, -0.36);
  for (const sx of [-1, 1]) {
    tabung(forkAtasGrup, 0.014, 0.014, 0.11, 6, logam, sx * 0.08, 1.055, -0.31).rotation.x = -0.45;
    const grip = tabung(forkAtasGrup, 0.023, 0.023, 0.13, 8, gelap, sx * 0.31, 1.105, -0.36);
    grip.rotation.z = Math.PI / 2;
    // Handguard hijau hansip depan stang & tuas rem
    kotak(forkAtasGrup, 0.11, 0.048, 0.026, hijauHansip, sx * 0.31, 1.105, -0.31);
    kotak(forkAtasGrup, 0.10, 0.015, 0.02, logam, sx * 0.28, 1.095, -0.33);
    const tangkaiSpion = tabung(forkAtasGrup, 0.009, 0.009, 0.15, 6, gelap, sx * 0.24, 1.18, -0.35);
    tangkaiSpion.rotation.z = -sx * 0.30;
    kotak(forkAtasGrup, 0.11, 0.06, 0.028, gelap, sx * 0.29, 1.25, -0.35);
    kotak(forkAtasGrup, 0.09, 0.044, 0.012, 0xdbeafe, sx * 0.29, 1.25, -0.365);
  }

  g.userData.motorHansip = {
    bodi,
    lampuPatroli,
    tiangPatroli,
    standar
  };

  g.userData.kendaraan = {
    jenis: 'motor',
    subJenis: 'hansip',
    nama: 'Motor Patroli Hansip',
    bodi,
    porosWheelie,
    titikPorosWheelie: { y: radiusRoda, z: zPorosBelakang },
    porosKemudi,
    standar,
    suspensi: {
      forkAtas: forkAtasGrup,
      lenganAyun,
      pegasBelakang,
      rake: 0.38
    },
    rodaSemua: [
      { belok: null, spin: rodaDepan, depan: true },
      { belok: null, spin: rodaBelakang, depan: false }
    ],
    rodaDepan: [],
    stir: null,
    lampuRem: [lampuRem],
    pendarRem: [pendarRem],
    lampuDepan: [lampuDepan],
    sorotDepan: [sorotDepan],
    knalpotApi: [apiTurbo],
    ujungKnalpot: { x: 0.20, y: 0.56, z: -0.94 },
    titikRodaJejak: [
      { x: 0, z: zPorosBelakang, lebar: 0.165 },
      { x: 0, z: 0.74, lebar: 0.125 }
    ],
    // Selaras 100% dengan pose 'duduk_motor': pengemudi duduk tepat di jok depan (z=-0.22), tangan memegang stang, kaki di footpeg;
    // pembonceng duduk rapi di jok belakang (z=-0.58)
    kursiSupir: { x: 0, y: 0.57, z: -0.22 },
    kursiPenumpang: { x: 0, y: 0.66, z: -0.58 },
    titikMasuk: { x: 0.95, y: 0, z: -0.18 },
    skalaSupir: typeof ATURAN_PROPORSI !== 'undefined' ? ATURAN_PROPORSI.skalaKarakterPeta : 0.72,
    panjang: 2.18,
    lebar: 0.86,
    tinggi: 1.28,
    lebarSumbu: 0.44,
    panjangSumbu: 1.46,
    radiusRoda,
    massa: 185,
    kecepatan: 0,
    sudutStir: 0,
    putaranRoda: 0,
    putaranRodaDepan: 0,
    sudutWheelie: 0,
    rollJatuh: 0,
    turbo: false
  };
}, { tipe: 'kendaraan' });
