// Properti Roller Cat & Gagang Renovasi Tukang Bangunan (properti/peralatan/kuas_cat_roll.js)
tambahProperti('kuasCatRoll', (g, opsi, { tabung, kotak }) => {
  const warnaCat = opsi.warna ?? 0xf8fafc;
  tabung(g, 0.020, 0.022, 0.24, 8, 0x2563eb, 0, 0.12, 0);
  tabung(g, 0.008, 0.008, 0.24, 6, 0xcbd5e1, 0, 0.34, 0);
  kotak(g, 0.14, 0.014, 0.014, 0xcbd5e1, 0.06, 0.45, 0);
  const roll = tabung(g, 0.044, 0.044, 0.22, 10, warnaCat, 0.06, 0.47, 0);
  roll.rotation.z = Math.PI / 2;
}, { tipe: 'peralatan' });

