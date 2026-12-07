// Properti Rak Sepatu & Sandal Serambi Masjid (properti/rumah_tangga/rak_sepatu_masjid.js)
// Selaras dengan aturan wajib melepas alas kaki sebelum masuk ruang sholat Masjid.
tambahProperti('rakSepatuMasjid', (g, opsi, { kotak }) => {
  const kayu = opsi.warna ?? 0x6b4226;
  const kayuMuda = 0x8f5d38;
  // Rangka rak 3 tingkat
  for (const sx of [-1.05, 1.05]) {
    kotak(g, 0.08, 1.02, 0.42, kayu, sx, 0.51, 0);
  }
  kotak(g, 2.18, 0.07, 0.44, kayu, 0, 1.02, 0);
  const tingkat = [0.16, 0.48, 0.78];
  const warnaSepatu = [0x18181b, 0x3b2314, 0x1e3a5f, 0x475569, 0x7c2d12, 0x14532d];
  for (let i = 0; i < tingkat.length; i++) {
    const ty = tingkat[i];
    kotak(g, 2.06, 0.045, 0.38, kayuMuda, 0, ty, 0);
    // Deretan pasang sandal & sepatu jamaah rapi
    for (let p = 0; p < 4; p++) {
      const px = -0.74 + p * 0.49;
      const ws = warnaSepatu[(i * 4 + p) % warnaSepatu.length];
      kotak(g, 0.11, 0.075, 0.25, ws, px - 0.07, ty + 0.06, 0.02);
      kotak(g, 0.11, 0.075, 0.25, ws, px + 0.07, ty + 0.06, 0.02);
    }
  }
}, { tipe: 'rumah_tangga' });

