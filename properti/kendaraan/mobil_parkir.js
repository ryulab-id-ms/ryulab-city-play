// Properti mobil sedan modern realistis: eksterior ber-wheel-arch & kabin berongga tirus (tumblehome),
// kaca trapesium presisi tanpa sudut mencuat, lampu LED menonjol rapi, interior lengkap (dasbor, layar, konsol, pedal, kursi),
// fungsi buka/tutup pintu kiri & kanan berengsel nyata, serta 4 roda 5-palang independen (putar & belok).
const _geoMobilCache = new WeakMap();

function _ambilGeometriMobil(THREE) {
  if (_geoMobilCache.has(THREE)) return _geoMobilCache.get(THREE);
  const res = { depan: null, belakang: null, kacaDepan: null, kacaBelakang: null, kacaPintu: null, kacaKuartal: null };
  if (typeof THREE.Shape !== 'function' || typeof THREE.ExtrudeGeometry !== 'function') {
    _geoMobilCache.set(THREE, res);
    return res;
  }

  const buatEkstrusi = (titik, kedalaman, tebalBevel = 0.035, ukuranBevel = 0.03) => {
    const s = new THREE.Shape();
    s.moveTo(titik[0][0], titik[0][1]);
    for (let i = 1; i < titik.length; i++) s.lineTo(titik[i][0], titik[i][1]);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: kedalaman,
      bevelEnabled: tebalBevel > 0,
      bevelThickness: tebalBevel,
      bevelSize: ukuranBevel,
      bevelSegments: tebalBevel > 0 ? 3 : 1
    });
    if (typeof g.translate === 'function') g.translate(0, 0, -kedalaman * 0.5);
    if (typeof g.computeVertexNormals === 'function') g.computeVertexNormals();
    return g;
  };

  // Klip depan (ruang mesin + kap miring + fender wheel arch depan), z: +0.62 .. +2.15
  const ptDepan = [[0.62, 0.30], [0.91, 0.27]];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * (1 - i / 14);
    ptDepan.push([1.32 + 0.415 * Math.cos(a), Math.max(0.28, 0.36 + 0.415 * Math.sin(a))]);
  }
  ptDepan.push([2.03, 0.28], [2.13, 0.35], [2.15, 0.54], [2.11, 0.72], [1.97, 0.80], [1.44, 0.88], [0.90, 0.93], [0.62, 0.92]);
  res.depan = buatEkstrusi(ptDepan, 1.80, 0.035, 0.03);
  if (typeof res.depan.rotateY === 'function') res.depan.rotateY(-Math.PI / 2);

  // Klip belakang (bagasi + spoiler + quarter panel + wheel arch belakang), z: -0.88 .. -2.12
  const ptBelakang = [[-0.88, 0.30], [-0.88, 0.95], [-1.44, 0.96], [-2.00, 0.94], [-2.08, 1.00], [-2.12, 0.89], [-2.12, 0.44], [-2.05, 0.30], [-1.73, 0.30]];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * (1 - i / 14);
    ptBelakang.push([-1.32 + 0.415 * Math.cos(a), Math.max(0.30, 0.36 + 0.415 * Math.sin(a))]);
  }
  ptBelakang.push([-0.91, 0.30]);
  res.belakang = buatEkstrusi(ptBelakang, 1.80, 0.035, 0.03);
  if (typeof res.belakang.rotateY === 'function') res.belakang.rotateY(-Math.PI / 2);

  // Kaca depan trapesium presisi (lebar bawah 1.66 -> lebar atas 1.36, tinggi sepanjang bidang 0.81)
  res.kacaDepan = buatEkstrusi([[-0.83, -0.40], [0.83, -0.40], [0.68, 0.40], [-0.68, 0.40]], 0.025, 0, 0);
  // Kaca belakang fastback trapesium presisi (lebar bawah 1.66 -> lebar atas 1.36)
  res.kacaBelakang = buatEkstrusi([[-0.83, -0.41], [0.83, -0.41], [0.68, 0.41], [-0.68, 0.41]], 0.025, 0, 0);

  // Kaca pintu samping (dalam koordinat lokal engsel z: +0.08 .. -1.58, berpusat Y di 1.21 agar rotasi tumbelhome pas)
  res.kacaPintu = buatEkstrusi([[0.08, -0.29], [-0.39, 0.29], [-1.58, 0.29], [-1.58, -0.28]], 0.02, 0, 0);
  if (typeof res.kacaPintu.rotateY === 'function') res.kacaPintu.rotateY(-Math.PI / 2);

  // Kaca kuartal segitiga belakang (z: -0.89 .. -1.50, berpusat Y di 1.22)
  res.kacaKuartal = buatEkstrusi([[-0.89, -0.28], [-0.89, 0.28], [-0.94, 0.28], [-1.50, -0.28]], 0.02, 0, 0);
  if (typeof res.kacaKuartal.rotateY === 'function') res.kacaKuartal.rotateY(-Math.PI / 2);

  _geoMobilCache.set(THREE, res);
  return res;
}

tambahProperti('mobilParkir', (g, opsi, { THREE, benda, bahan, kotak, tabung, kerucut, cincin, kanvas }) => {
  const cat = opsi.warna || 0x2f6fb3;
  const gelap = 0x181c22;
  const trimAbu = 0x2a313a;
  const karpet = 0x16191f;
  const perak = 0xd8dee4;
  const krom = 0xe8edf2;
  const interiorGelap = 0x1e232b;
  const jokWarna = 0x353d49;
  const jokAksen = 0x232932;
  const kacaOpt = { opacity: 0.34, depthWrite: false, side: THREE.DoubleSide };
  const geo = _ambilGeometriMobil(THREE);

  const bodi = new THREE.Group();
  g.add(bodi);
  if (g.rotation) g.rotation.order = 'YXZ'; // yaw dunia dulu agar pitch & roll tanjakan tidak memuntir mobil

  // Bantu membuat pilar miring tepat menghubungkan dua titik 3D (tanpa sudut menonjol)
  const buatPilar = (induk, x1, y1, z1, x2, y2, z2, w, d, warnaPilar) => {
    const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
    const len = Math.hypot(dx, dy, dz) || 1;
    const m = kotak(induk, w, len, d, warnaPilar, (x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
    if (m.quaternion && typeof m.quaternion.setFromUnitVectors === 'function' && typeof THREE.Vector3 === 'function') {
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
    }
    return m;
  };

  // 1. Sasis kolong, bak kabin berongga (floorpan + rocker sill + bulkhead belakang), klip depan & klip belakang
  kotak(bodi, 1.66, 0.07, 1.56, karpet, 0, 0.29, -0.13);       // lantai kabin berkarpet
  kotak(bodi, 1.68, 0.06, 3.86, 0x111418, 0, 0.245, 0);          // pelat bawah sasis
  kotak(bodi, 1.68, 0.58, 0.08, interiorGelap, 0, 0.62, -0.90); // sekat bagasi belakang
  for (const sz of [-1.32, 1.32]) {
    kotak(bodi, 1.66, 0.48, 0.84, 0x12151a, 0, 0.54, sz);      // backing gelap ruang roda
  }
  if (geo.depan && geo.belakang) {
    benda(bodi, geo.depan, cat, 0, 0, 0);
    benda(bodi, geo.belakang, cat, 0, 0, 0);
  } else {
    kotak(bodi, 1.86, 0.60, 1.50, cat, 0, 0.62, 1.38);
    kotak(bodi, 1.86, 0.62, 1.24, cat, 0, 0.64, -1.50);
  }

  for (const sx of [-0.88, 0.88]) {
    kotak(bodi, 0.12, 0.13, 1.58, cat, sx * 0.99, 0.34, -0.13);        // ambang pintu bawah (rocker sill)
    kotak(bodi, 0.06, 0.07, 1.82, gelap, sx * 1.045, 0.255, -0.05);    // side skirt sport bawah
    for (const sz of [-1.32, 1.32]) {
      const arch = cincin(bodi, 0.415, 0.036, 6, 14, trimAbu, sx * 1.055, 0.36, sz, Math.PI);
      arch.rotation.y = Math.PI / 2;
    }
  }

  // 2. Muka depan aerodinamis: gril sarang lebah, bilah krom, emblem, lampu proyektor LED + DRL + foglamp + pelat
  kotak(bodi, 1.90, 0.05, 0.16, gelap, 0, 0.255, 2.13);               // front chin splitter
  kotak(bodi, 1.02, 0.24, 0.06, 0x11151b, 0, 0.56, 2.168);             // rumah gril radiator
  for (const gy of [0.51, 0.56, 0.61]) {
    kotak(bodi, 0.96, 0.018, 0.03, trimAbu, 0, gy, 2.192);             // kisi-kisi gril horizontal
  }
  kotak(bodi, 0.98, 0.032, 0.035, krom, 0, 0.57, 2.198);               // bilah krom utama
  kotak(bodi, 0.15, 0.085, 0.04, krom, 0, 0.57, 2.208);                // emblem tengah
  kotak(bodi, 1.06, 0.11, 0.05, 0x13171d, 0, 0.34, 2.165);             // intake bumper bawah
  const lampuDepan = [];
  const sorotDepan = [];
  const matDepan = new THREE.MeshLambertMaterial({ color: 0xf8fbff, emissive: 0x3b4858 });
  for (const sx of [-0.68, 0.68]) {
    kotak(bodi, 0.38, 0.145, 0.07, 0x10141a, sx, 0.665, 2.155);        // bingkai gelap lampu depan
    const ld = benda(bodi, new THREE.BoxGeometry(0.33, 0.105, 0.055), matDepan, sx, 0.67, 2.172);
    lampuDepan.push(ld);
    const sorot = typeof buatBerkasVolumetrik === 'function'
      ? buatBerkasVolumetrik(THREE, bodi, { x: sx, y: 0.67, z: 2.20, radiusDekat: 0.12, radiusJauh: 1.05, panjang: 6.2, warna: 0xfff6d2, opacity: 0.22, kemiringan: 0.09 })
      : (() => {
          const k = kerucut(bodi, 0.90, 5.4, 14, 0xfff8cf, sx, 0.48, 4.86, { emissive: 0xfef3c7, opacity: 0.11, depthWrite: false, side: THREE.DoubleSide });
          k.rotation.x = -Math.PI / 2 - 0.06;
          k.visible = false;
          return k;
        })();
    sorotDepan.push(sorot);
    for (const px of [-0.075, 0.075]) {
      const proj = tabung(bodi, 0.036, 0.036, 0.04, 12, 0xffffff, sx + px, 0.675, 2.188, { emissive: 0xe0f2fe });
      proj.rotation.x = Math.PI / 2;                                   // 2 lensa proyektor LED
    }
    kotak(bodi, 0.33, 0.025, 0.04, 0xffffff, sx, 0.61, 2.185, { emissive: 0xe0f2fe }); // strip DRL
    const fog = tabung(bodi, 0.048, 0.048, 0.04, 10, 0xfff5d6, sx * 1.05, 0.37, 2.168, { emissive: 0xffe49c });
    fog.rotation.x = Math.PI / 2;                                      // fog lamp bulat bawah
  }
  if (typeof kanvas === 'function') {
    kanvas(bodi, 0.44, 0.10, '#11161c', (ctx, cw, ch) => {
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 40px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('B 1928 KJY', cw / 2, ch * 0.52);
    }, 0, 0.42, 2.202, [256, 64]);
    const platBelakang = kanvas(bodi, 0.44, 0.10, '#11161c', (ctx, cw, ch) => {
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 40px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('B 1928 KJY', cw / 2, ch * 0.52);
    }, 0, 0.48, -2.165, [256, 64]);
    platBelakang.rotation.y = Math.PI;
  }

  // 3. Buritan belakang: lampu rem LED wraparound menonjol rapi, lip spoiler, diffuser, knalpot ganda + turbo
  kotak(bodi, 1.56, 0.055, 0.14, cat, 0, 1.00, -2.05);                 // rear lip spoiler
  kotak(bodi, 1.84, 0.16, 0.10, gelap, 0, 0.32, -2.11);               // rear diffuser
  const lampuRem = [];
  const pendarRem = [];
  const matRem = new THREE.MeshLambertMaterial({ color: 0xe11d48, emissive: 0x3b080d });
  for (const sx of [-0.67, 0.67]) {
    kotak(bodi, 0.44, 0.145, 0.06, 0x12161c, sx, 0.77, -2.125);        // rumah lampu belakang
    const lr = benda(bodi, new THREE.BoxGeometry(0.39, 0.095, 0.05), matRem, sx, 0.78, -2.142);
    lampuRem.push(lr);
    const pr = typeof buatHaloRem === 'function'
      ? buatHaloRem(THREE, bodi, { x: sx, y: 0.78, z: -2.17, ukuran: 0.72, warna: 0xff223d, opacity: 0.78 })
      : (() => {
          const p = kerucut(bodi, 0.36, 1.15, 12, 0xff2b43, sx, 0.77, -2.72, { emissive: 0xff1e38, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
          p.rotation.x = Math.PI / 2;
          p.visible = false;
          return p;
        })();
    pendarRem.push(pr);
    kotak(bodi, 0.18, 0.032, 0.04, 0xf8fafc, sx + (sx > 0 ? -0.07 : 0.07), 0.72, -2.145, { emissive: 0x94a3b8 }); // mundur
    kotak(bodi, 0.24, 0.035, 0.04, 0xd9382f, sx * 1.05, 0.37, -2.155); // reflektor bumper
  }
  const knalpotApi = [];
  for (const sx of [-0.54, 0.54]) {
    const pipa = tabung(bodi, 0.055, 0.055, 0.20, 12, krom, sx, 0.28, -2.15);
    pipa.rotation.x = Math.PI / 2;
    const api = kerucut(bodi, 0.08, 0.58, 10, 0x38bdf8, sx, 0.28, -2.47, { emissive: 0x0ea5e9, opacity: 0.85, depthWrite: false });
    api.rotation.x = -Math.PI / 2;
    api.visible = false;
    knalpotApi.push(api);
  }

  // 4. Atap berkontur ber-sunroof, pilar A & C flush presisi titik-ke-titik, kaca depan/belakang/kuartal trapesium
  kotak(bodi, 1.38, 0.055, 0.18, cat, 0, 1.525, 0.27);                 // bingkai atap depan
  kotak(bodi, 1.38, 0.055, 0.24, cat, 0, 1.525, -0.82);                // bingkai atap belakang
  for (const sx of [-0.625, 0.625]) {
    kotak(bodi, 0.13, 0.055, 1.24, cat, sx, 1.525, -0.28);             // rel atap samping
  }
  kotak(bodi, 1.12, 0.03, 0.88, 0x16222c, 0, 1.535, -0.25, { opacity: 0.78 }); // panoramic sunroof
  const antena = kerucut(bodi, 0.038, 0.12, 6, gelap, 0, 1.585, -0.84);
  antena.rotation.x = -0.35;

  // Pilar A & C menghubungkan beltline bawah ke pojok atap atas dengan akurat
  for (const s of [-1, 1]) {
    buatPilar(bodi, s * 0.85, 0.92, 0.88, s * 0.66, 1.515, 0.34, 0.075, 0.08, cat);   // Pilar A
    buatPilar(bodi, s * 0.85, 0.94, -1.52, s * 0.66, 1.515, -0.92, 0.085, 0.12, cat); // Pilar C
    if (geo.kacaKuartal) {
      const kq = benda(bodi, geo.kacaKuartal, bahan(0x8ad0eb, kacaOpt), s * 0.755, 1.22, 0);
      kq.rotation.z = s * 0.31;
    }
  }

  // Kaca depan & belakang trapesium presisi + wiper
  const sudutDepan = -Math.atan2(0.54, 0.595); // -0.737 rad
  if (geo.kacaDepan) {
    const kd = benda(bodi, geo.kacaDepan, bahan(0x8ad0eb, kacaOpt), 0, 1.218, 0.61);
    kd.rotation.x = sudutDepan;
  } else {
    kotak(bodi, 1.44, 0.80, 0.03, 0x8ad0eb, 0, 1.22, 0.61, kacaOpt).rotation.x = sudutDepan;
  }
  kotak(bodi, 0.50, 0.022, 0.022, gelap, -0.24, 0.95, 0.90).rotation.z = 0.06;
  kotak(bodi, 0.50, 0.022, 0.022, gelap, 0.24, 0.95, 0.90).rotation.z = -0.06;

  const sudutBelakang = Math.atan2(0.60, 0.575); // +0.806 rad
  if (geo.kacaBelakang) {
    const kb = benda(bodi, geo.kacaBelakang, bahan(0x8ad0eb, kacaOpt), 0, 1.225, -1.22);
    kb.rotation.x = sudutBelakang;
  } else {
    kotak(bodi, 1.44, 0.82, 0.03, 0x8ad0eb, 0, 1.225, -1.22, kacaOpt).rotation.x = sudutBelakang;
  }

  // 5. Interior kabin lengkap terlihat rapi dari luar & saat pintu dibuka
  kotak(bodi, 1.58, 0.23, 0.34, interiorGelap, 0, 0.80, 0.54);         // dasbor utama
  kotak(bodi, 1.56, 0.05, 0.38, 0x13171d, 0, 0.91, 0.56);              // dek atas dasbor matte anti silau
  kotak(bodi, 0.28, 0.14, 0.04, 0x1e6eb8, 0, 0.85, 0.38, { emissive: 0x0f4c81 }); // layar headunit tengah
  for (const vx of [-0.56, -0.18, 0.18, 0.56]) {
    kotak(bodi, 0.11, 0.06, 0.03, trimAbu, vx, 0.82, 0.375);           // kisi AC
  }
  kotak(bodi, 0.32, 0.11, 0.04, 0x22d3ee, -0.38, 0.84, 0.40, { emissive: 0x0e7490 }); // panel spidometer digital
  kotak(bodi, 0.24, 0.18, 1.18, trimAbu, 0, 0.41, -0.02);              // konsol tengah & sandaran tangan
  const tuas = tabung(bodi, 0.018, 0.018, 0.16, 8, perak, 0, 0.54, 0.18);
  tuas.rotation.x = -0.25;                                             // tuas persneling
  kotak(bodi, 0.055, 0.04, 0.065, gelap, 0, 0.62, 0.16);
  // Pedal gas & rem di kolong pengemudi
  kotak(bodi, 0.06, 0.10, 0.02, trimAbu, -0.45, 0.44, 0.62).rotation.x = 0.4;
  kotak(bodi, 0.08, 0.09, 0.02, trimAbu, -0.34, 0.45, 0.62).rotation.x = 0.4;

  // Batang setir & lingkar kemudi berputar bersama roda depan
  const batangSetir = tabung(bodi, 0.028, 0.035, 0.24, 8, gelap, -0.38, 0.81, 0.40);
  batangSetir.rotation.x = Math.PI / 2 - 0.35;
  const setirGrup = new THREE.Group();
  setirGrup.position.set(-0.38, 0.85, 0.29);
  setirGrup.rotation.x = 0.42;
  cincin(setirGrup, 0.145, 0.02, 8, 18, gelap, 0, 0, 0);
  kotak(setirGrup, 0.25, 0.028, 0.02, perak, 0, 0, 0);
  kotak(setirGrup, 0.032, 0.11, 0.02, perak, 0, -0.06, 0);
  tabung(setirGrup, 0.045, 0.045, 0.03, 10, gelap, 0, 0, 0).rotation.x = Math.PI / 2;
  bodi.add(setirGrup);

  // 2 kursi depan ber-bolster + sandaran kepala & bangku belakang 2 sandaran kepala
  for (const sx of [-0.38, 0.38]) {
    kotak(bodi, 0.46, 0.11, 0.48, jokWarna, sx, 0.38, -0.02);          // bantalan dudukan
    kotak(bodi, 0.44, 0.07, 0.46, jokAksen, sx, 0.43, -0.01);
    const sandar = kotak(bodi, 0.44, 0.48, 0.11, jokWarna, sx, 0.66, -0.25);
    sandar.rotation.x = -0.18;
    kotak(bodi, 0.19, 0.14, 0.09, gelap, sx, 0.94, -0.31);             // headrest
  }
  kotak(bodi, 1.40, 0.12, 0.46, jokWarna, 0, 0.39, -0.68);             // dudukan belakang
  kotak(bodi, 1.38, 0.42, 0.11, jokWarna, 0, 0.64, -0.88).rotation.x = -0.14;
  for (const sx of [-0.38, 0.38]) kotak(bodi, 0.18, 0.13, 0.08, gelap, sx, 0.90, -0.90);

  // 6. Dua pintu samping berengsel fungsional (membuka & menutup bersama bingkai kaca, interior door card, & spion)
  const buatPintu = (sisi) => {
    // sisi = -1 (pintu kanan/pengemudi), +1 (pintu kiri/penumpang)
    const engsel = new THREE.Group();
    engsel.position.set(sisi * 0.89, 0, 0.72);
    bodi.add(engsel);

    // Panel luar pintu, garnish, & gagang pintu krom (bentang dz: 0 .. -1.60)
    kotak(engsel, 0.08, 0.50, 1.60, cat, 0, 0.67, -0.80);
    kotak(engsel, 0.025, 0.042, 1.54, trimAbu, sisi * 0.042, 0.63, -0.80);
    kotak(engsel, 0.038, 0.032, 0.14, krom, sisi * 0.048, 0.85, -0.78); // gagang pintu depan
    kotak(engsel, 0.038, 0.032, 0.14, krom, sisi * 0.048, 0.85, -1.42); // gagang pintu belakang

    // Door card interior di sisi dalam pintu (armrest, handle dalam, & speaker)
    kotak(engsel, 0.035, 0.44, 1.50, interiorGelap, -sisi * 0.038, 0.66, -0.80);
    kotak(engsel, 0.065, 0.05, 0.38, trimAbu, -sisi * 0.055, 0.62, -0.50);
    kotak(engsel, 0.04, 0.03, 0.10, perak, -sisi * 0.055, 0.76, -0.58);
    const speaker = tabung(engsel, 0.08, 0.08, 0.02, 10, gelap, -sisi * 0.052, 0.51, -0.22);
    speaker.rotation.z = Math.PI / 2;

    // Bingkai pilar B, palang pembagi jendela belakang, rel atas miring, & kaca pintu trapesium
    buatPilar(engsel, -sisi * 0.04, 0.92, -0.86, -sisi * 0.23, 1.515, -0.86, 0.065, 0.11, trimAbu); // Pilar B
    buatPilar(engsel, -sisi * 0.04, 0.92, -1.58, -sisi * 0.23, 1.515, -1.58, 0.05, 0.06, trimAbu);  // Bingkai belakang pintu
    kotak(engsel, 0.055, 0.04, 1.24, gelap, -sisi * 0.23, 1.505, -0.99);
    if (geo.kacaPintu) {
      const kp = benda(engsel, geo.kacaPintu, bahan(0x8ad0eb, kacaOpt), -sisi * 0.135, 1.21, 0);
      kp.rotation.z = sisi * 0.31;
    }

    // Spion aerodinamis menempel pada sudut depan pintu (ikut berayun saat pintu dibuka)
    kotak(engsel, 0.12, 0.04, 0.045, gelap, sisi * 0.05, 0.95, -0.10).rotation.z = sisi * 0.25;
    kotak(engsel, 0.17, 0.095, 0.105, cat, sisi * 0.13, 0.98, -0.12);
    kotak(engsel, 0.13, 0.075, 0.015, 0xdbeafe, sisi * 0.13, 0.98, -0.175);

    return {
      engsel,
      arah: -sisi, // kanan (-1) buka ke +rotY; kiri (+1) buka ke -rotY
      progres: 0,
      target: 0,
      sudutMaks: 1.12
    };
  };

  const pintu = {
    kanan: buatPintu(-1), // pintu kanan (sisi pengemudi -X)
    kiri: buatPintu(1)    // pintu kiri (sisi penumpang +X)
  };

  // 7. 4 Roda independen dengan poros belok (Y) & poros putar ban (X) + pelek 5-palang & kaliper rem
  const radiusRoda = 0.35;
  const rodaSemua = [];
  const rodaDepan = [];
  for (const sz of [1.32, -1.32]) {
    const depan = sz > 0;
    for (const sx of [-0.88, 0.88]) {
      const porosBelok = new THREE.Group();
      porosBelok.position.set(sx, radiusRoda, sz);
      g.add(porosBelok);

      kotak(porosBelok, 0.06, 0.12, 0.09, 0xdc2626, sx > 0 ? -0.04 : 0.04, 0.05, -0.13);

      const rodaSpin = new THREE.Group();
      porosBelok.add(rodaSpin);

      const tapak = tabung(rodaSpin, 0.345, 0.345, 0.23, 20, 0x191d22, 0, 0, 0);
      tapak.rotation.z = Math.PI / 2;
      const bibir = cincin(rodaSpin, 0.26, 0.09, 8, 20, 0x15181d, 0, 0, 0);
      bibir.rotation.y = Math.PI / 2;

      const pelek = tabung(rodaSpin, 0.21, 0.21, 0.24, 16, 0x3b424c, 0, 0, 0);
      pelek.rotation.z = Math.PI / 2;
      const cakram = tabung(rodaSpin, 0.16, 0.16, 0.18, 12, 0x9ca3af, 0, 0, 0);
      cakram.rotation.z = Math.PI / 2;

      const sisiLuar = sx > 0 ? 0.115 : -0.115;
      for (let p = 0; p < 5; p++) {
        const ang = (p * Math.PI * 2) / 5;
        const palang = kotak(rodaSpin, 0.03, 0.20, 0.042, perak, sisiLuar, Math.cos(ang) * 0.105, Math.sin(ang) * 0.105);
        palang.rotation.x = ang;
      }
      const dop = tabung(rodaSpin, 0.055, 0.055, 0.035, 10, perak, sisiLuar * 1.04, 0, 0);
      dop.rotation.z = Math.PI / 2;

      const entriRoda = { belok: porosBelok, spin: rodaSpin, depan, sisiX: sx };
      rodaSemua.push(entriRoda);
      if (depan) rodaDepan.push(entriRoda);
    }
  }

  g.userData.kendaraan = {
    jenis: 'mobil',
    bodi,
    pintu,
    rodaSemua,
    rodaDepan,
    stir: setirGrup,
    lampuRem,
    pendarRem,
    lampuDepan,
    sorotDepan,
    knalpotApi,
    ujungKnalpot: { x: -0.58, y: 0.32, z: -2.14 },
    titikRodaJejak: [
      { x: -0.88, z: -1.32, lebar: 0.23 },
      { x: 0.88, z: -1.32, lebar: 0.23 }
    ],
    kursiSupir: { x: -0.38, y: 0.26, z: -0.02 },
    skalaSupir: 0.48,
    panjang: 4.30,
    lebar: 1.96,
    tinggi: 1.56,
    radiusRoda,
    massa: 1350,
    putaranRoda: 0,
    putaranRodaDepan: 0,
    sudutWheelie: 0,
    rollJatuh: 0,
    sudutStir: 0,
    kecepatan: 0,
    turbo: false
  };
});

// Atur sudut buka/tutup pintu mobil ('kanan', 'kiri', atau 'semua') pada progres 0..1
function aturPintuMobil(mobil, sisi = 'kanan', progres = 0) {
  const kd = mobil && mobil.userData && mobil.userData.kendaraan;
  if (!kd || !kd.pintu) return null;
  const clamped = Math.max(0, Math.min(1, progres));
  const daftar = sisi === 'semua' ? [kd.pintu.kanan, kd.pintu.kiri] : [kd.pintu[sisi]].filter(Boolean);
  for (let i = 0; i < daftar.length; i++) {
    const p = daftar[i];
    p.progres = clamped;
    p.target = clamped;
    if (p.engsel && p.engsel.rotation) {
      p.engsel.rotation.y = p.arah * clamped * (p.sudutMaks || 1.12);
    }
  }
  return kd;
}

// Perbarui animasi buka-tutup pintu mobil secara halus tiap frame menuju target (0 = tutup, 1 = buka)
function perbaruiPintuMobil(mobil, dt = 0.016, kecepatanBuka = 4.2) {
  const kd = mobil && mobil.userData && mobil.userData.kendaraan;
  if (!kd || !kd.pintu) return false;
  let masihBergerak = false;
  for (const p of [kd.pintu.kanan, kd.pintu.kiri]) {
    if (!p || !p.engsel) continue;
    const diff = (p.target || 0) - (p.progres || 0);
    if (Math.abs(diff) > 0.004) {
      masihBergerak = true;
      const step = Math.sign(diff) * Math.min(Math.abs(diff), kecepatanBuka * dt);
      p.progres = Math.max(0, Math.min(1, (p.progres || 0) + step));
    } else {
      p.progres = p.target || 0;
    }
    if (p.engsel.rotation) {
      p.engsel.rotation.y = p.arah * p.progres * (p.sudutMaks || 1.12);
    }
  }
  return masihBergerak;
}

// Mekanisme putaran 4 ban (sumbu X), belok 2 ban depan + setir (sumbu Y), & efek turbo/rem/suspensi mobil
function putarRodaMobil(mobil, jarakTempuh = 0, sudutStir = 0, opsi = {}) {
  const kd = mobil && mobil.userData && mobil.userData.kendaraan;
  if (!kd) return null;

  const r = kd.radiusRoda || 0.35;
  const sudutWheelie = Number.isFinite(opsi.sudutWheelie) ? opsi.sudutWheelie : (kd.sudutWheelie || 0);
  const rollJatuh = Number.isFinite(opsi.rollJatuh) ? opsi.rollJatuh : (kd.rollJatuh || 0);
  kd.sudutWheelie = sudutWheelie;
  kd.rollJatuh = rollJatuh;
  kd.putaranRoda = (kd.putaranRoda || 0) + jarakTempuh / r;
  kd.putaranRodaDepan = sudutWheelie > 0.08
    ? (kd.putaranRodaDepan || kd.putaranRoda) + (jarakTempuh / r) * 0.12
    : kd.putaranRoda;
  kd.sudutStir = sudutStir;
  kd.turbo = !!opsi.turbo;
  if (Number.isFinite(opsi.kecepatan)) kd.kecepatan = opsi.kecepatan;

  for (let i = 0; i < kd.rodaSemua.length; i++) {
    const rd = kd.rodaSemua[i];
    if (rd.spin && rd.spin.rotation) rd.spin.rotation.x = rd.depan ? kd.putaranRodaDepan : kd.putaranRoda;
    if (rd.depan && rd.belok && rd.belok.rotation) rd.belok.rotation.y = sudutStir;
  }
  if (kd.porosWheelie && kd.porosWheelie.rotation) {
    kd.porosWheelie.rotation.x = -sudutWheelie;
  }
  if (kd.porosKemudi && kd.porosKemudi.rotation) {
    kd.porosKemudi.rotation.y = sudutStir;
  }
  if (kd.stir && kd.stir.rotation) {
    kd.stir.rotation.z = -sudutStir * 2.4;
  }
  // Putar drum molen & kedipkan lampu rotator bila mengemudikan Mobil Molen Pengecoran!
  if (kd.drumMolen && kd.drumMolen.rotation) {
    const lajuDrum = Math.abs(jarakTempuh) * 1.05 + (opsi.aktif ? 0.045 : 0) + (opsi.sedangCor ? 0.09 : 0);
    kd.putaranDrum = (kd.putaranDrum || 0) + lajuDrum;
    kd.drumMolen.rotation.z = kd.putaranDrum;
  }
  if (Array.isArray(kd.rotatorMolen) && kd.rotatorMolen.length) {
    const nyalaRot = !!(opsi.aktif || opsi.sedangCor);
    const kedip = Math.floor(Date.now() * 0.008) % 2 === 0;
    for (let i = 0; i < kd.rotatorMolen.length; i++) {
      const m = kd.rotatorMolen[i];
      if (m && m.material && m.material.emissive && typeof m.material.emissive.setHex === 'function') {
        m.material.emissive.setHex(nyalaRot && ((i % 2 === 0) ? kedip : !kedip) ? 0xf59e0b : 0x3b2204);
      }
    }
  }
  const komDepan = Number.isFinite(opsi.kompresiDepan) ? opsi.kompresiDepan : 0;
  const komBelakang = Number.isFinite(opsi.kompresiBelakang) ? opsi.kompresiBelakang : 0;
  const adalahRoda2 = kd.jenis === 'motor' || kd.jenis === 'skuter';
  const sumbu = kd.panjangSumbu || (kd.jenis === 'skuter' ? 1.38 : (kd.jenis === 'motor' ? 1.46 : 2.64));
  if (kd.suspensi) {
    const sk = kd.suspensi;
    if (sk.forkAtas && sk.forkAtas.position) {
      const rake = sk.rake || 0.38;
      sk.forkAtas.position.y = -komDepan * Math.cos(rake);
      sk.forkAtas.position.z = -komDepan * Math.sin(rake);
    }
    if (sk.pegasBelakang && sk.pegasBelakang.scale) {
      sk.pegasBelakang.scale.y = Math.max(0.55, Math.min(1.25, 1 - komBelakang * 3.8));
    }
    if (sk.lenganAyun && sk.lenganAyun.rotation) {
      sk.lenganAyun.rotation.x = komBelakang * 1.45;
    }
  }
  if (kd.bodi && kd.bodi.rotation) {
    const yDasarBodi = kd.porosWheelie && kd.titikPorosWheelie ? -kd.titikPorosWheelie.y : 0;
    const pitchSusp = (komDepan - komBelakang) / sumbu;
    const pitchAks = Number.isFinite(opsi.akselerasi) ? Math.max(-0.04, Math.min(0.04, -opsi.akselerasi * (adalahRoda2 ? 0.0014 : 0.001))) : 0;
    const pitch = pitchSusp + pitchAks;
    const roll = adalahRoda2
      ? Math.max(-0.38, Math.min(0.38, -(kd.kecepatan || 0) * sudutStir * (kd.jenis === 'skuter' ? 0.026 : 0.032)))
      : Math.max(-0.06, Math.min(0.06, -(kd.kecepatan || 0) * sudutStir * 0.004));
    if (kd.bodi.position) {
      kd.bodi.position.y = yDasarBodi - (komDepan + komBelakang) * 0.5;
    }
    kd.bodi.rotation.x += (pitch - kd.bodi.rotation.x) * 0.35;
    kd.bodi.rotation.z += (roll - kd.bodi.rotation.z) * 0.25;
  }
  if (Array.isArray(kd.knalpotApi)) {
    const aktifApi = !!opsi.turbo;
    const denyut = 0.85 + 0.3 * Math.abs(Math.sin(Date.now() * 0.03));
    for (let i = 0; i < kd.knalpotApi.length; i++) {
      const api = kd.knalpotApi[i];
      if (!api) continue;
      api.visible = aktifApi;
      if (api.scale) api.scale.set(1, denyut, 1);
    }
  }
  const lampuDepanNyala = !!(opsi.aktif && opsi.lampuAktif !== false);
  if (Array.isArray(kd.lampuDepan)) {
    const warnaDepan = lampuDepanNyala ? 0xfef08a : 0x3b4858;
    for (let i = 0; i < kd.lampuDepan.length; i++) {
      const ld = kd.lampuDepan[i];
      if (ld && ld.material && ld.material.emissive && typeof ld.material.emissive.setHex === 'function') {
        ld.material.emissive.setHex(warnaDepan);
      }
    }
  }
  if (Array.isArray(kd.sorotDepan)) {
    const faktorBerkas = opsi.faktorBerkas !== undefined ? opsi.faktorBerkas : 0.35;
    for (let i = 0; i < kd.sorotDepan.length; i++) {
      const sd = kd.sorotDepan[i];
      if (!sd) continue;
      sd.visible = lampuDepanNyala;
      if (lampuDepanNyala && typeof aturIntensitasBerkasVolumetrik === 'function') {
        aturIntensitasBerkasVolumetrik(sd, faktorBerkas);
      }
    }
  }
  if (Array.isArray(kd.lampuRem)) {
    const warnaEmissive = opsi.rem ? 0xff1e38 : (opsi.aktif ? 0xb91c1c : 0x3b080d);
    for (let i = 0; i < kd.lampuRem.length; i++) {
      const lr = kd.lampuRem[i];
      if (lr && lr.material && lr.material.emissive && typeof lr.material.emissive.setHex === 'function') {
        lr.material.emissive.setHex(warnaEmissive);
      }
    }
  }
  if (Array.isArray(kd.pendarRem)) {
    for (let i = 0; i < kd.pendarRem.length; i++) {
      if (kd.pendarRem[i]) kd.pendarRem[i].visible = !!opsi.rem;
    }
  }
  return kd;
}

