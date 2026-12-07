// Properti Tabung APAR (Alat Pemadam Api Ringan) (properti/fasilitas/tabung_apar.js)
tambahProperti('tabungApar', (g, opsi, { tabung, bola, kotak }) => {
  const merah = opsi.warna ?? 0xdc2626;
  const hitam = 0x18181b;
  tabung(g, 0.12, 0.12, 0.56, 12, merah, 0, 0.28, 0);
  bola(g, 0.12, 10, 8, merah, 0, 0.56, 0).scale.set(1, 0.55, 1);
  tabung(g, 0.124, 0.124, 0.12, 12, 0xf8fafc, 0, 0.34, 0); // stiker petunjuk
  kotak(g, 0.08, 0.08, 0.05, 0xfacc15, 0, 0.34, 0.105);
  // Katup, tuas tekan, & selang corong
  tabung(g, 0.028, 0.032, 0.10, 8, 0xcbd5e1, 0, 0.65, 0);
  kotak(g, 0.03, 0.025, 0.14, hitam, 0, 0.70, -0.04).rotation.x = 0.25;
  tabung(g, 0.015, 0.015, 0.42, 6, hitam, 0.125, 0.44, 0.04);
  tabung(g, 0.034, 0.016, 0.12, 8, hitam, 0.125, 0.20, 0.04);
}, { tipe: 'fasilitas' });

