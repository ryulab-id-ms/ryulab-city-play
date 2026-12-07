// Properti Selang & Nozzle Semprot Damkar (properti/peralatan/selang_damkar.js)
tambahProperti('selangDamkar', (g, opsi, { tabung, kotak, cincin }) => {
  const kuning = opsi.warna ?? 0xfacc15;
  const krom = 0xd4d8de;
  const merah = 0xdc2626;
  const h = tabung(g, 0.042, 0.046, 0.52, 8, kuning, 0, 0.08, -0.18);
  h.rotation.x = Math.PI / 2;
  const kopling = cincin(g, 0.048, 0.012, 6, 10, krom, 0, 0.08, 0.08);
  kopling.rotation.z = 0;
  const bodi = tabung(g, 0.036, 0.044, 0.24, 10, merah, 0, 0.08, 0.20);
  bodi.rotation.x = Math.PI / 2;
  const ujung = tabung(g, 0.022, 0.034, 0.16, 10, krom, 0, 0.08, 0.39);
  ujung.rotation.x = Math.PI / 2;
  kotak(g, 0.032, 0.11, 0.045, 0x18181b, 0, 0.01, 0.18); // pegangan pistol
  kotak(g, 0.085, 0.025, 0.025, 0x18181b, 0, 0.135, 0.20); // tuas katup
}, { tipe: 'peralatan' });

