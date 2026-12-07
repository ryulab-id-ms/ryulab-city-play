// Properti Nozzle Dispenser BBM SPBU (properti/peralatan/nozzle_bbm.js)
tambahProperti('nozzleBbm', (g, opsi, { kotak, tabung }) => {
  const warnaBodi = opsi.warna ?? 0xdc2626;
  const krom = 0xd4d8de;
  const hitam = 0x18181b;
  kotak(g, 0.06, 0.16, 0.09, warnaBodi, 0, 0.10, 0);
  kotak(g, 0.05, 0.08, 0.16, warnaBodi, 0, 0.18, 0.05);
  // Pelindung pelatuk & pemicu
  kotak(g, 0.025, 0.11, 0.02, hitam, 0, 0.10, 0.075);
  kotak(g, 0.02, 0.02, 0.08, hitam, 0, 0.04, 0.04);
  // Pipa corong logam melengkung ke depan
  const corong = tabung(g, 0.015, 0.019, 0.24, 8, krom, 0, 0.20, 0.21);
  corong.rotation.x = Math.PI * 0.42;
  // Pangkal selang fleksibel bawah
  tabung(g, 0.022, 0.022, 0.12, 8, hitam, 0, 0.0, -0.02);
}, { tipe: 'peralatan' });

