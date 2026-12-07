// Properti Rak Peralatan Penyelamatan Tim SAR (properti/fasilitas/rak_peralatan_sar.js)
tambahProperti('rakPeralatanSar', (g, opsi, { kotak, cincin, bola }) => {
  const rangka = 0x1e3a5f;
  const oranye = 0xf97316;
  for (const sx of [-1.05, 1.05]) {
    for (const sz of [-0.30, 0.30]) {
      kotak(g, 0.09, 2.05, 0.09, rangka, sx, 1.025, sz);
    }
  }
  for (const sy of [0.16, 0.85, 1.52, 2.02]) {
    kotak(g, 2.20, 0.06, 0.68, 0x475569, 0, sy, 0);
  }
  // 2 ban pelampung oranye-putih
  for (const px of [-0.55, 0.55]) {
    cincin(g, 0.26, 0.075, 8, 14, oranye, px, 0.50, 0.02);
    kotak(g, 0.12, 0.08, 0.16, 0xf8fafc, px, 0.76, 0.02);
  }
  // 2 kotak P3K putih palang merah & gulungan tali karmantel
  for (const kx of [-0.62, 0.02]) {
    kotak(g, 0.44, 0.28, 0.32, 0xf8fafc, kx, 1.03, 0.04);
    kotak(g, 0.14, 0.045, 0.01, 0xdc2626, kx, 1.04, 0.205);
    kotak(g, 0.045, 0.14, 0.01, 0xdc2626, kx, 1.04, 0.205);
  }
  cincin(g, 0.18, 0.05, 6, 12, 0xfacc15, 0.66, 1.06, 0.02);
  // 3 helm SAR oranye di rak atas
  for (const hx of [-0.64, 0, 0.64]) {
    bola(g, 0.15, 10, 8, oranye, hx, 1.69, 0).scale.set(1, 0.78, 1.12);
  }
}, { tipe: 'fasilitas' });

