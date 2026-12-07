// Properti snack tabung (keripik silinder): dasar kaleng metalik, bodi berlabel, segel foil, dan tutup plastik transparan
tambahProperti('snackTabung', (g, opsi, { THREE, benda, tabung, kotak }) => {
  const warna = opsi.warna || 0xc0392b;
  const aksen = opsi.aksen || 0xf2c14e;
  const label = opsi.label || 0xf7f9fa;
  const metal = 0xd2d8de;
  const r = 0.066;
  const h = 0.255;

  tabung(g, r + 0.002, r + 0.002, 0.014, 16, metal, 0, 0.007, 0);          // alas logam bawah
  tabung(g, r, r, h, 16, warna, 0, h * 0.5 + 0.014, 0);                     // tabung utama
  tabung(g, r + 0.0015, r + 0.0015, 0.145, 16, label, 0, 0.145, 0);         // pita label tengah
  tabung(g, r + 0.0022, r + 0.0022, 0.036, 16, aksen, 0, 0.205, 0);         // pita aksen merek
  kotak(g, r * 0.72, 0.044, 0.012, aksen, 0, 0.145, r + 0.001);             // lambang keripik depan

  // Bibir logam atas, lapisan foil dalam, dan tutup plastik jernih
  tabung(g, r + 0.003, r + 0.003, 0.010, 16, metal, 0, h + 0.016, 0);
  tabung(g, r - 0.002, r - 0.002, 0.004, 16, 0xe8d58a, 0, h + 0.019, 0);    // segel foil emas
  tabung(g, r + 0.005, r + 0.005, 0.022, 16, 0xd8f0fa, 0, h + 0.028, 0, { opacity: 0.44, depthWrite: false });
  tabung(g, r + 0.006, r + 0.006, 0.006, 16, warna, 0, h + 0.020, 0);       // lis warna tutup
});

