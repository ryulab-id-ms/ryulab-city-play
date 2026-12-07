// Properti Ranjang Pasien Rumah Sakit (kamar pemeriksaan & IGD): rangka baja krom, roda pengunci,
// pagar pengaman samping, kasur medis putih tebal, selimut toska, bantal, & anchor slotPasien.

tambahProperti('ranjangPasien', (g, opsi, { THREE, kotak, tabung, cincin }) => {
  const rangka = 0xcbd5e1;
  const biruMedis = opsi.warna || 0x0d9488;
  const kasur = 0xf8fafc;
  const gelap = 0x1e293b;

  // 1. Rangka bawah, 4 kaki vertikal, & 4 roda medis
  kotak(g, 0.94, 0.08, 2.04, rangka, 0, 0.44, 0);
  for (const sx of [-0.42, 0.42]) {
    for (const sz of [-0.94, 0.94]) {
      tabung(g, 0.024, 0.024, 0.36, 10, rangka, sx, 0.26, sz);
      cincin(g, 0.055, 0.02, 6, 12, gelap, sx, 0.06, sz).rotation.y = Math.PI / 2;
    }
  }

  // 2. Papan kepala (headboard) & papan kaki (footboard) dengan lis aksen medis
  kotak(g, 1.00, 0.56, 0.06, 0xf1f5f9, 0, 0.78, -1.03);
  kotak(g, 1.00, 0.08, 0.07, biruMedis, 0, 1.06, -1.03);
  kotak(g, 1.00, 0.38, 0.06, 0xf1f5f9, 0, 0.66, 1.03);
  kotak(g, 1.00, 0.07, 0.07, biruMedis, 0, 0.85, 1.03);

  // 3. Kasur medis tebal, bantal empuk di ujung -Z, & selimut rumah sakit
  kotak(g, 0.90, 0.18, 1.94, kasur, 0, 0.58, 0);
  kotak(g, 0.92, 0.08, 1.18, biruMedis, 0, 0.64, 0.36);
  kotak(g, 0.58, 0.09, 0.34, 0xffffff, 0, 0.71, -0.74);

  // 4. Pagar pengaman samping kiri & kanan (aman di bawah bahu pasien)
  for (const sx of [-0.47, 0.47]) {
    tabung(g, 0.015, 0.015, 1.18, 8, rangka, sx, 0.78, -0.10).rotation.x = Math.PI / 2;
    for (const sz of [-0.52, 0.0, 0.38]) {
      tabung(g, 0.012, 0.012, 0.30, 8, rangka, sx, 0.62, sz);
    }
  }

  const slotPasien = new THREE.Group();
  slotPasien.position.set(0, 0.68, 0);
  g.add(slotPasien);
  g.userData.ranjangPasien = { slotPasien, tinggiKasur: 0.68 };
});

