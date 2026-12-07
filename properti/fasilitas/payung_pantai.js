// Properti Fasilitas Payung Pantai & Kursi Berjemur ('payungPantai')
// Payung pantai warna-warni berpeneduh kerucut dengan kursi santai kayu & handuk berjemur.
tambahProperti('payungPantai', (g, opsi, { kotak, tabung, kerucut }) => {
  const warnaUtama = opsi.warna || 0xef4444;
  const warnaStrip = opsi.warnaStrip || 0xffffff;
  const warnaHanduk = opsi.warnaHanduk || 0x38bdf8;
  const kayu = 0x9a6b3f;
  const tiang = 0xe2e8f0;

  // Tiang payung sedikit miring ke samping kursi
  tabung(g, 0.042, 0.048, 2.45, 8, tiang, -0.82, 1.22, -0.35);
  // Kanopi payung kerucut bertingkat dua warna
  kerucut(g, 1.52, 0.56, 10, warnaUtama, -0.82, 2.42, -0.35);
  kerucut(g, 1.10, 0.42, 10, warnaStrip, -0.82, 2.52, -0.35);
  kerucut(g, 0.55, 0.24, 10, warnaUtama, -0.82, 2.64, -0.35);

  // Kursi berjemur (sun lounger) kayu + matras/handuk cerah menghadap +Z (ke arah laut)
  kotak(g, 0.86, 0.10, 1.98, kayu, 0.20, 0.26, 0.05);
  for (const lx of [-0.16, 0.56]) {
    for (const lz of [-0.78, 0.86]) {
      kotak(g, 0.08, 0.26, 0.08, kayu, lx, 0.13, lz);
    }
  }
  // Sandaran punggung miring ke belakang (-Z)
  const sandaran = kotak(g, 0.84, 0.10, 0.72, kayu, 0.20, 0.50, -0.86);
  sandaran.rotation.x = 0.62;
  // Handuk / matras pantai di atas kursi berjemur
  kotak(g, 0.78, 0.06, 1.56, warnaHanduk, 0.20, 0.34, 0.22);
  const handukAtas = kotak(g, 0.76, 0.06, 0.66, warnaHanduk, 0.20, 0.54, -0.82);
  handukAtas.rotation.x = 0.62;
  // Bantal kecil putih di ujung sandaran
  kotak(g, 0.44, 0.12, 0.22, 0xf8fafc, 0.20, 0.74, -1.04);
}, { tipe: 'fasilitas' });

