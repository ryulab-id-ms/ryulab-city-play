// Properti pasar: baki es & deretan ikan segar (tongkol, nila, & kakap)
tambahProperti('ikanSegar', (g, opsi, { THREE, kotak, tabung, bola }) => {
  const bakiBiru = 0x2b6cb0;
  const biruDalam = 0x1e4e8c;
  const esWarna = 0xdff6ff;
  const sisikPerak = 0xb8c6d4;
  const punggungBiru = 0x3b6387;
  const kakapMerah = 0xc95a49;
  const perutPutih = 0xeff5f8;

  // 1. Baki fiber pedagang ikan + bibir pinggir
  kotak(g, 1.36, 0.08, 0.86, bakiBiru, 0, 0.04, 0);
  kotak(g, 1.24, 0.05, 0.74, biruDalam, 0, 0.08, 0);
  for (const sx of [-1, 1]) kotak(g, 0.05, 0.14, 0.86, bakiBiru, sx * 0.655, 0.07, 0);
  for (const sz of [-1, 1]) kotak(g, 1.36, 0.14, 0.05, bakiBiru, 0, 0.07, sz * 0.405);

  // 2. Hamparan es serut penutup dasar baki
  kotak(g, 1.20, 0.055, 0.70, esWarna, 0, 0.105, 0);
  for (let i = 0; i < 8; i++) {
    const px = -0.48 + (i % 4) * 0.32 + (i > 3 ? 0.08 : -0.05);
    const pz = i > 3 ? 0.18 : -0.18;
    const esB = bola(g, 0.065, 6, 5, 0xebfaff, px, 0.128, pz);
    esB.scale.set(1.25, 0.48, 0.9);
  }

  // 3. Fungsi pembuat seekor ikan segar realistis (tubuh siluet melengkung, sirip, ekor V, insang, mata)
  const buatIkan = (ix, iy, iz, ry, warnaAtas, warnaBadan, skala = 1.0) => {
    const ikan = new THREE.Group();
    ikan.position.set(ix, iy, iz);
    ikan.rotation.y = ry;
    ikan.scale.setScalar(skala);
    g.add(ikan);

    const badan = bola(ikan, 0.095, 14, 10, warnaBadan, 0, 0, 0);
    badan.scale.set(2.35, 0.56, 0.92);
    const punggung = bola(ikan, 0.086, 12, 8, warnaAtas, -0.01, 0.022, -0.012);
    punggung.scale.set(2.2, 0.46, 0.72);
    const perut = bola(ikan, 0.078, 12, 8, perutPutih, 0.01, -0.02, 0.024);
    perut.scale.set(1.9, 0.38, 0.64);

    // Ekor bercabang & sirip punggung
    const pangkal = tabung(ikan, 0.032, 0.018, 0.08, 8, warnaAtas, -0.22, 0, 0);
    pangkal.rotation.z = Math.PI / 2;
    const ekorAtas = kotak(ikan, 0.10, 0.018, 0.055, warnaAtas, -0.28, 0.004, -0.03);
    ekorAtas.rotation.y = 0.48;
    const ekorBawah = kotak(ikan, 0.10, 0.018, 0.055, warnaAtas, -0.28, 0.004, 0.03);
    ekorBawah.rotation.y = -0.48;

    const sirip = kotak(ikan, 0.12, 0.014, 0.045, warnaAtas, 0.02, 0.028, -0.075);
    sirip.rotation.y = 0.2;

    // Mata & garis insang
    bola(ikan, 0.018, 8, 6, 0xffffff, 0.145, 0.026, 0.028);
    bola(ikan, 0.010, 8, 6, 0x111827, 0.152, 0.034, 0.030);
    kotak(ikan, 0.014, 0.024, 0.07, 0x7c2d12, 0.095, 0.022, 0);
  };

  buatIkan(-0.32, 0.155, -0.14, 0.18, punggungBiru, sisikPerak, 0.98);
  buatIkan(0.24, 0.155, -0.15, -0.16, kakapMerah, 0xe8a598, 0.94);
  buatIkan(-0.22, 0.160, 0.14, 0.10, punggungBiru, sisikPerak, 1.04);
  buatIkan(0.30, 0.158, 0.14, 0.30, 0x475569, 0xd1dae3, 0.90);
}, { tipe: 'pasar' });

