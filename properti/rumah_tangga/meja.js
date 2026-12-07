// Properti meja kasir supermarket realistis: bodi berpanel, trim stainless,
// ban berjalan dengan roller, scanner laser meja, pembatas antrean, tas belanja, dan komputer POS
tambahProperti('mejaKasir', (g, opsi, { THREE, kotak, tabung, cincin }) => {
  const putih = 0xf2efe6;
  const biru = 0x2f6fb3;
  const gelap = 0x23282e;
  const karet = 0x2b3036;
  const metal = 0xc5ccd1;
  const kayu = 0xd6b98d;

  // 1. Alas plinth gelap + bodi utama + panel aksen biru & trim stainless
  kotak(g, 1.95, 0.12, 2.30, gelap, 0, 0.06, 0);
  kotak(g, 2.05, 0.84, 2.38, putih, 0, 0.54, 0);
  kotak(g, 0.04, 0.55, 2.24, biru, 1.03, 0.55, 0);           // panel aksen sisi pelanggan (+X)
  kotak(g, 2.08, 0.12, 0.04, biru, 0, 0.72, 1.20);           // aksen ujung depan
  kotak(g, 2.16, 0.09, 2.48, kayu, 0, 1.005, 0);             // daun meja atas
  // Bumper stainless mengelilingi tepi meja
  for (const s of [-1, 1]) {
    kotak(g, 0.05, 0.06, 2.50, metal, s * 1.08, 1.01, 0);
    kotak(g, 2.18, 0.06, 0.05, metal, 0, 1.01, s * 1.24);
  }

  // 2. Ban berjalan (conveyor belt) di sisi depan-tengah meja
  kotak(g, 0.86, 0.04, 1.30, metal, 0.34, 1.05, 0.48);       // rel samping metal
  kotak(g, 0.76, 0.05, 1.24, karet, 0.34, 1.055, 0.48);      // sabuk karet
  for (let i = 0; i < 6; i++) {                              // garis rusuk ban berjalan
    kotak(g, 0.72, 0.01, 0.025, 0x3b4148, 0.34, 1.082, -0.05 + i * 0.21);
  }
  for (const zr of [-0.14, 1.10]) {                          // rol silinder kedua ujung
    tabung(g, 0.032, 0.032, 0.78, 10, metal, 0.34, 1.055, zr).rotation.z = Math.PI / 2;
  }
  // Pembatas antrean pelanggan (prisma kuning di atas ban)
  kotak(g, 0.52, 0.055, 0.07, 0xe8b923, 0.34, 1.10, 0.55);

  // 3. Pemindai barcode meja (flatbed scanner) + laser merah menyala
  kotak(g, 0.44, 0.03, 0.36, metal, 0.34, 1.06, -0.35);
  kotak(g, 0.34, 0.035, 0.26, 0x161b20, 0.34, 1.062, -0.35);
  kotak(g, 0.26, 0.01, 0.018, 0xff2e2e, 0.34, 1.082, -0.35, { emissive: 0xaa1111 });

  // 4. Area pengepakan stainless + 2 tas belanja berisi barang
  kotak(g, 0.94, 0.035, 0.54, 0xd8dee3, 0.34, 1.06, -0.88);
  const tas = (tx, tz, warnaTas) => {
    kotak(g, 0.34, 0.30, 0.24, warnaTas, tx, 1.22, tz);
    kotak(g, 0.30, 0.04, 0.20, 0x8f6b43, tx, 1.36, tz);
    for (const s of [-1, 1]) {
      cincin(g, 0.08, 0.012, 6, 12, warnaTas, tx, 1.37, tz + s * 0.09, Math.PI);
    }
  };
  tas(0.16, -0.88, 0xd4ad76);
  tas(0.54, -0.86, 0x2f6fb3);

  // Barang belanjaan di atas ban berjalan & di dalam tas
  if (typeof buatProperti === 'function') {
    buatProperti('komputer', THREE, g, { x: -0.45, y: 1.05, z: -0.25 });
    buatProperti('botol', THREE, g, { x: 0.25, y: 1.08, z: 0.15, warna: 0x2f8f6b, tutup: 0xffffff });
    buatProperti('kotakSusu', THREE, g, { x: 0.48, y: 1.08, z: 0.28, aksen: 0xc0392b });
    buatProperti('snack', THREE, g, { x: 0.32, y: 1.08, z: 0.80, warna: 0xd9473f, pita: 0xf2c14e });
    buatProperti('botol', THREE, g, { x: 0.18, y: 1.22, z: -0.88, warna: 0xf08a24, tutup: 0x2f6fb3 });
    buatProperti('snack', THREE, g, { x: 0.52, y: 1.22, z: -0.86, warna: 0x3b6fb6, pita: 0xf4f6f7 });
  }
});

