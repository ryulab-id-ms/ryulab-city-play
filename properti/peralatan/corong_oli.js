// Properti Botol Oli Mesin & Corong Servis (properti/peralatan/corong_oli.js)
tambahProperti('corongOli', (g, opsi, { kotak, tabung, kerucut }) => {
  kotak(g, 0.16, 0.24, 0.09, opsi.warna ?? 0xfacc15, 0, 0.12, 0);
  kotak(g, 0.12, 0.11, 0.094, 0xdc2626, 0, 0.12, 0);
  tabung(g, 0.022, 0.024, 0.05, 8, 0x18181b, 0.04, 0.265, 0);
  // Corong merah di samping
  const c = kerucut(g, 0.065, 0.10, 10, 0xef4444, 0.16, 0.14, 0);
  c.rotation.x = Math.PI;
  tabung(g, 0.014, 0.010, 0.10, 8, 0xef4444, 0.16, 0.05, 0);
}, { tipe: 'peralatan' });

