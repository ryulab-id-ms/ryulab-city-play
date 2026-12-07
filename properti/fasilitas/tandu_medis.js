// Properti Tandu Medis beroda (stretcher) untuk mengangkut & mengotong korban ke Mobil Ambulan

tambahProperti('tanduMedis', (g, opsi, { THREE, kotak, tabung, cincin }) => {
  const rangka = 0xdbe2e8;
  const matras = opsi.warna || 0xea580c;
  const gelap = 0x1e293b;
  const tali = 0x0f172a;

  // 1. Rangka pipa aluminium atas & 4 gagang pegangan tim medis (depan-belakang kiri-kanan)
  for (const sx of [-0.30, 0.30]) {
    tabung(g, 0.018, 0.018, 2.08, 10, rangka, sx, 0.62, 0).rotation.x = Math.PI / 2;
    tabung(g, 0.016, 0.016, 0.18, 8, gelap, sx, 0.62, 0.98).rotation.x = Math.PI / 2;
    tabung(g, 0.016, 0.016, 0.18, 8, gelap, sx, 0.62, -0.98).rotation.x = Math.PI / 2;
  }
  for (const sz of [-0.82, 0.82]) {
    tabung(g, 0.016, 0.016, 0.62, 8, rangka, 0, 0.61, sz).rotation.z = Math.PI / 2;
  }

  // 2. Matras pasien tahan air + bantal kepala + 2 sabuk pengaman
  kotak(g, 0.56, 0.08, 1.78, matras, 0, 0.66, 0);
  kotak(g, 0.44, 0.07, 0.28, 0xf8fafc, 0, 0.72, -0.68);
  kotak(g, 0.58, 0.025, 0.09, tali, 0, 0.705, -0.15);
  kotak(g, 0.58, 0.025, 0.09, tali, 0, 0.705, 0.38);

  // 3. Kaki penyangga lipat bersilang & 4 roda karet kecil
  for (const sx of [-0.26, 0.26]) {
    for (const sz of [-0.56, 0.56]) {
      const kaki = kotak(g, 0.032, 0.56, 0.032, rangka, sx, 0.34, sz * 0.72);
      if (kaki.rotation) kaki.rotation.x = sz > 0 ? -0.35 : 0.35;
      cincin(g, 0.055, 0.018, 6, 12, gelap, sx, 0.06, sz).rotation.y = Math.PI / 2;
    }
  }

  // Anchor posisi pasien berbaring datar di atas matras tandu
  const slotPasien = new THREE.Group();
  slotPasien.position.set(0, 0.72, 0);
  g.add(slotPasien);

  g.userData.tanduMedis = { slotPasien };
});

