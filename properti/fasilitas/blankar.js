// Properti Blankar (Brankar Rumah Sakit beroda dorong) lengkap dengan matras pasien,
// bantal medis, rel pengaman samping, gagang dorong belakang untuk resepsionis/perawat, & 4 roda putar.

tambahProperti('blankar', (g, opsi, { THREE, kotak, tabung, cincin }) => {
  const rangka = 0xe2e8f0;
  const matras = opsi.warna || 0x0ea5e9;
  const toska = 0x0f766e;
  const gelap = 0x1e293b;
  const krom = 0xcbd5e1;

  // 1. Rangka bawah beroda + tiang hidrolik tinggi
  kotak(g, 0.72, 0.06, 1.72, rangka, 0, 0.22, 0);
  for (const sx of [-0.33, 0.33]) {
    for (const sz of [-0.74, 0.74]) {
      tabung(g, 0.024, 0.024, 0.14, 8, krom, sx, 0.15, sz);
      cincin(g, 0.065, 0.022, 6, 12, gelap, sx, 0.065, sz).rotation.y = Math.PI / 2;
    }
  }
  for (const sz of [-0.46, 0.46]) {
    tabung(g, 0.042, 0.048, 0.42, 10, krom, 0, 0.43, sz);
  }

  // 2. Rangka utama atas, matras empuk, bantal, & selimut tipis bagian kaki
  kotak(g, 0.80, 0.06, 1.98, rangka, 0, 0.65, 0);
  kotak(g, 0.74, 0.09, 1.92, matras, 0, 0.725, 0);
  kotak(g, 0.56, 0.07, 0.30, 0xf8fafc, 0, 0.79, -0.72);
  kotak(g, 0.75, 0.045, 0.88, 0xe0f2fe, 0, 0.76, 0.44);

  // 3. Rel pengaman lipat kiri & kanan
  for (const sx of [-0.41, 0.41]) {
    tabung(g, 0.014, 0.014, 1.32, 8, krom, sx, 0.89, -0.05).rotation.x = Math.PI / 2;
    for (const sz of [-0.55, 0.0, 0.45]) {
      tabung(g, 0.012, 0.012, 0.22, 8, toska, sx, 0.78, sz);
    }
  }

  // 4. Gagang dorong ergonomis di ujung kaki (+Z) untuk Resepsionis / Perawat
  for (const sx of [-0.30, 0.30]) {
    tabung(g, 0.018, 0.018, 0.36, 8, krom, sx, 0.82, 0.98);
  }
  tabung(g, 0.020, 0.020, 0.66, 8, toska, 0, 0.98, 0.98).rotation.z = Math.PI / 2;

  // Slot posisi pasien terbaring aman di atas matras (y = 0.76, tidak tembus ke bawah)
  const slotPasien = new THREE.Group();
  slotPasien.position.set(0, 0.76, 0);
  g.add(slotPasien);

  g.userData.blankar = { slotPasien };
});

