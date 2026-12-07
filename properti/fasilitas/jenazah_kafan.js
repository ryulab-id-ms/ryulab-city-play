// Properti Jenazah Terbungkus Kain Kafan Putih 3 Lapis (sopan, rapi, bertali 5 simpul)
tambahProperti('jenazahKafan', (g, opsi, { tabung, bola, cincin }) => {
  const putih = 0xf8fafc;
  const lipat = 0xe2e8f0;
  // Tubuh terbungkus kain kafan membujur di sumbu Z (panjang ~1.68m)
  const badan = tabung(g, 0.18, 0.22, 1.22, 12, putih, 0, 0.19, 0.02);
  if (badan.rotation) badan.rotation.x = Math.PI / 2;
  const kepala = bola(g, 0.165, 10, 8, putih, 0, 0.19, -0.68);
  if (kepala.scale) kepala.scale.set(0.95, 0.90, 1.15);
  // Ujung ikatan kepala & kaki
  const ujungA = tabung(g, 0.04, 0.10, 0.14, 8, putih, 0, 0.18, -0.88);
  if (ujungA.rotation) ujungA.rotation.x = Math.PI / 2;
  const ujungB = tabung(g, 0.11, 0.05, 0.24, 8, putih, 0, 0.17, 0.72);
  if (ujungB.rotation) ujungB.rotation.x = Math.PI / 2;
  // 5 tali pengikat kain kafan rapi
  for (const [tz, rad] of [[-0.81, 0.09], [-0.46, 0.195], [0.0, 0.215], [0.42, 0.19], [0.78, 0.085]]) {
    cincin(g, rad, 0.016, 6, 12, lipat, 0, 0.19, tz);
  }
}, { tipe: 'fasilitas' });

