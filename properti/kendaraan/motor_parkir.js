// Properti sepeda motor sport/naked proporsional & realistis (panjang ~2.16m, tinggi ~1.24m, tinggi jok ~0.84m):
// roda berjari-jari 5-palang berongga (putaran ban terlihat jelas), mesin & rangka trellis terbuka,
// tangki terpahat, kedok lampu aerodinamis, garpu depan USD teleskopik + lengan ayun & pegas monoshock bergerak.
const _geoMotorCache = new WeakMap();

function _ambilGeometriMotor(THREE) {
  if (_geoMotorCache.has(THREE)) return _geoMotorCache.get(THREE);
  const res = { tangki: null, shroud: null, buritan: null, jok: null, kedok: null };
  if (typeof THREE.Shape !== 'function' || typeof THREE.ExtrudeGeometry !== 'function') {
    _geoMotorCache.set(THREE, res);
    return res;
  }

  const buatEkstrusi = (titik, kedalaman, tebalBevel = 0.025, ukuranBevel = 0.02) => {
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

  // Tangki bahan bakar terpahat halus bertulang bahu ramping (y: 0.78..1.06, z: -0.06..+0.46)
  res.tangki = buatEkstrusi([
    [-0.06, 0.78], [0.12, 0.77], [0.36, 0.83], [0.46, 0.92],
    [0.44, 0.99], [0.32, 1.05], [0.18, 1.06], [0.04, 0.97], [-0.05, 0.86]
  ], 0.22, 0.044, 0.034);

  // Shroud sayap samping aerodinamis menyempit di area lutut pengendara
  res.shroud = buatEkstrusi([
    [0.10, 0.65], [0.34, 0.62], [0.51, 0.75], [0.49, 0.86], [0.40, 0.93], [0.18, 0.84]
  ], 0.27, 0.024, 0.018);

  // Buritan ekor sport meruncing mulus ke belakang
  res.buritan = buatEkstrusi([
    [-0.94, 0.88], [-0.62, 0.78], [-0.20, 0.76], [-0.08, 0.83],
    [-0.36, 0.87], [-0.66, 0.93], [-0.91, 0.96]
  ], 0.17, 0.024, 0.018);

  // Jok kulit bertingkat ergonomis ramping (pengendara y ~0.85, pembonceng y ~0.95)
  res.jok = buatEkstrusi([
    [-0.72, 0.86], [-0.42, 0.83], [-0.10, 0.80], [-0.03, 0.84],
    [-0.28, 0.85], [-0.45, 0.94], [-0.70, 0.95]
  ], 0.20, 0.022, 0.018);

  // Kedok lampu depan aerodinamis menukik halus ke depan
  res.kedok = buatEkstrusi([
    [-0.14, 0.75], [0.04, 0.74], [0.13, 0.82], [0.12, 0.90], [0.05, 0.97], [-0.13, 0.94]
  ], 0.17, 0.026, 0.020);

  _geoMotorCache.set(THREE, res);
  return res;
}

tambahProperti('motorParkir', (g, opsi, { THREE, benda, bahan, kotak, tabung, kerucut, cincin, kanvas }) => {
  const cat = opsi.warna || 0xd9473f;
  const gelap = 0x181c22;
  const trimAbu = 0x2a313c;
  const logam = 0xd2d8de;
  const emasFork = 0xd9a62e;
  const jokWarna = 0x1e2228;
  const geo = _ambilGeometriMotor(THREE);

  const radiusRoda = 0.33;
  const zPorosBelakang = -0.72;
  const porosWheelie = new THREE.Group();
  porosWheelie.position.set(0, radiusRoda, zPorosBelakang);
  g.add(porosWheelie);

  const bodi = new THREE.Group();
  bodi.position.set(0, -radiusRoda, -zPorosBelakang);
  porosWheelie.add(bodi);
  if (g.rotation) g.rotation.order = 'YXZ';

  // Roda berongga realistis (ban Torus + pelek + pita warna + 5 palang terpisah + cakram rem berlubang)
  const buatRodaMotor = (induk, lebarBan, sisiRem = -1) => {
    const spin = new THREE.Group();
    induk.add(spin);

    const ban = cincin(spin, 0.255, 0.075, 10, 24, 0x171a1f, 0, 0, 0);
    ban.rotation.y = Math.PI / 2;
    ban.scale.set(1, 1, lebarBan / 0.14);

    const pelekLuar = cincin(spin, 0.195, 0.017, 8, 22, 0x3b434e, 0, 0, 0);
    pelekLuar.rotation.y = Math.PI / 2;

    // Pita warna pelek terputus (2 segmen) agar putaran ban tampak sangat jelas saat melaju
    for (const rotPita of [0, Math.PI]) {
      const pita = cincin(spin, 0.205, 0.007, 6, 12, cat, 0, 0, 0, Math.PI * 0.52);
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

    // Rotor cakram rem logam mengilap & 5 baut rotor + kaliper rem merah tetap pada dudukan garpu
    const cakram = cincin(spin, 0.115, 0.020, 4, 18, 0xb8c2cc, sisiRem * (lebarBan * 0.56), 0, 0);
    cakram.rotation.y = Math.PI / 2;
    cakram.scale.set(1, 1, 0.35);
    for (let b = 0; b < 5; b++) {
      const ab = (b * Math.PI * 2) / 5;
      tabung(spin, 0.009, 0.009, 0.018, 6, emasFork, sisiRem * (lebarBan * 0.56), Math.cos(ab) * 0.072, Math.sin(ab) * 0.072).rotation.z = Math.PI / 2;
    }
    kotak(induk, 0.036, 0.075, 0.058, 0xdc2626, sisiRem * (lebarBan * 0.56), 0.045, -0.105);
    return spin;
  };

  // 1. Rangka trellis terbuka, blok mesin bersirip, tangki, shroud ramping, jok, & bodi buritan
  kotak(bodi, 0.22, 0.28, 0.38, trimAbu, 0, 0.44, 0.12);                 // blok mesin & transmisi
  for (let fy = 0; fy < 5; fy++) {
    kotak(bodi, 0.27, 0.022, 0.24, logam, 0, 0.43 + fy * 0.044, 0.15);   // sirip pendingin silinder
  }
  for (const sx of [-1, 1]) {
    kotak(bodi, 0.048, 0.17, 0.24, gelap, sx * 0.13, 0.35, 0.08);        // bak kopling & magnet
    // Rangka trellis pipa segitiga merah/abu-abu di samping tangki & mesin
    kotak(bodi, 0.028, 0.034, 0.54, logam, sx * 0.125, 0.72, 0.10).rotation.x = -0.26;
    kotak(bodi, 0.026, 0.032, 0.44, logam, sx * 0.120, 0.58, -0.02).rotation.x = 0.55;
    kotak(bodi, 0.026, 0.032, 0.52, trimAbu, sx * 0.105, 0.74, -0.44).rotation.x = -0.24; // sub-frame buritan
    // Footpeg pengendara & pembonceng
    tabung(bodi, 0.013, 0.013, 0.11, 6, logam, sx * 0.22, 0.36, -0.06).rotation.z = Math.PI / 2;
    kotak(bodi, 0.046, 0.022, 0.058, gelap, sx * 0.27, 0.36, -0.06);
    tabung(bodi, 0.011, 0.011, 0.09, 6, logam, sx * 0.20, 0.50, -0.48).rotation.z = Math.PI / 2;
  }
  kotak(bodi, 0.26, 0.22, 0.045, gelap, 0, 0.55, 0.42).rotation.x = -0.28; // radiator depan
  kotak(bodi, 0.22, 0.11, 0.36, gelap, 0, 0.26, 0.16);                    // undercowl bawah mesin

  // Shockbreaker monoshock belakang berulir pegas merah (terkompresi saat akselerasi/turun polisi tidur)
  const pegasBelakang = new THREE.Group();
  pegasBelakang.position.set(0, 0.64, -0.26);
  pegasBelakang.rotation.x = 0.46;
  tabung(pegasBelakang, 0.018, 0.018, 0.28, 8, logam, 0, -0.14, 0);
  for (let r = 0; r < 5; r++) {
    const lilitan = cincin(pegasBelakang, 0.034, 0.010, 6, 12, 0xdc2626, 0, -0.04 - r * 0.044, 0);
    lilitan.rotation.x = Math.PI / 2;
  }
  bodi.add(pegasBelakang);

  if (geo.tangki) {
    benda(bodi, geo.tangki, bahan(cat), 0, 0, 0);
    benda(bodi, geo.shroud, bahan(cat), 0, 0, 0);
    benda(bodi, geo.buritan, bahan(cat), 0, 0, 0);
    benda(bodi, geo.jok, bahan(jokWarna), 0, 0, 0);
  } else {
    kotak(bodi, 0.29, 0.25, 0.48, cat, 0, 0.90, 0.18);
    kotak(bodi, 0.30, 0.22, 0.38, cat, 0, 0.76, 0.28);
    kotak(bodi, 0.22, 0.17, 0.76, cat, 0, 0.85, -0.52);
    kotak(bodi, 0.24, 0.11, 0.68, jokWarna, 0, 0.86, -0.36);
  }
  kotak(bodi, 0.13, 0.045, 0.17, logam, 0, 1.03, 0.24); // tutup tangki metalik

  // 2. Tail tidy, plat nomor, lampu rem belakang LED menyala, & sein belakang
  const platMotor = kanvas(bodi, 0.16, 0.095, '#111418', (ctx, cw, ch) => {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    if (typeof ctx.strokeRect === 'function') ctx.strokeRect(4, 4, cw - 8, ch - 8);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('B 4512 RY', cw / 2, ch / 2);
  }, 0, 0.69, -1.00, [160, 96]);
  platMotor.rotation.y = Math.PI;
  platMotor.rotation.x = 0.28;
  kotak(bodi, 0.034, 0.18, 0.04, gelap, 0, 0.79, -0.94).rotation.x = 0.48;
  const matLampuRem = new THREE.MeshLambertMaterial({ color: 0xdc2626, emissive: 0x3b080d });
  const lampuRem = benda(bodi, new THREE.BoxGeometry(0.16, 0.058, 0.042), matLampuRem, 0, 0.90, -0.94);
  const pendarRem = typeof buatHaloRem === 'function'
    ? buatHaloRem(THREE, bodi, { x: 0, y: 0.90, z: -0.97, ukuran: 0.58, warna: 0xff223d, opacity: 0.78 })
    : (() => {
        const p = kerucut(bodi, 0.34, 1.15, 12, 0xff2b43, 0, 0.89, -1.52, { emissive: 0xff1e38, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide });
        p.rotation.x = Math.PI / 2;
        p.visible = false;
        return p;
      })();
  for (const sx of [-1, 1]) {
    kotak(bodi, 0.042, 0.026, 0.026, 0xf59e0b, sx * 0.115, 0.82, -0.95, { emissive: 0xb45309 });
  }

  // 3. Leher knalpot melengkung, silencer titanium samping kanan, & api turbo
  const pipaKnalpot = tabung(bodi, 0.024, 0.026, 0.52, 8, 0x9ca3af, 0.16, 0.30, -0.02);
  pipaKnalpot.rotation.x = Math.PI / 2 - 0.12;
  const knalpot = tabung(bodi, 0.046, 0.056, 0.52, 10, trimAbu, 0.20, 0.44, -0.50);
  knalpot.rotation.x = Math.PI / 2 - 0.28;
  tabung(bodi, 0.048, 0.048, 0.07, 10, gelap, 0.20, 0.51, -0.74).rotation.x = Math.PI / 2 - 0.28;
  const apiTurbo = kerucut(bodi, 0.048, 0.30, 8, 0x38bdf8, 0.20, 0.56, -0.92, {
    emissive: 0x0ea5e9,
    opacity: 0.88,
    depthWrite: false
  });
  apiTurbo.rotation.x = -Math.PI / 2 - 0.28;
  apiTurbo.visible = false;

  // 4. Lengan ayun belakang (swingarm berporos di as roda -0.72 agar ban selalu menapak tanah) & roda belakang
  const lenganAyun = new THREE.Group();
  lenganAyun.position.set(0, radiusRoda, -0.72);
  g.add(lenganAyun);
  const rodaBelakang = buatRodaMotor(lenganAyun, 0.165, 1);
  for (const sx of [-1, 1]) {
    kotak(lenganAyun, 0.045, 0.06, 0.56, logam, sx * 0.115, 0.03, 0.26).rotation.x = -0.08;
  }
  kotak(lenganAyun, 0.18, 0.04, 0.26, gelap, 0, 0.35, 0.08).rotation.x = -0.35; // hugger spakbor belakang

  // 5. Standar samping lipat (terbuka saat parkir, terlipat rapat saat dikendarai)
  // Standar samping lipat KE BELAKANG (-Z): turun saat parkir (rotX=0.10, rotZ=-0.28), terlipat rata ke belakang saat dinaiki (rotX=1.48, rotZ=-0.03)
  const standar = new THREE.Group();
  standar.position.set(-0.16, 0.34, -0.06);
  tabung(standar, 0.013, 0.011, 0.35, 6, logam, 0, -0.175, 0);
  kotak(standar, 0.05, 0.016, 0.06, gelap, 0, -0.345, 0);
  standar.rotation.set(0.10, 0, -0.28);
  bodi.add(standar);

  // 6. Rakitan Kemudi Depan Independen (berbelok mengikuti sudutStir & teleskopik shockbreaker depan, ikut terangkat saat wheelie)
  const porosKemudi = new THREE.Group();
  porosKemudi.position.set(0, -radiusRoda, 0.74 - zPorosBelakang);
  porosWheelie.add(porosKemudi);

  // Bagian unsprung depan: roda depan, cakram rem, spakbor, & pipa dalam krom (tetap menapak di y = radiusRoda)
  const wadahDepan = new THREE.Group();
  wadahDepan.position.set(0, radiusRoda, 0);
  porosKemudi.add(wadahDepan);
  const rodaDepan = buatRodaMotor(wadahDepan, 0.125, -1);
  for (const sx of [-1, 1]) {
    const stanchion = tabung(wadahDepan, 0.020, 0.020, 0.42, 8, logam, sx * 0.105, 0.18, -0.07);
    stanchion.rotation.x = -0.38;
  }
  kotak(wadahDepan, 0.155, 0.045, 0.38, cat, 0, 0.34, 0.02).rotation.x = 0.06; // spakbor depan membungkus ban

  // Bagian sprung depan: tabung USD emas luar, segitiga kemudi, kedok lampu aero, visor, spidometer, setang, & spion
  const forkAtasGrup = new THREE.Group();
  porosKemudi.add(forkAtasGrup);
  for (const sx of [-1, 1]) {
    const forkAtas = tabung(forkAtasGrup, 0.028, 0.028, 0.44, 8, emasFork, sx * 0.105, 0.82, -0.19);
    forkAtas.rotation.x = -0.38;
  }
  kotak(forkAtasGrup, 0.26, 0.036, 0.11, gelap, 0, 1.01, -0.26).rotation.x = -0.38;
  kotak(forkAtasGrup, 0.25, 0.032, 0.10, gelap, 0, 0.72, -0.15).rotation.x = -0.38;

  if (geo.kedok) {
    benda(forkAtasGrup, geo.kedok, bahan(cat), 0, 0, -0.02);
  } else {
    kotak(forkAtasGrup, 0.22, 0.22, 0.20, cat, 0, 0.85, -0.06).rotation.x = -0.25;
  }
  const matLampuDepan = new THREE.MeshLambertMaterial({ color: 0xf8fafc, emissive: 0x3b4858 });
  const lampuDepan = benda(forkAtasGrup, new THREE.BoxGeometry(0.16, 0.09, 0.042), matLampuDepan, 0, 0.84, 0.10);
  const sorotDepan = typeof buatBerkasVolumetrik === 'function'
    ? buatBerkasVolumetrik(THREE, forkAtasGrup, { x: 0, y: 0.84, z: 0.12, radiusDekat: 0.09, radiusJauh: 0.92, panjang: 5.0, warna: 0xfff6d2, opacity: 0.24, kemiringan: 0.12 })
    : (() => {
        const k = kerucut(forkAtasGrup, 0.76, 4.5, 14, 0xfff8cf, 0, 0.66, 2.34, { emissive: 0xfef3c7, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
        k.rotation.x = -Math.PI / 2 - 0.06;
        k.visible = false;
        return k;
      })();
  kotak(forkAtasGrup, 0.19, 0.022, 0.04, 0xe0f2fe, 0, 0.90, 0.09, { emissive: 0xbae6fd }); // alis DRL
  kotak(forkAtasGrup, 0.20, 0.16, 0.02, 0x1e293b, 0, 1.02, -0.03, { opacity: 0.72, depthWrite: false }).rotation.x = -0.62;
  kotak(forkAtasGrup, 0.14, 0.07, 0.03, 0x22d3ee, 0, 1.01, -0.14, { emissive: 0x0e7490 }).rotation.x = -0.68;

  // Setang kemudi lebar setinggi tangan pengendara (~1.07m) + handgrip + spion
  // Stang kemudi & grip tepat berada di posisi tangan pengendara (±0.31, 1.105, -0.36 lokal -> +0.38 dunia)
  kotak(forkAtasGrup, 0.56, 0.032, 0.036, logam, 0, 1.105, -0.36);
  for (const sx of [-1, 1]) {
    tabung(forkAtasGrup, 0.014, 0.014, 0.11, 6, logam, sx * 0.08, 1.055, -0.31).rotation.x = -0.45;
    const grip = tabung(forkAtasGrup, 0.023, 0.023, 0.13, 8, gelap, sx * 0.31, 1.105, -0.36);
    grip.rotation.z = Math.PI / 2;
    kotak(forkAtasGrup, 0.10, 0.015, 0.02, logam, sx * 0.28, 1.095, -0.32);
    const tangkaiSpion = tabung(forkAtasGrup, 0.009, 0.009, 0.15, 6, gelap, sx * 0.24, 1.18, -0.35);
    tangkaiSpion.rotation.z = -sx * 0.30;
    kotak(forkAtasGrup, 0.11, 0.06, 0.028, gelap, sx * 0.29, 1.25, -0.35);
    kotak(forkAtasGrup, 0.09, 0.044, 0.012, 0xdbeafe, sx * 0.29, 1.25, -0.365);
  }

  g.userData.kendaraan = {
    jenis: 'motor',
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
      { x: 0, z: -0.72, lebar: 0.165 },
      { x: 0, z: 0.74, lebar: 0.125 }
    ],
    kursiSupir: { x: 0, y: 0.57, z: -0.22 },
    skalaSupir: 0.72,
    panjang: 2.16,
    lebar: 0.82,
    tinggi: 1.24,
    lebarSumbu: 0.44,
    panjangSumbu: 1.46,
    radiusRoda,
    massa: 175,
    putaranRoda: 0,
    putaranRodaDepan: 0,
    sudutWheelie: 0,
    rollJatuh: 0,
    sudutStir: 0,
    kecepatan: 0,
    turbo: false
  };
});
