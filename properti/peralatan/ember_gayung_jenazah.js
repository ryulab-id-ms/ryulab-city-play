// Properti Ember Air Wangi & Gayung (memandikan jenazah oleh Pengurus Jenazah)
tambahProperti('emberGayungJenazah', (g, opsi, { tabung, kotak, cincin }) => {
  // Ember besar hijau/abu berisi air jernih + kelopak bunga
  tabung(g, 0.24, 0.19, 0.36, 12, 0x15803d, 0, 0.18, 0);
  tabung(g, 0.215, 0.215, 0.04, 12, 0x7dd3fc, 0, 0.31, 0); // permukaan air
  cincin(g, 0.24, 0.016, 6, 12, 0x0f172a, 0, 0.35, 0).rotation.x = Math.PI / 2;
  // Gayung plastik putih di samping / di atas ember
  tabung(g, 0.085, 0.072, 0.12, 10, 0xf8fafc, 0.16, 0.38, 0);
  kotak(g, 0.18, 0.025, 0.032, 0xf8fafc, 0.30, 0.42, 0);
  // Sabun & kapur barus kecil
  kotak(g, 0.09, 0.04, 0.06, 0xfef9c3, -0.30, 0.02, 0.10);
}, { tipe: 'peralatan' });

