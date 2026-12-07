// Properti Lemari Medis Rumah Sakit: rak kaca stok obat-obatan, kotak P3K, & instrumen dokter/tim medis

tambahProperti('lemariMedis', (g, opsi, { kotak, tabung }) => {
  const bodi = 0xf1f5f9;
  const trim = opsi.warna || 0x0f766e;
  const kacaOpt = { opacity: 0.34, depthWrite: false };

  // 1. Kabinet tinggi berpenyangga kaki bawah
  kotak(g, 1.32, 0.08, 0.48, 0x334155, 0, 0.04, 0);
  kotak(g, 1.32, 1.94, 0.44, bodi, 0, 1.05, -0.02);
  kotak(g, 1.34, 0.12, 0.48, trim, 0, 2.02, 0);

  // 2. Tiga rak penyimpanan dengan botol obat berwarna & kotak pertolongan pertama
  for (const ry of [0.68, 1.12, 1.54]) {
    kotak(g, 1.20, 0.035, 0.38, 0xcbd5e1, 0, ry, 0.02);
    for (let i = 0; i < 5; i++) {
      const wrn = [0xef4444, 0x0ea5e9, 0x10b981, 0xf59e0b, 0x6366f1][(i + Math.round(ry * 10)) % 5];
      tabung(g, 0.045, 0.045, 0.16, 10, wrn, -0.44 + i * 0.20, ry + 0.10, 0.04);
    }
    kotak(g, 0.20, 0.14, 0.18, 0xffffff, 0.40, ry + 0.09, 0.04);
    kotak(g, 0.08, 0.025, 0.02, 0xdc2626, 0.40, ry + 0.09, 0.135);
    kotak(g, 0.025, 0.08, 0.02, 0xdc2626, 0.40, ry + 0.09, 0.135);
  }

  // 3. Pintu kaca transparan & bingkai aluminium
  kotak(g, 1.24, 1.34, 0.03, 0xbae6fd, 0, 1.26, 0.22, kacaOpt);
  for (const sx of [-0.04, 0.04]) kotak(g, 0.025, 0.18, 0.03, 0x475569, sx, 1.24, 0.24);
  kotak(g, 1.26, 0.46, 0.04, 0xe2e8f0, 0, 0.34, 0.21);
});

