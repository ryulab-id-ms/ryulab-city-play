// Properti Nampan Kopi & Gorengan Warung (properti/peralatan/nampan_kopi.js)
tambahProperti('nampanKopi', (g, opsi, { kotak, tabung, bola }) => {
  const kayu = opsi.warna ?? 0x6b4226;
  kotak(g, 0.38, 0.022, 0.28, kayu, 0, 0.011, 0);
  kotak(g, 0.38, 0.040, 0.020, 0x4a2c17, 0, 0.024, 0.13);
  kotak(g, 0.38, 0.040, 0.020, 0x4a2c17, 0, 0.024, -0.13);
  kotak(g, 0.020, 0.040, 0.28, 0x4a2c17, 0.18, 0.024, 0);
  kotak(g, 0.020, 0.040, 0.28, 0x4a2c17, -0.18, 0.024, 0);
  // 2 cangkir kopi hangat
  for (const cx of [-0.09, 0.09]) {
    tabung(g, 0.048, 0.040, 0.088, 10, 0xf8fafc, cx, 0.065, -0.02);
    tabung(g, 0.042, 0.042, 0.008, 10, 0x3b2314, cx, 0.107, -0.02);
  }
  // Piring kecil gorengan
  tabung(g, 0.068, 0.056, 0.014, 10, 0xe2e8f0, 0, 0.029, 0.06);
  bola(g, 0.028, 6, 6, 0xd97706, -0.02, 0.046, 0.06).scale.set(1.2, 0.6, 0.9);
  bola(g, 0.026, 6, 6, 0xb45309, 0.024, 0.046, 0.055).scale.set(1.1, 0.6, 0.9);
}, { tipe: 'peralatan' });

