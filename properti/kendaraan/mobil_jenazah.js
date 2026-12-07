// Properti Mobil Ambulan Khusus Jenazah (properti/kendaraan/mobil_jenazah.js)
// Penampilan elegan hitam-perak dengan lis hijau tua islami & tulisan "MOBIL JENAZAH",
// lampu rotator kuning/hijau berkedip, pintu belakang ganda berengsel + rel keranda dalam,
// serta 4 roda berputar (userData.jenazah).

tambahProperti('mobilJenazah', (g, opsi, { THREE, kotak, tabung, cincin, kanvas }) => {
  const hitam = opsi.warna || 0x181c22;
  const abuTua = 0x272c35;
  const perak = 0xdbe2ea;
  const hijau = 0x15803d;
  const emas = 0xeab308;
  const kacaOpt = { opacity: 0.36, depthWrite: false, side: THREE.DoubleSide };

  const bodi = new THREE.Group();
  g.add(bodi);

  // 1. Sasis, bumper depan-belakang krom, & gril depan
  kotak(bodi, 2.24, 0.16, 5.88, 0x0f172a, 0, 0.38, 0);
  kotak(bodi, 2.32, 0.26, 0.32, perak, 0, 0.46, 2.86);
  kotak(bodi, 2.32, 0.26, 0.30, perak, 0, 0.46, -2.86);
  kotak(bodi, 1.44, 0.34, 0.08, 0x090b0f, 0, 0.72, 2.96);

  // 2. Kap mesin depan & label MOBIL JENAZAH + lampu depan/hazard
  kotak(bodi, 2.26, 0.62, 1.32, hitam, 0, 0.88, 2.28);
  kotak(bodi, 2.28, 0.08, 1.34, hijau, 0, 0.62, 2.28);
  kanvas(bodi, 1.56, 0.36, '#14532d', (ctx, cw, ch) => {
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 0, cw, 10);
    ctx.fillRect(0, ch - 10, cw, 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MOBIL JENAZAH', cw / 2, ch * 0.52);
  }, 0, 1.04, 2.97, [280, 68]);

  const lampuHazard = [];
  for (const sx of [-0.88, 0.88]) {
    kotak(bodi, 0.34, 0.18, 0.06, 0xfef08a, sx, 0.84, 2.96);
    lampuHazard.push(kotak(bodi, 0.32, 0.07, 0.06, 0xf59e0b, sx, 0.70, 2.96));
    lampuHazard.push(kotak(bodi, 0.18, 0.38, 0.06, 0xf59e0b, sx * 1.08, 0.94, -2.96));
  }

  // 3. Kabin pengemudi depan
  kotak(bodi, 2.26, 0.14, 1.42, hitam, 0, 2.34, 1.04);
  for (const sx of [-1.06, 1.06]) {
    kotak(bodi, 0.12, 1.24, 0.12, hitam, sx, 1.72, 1.52);
    kotak(bodi, 0.12, 1.26, 0.14, hitam, sx, 1.72, 0.40);
    kotak(bodi, 0.08, 0.72, 1.04, hitam, sx * 1.02, 0.94, 0.96);
    kotak(bodi, 0.09, 0.10, 1.04, hijau, sx * 1.03, 0.84, 0.96);
    kotak(bodi, 0.04, 0.70, 0.86, 0x94a3b8, sx * 1.02, 1.66, 0.96, kacaOpt);
  }
  const kacaDepan = kotak(bodi, 2.02, 1.08, 0.04, 0x94a3b8, 0, 1.76, 1.58, kacaOpt);
  if (kacaDepan.rotation) kacaDepan.rotation.x = -0.22;
  kotak(bodi, 2.04, 0.34, 0.42, 0x0f172a, 0, 1.12, 1.48);

  // 4. Kabin belakang panjang khusus keranda jenazah (dinding kaca gelap + tirai putih-hijau + rel keranda)
  kotak(bodi, 2.28, 0.14, 3.24, hitam, 0, 2.36, -1.24); // atap belakang
  kotak(bodi, 2.22, 0.10, 3.20, perak, 0, 0.50, -1.24); // lantai rel keranda
  for (const rx of [-0.42, 0.42]) {
    kotak(bodi, 0.08, 0.06, 2.85, 0x94a3b8, rx, 0.57, -1.22); // rel luncur keranda
  }
  kotak(bodi, 2.16, 1.80, 0.10, abuTua, 0, 1.42, 0.34); // sekat kabin supir

  for (const sx of [-1, 1]) {
    const wx = sx * 1.10;
    kotak(bodi, 0.10, 0.82, 3.20, hitam, wx, 0.94, -1.24);
    kotak(bodi, 0.11, 0.14, 3.22, hijau, wx, 0.88, -1.24);
    kotak(bodi, 0.11, 0.04, 3.22, emas, wx, 0.97, -1.24);
    kotak(bodi, 0.10, 0.24, 3.20, hitam, wx, 2.22, -1.24);
    // Jendela samping berbingkai krom
    kotak(bodi, 0.04, 0.82, 2.74, 0x334155, wx, 1.70, -1.24, kacaOpt);
    for (const pz of [0.24, -1.24, -2.74]) {
      kotak(bodi, 0.12, 0.92, 0.12, hitam, wx, 1.72, pz);
    }
    // Papan samping MOBIL JENAZAH
    const pl = kanvas(bodi, 2.10, 0.34, '#181c22', (ctx, cw, ch) => {
      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AMBULANS JENAZAH', cw / 2, ch * 0.52);
    }, sx * 1.17, 1.12, -1.24, [320, 64]);
    if (pl.rotation) pl.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
  }

  // Slot keranda di dalam kabin (tampil saat membawa jenazah!)
  const slotKeranda = new THREE.Group();
  slotKeranda.position.set(0, 0.62, -1.18);
  bodi.add(slotKeranda);

  // 5. Pintu belakang ganda berengsel buka-tutup untuk memasukkan keranda
  const pintuKiri = new THREE.Group();
  pintuKiri.position.set(-1.06, 0.52, -2.84);
  kotak(pintuKiri, 1.02, 1.72, 0.08, hitam, 0.51, 0.86, 0);
  kotak(pintuKiri, 1.00, 0.14, 0.09, hijau, 0.51, 0.36, 0);
  kotak(pintuKiri, 0.78, 0.62, 0.05, 0x475569, 0.51, 1.24, 0, kacaOpt);
  bodi.add(pintuKiri);

  const pintuKanan = new THREE.Group();
  pintuKanan.position.set(1.06, 0.52, -2.84);
  kotak(pintuKanan, 1.02, 1.72, 0.08, hitam, -0.51, 0.86, 0);
  kotak(pintuKanan, 1.00, 0.14, 0.09, hijau, -0.51, 0.36, 0);
  kotak(pintuKanan, 0.78, 0.62, 0.05, 0x475569, -0.51, 1.24, 0, kacaOpt);
  bodi.add(pintuKanan);

  // 6. Lightbar rotator duka (kuning - putih - hijau) di atap
  kotak(bodi, 1.38, 0.08, 0.28, abuTua, 0, 2.46, 0.82);
  const rotKiri = kotak(bodi, 0.42, 0.18, 0.24, 0xfacc15, -0.44, 2.56, 0.82);
  const rotTengah = kotak(bodi, 0.40, 0.16, 0.24, 0xf8fafc, 0, 2.55, 0.82);
  const rotKanan = kotak(bodi, 0.42, 0.18, 0.24, 0x22c55e, 0.44, 2.56, 0.82);

  // 7. 4 Roda hitam + velg perak
  const roda = [];
  for (const sx of [-1.08, 1.08]) {
    for (const sz of [1.78, -1.72]) {
      const rw = new THREE.Group();
      rw.position.set(sx, 0.42, sz);
      const ban = tabung(rw, 0.42, 0.42, 0.26, 14, 0x111318, 0, 0, 0);
      if (ban.rotation) ban.rotation.z = Math.PI / 2;
      const velg = tabung(rw, 0.24, 0.24, 0.28, 10, perak, 0, 0, 0);
      if (velg.rotation) velg.rotation.z = Math.PI / 2;
      cincin(rw, 0.22, 0.025, 6, 10, abuTua, sx > 0 ? 0.13 : -0.13, 0, 0).rotation.y = Math.PI / 2;
      bodi.add(rw);
      roda.push(rw);
    }
  }

  g.userData.jenazah = {
    bodi,
    pintuKiri,
    pintuKanan,
    slotKeranda,
    rotator: [rotKiri, rotTengah, rotKanan],
    lampuHazard,
    roda,
    sirineAktif: false,
    pintuTerbuka: 0
  };
}, { tipe: 'kendaraan' });

