// Properti Mobil Khusus Polisi Lalu Lintas ('mobilPolisiLaluLintas')
// Truk Patroli & Derek Flatbed POLANTAS 110 realistis lengkap dengan kabin aerodinamis berkaca belakang,
// grille & bull-bar pipa krom, spion samping, pijakan kaki, lightbar LED merah-biru-amber,
// headache rack dengan lampu sorot kerja, dek bak datar ber-rel roda + chock penahan motor,
// winch derek berkabel baja, kotak perkakas bawah dek, & ramp hidrolik belakang miring menyentuh aspal.
tambahProperti('mobilPolisiLaluLintas', (g, opsi, { THREE, kotak, tabung, kerucut, cincin, kanvas }) => {
  const putih = opsi.warna || 0xf8fafc;
  const biruPolantas = 0x1d4ed8;
  const biruTua = 0x1e3a8a;
  const kuningReflektif = 0xfacc15;
  const hitam = 0x161b22;
  const abuSasis = 0x262f3c;
  const abuBak = 0x334155;
  const perak = 0xd8dee4;
  const kacaOpt = { opacity: 0.34, depthWrite: false, side: THREE.DoubleSide };

  const bodi = new THREE.Group();
  g.add(bodi);
  if (g.rotation) g.rotation.order = 'YXZ';

  // 1. Sasis truk ladder-frame, pelindung bawah, kotak perkakas samping, tangki bahan bakar, & bumper depan-belakang
  kotak(bodi, 1.98, 0.16, 5.76, hitam, 0, 0.38, 0.02);
  // Bumper depan berprofil & skidplate perak
  kotak(bodi, 2.34, 0.24, 0.32, abuSasis, 0, 0.44, 2.86);
  kotak(bodi, 1.44, 0.10, 0.22, perak, 0, 0.33, 2.88);
  // Push-bar pipa krom terbuka (tidak menutupi grille maupun emblem POLANTAS 110)
  for (const sx of [-0.52, 0.52]) {
    tabung(bodi, 0.026, 0.026, 0.48, 8, perak, sx, 0.64, 3.00);
  }
  tabung(bodi, 0.024, 0.024, 1.08, 8, perak, 0, 0.84, 3.00).rotation.z = Math.PI / 2;
  tabung(bodi, 0.022, 0.022, 1.08, 8, perak, 0, 0.58, 3.00).rotation.z = Math.PI / 2;

  // Bumper belakang kokoh + pelindung bawah + plat nomor POLANTAS
  kotak(bodi, 2.34, 0.24, 0.28, abuSasis, 0, 0.44, -2.86);
  kotak(bodi, 1.88, 0.08, 0.10, perak, 0, 0.31, -2.92);
  const platBelakang = kanvas(bodi, 0.48, 0.14, '#0f172a', (ctx, cw, ch) => {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    if (typeof ctx.strokeRect === 'function') ctx.strokeRect(4, 4, cw - 8, ch - 8);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('POLANTAS 110', cw / 2, ch / 2);
  }, 0, 0.46, -3.01, [192, 56]);
  platBelakang.rotation.y = Math.PI;

  // Kotak perkakas & tangki di bawah dek bak (mengisi celah antar roda secara realistis)
  kotak(bodi, 0.48, 0.34, 1.15, abuSasis, -0.84, 0.48, -0.34);
  kotak(bodi, 0.04, 0.24, 1.04, perak, -1.09, 0.48, -0.34);
  tabung(bodi, 0.17, 0.17, 0.92, 12, abuBak, 0.84, 0.48, -0.34).rotation.x = Math.PI / 2;
  // Pijakan samping (running boards) di bawah pintu kabin
  for (const sx of [-1.14, 1.14]) {
    kotak(bodi, 0.16, 0.06, 1.32, abuSasis, sx, 0.36, 1.18);
    kotak(bodi, 0.06, 0.26, 0.42, hitam, sx * 0.94, 0.36, -2.42); // mudflap belakang
  }

  // 2. Kap mesin miring aerodinamis, lengkung spakbor depan, grille radiator, lampu LED, & emblem POLANTAS 110
  kotak(bodi, 2.24, 0.52, 1.06, putih, 0, 0.82, 2.34);
  const kapAtas = kotak(bodi, 2.16, 0.12, 1.04, putih, 0, 1.10, 2.30);
  if (kapAtas.rotation) kapAtas.rotation.x = 0.10;
  // Spakbor lengkung depan kiri-kanan
  for (const sx of [-1.12, 1.12]) {
    kotak(bodi, 0.12, 0.14, 1.06, abuSasis, sx, 0.92, 2.02);
    kotak(bodi, 0.12, 0.32, 0.18, abuSasis, sx, 0.72, 2.52);
    kotak(bodi, 0.12, 0.32, 0.18, abuSasis, sx, 0.72, 1.52);
  }
  // Strip biru-kuning samping hidung
  kotak(bodi, 2.26, 0.14, 1.10, biruPolantas, 0, 0.64, 2.32);
  kotak(bodi, 2.27, 0.06, 1.10, kuningReflektif, 0, 0.74, 2.32);

  // Grille depan berlapis bilah krom
  kotak(bodi, 1.24, 0.34, 0.06, hitam, 0, 0.80, 2.86);
  for (let gi = -1; gi <= 1; gi++) {
    kotak(bodi, 1.16, 0.032, 0.075, perak, 0, 0.80 + gi * 0.10, 2.87);
  }
  // Emblem POLANTAS 110 terbaca jelas di bibir atas kap mesin
  kanvas(bodi, 1.34, 0.24, '#1d4ed8', (ctx, cw, ch) => {
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('POLANTAS 110', cw / 2, ch / 2);
  }, 0, 1.04, 2.87, [240, 48]);

  const lampuDepan = [];
  const sorotDepan = [];
  for (const sx of [-0.88, 0.88]) {
    kotak(bodi, 0.38, 0.22, 0.06, hitam, sx, 0.84, 2.86);
    lampuDepan.push(kotak(bodi, 0.32, 0.15, 0.06, 0xfef08a, sx, 0.84, 2.88, { emissive: 0x475569 }));
    kotak(bodi, 0.32, 0.03, 0.065, 0xe0f2fe, sx, 0.93, 2.88, { emissive: 0x38bdf8 }); // DRL LED
    kotak(bodi, 0.09, 0.14, 0.06, 0xf59e0b, sx * 1.18, 0.84, 2.84, { emissive: 0xb45309 }); // sein sudut
    if (typeof buatBerkasVolumetrik === 'function') {
      sorotDepan.push(buatBerkasVolumetrik(THREE, bodi, { x: sx, y: 0.82, z: 2.94, radiusDekat: 0.12, radiusJauh: 1.05, panjang: 5.5, warna: 0xfff6d2, opacity: 0.22, kemiringan: 0.10 }));
    }
  }
  const lampuRem = [];
  const pendarRem = [];
  for (const sx of [-0.90, 0.90]) {
    kotak(bodi, 0.38, 0.18, 0.06, hitam, sx, 0.56, -2.96);
    lampuRem.push(kotak(bodi, 0.24, 0.13, 0.06, 0xef4444, sx, 0.56, -2.98, { emissive: 0xb91c1c }));
    kotak(bodi, 0.09, 0.13, 0.06, 0xf59e0b, sx + (sx > 0 ? 0.14 : -0.14), 0.56, -2.98, { emissive: 0xb45309 });
    if (typeof buatHaloRem === 'function') {
      pendarRem.push(buatHaloRem(THREE, bodi, { x: sx, y: 0.56, z: -3.02, ukuran: 0.52, warna: 0xff223d, opacity: 0.72 }));
    }
  }

  // 3. Kabin truk patroli aerodinamis berkaca belakang bening & ruang duduk proporsional (z: +0.52 .. +1.92, atap y = 2.34)
  kotak(bodi, 2.16, 0.12, 1.38, putih, 0, 2.34, 1.16);
  kotak(bodi, 2.14, 0.08, 0.16, biruTua, 0, 2.34, 1.84); // visor atap depan
  for (const sx of [-1.04, 1.04]) {
    const pilD = kotak(bodi, 0.10, 1.24, 0.10, hitam, sx, 1.72, 1.80);
    if (pilD.rotation) pilD.rotation.x = -0.22;
    kotak(bodi, 0.12, 1.26, 0.14, putih, sx, 1.70, 0.54);
    kotak(bodi, 0.13, 0.26, 0.15, biruPolantas, sx, 1.18, 0.54);
  }
  const kacaDepan = kotak(bodi, 1.96, 1.14, 0.04, 0xbae6fd, 0, 1.72, 1.84, kacaOpt);
  if (kacaDepan.rotation) kacaDepan.rotation.x = -0.22;
  // Dinding bawah belakang kabin + kaca jendela belakang bening (bukan kotak hitam polos!)
  kotak(bodi, 2.14, 0.64, 0.10, putih, 0, 0.90, 0.52);
  kotak(bodi, 1.86, 0.94, 0.04, 0xbae6fd, 0, 1.72, 0.52, kacaOpt);
  kotak(bodi, 2.02, 0.30, 0.42, 0x1e293b, 0, 1.08, 1.62); // dasbor & panel instrumen
  kotak(bodi, 0.46, 0.16, 0.06, 0x0ea5e9, 0.48, 1.24, 1.60, { emissive: 0x0369a1 }); // layar spidometer & GPS laka

  // Kursi supir (kanan depan, z=1.16) + kursi rekan kiri + setir kemudi
  kotak(bodi, 2.08, 0.08, 1.34, abuSasis, 0, 0.44, 1.18); // lantai kabin solid agar kaki supir rapi di dalam
  for (const sx of [0.50, -0.50]) {
    kotak(bodi, 0.48, 0.12, 0.48, abuSasis, sx, 0.54, 1.14);
    kotak(bodi, 0.48, 0.64, 0.10, abuSasis, sx, 0.86, 0.90);
    kotak(bodi, 0.28, 0.18, 0.09, 0x1e293b, sx, 1.26, 0.90); // sandaran kepala
  }
  const stir = new THREE.Group();
  stir.position.set(0.50, 1.22, 1.54);
  if (stir.rotation) stir.rotation.x = 0.46;
  bodi.add(stir);
  cincin(stir, 0.18, 0.022, 8, 18, hitam, 0, 0, 0);

  // Pintu kabin kiri-kanan berengsel lengkap gagang pintu & spion samping
  const buatPintuPolantas = (sx) => {
    const eng = new THREE.Group();
    eng.position.set(sx * 1.10, 0.84, 1.76);
    bodi.add(eng);
    kotak(eng, 0.08, 0.68, 1.18, putih, 0, 0.02, -0.59);
    kotak(eng, 0.09, 0.16, 1.18, biruPolantas, 0, -0.18, -0.59);
    kotak(eng, 0.095, 0.06, 1.18, kuningReflektif, 0, -0.06, -0.59);
    kotak(eng, 0.04, 0.05, 0.16, hitam, sx * 0.055, 0.22, -0.92); // gagang pintu
    // Spion samping truk patroli
    kotak(eng, 0.14, 0.04, 0.04, hitam, sx * 0.11, 0.44, -0.12);
    kotak(eng, 0.06, 0.22, 0.12, hitam, sx * 0.19, 0.50, -0.12);
    kotak(eng, 0.02, 0.18, 0.10, 0xdbeafe, sx * 0.19, 0.50, -0.185);
    kanvas(eng, 0.86, 0.22, '#f8fafc', (ctx, cw, ch) => {
      ctx.fillStyle = '#1d4ed8';
      ctx.font = 'bold 21px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LALU LINTAS', cw / 2, ch / 2);
    }, sx * 0.048, 0.12, -0.59, [160, 44]).rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    kotak(eng, 0.04, 0.96, 1.02, 0xbae6fd, 0, 0.84, -0.59, kacaOpt);
    kotak(eng, 0.07, 0.08, 1.18, putih, 0, 1.38, -0.59);
    return { engsel: eng, target: 0, progres: 0, sudutMaks: 1.05, arah: sx > 0 ? 1 : -1 };
  };
  const pintuKanan = buatPintuPolantas(1);
  const pintuKiri = buatPintuPolantas(-1);

  // 4. Headache Rack besi pelindung kabin, lampu kerja oranye, winch derek, & dek bak flatbed realistis (z: -2.86 .. +0.44)
  for (const sx of [-1.06, 1.06]) {
    tabung(bodi, 0.036, 0.036, 1.36, 8, abuSasis, sx, 1.44, 0.42);
  }
  tabung(bodi, 0.036, 0.036, 2.16, 8, abuSasis, 0, 2.12, 0.42).rotation.z = Math.PI / 2;
  tabung(bodi, 0.026, 0.026, 2.12, 8, abuSasis, 0, 1.72, 0.42).rotation.z = Math.PI / 2;
  for (const sx of [-0.66, 0.66]) {
    kotak(bodi, 0.20, 0.11, 0.08, kuningReflektif, sx, 2.19, 0.42, { emissive: 0xca8a04 }); // lampu strobo kerja belakang
  }

  // Dek flatbed datar dengan rel ban berlubang & penahan roda depan (chock motor)
  kotak(bodi, 2.30, 0.12, 3.30, abuBak, 0, 0.68, -1.21);
  for (const rx of [-0.46, 0.46]) {
    kotak(bodi, 0.36, 0.025, 3.16, 0x475569, rx, 0.75, -1.21);
  }
  kotak(bodi, 0.42, 0.025, 3.16, 0x1e293b, 0, 0.75, -1.21); // rel tengah motor
  // Penahan roda depan motor (wheel chock) + winch derek & gulungan kabel baja
  kotak(bodi, 0.44, 0.24, 0.08, kuningReflektif, 0, 0.87, -0.02);
  kotak(bodi, 0.46, 0.22, 0.28, hitam, 0, 0.86, 0.24);
  tabung(bodi, 0.09, 0.09, 0.30, 10, perak, 0, 0.87, 0.24).rotation.z = Math.PI / 2;

  // Rel pagar samping rendah ramping & strip reflektif kuning-biru
  for (const sx of [-1.11, 1.11]) {
    kotak(bodi, 0.08, 0.22, 3.28, putih, sx, 0.84, -1.21);
    kotak(bodi, 0.09, 0.06, 3.28, biruPolantas, sx, 0.78, -1.21);
    kotak(bodi, 0.092, 0.05, 3.28, kuningReflektif, sx, 0.87, -1.21);
    // Kait pengikat (tie-down rings)
    for (const tz of [-2.4, -1.2, -0.1]) {
      kotak(bodi, 0.06, 0.06, 0.08, perak, sx * 0.96, 0.78, tz);
    }
  }

  // Ramp hidrolik belakang 2-lipat (bi-fold): saat tertutup ramping (tinggi 0.78m),
  // saat terbuka melandai lurus ke belakang (-Z) sepanjang 1.52m menyentuh aspal di z=-4.23, y=0.04!
  const rampEngsel = new THREE.Group();
  rampEngsel.position.set(0, 0.70, -2.86);
  bodi.add(rampEngsel);
  // Segmen pangkal ramp (0 .. 0.78m)
  kotak(rampEngsel, 2.22, 0.06, 0.18, abuBak, 0, 0.09, 0.02).rotation.x = Math.PI / 2;
  for (const rx of [-0.72, 0, 0.72]) {
    kotak(rampEngsel, 0.44, 0.05, 0.72, 0x475569, rx, 0.42, 0.02).rotation.x = Math.PI / 2;
  }
  kotak(rampEngsel, 2.22, 0.06, 0.08, kuningReflektif, 0, 0.76, 0.02);
  // Piston hidrolik samping kiri-kanan ramp
  for (const sx of [-1.04, 1.04]) {
    tabung(rampEngsel, 0.025, 0.025, 0.54, 8, perak, sx, 0.28, 0.05);
  }
  // Segmen lipatan ujung ramp (0 .. 0.74m) yang membentang mulus ke aspal saat diturunkan
  const rampUjung = new THREE.Group();
  rampUjung.position.set(0, 0.78, 0.02);
  if (rampUjung.rotation) rampUjung.rotation.x = Math.PI - 0.06; // terlipat rapi ke dalam saat tertutup
  rampEngsel.add(rampUjung);
  for (const rx of [-0.72, 0, 0.72]) {
    kotak(rampUjung, 0.42, 0.045, 0.68, 0x64748b, rx, 0.36, 0).rotation.x = Math.PI / 2;
  }
  kotak(rampUjung, 2.20, 0.05, 0.10, kuningReflektif, 0, 0.72, 0);

  // 5. Lightbar sirine aerodinamis di atas atap kabin
  kotak(bodi, 1.44, 0.05, 0.26, hitam, 0, 2.42, 1.16);
  const sirineMerah = kotak(bodi, 0.50, 0.12, 0.22, 0xef4444, -0.43, 2.50, 1.16, { emissive: 0x450a0a });
  const sirineBiru = kotak(bodi, 0.50, 0.12, 0.22, 0x3b82f6, 0.43, 2.50, 1.16, { emissive: 0x172554 });
  kotak(bodi, 0.28, 0.12, 0.22, kuningReflektif, 0, 2.50, 1.16, { emissive: 0x713f12 });

  let sirineAktif = false;
  function aturSirine(aktif) {
    sirineAktif = !!aktif;
    if (!sirineAktif) perbaruiSirine(0, 0);
  }
  function perbaruiSirine(dtAtauWaktu = 0, waktuOpsional) {
    const t = typeof waktuOpsional === 'number' ? waktuOpsional : (dtAtauWaktu || 0);
    const fase = sirineAktif ? Math.sin(t * 16) : 0;
    const nyalaM = sirineAktif && fase >= 0;
    const nyalaB = sirineAktif && fase < 0;
    if (sirineMerah?.material?.emissive?.setHex) sirineMerah.material.emissive.setHex(nyalaM ? 0xff1e38 : 0x450a0a);
    if (sirineBiru?.material?.emissive?.setHex) sirineBiru.material.emissive.setHex(nyalaB ? 0x38bdf8 : 0x172554);
  }
  function aturPintuSupir(prog = 0) {
    const p = Math.max(0, Math.min(1, prog));
    if (pintuKanan.engsel?.rotation) pintuKanan.engsel.rotation.y = -p * 1.08;
  }
  function aturRampAngkut(prog = 0) {
    const p = Math.max(0, Math.min(1, prog));
    // Negatif pada sumbu X memutar ramp ke BELAKANG (-Z) melandai menyentuh aspal
    if (rampEngsel?.rotation) rampEngsel.rotation.x = -p * 2.02;
    if (rampUjung?.rotation) rampUjung.rotation.x = (1 - p) * (Math.PI - 0.06);
  }

  // 6. 4 Roda truk 6-palang + kaliper rem kompatibel putarRodaMobil
  const rodaSemua = [];
  const rodaDepan = [];
  const rBan = 0.44;
  for (const [rz, depan] of [[2.02, true], [-1.78, false]]) {
    for (const rx of [-1.08, 1.08]) {
      const pivotBelok = new THREE.Group();
      pivotBelok.position.set(rx, rBan, rz);
      g.add(pivotBelok);
      const pivotPutar = new THREE.Group();
      pivotBelok.add(pivotPutar);

      tabung(pivotPutar, rBan, rBan, 0.28, 20, 0x171a20, 0, 0, 0).rotation.z = Math.PI / 2;
      tabung(pivotPutar, rBan * 0.62, rBan * 0.62, 0.29, 16, perak, 0, 0, 0).rotation.z = Math.PI / 2;
      tabung(pivotPutar, 0.10, 0.10, 0.30, 10, hitam, 0, 0, 0).rotation.z = Math.PI / 2;
      for (let p = 0; p < 6; p++) {
        kotak(pivotPutar, 0.295, rBan * 1.08, 0.052, 0x334155, 0, 0, 0).rotation.x = (p / 6) * Math.PI;
      }
      const dRoda = { belok: pivotBelok, spin: pivotPutar, depan, sisi: rx > 0 ? 1 : -1 };
      rodaSemua.push(dRoda);
      if (depan) rodaDepan.push(dRoda);
    }
  }

  g.userData.mobilPolisiLaluLintas = {
    bodi,
    aturSirine,
    perbaruiSirine,
    aturPintuSupir,
    aturRampAngkut,
    pintuKanan,
    rampEngsel,
    rampUjung,
    titikMuatKendaraan: { x: 0, y: 0.76, z: -1.16 },
    titikKakiRamp: { x: 0, y: 0.04, z: -4.22 },
    get sirineAktif() { return sirineAktif; },
    isSirineAktif: () => sirineAktif
  };

  g.userData.kendaraan = {
    jenis: 'mobil',
    subJenis: 'polisi_lalulintas',
    nama: 'Mobil Polisi Lalu Lintas (Derek/Angkut Laka)',
    lebar: 2.36,
    panjang: 5.95,
    tinggi: 2.52,
    massa: 2450,
    radiusRoda: rBan,
    panjangSumbu: 3.80,
    lebarSumbu: 2.16,
    kursiSupir: { x: 0.50, y: 0.28, z: 1.16 },
    titikMasuk: { x: 1.62, y: 0, z: 1.16 },
    titikMuatKendaraan: { x: 0, y: 0.76, z: -1.16 },
    skalaSupir: typeof ATURAN_PROPORSI !== 'undefined' ? ATURAN_PROPORSI.skalaKarakterPeta : 0.72,
    rodaSemua,
    rodaDepan,
    stir,
    bodi,
    lampuDepan,
    sorotDepan,
    lampuRem,
    pendarRem,
    pintu: { kiri: pintuKiri, kanan: pintuKanan },
    kecepatan: 0,
    sudutStir: 0,
    putaranRoda: 0
  };
}, { tipe: 'kendaraan' });
