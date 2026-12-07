// Properti keranjang belanja supermarket: bodi bingkai miring, rusuk sisi, dan pegangan melengkung
tambahProperti('keranjang', (g, opsi, { kotak, cincin }) => {
  const warna = opsi.warna || 0x2f6fb3;
  const gelap = 0x262c33;
  // Alas & sisi miring
  kotak(g, 0.56, 0.04, 0.40, warna, 0, 0.02, 0);
  for (const s of [-1, 1]) {
    kotak(g, 0.62, 0.24, 0.03, warna, 0, 0.14, s * 0.21).rotation.x = s * 0.12;
    kotak(g, 0.03, 0.24, 0.44, warna, s * 0.30, 0.14, 0).rotation.z = -s * 0.12;
  }
  // Bibir atas penguat
  for (const s of [-1, 1]) {
    kotak(g, 0.68, 0.045, 0.05, warna, 0, 0.27, s * 0.225);
    kotak(g, 0.05, 0.045, 0.48, warna, s * 0.32, 0.27, 0);
  }
  // Dua gagang pegangan melengkung
  for (const s of [-1, 1]) {
    const h = cincin(g, 0.16, 0.018, 6, 14, gelap, s * 0.18, 0.28, 0, Math.PI);
    h.rotation.y = Math.PI / 2;
    h.rotation.x = s * 0.25;
  }
});

