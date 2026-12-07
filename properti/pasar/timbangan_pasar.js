// Properti pasar: timbangan duduk jarum khas pedagang pasar tradisional
tambahProperti('timbanganPasar', (g, opsi, { THREE, kotak, tabung }) => {
  const bodiHijau = opsi.warna || 0x2f7d47;
  const besiGelap = 0x1f2937;
  const stainless = 0xd8dee4;
  const dialPutih = 0xf8fafc;

  // 1. Alas duduk kotak + leher penyangga belakang
  kotak(g, 0.30, 0.09, 0.28, bodiHijau, 0, 0.045, 0);
  kotak(g, 0.20, 0.14, 0.18, bodiHijau, 0, 0.15, 0);

  // 2. Rumah dial penunjuk berat bulat + kaca putih + jarum merah
  const dialBody = tabung(g, 0.135, 0.135, 0.06, 16, bodiHijau, 0, 0.21, 0.08);
  dialBody.rotation.x = Math.PI / 2;
  const mukaDial = tabung(g, 0.112, 0.112, 0.012, 16, dialPutih, 0, 0.21, 0.112);
  mukaDial.rotation.x = Math.PI / 2;
  const jarum = kotak(g, 0.014, 0.085, 0.01, 0xdc2626, 0.015, 0.23, 0.122);
  jarum.rotation.z = -0.45;
  kotak(g, 0.025, 0.025, 0.014, besiGelap, 0, 0.21, 0.123);

  // 3. Tiang penyangga atas + piring/mangkuk timbang stainless
  tabung(g, 0.024, 0.028, 0.12, 10, stainless, 0, 0.27, -0.02);
  tabung(g, 0.20, 0.15, 0.045, 16, stainless, 0, 0.34, -0.02);
  tabung(g, 0.185, 0.145, 0.018, 16, 0x94a3b8, 0, 0.36, -0.02);
}, { tipe: 'pasar' });

