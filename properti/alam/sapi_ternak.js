// Properti Alam Sapi Ternak ('sapiTernak', panjang ~1.85m, tinggi ~1.35m)
// Mendukung varian 'perah' (sapi perah putih-bercak hitam) & 'limousin' (sapi potong cokelat kemerahan).
tambahProperti('sapiTernak', (g, opsi, { kotak, tabung, bola, kerucut }) => {
  const varian = opsi.varian || 'perah';
  const badan = varian === 'limousin' ? 0x8b4513 : 0xf4f1ea;
  const bercak = varian === 'limousin' ? 0x6b320d : 0x1e242b;
  const moncong = 0xe8a598;
  const tanduk = 0xd6c7a9;
  const kuku = 0x262626;
  const mata = 0x111827;

  // 4 kaki kokoh + kuku gelap
  const posisiKaki = [[-0.26, 0.48], [0.26, 0.48], [-0.26, -0.50], [0.26, -0.50]];
  for (const [kx, kz] of posisiKaki) {
    tabung(g, 0.08, 0.068, 0.62, 7, badan, kx, 0.37, kz);
    tabung(g, 0.072, 0.078, 0.12, 7, kuku, kx, 0.06, kz);
  }

  // Badan utama sapi yang berisi
  kotak(g, 0.72, 0.66, 1.38, badan, 0, 0.92, -0.02);
  // Bercak khas sapi perah / punggung sapi potong
  kotak(g, 0.74, 0.30, 0.46, bercak, 0, 1.04, 0.16);
  kotak(g, 0.74, 0.28, 0.38, bercak, 0, 0.88, -0.34);
  kotak(g, 0.36, 0.24, 0.36, bercak, -0.20, 1.15, -0.10);

  // Ambing susu di bawah perut (khusus sapi perah)
  if (varian === 'perah') {
    bola(g, 0.16, 8, 7, 0xf2b5b5, 0, 0.56, -0.34);
  }

  // Leher & kepala sapi menghadap +Z
  const leher = kotak(g, 0.42, 0.42, 0.36, badan, 0, 1.08, 0.74);
  leher.rotation.x = -0.22;
  kotak(g, 0.42, 0.40, 0.44, badan, 0, 1.18, 0.98);
  // Bercak dahi
  kotak(g, 0.43, 0.16, 0.20, bercak, 0, 1.30, 0.96);
  // Moncong lebar merah muda + lubang hidung
  kotak(g, 0.38, 0.22, 0.18, moncong, 0, 1.08, 1.24);
  for (const sx of [-0.08, 0.08]) {
    bola(g, 0.028, 6, 5, 0x5c3a3a, sx, 1.10, 1.33);
    // Mata kiri-kanan
    bola(g, 0.036, 6, 5, mata, sx * 2.55, 1.23, 1.12);
    // Telinga menyamping
    const telinga = kotak(g, 0.18, 0.08, 0.10, bercak, sx * 3.4, 1.28, 0.88);
    telinga.rotation.z = sx > 0 ? -0.32 : 0.32;
    // Tanduk melengkung kecil di atas kepala
    const tdk = kerucut(g, 0.042, 0.22, 7, tanduk, sx * 2.2, 1.44, 0.88);
    tdk.rotation.z = sx > 0 ? -0.45 : 0.45;
  }

  // Kalung kain merah & lonceng kuningan di leher
  kotak(g, 0.45, 0.08, 0.10, 0xdc2626, 0, 0.94, 0.76);
  tabung(g, 0.045, 0.06, 0.10, 7, 0xeab308, 0, 0.84, 0.82);

  // Ekor menjuntai di belakang (-Z) dengan ujung berbulu
  const ekor = tabung(g, 0.028, 0.022, 0.56, 6, badan, 0, 0.82, -0.78);
  ekor.rotation.x = 0.24;
  bola(g, 0.06, 6, 6, bercak, 0, 0.54, -0.86);
}, { tipe: 'alam' });

