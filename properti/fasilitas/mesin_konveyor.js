// Properti Mesin Konveyor Pengolahan Teh & Logistik (properti/fasilitas/mesin_konveyor.js)
tambahProperti('mesinKonveyor', (g, opsi, { kotak, tabung }) => {
  const panjang = opsi.panjang ?? 5.6;
  const rangka = 0x334155;
  const sabuk = 0x1e293b;
  const hijauMesin = 0x15803d;
  // Rangka sabuk konveyor
  kotak(g, panjang, 0.16, 0.96, rangka, 0, 0.90, 0);
  kotak(g, panjang - 0.12, 0.04, 0.80, sabuk, 0, 1.00, 0);
  // Roller garis & ujung
  for (let rx = -panjang / 2 + 0.15; rx <= panjang / 2 - 0.15; rx += 0.55) {
    kotak(g, 0.06, 0.015, 0.78, 0x475569, rx, 1.024, 0);
  }
  for (const sx of [-panjang / 2 + 0.35, 0, panjang / 2 - 0.35]) {
    for (const sz of [-0.40, 0.40]) {
      kotak(g, 0.10, 0.86, 0.10, rangka, sx, 0.43, sz);
    }
    kotak(g, 0.08, 0.08, 0.86, 0x64748b, sx, 0.28, 0);
  }
  // Unit mesin pemilah / pengering daun teh di salah satu ujung
  kotak(g, 1.35, 1.45, 1.18, hijauMesin, -panjang / 2 + 0.72, 1.50, 0);
  kotak(g, 0.45, 0.42, 0.08, 0x94a3b8, -panjang / 2 + 0.72, 1.72, 0.60);
  kotak(g, 0.10, 0.10, 0.04, 0x22c55e, -panjang / 2 + 0.56, 1.76, 0.65, { emissive: 0x166534 });
  kotak(g, 0.10, 0.10, 0.04, 0xef4444, -panjang / 2 + 0.84, 1.76, 0.65);
  tabung(g, 0.28, 0.18, 0.48, 10, 0xcbd5e1, -panjang / 2 + 0.72, 2.44, 0); // corong hopper daun
  // 3 kardus hasil teh berjalan di atas sabuk
  for (const kx of [-0.2, 1.05, 2.15]) {
    if (kx < panjang / 2 - 0.25) {
      kotak(g, 0.48, 0.34, 0.42, 0xc2935b, kx, 1.19, 0);
      kotak(g, 0.49, 0.02, 0.07, 0x15803d, kx, 1.36, 0);
    }
  }
}, { tipe: 'fasilitas' });

