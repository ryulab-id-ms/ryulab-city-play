// Properti Alam Kambing Ternak ('kambingTernak', panjang ~1.12m, tinggi ~0.92m)
// Mendukung varian 'putih' (kambing etawa/jawa krem putih), 'cokelat' (belang cokelat), & 'hitam' (gelap).
tambahProperti('kambingTernak', (g, opsi, { kotak, tabung, bola, kerucut }) => {
  const varian = opsi.varian || 'putih';
  const badan = varian === 'cokelat' ? 0xb47b48 : (varian === 'hitam' ? 0x3b3836 : 0xf1ece1);
  const aksen = varian === 'cokelat' ? 0x5c3a21 : (varian === 'hitam' ? 0xe5e0d5 : 0x7a6552);
  const tanduk = 0x574c41;
  const kuku = 0x1f2937;
  const mata = 0x111827;

  // 4 kaki ramping + kuku kecil
  const posisiKaki = [[-0.14, 0.28], [0.14, 0.28], [-0.14, -0.30], [0.14, -0.30]];
  for (const [kx, kz] of posisiKaki) {
    tabung(g, 0.044, 0.036, 0.44, 6, badan, kx, 0.26, kz);
    tabung(g, 0.038, 0.044, 0.08, 6, kuku, kx, 0.04, kz);
  }

  // Badan kambing proporsional
  kotak(g, 0.38, 0.36, 0.78, badan, 0, 0.58, -0.02);
  // Belang punggung / bahu
  kotak(g, 0.39, 0.16, 0.28, aksen, 0, 0.66, 0.12);

  // Leher tegak & kepala menghadap +Z
  const leher = kotak(g, 0.22, 0.30, 0.20, badan, 0, 0.78, 0.36);
  leher.rotation.x = -0.26;
  const kepala = kotak(g, 0.22, 0.22, 0.30, badan, 0, 0.90, 0.52);
  kepala.rotation.x = 0.12;
  // Moncong kecil & jenggot khas kambing di bawah dagu
  kotak(g, 0.14, 0.12, 0.12, aksen, 0, 0.85, 0.68);
  const jenggot = kerucut(g, 0.045, 0.15, 6, aksen, 0, 0.74, 0.62);
  jenggot.rotation.x = Math.PI;

  for (const sx of [-1, 1]) {
    // Mata kiri-kanan
    bola(g, 0.024, 6, 5, mata, sx * 0.11, 0.93, 0.58);
    // Telinga panjang menjuntai khas kambing Etawa
    const telinga = kotak(g, 0.06, 0.19, 0.09, aksen, sx * 0.14, 0.86, 0.44);
    telinga.rotation.z = sx * 0.36;
    // Tanduk melengkung ke belakang di atas dahi
    const tdk = kerucut(g, 0.028, 0.20, 6, tanduk, sx * 0.065, 1.06, 0.44);
    tdk.rotation.x = -0.58;
    tdk.rotation.z = sx * -0.22;
  }

  // Tali tambang kecil di leher
  kotak(g, 0.25, 0.045, 0.06, 0xc2955d, 0, 0.72, 0.36);

  // Ekor pendek mencuat khas kambing
  const ekor = kotak(g, 0.07, 0.14, 0.07, aksen, 0, 0.72, -0.44);
  ekor.rotation.x = -0.65;
}, { tipe: 'alam' });

