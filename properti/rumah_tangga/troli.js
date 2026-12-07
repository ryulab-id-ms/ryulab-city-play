// Properti troli belanja supermarket realistis: rangka pipa bawah beroda 4 putar, keranjang jaring kawat, kursi anak lipat, & gagang dorong
tambahProperti('troli', (g, opsi, { kotak, tabung, cincin }) => {
  const warnaGagang = opsi.warna || 0xc0392b;
  const chrome = 0xcfd6dc;
  const ban = 0x22272e;

  // 4 roda caster di sudut rangka bawah
  for (const sx of [-0.22, 0.22]) {
    for (const sz of [-0.36, 0.34]) {
      tabung(g, 0.016, 0.020, 0.06, 6, chrome, sx, 0.11, sz);
      const r = cincin(g, 0.042, 0.018, 6, 12, ban, sx, 0.06, sz);
      r.rotation.y = Math.PI / 2;
    }
  }

  // Rangka pipa bawah berbentuk U & tiang belakang miring ke gagang
  for (const sx of [-0.22, 0.22]) {
    kotak(g, 0.025, 0.025, 0.78, chrome, sx, 0.14, 0);
    const tiang = kotak(g, 0.026, 0.82, 0.026, chrome, sx, 0.54, -0.35);
    tiang.rotation.x = -0.16;
  }
  kotak(g, 0.46, 0.025, 0.025, chrome, 0, 0.14, 0.38);

  // Keranjang kawat trapesium atas (alas, jeruji kiri-kanan, depan-belakang, & bingkai bibir atas)
  kotak(g, 0.46, 0.02, 0.68, chrome, 0, 0.46, 0.04);
  for (let gx = -0.18; gx <= 0.18; gx += 0.09) {
    kotak(g, 0.012, 0.014, 0.68, chrome, gx, 0.47, 0.04);
  }
  for (const ty of [0.56, 0.70, 0.82]) {
    kotak(g, 0.50, 0.016, 0.016, chrome, 0, ty, 0.38);    // palang depan
    kotak(g, 0.50, 0.016, 0.016, chrome, 0, ty, -0.30);   // palang belakang
    for (const sx of [-0.24, 0.24]) {
      kotak(g, 0.016, 0.016, 0.70, chrome, sx, ty, 0.04); // palang samping
    }
  }
  // Kisi kawat vertikal sekeliling keranjang & sekat lipat kursi anak
  for (let gz = -0.24; gz <= 0.34; gz += 0.145) {
    for (const sx of [-0.24, 0.24]) kotak(g, 0.012, 0.38, 0.012, chrome, sx, 0.65, gz);
  }
  for (let gx = -0.18; gx <= 0.18; gx += 0.12) {
    kotak(g, 0.012, 0.38, 0.012, chrome, gx, 0.65, 0.38);
  }
  kotak(g, 0.42, 0.18, 0.02, warnaGagang, 0, 0.74, -0.18); // sandaran kursi anak merah/biru

  // Gagang dorong berwarna di belakang
  const gagang = tabung(g, 0.024, 0.024, 0.50, 10, warnaGagang, 0, 0.94, -0.43);
  gagang.rotation.z = Math.PI / 2;
  for (const sx of [-0.22, 0.22]) {
    kotak(g, 0.032, 0.04, 0.07, warnaGagang, sx, 0.94, -0.41);
  }
});

