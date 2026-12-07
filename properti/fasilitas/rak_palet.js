// Properti Rak Palet Gudang Logistik (properti/fasilitas/rak_palet.js)
tambahProperti('rakPalet', (g, opsi, { kotak }) => {
  const w = opsi.w ?? 3.6;
  const h = opsi.h ?? 3.2;
  const d = opsi.d ?? 1.15;
  const tiang = 0x1d4ed8;
  const balok = 0xf97316;
  const palet = 0x9a6d3a;
  const kardus = 0xc2935b;
  for (const sx of [-w / 2 + 0.08, 0, w / 2 - 0.08]) {
    for (const sz of [-d / 2 + 0.08, d / 2 - 0.08]) {
      kotak(g, 0.10, h, 0.10, tiang, sx, h / 2, sz);
    }
  }
  const tingkat = [0.22, 1.25, 2.28];
  for (let i = 0; i < tingkat.length; i++) {
    const ty = tingkat[i];
    kotak(g, w, 0.10, 0.09, balok, 0, ty, d / 2 - 0.08);
    kotak(g, w, 0.10, 0.09, balok, 0, ty, -d / 2 + 0.08);
    kotak(g, w - 0.14, 0.08, d - 0.10, palet, 0, ty + 0.09, 0);
    // Tumpukan kardus logistik per rak
    const warnaBox = [kardus, 0xb3824d, 0xca9d64, 0x2f855a];
    for (let k = 0; k < 4; k++) {
      const kx = -w / 2 + 0.50 + k * ((w - 1.0) / 3);
      const bh = 0.44 + ((k + i) % 2) * 0.16;
      kotak(g, 0.62, bh, 0.72, warnaBox[(k + i) % warnaBox.length], kx, ty + 0.13 + bh / 2, 0);
    }
  }
}, { tipe: 'fasilitas' });

