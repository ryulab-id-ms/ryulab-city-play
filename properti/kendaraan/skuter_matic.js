// Properti Skuter Matic modern realistis (panjang ~2.02m, tinggi ~1.22m):
// bodi ramping melengkung (tameng tirus, dek kaki step-through, pinggang ramping di bawah jok agar pengendara tidak tembus),
// roda 14-inci 6-palang berongga, CVT & dua shockbreaker belakang, standar lipat ke belakang (-Z),
// serta mekanisme lighting lampu depan (sorot jalan) & lampu rem belakang menyala terang saat direm.
const _geoSkuterCache = new WeakMap();

function _ambilGeometriSkuter(THREE) {
  if (_geoSkuterCache.has(THREE)) return _geoSkuterCache.get(THREE);
  const res = { tameng: null, bodi: null, jok: null, batok: null };
  if (typeof THREE.Shape !== 'function' || typeof THREE.ExtrudeGeometry !== 'function') {
    _geoSkuterCache.set(THREE, res);
    return res;
  }

  const buatEkstrusi = (titik, kedalaman, tebalBevel = 0.025, ukuranBevel = 0.022) => {
    const s = new THREE.Shape();
    s.moveTo(titik[0][0], titik[0][1]);
    for (let i = 1; i < titik.length; i++) s.lineTo(titik[i][0], titik[i][1]);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: kedalaman,
      bevelEnabled: tebalBevel > 0,
      bevelThickness: tebalBevel,
      bevelSize: ukuranBevel,
      bevelSegments: 3
    });
    if (typeof g.translate === 'function') g.translate(0, 0, -kedalaman * 0.5);
    if (typeof g.computeVertexNormals === 'function') g.computeVertexNormals();
    if (typeof g.rotateY === 'function') g.rotateY(-Math.PI / 2);
    return g;
  };

  // Tameng depan melengkung aerodinamis (moncong lancip melandai, bukan balok kotak)
  res.tameng = buatEkstrusi([
    [0.32, 0.28], [0.54, 0.32], [0.76, 0.44], [0.87, 0.58],
    [0.82, 0.74], [0.68, 0.89], [0.52, 0.96], [0.40, 0.90], [0.35, 0.58]
  ], 0.26, 0.036, 0.030);

  // Bodi belakang melengkung ramping di bawah jok (y <= 0.72 agar kaki/paha pengendara tidak tenggelam)
  res.bodi = buatEkstrusi([
    [-0.92, 0.70], [-0.74, 0.55], [-0.42, 0.46], [-0.08, 0.34],
    [0.02, 0.44], [-0.14, 0.69], [-0.48, 0.73], [-0.76, 0.78], [-0.91, 0.82]
  ], 0.28, 0.036, 0.028);

  // Jok empuk berkontur dengan tinggi permukaan pengendara y ~0.78
  res.jok = buatEkstrusi([
    [-0.78, 0.78], [-0.44, 0.74], [-0.10, 0.72], [-0.04, 0.77],
    [-0.36, 0.78], [-0.50, 0.85], [-0.76, 0.85]
  ], 0.23, 0.022, 0.018);

  // Batok setang kemudi matic menyatu ramping
  res.batok = buatEkstrusi([
    [-0.12, 0.99], [0.06, 0.98], [0.14, 1.05], [0.04, 1.12], [-0.12, 1.09]
  ], 0.24, 0.020, 0.016);

  _geoSkuterCache.set(THREE, res);
  return res;
}

tambahProperti('skuterMatic', (g, opsi, { THREE, benda, bahan, kotak, tabung, kerucut, cincin, kanvas }) => {
  const cat = opsi.warna || 0xe5e7eb;
  const aksen = opsi.aksen || 0x2563eb;
  const gelap = 0x1a1e24;
  const trimAbu = 0x2f3742;
  const logam = 0xd2d8df;
  const emasFork = 0xd9a62e;
  const jokWarna = 0x22262d;
  const geo = _ambilGeometriSkuter(THREE);

  const radiusRoda = 0.27;
  const zPorosBelakang = -0.68;
  const porosWheelie = new THREE.Group();
  porosWheelie.position.set(0, radiusRoda, zPorosBelakang);
  g.add(porosWheelie);

  const bodi = new THREE.Group();
  bodi.position.set(0, -radiusRoda, -zPorosBelakang);
  porosWheelie.add(bodi);
  if (g.rotation) g.rotation.order = 'YXZ';
  const buatRodaSkuter = (induk, lebarBan, pakaiCakram = true) => {
    const spin = new THREE.Group();
    induk.add(spin);

    const ban = cincin(spin, 0.205, 0.065, 10, 22, 0x16191e, 0, 0, 0);
    ban.rotation.y = Math.PI / 2;
    ban.scale.set(1, 1, lebarBan / 0.13);

    const pelekLuar = cincin(spin, 0.152, 0.016, 8, 20, 0x454e59, 0, 0, 0);
    pelekLuar.rotation.y = Math.PI / 2;

    for (const rotPita of [0, Math.PI]) {
      const pita = cincin(spin, 0.160, 0.007, 6, 12, aksen, 0, 0, 0, Math.PI * 0.52);
      pita.rotation.y = Math.PI / 2;
      pita.rotation.x = rotPita;
    }

    const hub = tabung(spin, 0.048, 0.048, lebarBan * 0.84, 12, trimAbu, 0, 0, 0);
    hub.rotation.z = Math.PI / 2;

    for (let p = 0; p < 6; p++) {
      const a = (p * Math.PI * 2) / 6;
      const palang = kotak(spin, lebarBan * 0.34, 0.115, 0.022, logam, 0, Math.cos(a) * 0.088, Math.sin(a) * 0.088);
      palang.rotation.x = a;
    }

    if (pakaiCakram) {
      const cakram = cincin(spin, 0.095, 0.017, 4, 16, 0xc0c8d0, -(lebarBan * 0.56), 0, 0);
      cakram.rotation.y = Math.PI / 2;
      cakram.scale.set(1, 1, 0.35);
      kotak(induk, 0.032, 0.065, 0.048, 0xdc2626, -(lebarBan * 0.56), 0.038, -0.088);
    }
    return spin;
  };

  // 1. Dek kaki step-through antiselip, rangka bawah, tameng ramping, bodi belakang, & jok empuk
  kotak(bodi, 0.38, 0.075, 0.54, gelap, 0, 0.245, 0.12);               // dek lantai step-through
  for (let kx = -0.13; kx <= 0.13; kx += 0.065) {
    kotak(bodi, 0.022, 0.014, 0.42, trimAbu, kx, 0.285, 0.12);          // karet pijakan antiselip
  }
  kotak(bodi, 0.18, 0.11, 0.36, gelap, 0, 0.30, 0.10);                  // punuk dek tengah rendah

  if (geo.tameng) {
    benda(bodi, geo.tameng, bahan(cat), 0, 0, 0);
    benda(bodi, geo.bodi, bahan(cat), 0, 0, 0);
    benda(bodi, geo.jok, bahan(jokWarna), 0, 0, 0);
  } else {
    kotak(bodi, 0.32, 0.54, 0.24, cat, 0, 0.62, 0.56).rotation.x = -0.26;
    kotak(bodi, 0.34, 0.32, 0.80, cat, 0, 0.56, -0.46);
    kotak(bodi, 0.26, 0.10, 0.70, jokWarna, 0, 0.76, -0.40);
  }

  // Dek dalam hitam pengemudi, dasi aksen depan, lampu utama LED proyektor + sorot jalan + windshield
  kotak(bodi, 0.28, 0.46, 0.07, gelap, 0, 0.64, 0.40).rotation.x = -0.22;
  kotak(bodi, 0.14, 0.20, 0.05, aksen, 0, 0.76, 0.75).rotation.x = -0.34;
  const matLampuDepan = new THREE.MeshLambertMaterial({ color: 0xf8fafc, emissive: 0x3b4858 });
  const lampuDepan = benda(bodi, new THREE.BoxGeometry(0.22, 0.085, 0.045), matLampuDepan, 0, 0.64, 0.87);
  kotak(bodi, 0.26, 0.020, 0.045, 0xe0f2fe, 0, 0.70, 0.84, { emissive: 0x60a5fa }); // alis DRL
  for (const sx of [-1, 1]) {
    kotak(bodi, 0.045, 0.030, 0.035, 0xf59e0b, sx * 0.135, 0.64, 0.84, { emissive: 0xb45309 });
  }
  kotak(bodi, 0.26, 0.19, 0.02, 0x1e293b, 0, 0.99, 0.66, { opacity: 0.72, depthWrite: false }).rotation.x = -0.58;

  // Berkas sorot cahaya lampu depan volumetrik lembut tanpa ujung tajam + pendar lensa
  const sorotDepan = typeof buatBerkasVolumetrik === 'function'
    ? buatBerkasVolumetrik(THREE, bodi, { x: 0, y: 0.64, z: 0.88, radiusDekat: 0.10, radiusJauh: 0.88, panjang: 4.8, warna: 0xfff6d2, opacity: 0.24, kemiringan: 0.11 })
    : (() => {
        const k = kerucut(bodi, 0.75, 4.4, 14, 0xfff8cf, 0, 0.50, 3.05, { emissive: 0xfef3c7, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
        k.rotation.x = -Math.PI / 2 - 0.06;
        k.visible = false;
        return k;
      })();

  // Behel pegangan belakang aluminium, lampu rem LED & halo pendar merah lembut saat mengerem
  kotak(bodi, 0.26, 0.032, 0.11, logam, 0, 0.84, -0.84);
  for (const sx of [-1, 1]) kotak(bodi, 0.036, 0.032, 0.22, logam, sx * 0.12, 0.83, -0.74);
  const matLampuRem = new THREE.MeshLambertMaterial({ color: 0xdc2626, emissive: 0x3b080d });
  const lampuRem = benda(bodi, new THREE.BoxGeometry(0.20, 0.060, 0.045), matLampuRem, 0, 0.77, -0.94);
  const pendarRem = typeof buatHaloRem === 'function'
    ? buatHaloRem(THREE, bodi, { x: 0, y: 0.77, z: -0.97, ukuran: 0.62, warna: 0xff223d, opacity: 0.78 })
    : (() => {
        const p = kerucut(bodi, 0.34, 1.15, 12, 0xff2b43, 0, 0.76, -1.52, { emissive: 0xff1e38, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide });
        p.rotation.x = Math.PI / 2;
        p.visible = false;
        return p;
      })();
  for (const sx of [-1, 1]) {
    kotak(bodi, 0.045, 0.028, 0.03, 0xf59e0b, sx * 0.135, 0.75, -0.93, { emissive: 0xb45309 });
  }

  const platSkuter = kanvas(bodi, 0.16, 0.09, '#111418', (ctx, cw, ch) => {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    if (typeof ctx.strokeRect === 'function') ctx.strokeRect(4, 4, cw - 8, ch - 8);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('B 2026 MT', cw / 2, ch / 2);
  }, 0, 0.59, -0.97, [160, 96]);
  platSkuter.rotation.y = Math.PI;
  platSkuter.rotation.x = 0.24;
  kotak(bodi, 0.04, 0.16, 0.04, gelap, 0, 0.67, -0.92).rotation.x = 0.42;

  // Dual shockbreaker belakang berulir pegas merah
  const pegasBelakang = new THREE.Group();
  pegasBelakang.position.set(0, 0.56, -0.58);
  for (const sx of [-1, 1]) {
    tabung(pegasBelakang, 0.014, 0.014, 0.25, 8, logam, sx * 0.135, -0.12, 0).rotation.x = 0.22;
    for (let r = 0; r < 5; r++) {
      const lilitan = cincin(pegasBelakang, 0.026, 0.008, 6, 10, 0xdc2626, sx * 0.135, -0.02 - r * 0.040, -r * 0.008);
      lilitan.rotation.x = Math.PI / 2;
    }
  }
  bodi.add(pegasBelakang);

  // 2. Knalpot skuter matic berpelindung panas + api turbo
  const knalpot = tabung(bodi, 0.044, 0.050, 0.46, 10, gelap, 0.19, 0.35, -0.54);
  knalpot.rotation.x = Math.PI / 2 - 0.22;
  kotak(bodi, 0.018, 0.062, 0.34, logam, 0.235, 0.35, -0.54).rotation.x = -0.22;
  const apiTurbo = kerucut(bodi, 0.044, 0.26, 8, 0x38bdf8, 0.19, 0.45, -0.84, {
    emissive: 0x0ea5e9, opacity: 0.88, depthWrite: false
  });
  apiTurbo.rotation.x = -Math.PI / 2 - 0.22;
  apiTurbo.visible = false;

  // 3. Lengan ayun & boks transmisi CVT kiri + roda belakang
  const lenganAyun = new THREE.Group();
  lenganAyun.position.set(0, radiusRoda, -0.68);
  g.add(lenganAyun);
  const rodaBelakang = buatRodaSkuter(lenganAyun, 0.145, false);
  kotak(lenganAyun, 0.088, 0.145, 0.48, trimAbu, -0.135, 0.03, 0.20);
  tabung(lenganAyun, 0.062, 0.062, 0.095, 12, gelap, -0.14, 0.01, 0.0).rotation.z = Math.PI / 2;
  tabung(lenganAyun, 0.082, 0.082, 0.095, 12, logam, -0.14, 0.06, 0.37).rotation.z = Math.PI / 2;
  kotak(lenganAyun, 0.15, 0.032, 0.22, gelap, 0, 0.29, 0.04).rotation.x = -0.28;

  // 4. Standar samping lipat KE BELAKANG (-Z): turun saat parkir (rotX=0.10, rotZ=-0.28), terlipat rata ke belakang saat dinaiki (rotX=1.48, rotZ=-0.03)
  const standar = new THREE.Group();
  standar.position.set(-0.17, 0.25, -0.04);
  tabung(standar, 0.012, 0.010, 0.25, 6, logam, 0, -0.125, 0);
  kotak(standar, 0.046, 0.015, 0.052, gelap, 0, -0.245, 0);
  standar.rotation.set(0.10, 0, -0.28);
  bodi.add(standar);

  // 5. Kemudi depan skuter (berbelok & posisi grip pas tepat di tangan pengendara, ikut terangkat saat wheelie)
  const porosKemudi = new THREE.Group();
  porosKemudi.position.set(0, -radiusRoda, 0.68 - zPorosBelakang);
  porosWheelie.add(porosKemudi);

  const wadahDepan = new THREE.Group();
  wadahDepan.position.set(0, radiusRoda, 0);
  porosKemudi.add(wadahDepan);
  const rodaDepan = buatRodaSkuter(wadahDepan, 0.12, true);
  for (const sx of [-1, 1]) {
    tabung(wadahDepan, 0.018, 0.018, 0.36, 8, logam, sx * 0.095, 0.16, -0.06).rotation.x = -0.34;
  }
  kotak(wadahDepan, 0.145, 0.042, 0.34, cat, 0, 0.29, 0.03).rotation.x = 0.06;

  const forkAtasGrup = new THREE.Group();
  porosKemudi.add(forkAtasGrup);
  for (const sx of [-1, 1]) {
    tabung(forkAtasGrup, 0.025, 0.025, 0.38, 8, emasFork, sx * 0.095, 0.74, -0.17).rotation.x = -0.34;
  }
  if (geo.batok) {
    benda(forkAtasGrup, geo.batok, bahan(cat), 0, 0, -0.34);
  } else {
    kotak(forkAtasGrup, 0.28, 0.13, 0.20, cat, 0, 1.06, -0.34);
  }
  kotak(forkAtasGrup, 0.15, 0.065, 0.03, 0x22d3ee, 0, 1.09, -0.34, { emissive: 0x0e7490 }).rotation.x = -0.78;
  kotak(forkAtasGrup, 0.54, 0.034, 0.038, gelap, 0, 1.075, -0.375); // posisi grip z = 0.68 - 0.375 = +0.305
  for (const sx of [-1, 1]) {
    tabung(forkAtasGrup, 0.022, 0.022, 0.14, 8, gelap, sx * 0.305, 1.075, -0.375).rotation.z = Math.PI / 2;
    kotak(forkAtasGrup, 0.11, 0.014, 0.02, logam, sx * 0.28, 1.065, -0.335);
    tabung(forkAtasGrup, 0.009, 0.009, 0.15, 6, logam, sx * 0.23, 1.15, -0.365).rotation.z = -sx * 0.28;
    kotak(forkAtasGrup, 0.105, 0.060, 0.026, gelap, sx * 0.28, 1.22, -0.365);
    kotak(forkAtasGrup, 0.085, 0.044, 0.012, 0xdbeafe, sx * 0.28, 1.22, -0.380);
  }

  g.userData.kendaraan = {
    jenis: 'skuter',
    bodi,
    porosWheelie,
    titikPorosWheelie: { y: radiusRoda, z: zPorosBelakang },
    porosKemudi,
    standar,
    suspensi: {
      forkAtas: forkAtasGrup,
      lenganAyun,
      pegasBelakang,
      rake: 0.34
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
    ujungKnalpot: { x: 0.19, y: 0.45, z: -0.84 },
    titikRodaJejak: [
      { x: 0, z: -0.68, lebar: 0.145 },
      { x: 0, z: 0.68, lebar: 0.120 }
    ],
    kursiSupir: { x: 0, y: 0.53, z: -0.18 },
    skalaSupir: 0.72,
    panjang: 2.02,
    lebar: 0.76,
    tinggi: 1.22,
    lebarSumbu: 0.42,
    panjangSumbu: 1.36,
    radiusRoda,
    massa: 115,
    putaranRoda: 0,
    putaranRodaDepan: 0,
    sudutWheelie: 0,
    rollJatuh: 0,
    sudutStir: 0,
    kecepatan: 0,
    turbo: false
  };
});
