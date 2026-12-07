// Properti Fasilitas Menara Penjaga Pantai / Lifeguard Tower ('menaraPenjagaPantai')
// Menara kayu merah-putih berpelana dengan tangga naik, balkon pantau, pelampung penyelamat, & kursi pengawas.
tambahProperti('menaraPenjagaPantai', (g, opsi, { kotak, tabung }) => {
  const putih = 0xf8fafc;
  const merah = 0xdc2626;
  const kayu = 0xa16207;
  const kayuGelap = 0x713f12;
  const kuning = 0xfacc15;

  // 4 tiang penyangga miring kokoh di pasir (dek pantau pada y = 2.65m)
  for (const sx of [-1.25, 1.25]) {
    for (const sz of [-1.25, 1.25]) {
      const tiang = kotak(g, 0.18, 2.85, 0.18, putih, sx * 1.08, 1.38, sz * 1.08);
      tiang.rotation.z = sx > 0 ? 0.09 : -0.09;
      tiang.rotation.x = sz > 0 ? -0.09 : 0.09;
    }
  }
  // Palang silang penguat bawah
  kotak(g, 2.75, 0.14, 0.14, merah, 0, 1.15, -1.25);
  kotak(g, 2.75, 0.14, 0.14, merah, 0, 1.15, 1.25);
  kotak(g, 0.14, 0.14, 2.75, merah, -1.25, 1.15, 0);
  kotak(g, 0.14, 0.14, 2.75, merah, 1.25, 1.15, 0);

  // Lantai dek pengawas (y = 2.68m) & pagar pengaman merah-putih
  kotak(g, 3.0, 0.18, 3.0, kayu, 0, 2.68, 0);
  kotak(g, 2.85, 0.92, 0.14, putih, 0, 3.22, -1.36);
  kotak(g, 2.85, 0.24, 0.16, merah, 0, 3.55, -1.36);
  for (const sx of [-1.36, 1.36]) {
    kotak(g, 0.14, 0.92, 2.85, putih, sx, 3.22, 0);
    kotak(g, 0.16, 0.24, 2.85, merah, sx, 3.55, 0);
  }
  // Pagar depan setengah terbuka ke arah laut (+Z)
  kotak(g, 2.85, 0.72, 0.14, putih, 0, 3.12, 1.36);
  kotak(g, 2.85, 0.22, 0.16, merah, 0, 3.44, 1.36);

  // 4 tiang atap & atap teduh merah-putih miring ke belakang
  for (const sx of [-1.32, 1.32]) {
    for (const sz of [-1.32, 1.32]) {
      kotak(g, 0.14, 2.25, 0.14, putih, sx, 3.85, sz);
    }
  }
  const atap = kotak(g, 3.55, 0.16, 3.65, merah, 0, 4.98, 0);
  atap.rotation.x = -0.14;
  const lisAtap = kotak(g, 3.60, 0.12, 0.28, putih, 0, 5.20, 1.65);
  lisAtap.rotation.x = -0.14;

  // Tangga naik di sisi belakang (-Z)
  for (const sx of [-0.42, 0.42]) {
    const rel = kotak(g, 0.10, 3.05, 0.10, kayuGelap, sx, 1.35, -1.78);
    rel.rotation.x = -0.26;
  }
  for (let i = 0; i < 6; i++) {
    kotak(g, 0.86, 0.08, 0.16, kayu, 0, 0.42 + i * 0.42, -2.08 + i * 0.11);
  }

  // Pelampung penyelamat (lifebuoy) merah-putih tergantung di depan menara
  tabung(g, 0.34, 0.34, 0.12, 12, merah, 0.92, 3.12, 1.48).rotation.x = Math.PI / 2;
  tabung(g, 0.18, 0.18, 0.14, 10, putih, 0.92, 3.12, 1.48).rotation.x = Math.PI / 2;
  // Bendera peringatan kuning di atas atap
  tabung(g, 0.03, 0.03, 1.15, 6, putih, 1.42, 5.45, 1.25);
  kotak(g, 0.58, 0.36, 0.04, kuning, 1.72, 5.82, 1.25);
}, { tipe: 'fasilitas' });

