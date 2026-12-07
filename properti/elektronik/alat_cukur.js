// Properti Alat Cukur listrik (Hair Clipper) + sisir barbershop & lampu indikator aktif saat mencukur

tambahProperti('alatCukur', (g, opsi, { THREE, benda, kotak, tabung }) => {
  const bodi = opsi.warna || 0x1e293b;
  const aksen = 0xd97706;
  const krom = 0xdbe2e8;
  const hitam = 0x11151b;

  const grupClipper = new THREE.Group();
  g.add(grupClipper);

  // Pegangan ergonomis tirus, tombol geser samping, & kepala pisau baja bergigi
  kotak(grupClipper, 0.056, 0.145, 0.044, bodi, 0, 0.08, 0);
  kotak(grupClipper, 0.060, 0.032, 0.048, aksen, 0, 0.135, 0);
  kotak(grupClipper, 0.044, 0.075, 0.012, hitam, 0, 0.075, 0.022); // bantalan karet anti-selip
  kotak(grupClipper, 0.014, 0.028, 0.016, krom, 0.030, 0.115, 0.008); // tuas penyetel (taper lever)

  const matLed = new THREE.MeshLambertMaterial({ color: 0x22c55e, emissive: opsi.menyala ? 0x16a34a : 0x14532d });
  const led = benda(grupClipper, new THREE.BoxGeometry(0.016, 0.012, 0.012), matLed, 0, 0.118, 0.024);

  const kepalaPisau = new THREE.Group();
  kepalaPisau.position.set(0, 0.165, 0.004);
  grupClipper.add(kepalaPisau);
  kotak(kepalaPisau, 0.064, 0.028, 0.030, krom, 0, 0, 0);
  for (let i = -3; i <= 3; i++) {
    kotak(kepalaPisau, 0.005, 0.014, 0.008, 0xf8fafc, i * 0.0085, 0.018, 0.006);
  }
  tabung(grupClipper, 0.008, 0.008, 0.024, 8, krom, 0, 0.002, 0);

  // Tatakan meja & sisir barber saat dipajang di stasiun cukur (nonaktif bila dipegang di tangan)
  if (!opsi.tanpaTatakan) {
    kotak(g, 0.24, 0.016, 0.14, 0x2a2f36, 0.04, 0.008, 0);
    // Sisir barber hitam di sebelah clipper
    kotak(g, 0.14, 0.008, 0.018, hitam, 0.08, 0.020, 0.035);
    for (let gIdx = -5; gIdx <= 5; gIdx++) {
      kotak(g, 0.004, 0.006, 0.022, hitam, 0.08 + gIdx * 0.011, 0.019, 0.018);
    }
    grupClipper.position.set(-0.04, 0.022, 0);
    grupClipper.rotation.x = Math.PI * 0.48;
  }

  g.userData.alatCukur = {
    clipper: grupClipper,
    kepalaPisau,
    led,
    ledMat: matLed
  };
});

