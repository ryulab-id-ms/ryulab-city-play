// Properti Palu Konstruksi Tukang Bangunan (properti/peralatan/palu_tukang.js)
tambahProperti('paluTukang', (g, opsi, { tabung, kotak, kerucut }) => {
  tabung(g, 0.019, 0.023, 0.38, 8, 0x92653b, 0, 0.19, 0);
  kotak(g, 0.048, 0.052, 0.15, 0x64748b, 0, 0.38, 0);
  tabung(g, 0.026, 0.024, 0.05, 8, 0xcbd5e1, 0, 0.38, 0.09).rotation.x = Math.PI / 2;
  const cakar = kerucut(g, 0.026, 0.08, 4, 0x475569, 0, 0.36, -0.095);
  cakar.rotation.x = -Math.PI * 0.65;
}, { tipe: 'peralatan' });

