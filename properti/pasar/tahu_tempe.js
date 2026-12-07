// Properti pasar: baki tahu putih & tahu kuning serta papan tempe bungkus daun pisang
tambahProperti('tahuTempe', (g, opsi, { THREE, kotak, tabung }) => {
  const bakiBiru = 0x3b82f6;
  const tahuPutih = 0xfafaf5;
  const tahuKuning = 0xf4c430;
  const daunPisang = 0x4d8c40;
  const papanKayu = 0x9c6b3b;
  const tempeKrem = 0xf3e2c3;

  // 1. Sisi Kiri: Wadah air baki berisi deretan balok tahu putih & tahu kuning
  kotak(g, 0.60, 0.06, 0.78, bakiBiru, -0.34, 0.03, 0);
  kotak(g, 0.54, 0.02, 0.72, 0xbae6fd, -0.34, 0.065, 0);
  for (const sx of [-0.62, -0.06]) kotak(g, 0.04, 0.12, 0.78, bakiBiru, sx, 0.06, 0);
  for (const sz of [-0.37, 0.37]) kotak(g, 0.60, 0.12, 0.04, bakiBiru, -0.34, 0.06, sz);

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const wTahu = r === 2 ? tahuKuning : tahuPutih;
      kotak(g, 0.14, 0.085, 0.16, wTahu, -0.50 + c * 0.16, 0.115, -0.21 + r * 0.21);
    }
  }

  // 2. Sisi Kanan: Tampah / papan kayu berisi lonjor & papan tempe berdaun pisang
  kotak(g, 0.62, 0.045, 0.78, papanKayu, 0.34, 0.022, 0);
  kotak(g, 0.56, 0.012, 0.70, daunPisang, 0.34, 0.05, 0);

  // Tumpukan papan tempe bungkus daun pisang & tempe terbuka
  for (let t = 0; t < 3; t++) {
    const pz = -0.22 + t * 0.22;
    kotak(g, 0.44, 0.052, 0.16, daunPisang, 0.34, 0.082, pz);
    kotak(g, 0.36, 0.056, 0.12, tempeKrem, 0.34, 0.084, pz);
    // Tali rafia / lidi pengikat
    kotak(g, 0.02, 0.062, 0.17, 0x855830, 0.18, 0.084, pz);
    kotak(g, 0.02, 0.062, 0.17, 0x855830, 0.50, 0.084, pz);
  }
  // Lapisan tempe atas siap beli
  const tempeAtas = kotak(g, 0.38, 0.048, 0.15, tempeKrem, 0.34, 0.135, -0.10);
  tempeAtas.rotation.y = 0.08;
  const daunLipat = tabung(g, 0.08, 0.08, 0.28, 8, daunPisang, 0.34, 0.13, 0.16);
  daunLipat.rotation.z = Math.PI / 2;
}, { tipe: 'pasar' });

