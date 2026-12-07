// Properti Kursi Tunggu pelanggan Barbershop 3-dudukan bergaya modern berangka baja & bantalan kulit

tambahProperti('kursiTunggu', (g, opsi, { kotak, tabung }) => {
  const kulit = opsi.warna || 0x24303f;
  const aksen = 0x334155;
  const rangka = 0x161a20;
  const krom = 0xcbd5e1;

  // Balok rangka bawah & 4 kaki baja kokoh
  kotak(g, 2.30, 0.07, 0.08, rangka, 0, 0.34, 0);
  for (const kx of [-1.06, 1.06]) {
    for (const kz of [-0.24, 0.24]) {
      tabung(g, 0.022, 0.018, 0.34, 8, krom, kx, 0.17, kz);
    }
    // Sandaran tangan ujung
    kotak(g, 0.055, 0.28, 0.56, rangka, kx * 1.12, 0.48, 0);
    kotak(g, 0.07, 0.04, 0.54, kulit, kx * 1.12, 0.63, 0);
  }

  // 3 unit bantalan kursi tunggu yang nyaman
  for (const sx of [-0.76, 0, 0.76]) {
    kotak(g, 0.68, 0.09, 0.54, kulit, sx, 0.42, 0.02);
    kotak(g, 0.60, 0.04, 0.46, aksen, sx, 0.465, 0.03);
    const sandar = kotak(g, 0.68, 0.48, 0.09, kulit, sx, 0.68, -0.23);
    sandar.rotation.x = -0.14;
    kotak(g, 0.58, 0.38, 0.04, aksen, sx, 0.69, -0.18).rotation.x = -0.14;
  }

  g.userData.kursiTunggu = { tinggiDuduk: 0.48, slotX: [-0.76, 0, 0.76] };
});

