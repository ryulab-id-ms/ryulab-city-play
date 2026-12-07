// Properti Keranjang Bunga Tabur (bakul anyaman berisi mawar merah, melati putih, & kamboja kuning)
tambahProperti('keranjangBungaTabur', (g, opsi, { tabung, bola, cincin }) => {
  // Bakul anyaman bambu
  tabung(g, 0.20, 0.14, 0.16, 10, 0xb47d43, 0, 0.08, 0);
  cincin(g, 0.19, 0.018, 6, 10, 0x7c4d2b, 0, 0.16, 0).rotation.x = Math.PI / 2;
  // Tumpukan kelopak bunga warna-warni (mawar, melati, kamboja, pandan)
  const palet = [0xdc2626, 0xfefce8, 0xfacc15, 0xf43f5e, 0xffffff, 0x16a34a];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = i < 4 ? 0.04 : 0.11;
    bola(g, 0.038, 6, 5, palet[i % palet.length], Math.cos(a) * r, 0.16 + (i < 4 ? 0.03 : 0), Math.sin(a) * r);
  }
}, { tipe: 'peralatan' });

