// Properti Rangkaian Bunga Melati & Mawar Penghias Atas Keranda Jenazah
tambahProperti('rangkaianBungaKeranda', (g, opsi, { bola, kotak }) => {
  const melati = 0xfefce8;
  const mawarMerah = 0xdc2626;
  const mawarPutih = 0xffffff;
  const daun = 0x15803d;
  const kuning = 0xfacc15;
  // Jalinan daun pandan alas rangkaian
  kotak(g, 0.42, 0.025, 1.68, daun, 0, 0.01, 0);
  // Untaian melati menyilang di atas kain hijau keranda
  for (let i = 0; i < 11; i++) {
    const z = -0.78 + i * 0.156;
    const xSilang = Math.sin(i * 1.1) * 0.22;
    bola(g, 0.048, 6, 5, i % 3 === 0 ? mawarMerah : (i % 3 === 1 ? melati : kuning), xSilang, 0.05, z);
    bola(g, 0.042, 6, 5, i % 2 === 0 ? mawarPutih : melati, -xSilang, 0.045, z);
    if (i % 2 === 0) {
      bola(g, 0.055, 6, 5, i === 4 || i === 6 ? mawarMerah : melati, 0, 0.075, z);
    }
  }
  // Ronce melati menjuntai tipis di sisi kiri-kanan
  for (const sx of [-0.36, 0.36]) {
    for (const z of [-0.55, 0, 0.55]) {
      for (let k = 0; k < 4; k++) {
        bola(g, 0.028, 5, 4, k === 3 ? mawarMerah : melati, sx, -0.02 - k * 0.06, z);
      }
    }
  }
}, { tipe: 'fasilitas' });

