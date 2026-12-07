// Properti alam jalan: Rumpun bunga liar warna-warni di pinggir jalan & bahu jalan
tambahProperti('bungaLiar', (g, opsi, { tabung, bola, daun }) => {
  const jumlah = opsi.jumlah || 7;
  const paletBunga = [0xfacc15, 0xf472b6, 0xffffff, 0xc084fc, 0xfb923c];

  // Alas rumput liar rendah
  for (let i = 0; i < 4; i++) {
    const sudut = (i / 4) * Math.PI * 2;
    bola(g, 0.16, 7, 5, 0x3b8f42, Math.cos(sudut) * 0.16, 0.08, Math.sin(sudut) * 0.16);
    daun(g, {
      panjang: 0.14, lebar: 0.06, warna: 0x2f7d32,
      x: Math.cos(sudut + 0.4) * 0.20, y: 0.06, z: Math.sin(sudut + 0.4) * 0.20,
      ry: sudut, rx: 0.3
    });
  }

  // Tangkai & kelopak bunga liar
  for (let i = 0; i < jumlah; i++) {
    const a = (i / jumlah) * Math.PI * 2 + 0.2;
    const rad = (i === 0) ? 0.03 : 0.18 + (i % 2) * 0.09;
    const px = Math.cos(a) * rad;
    const pz = Math.sin(a) * rad;
    const tinggi = 0.24 + (i % 3) * 0.07;

    const tangkai = tabung(g, 0.012, 0.015, tinggi, 5, 0x4d9e3d, px, tinggi * 0.5 + 0.04, pz);
    tangkai.rotation.z = Math.cos(a) * 0.14;
    tangkai.rotation.x = Math.sin(a) * 0.14;

    const warna = paletBunga[i % paletBunga.length];
    bola(g, 0.055, 7, 5, warna, px * 1.08, tinggi + 0.06, pz * 1.08);
    bola(g, 0.025, 6, 4, 0xf59e0b, px * 1.08, tinggi + 0.085, pz * 1.08);
  }
}, { tipe: 'alam' });

