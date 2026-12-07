// Properti Alat Press Tambal Ban Panas (properti/peralatan/alat_press_tambal.js)
tambahProperti('alatPressTambal', (g, opsi, { kotak, tabung }) => {
  const besi = 0x1e293b;
  const oranye = opsi.warna ?? 0xea580c;
  kotak(g, 0.48, 0.08, 0.36, besi, 0, 0.04, 0);
  kotak(g, 0.26, 0.14, 0.24, 0x991b1b, 0, 0.14, 0); // tungku pemanas bawah
  kotak(g, 0.20, 0.03, 0.18, 0xf97316, 0, 0.215, 0, { emissive: 0xc2410c }); // pelat panas
  // Rangka C & baut pemutar press atas
  kotak(g, 0.08, 0.44, 0.08, oranye, -0.18, 0.28, 0);
  kotak(g, 0.28, 0.07, 0.09, oranye, -0.06, 0.48, 0);
  tabung(g, 0.018, 0.018, 0.28, 8, 0xd4d8de, 0.02, 0.40, 0);
  kotak(g, 0.22, 0.028, 0.028, 0xfacc15, 0.02, 0.54, 0); // tuas ulir
  kotak(g, 0.14, 0.025, 0.14, 0x64748b, 0.02, 0.27, 0); // penekan karet
}, { tipe: 'peralatan' });

