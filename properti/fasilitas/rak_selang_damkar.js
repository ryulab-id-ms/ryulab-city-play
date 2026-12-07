// Properti Rak Selang, Helm, & Alat Pemadam Kebakaran (properti/fasilitas/rak_selang_damkar.js)
tambahProperti('rakSelangDamkar', (g, opsi, { kotak, cincin, bola, tabung }) => {
  const rangka = 0x991b1b;
  const besi = 0x334155;
  kotak(g, 2.4, 2.1, 0.62, rangka, 0, 1.05, -0.22);
  kotak(g, 2.44, 0.08, 0.72, besi, 0, 0.14, 0);
  kotak(g, 2.44, 0.08, 0.72, besi, 0, 1.05, 0);
  kotak(g, 2.44, 0.08, 0.72, besi, 0, 1.82, 0);
  // 3 gulungan selang damkar kuning/merah
  for (let i = 0; i < 3; i++) {
    const sx = -0.72 + i * 0.72;
    cincin(g, 0.24, 0.065, 8, 14, i === 1 ? 0xdc2626 : 0xfacc15, sx, 0.46, 0.04);
    tabung(g, 0.04, 0.04, 0.14, 8, 0xcbd5e1, sx + 0.18, 0.28, 0.10);
  }
  // 3 helm safety damkar di rak tengah
  for (let i = 0; i < 3; i++) {
    const hx = -0.72 + i * 0.72;
    bola(g, 0.16, 10, 8, 0xfacc15, hx, 1.24, 0.02).scale.set(1.0, 0.75, 1.15);
    kotak(g, 0.34, 0.03, 0.38, 0xeab308, hx, 1.14, 0.04);
  }
  // Tabung oksigen SCBA di rak atas
  for (const tx of [-0.62, 0, 0.62]) {
    tabung(g, 0.09, 0.09, 0.42, 8, 0xfef08a, tx, 2.04, 0.04).rotation.z = Math.PI / 2;
  }
}, { tipe: 'fasilitas' });

