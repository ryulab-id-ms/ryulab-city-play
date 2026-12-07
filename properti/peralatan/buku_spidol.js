// Properti Buku Pelajaran & Spidol Guru (properti/peralatan/buku_spidol.js)
tambahProperti('bukuSpidol', (g, opsi, { kotak, tabung }) => {
  const sampul = opsi.warna ?? 0x1d4ed8;
  kotak(g, 0.22, 0.28, 0.036, sampul, 0, 0.14, 0);
  kotak(g, 0.205, 0.265, 0.026, 0xf8fafc, 0.012, 0.14, 0); // lembar halaman
  kotak(g, 0.14, 0.045, 0.006, 0xfacc15, 0.01, 0.21, 0.020); // label judul
  // Spidol papan tulis di sisi kanan
  tabung(g, 0.012, 0.012, 0.16, 8, 0xf8fafc, 0.15, 0.12, 0.01);
  tabung(g, 0.013, 0.013, 0.04, 8, 0x0f172a, 0.15, 0.21, 0.01);
}, { tipe: 'peralatan' });

