// Properti Fasilitas Mimbar Khutbah Masjid ('mimbarMasjid')
// Mimbar kayu jati berundak, karpet beludru hijau, meja podium ceramah berukir emas, & mikrofon berdiri.
tambahProperti('mimbarMasjid', (g, opsi, { kotak, tabung, bola }) => {
  const jati = 0x6b3e1f;
  const jatiMuda = 0x854d27;
  const emas = 0xd9a62e;
  const karpet = 0x15803d;
  const hitam = 0x1e293b;

  // 3 undakan anak tangga naik menuju panggung mimbar
  kotak(g, 1.48, 0.20, 1.75, jati, 0, 0.10, 0);
  kotak(g, 1.38, 0.22, 1.25, jati, 0, 0.30, -0.22);
  kotak(g, 1.34, 0.22, 0.84, jati, 0, 0.52, -0.42);
  // Karpet hijau melapisi tangga & panggung khutbah
  kotak(g, 0.92, 0.03, 0.55, karpet, 0, 0.21, 0.56);
  kotak(g, 0.92, 0.03, 0.46, karpet, 0, 0.42, 0.16);
  kotak(g, 0.92, 0.03, 0.80, karpet, 0, 0.64, -0.42);

  // Dinding pagar samping & belakang mimbar beraksen garis emas
  for (const sx of [-0.64, 0.64]) {
    kotak(g, 0.10, 1.15, 0.88, jatiMuda, sx, 1.18, -0.42);
    kotak(g, 0.12, 0.07, 0.92, emas, sx, 1.76, -0.42);
  }
  kotak(g, 1.38, 1.35, 0.10, jatiMuda, 0, 1.28, -0.84);
  kotak(g, 1.42, 0.10, 0.14, emas, 0, 1.96, -0.84);

  // Meja podium depan berukir kaligrafi emas & mikrofon khutbah
  kotak(g, 0.92, 1.06, 0.44, jati, 0, 1.14, 0.04);
  kotak(g, 0.72, 0.58, 0.04, emas, 0, 1.16, 0.27);
  const mejaMiring = kotak(g, 1.00, 0.06, 0.56, jatiMuda, 0, 1.70, 0.04);
  mejaMiring.rotation.x = 0.20;
  // Mikrofon podium
  tabung(g, 0.014, 0.014, 0.34, 6, hitam, 0.22, 1.88, 0.02);
  bola(g, 0.038, 8, 6, 0x94a3b8, 0.22, 2.06, -0.02);
}, { tipe: 'fasilitas' });

