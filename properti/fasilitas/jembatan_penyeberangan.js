// Properti fasilitas: Jembatan Penyeberangan Orang (JPO) melintasi jalan raya 2 jalur
// Tinggi bebas kolong > 4.8m agar seluruh kendaraan lewat bebas & tangga L-shape sejajar trotoar.
tambahProperti('jembatanPenyeberangan', (g, opsi, { kotak, tabung }) => {
  const bentang = opsi.bentang || 14.8;   // bentang melintasi jalan raya 10.4m + luar kanstin trotoar
  const lebarDek = opsi.lebar || 2.3;
  const tinggiDek = opsi.tinggi || 4.95;
  const panjangTangga = 4.6;

  const baja = 0x334155;
  const aksenToska = 0x0f766e;
  const lantaiBeton = 0xd6d3d1;
  const kuningPengaman = 0xf59e0b;
  const atapJPO = 0x38bdf8;

  // 1. Empat kolom baja penopang di kedua tepi luar trotoar (bebas badan jalan aspal!)
  const setengahSpan = bentang * 0.5;
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      kotak(g, 0.52, 0.30, 0.52, 0x64748b, sx * (lebarDek * 0.45), 0.15, sz * setengahSpan);
      tabung(g, 0.16, 0.18, tinggiDek, 10, baja, sx * (lebarDek * 0.45), tinggiDek * 0.5, sz * setengahSpan);
    }
  }

  // 2. Gelagar & dek penyeberangan atas + pagar pengaman + atap pelindung hujan
  kotak(g, lebarDek + 0.2, 0.34, bentang + 0.6, aksenToska, 0, tinggiDek - 0.17, 0);
  kotak(g, lebarDek, 0.12, bentang + 0.4, lantaiBeton, 0, tinggiDek + 0.06, 0);
  for (const sx of [-1, 1]) {
    kotak(g, 0.10, 1.05, bentang + 0.4, baja, sx * (lebarDek * 0.48), tinggiDek + 0.62, 0);
    kotak(g, 0.12, 0.09, bentang + 0.4, kuningPengaman, sx * (lebarDek * 0.48), tinggiDek + 1.15, 0);
  }
  for (let p = -bentang * 0.42; p <= bentang * 0.42 + 0.1; p += 2.6) {
    for (const sx of [-1, 1]) {
      tabung(g, 0.055, 0.055, 1.3, 8, baja, sx * (lebarDek * 0.46), tinggiDek + 1.75, p);
    }
  }
  kotak(g, lebarDek + 0.45, 0.10, bentang + 0.7, atapJPO, 0, tinggiDek + 2.42, 0, { opacity: 0.78 });

  // 3. Tangga L-shape turun sejajar tepi trotoar (sumbu +-X agar tidak menjulur ke bangunan / tengah jalan)
  const nAnak = 12;
  for (const sz of [-1, 1]) {
    const zBordes = sz * setengahSpan;
    const arahX = sz > 0 ? 1 : -1;
    // Bordes atas tempat berbelok ke tangga sisi trotoar
    kotak(g, lebarDek + 0.3, 0.24, lebarDek, aksenToska, 0, tinggiDek - 0.06, zBordes);
    kotak(g, lebarDek + 0.1, 0.10, lebarDek - 0.16, lantaiBeton, 0, tinggiDek + 0.07, zBordes);
    // Tiang penyangga kaki ujung tangga
    tabung(g, 0.09, 0.10, 0.9, 8, baja, arahX * (lebarDek * 0.5 + panjangTangga), 0.45, zBordes);

    for (let k = 0; k < nAnak; k++) {
      const f = (k + 0.5) / nAnak;
      const ty = tinggiDek * (1 - f);
      const tx = arahX * (lebarDek * 0.55 + f * panjangTangga);
      kotak(g, panjangTangga / nAnak + 0.14, 0.16, lebarDek * 0.78, lantaiBeton, tx, ty, zBordes);
    }
    const kemiringan = Math.atan2(tinggiDek, panjangTangga);
    const lenRail = Math.hypot(tinggiDek, panjangTangga);
    for (const rZ of [-lebarDek * 0.38, lebarDek * 0.38]) {
      const rail = kotak(g, lenRail, 0.08, 0.08, kuningPengaman, arahX * (lebarDek * 0.55 + panjangTangga * 0.5), tinggiDek * 0.5 + 0.88, zBordes + rZ);
      rail.rotation.z = -arahX * kemiringan;
    }
  }
}, { tipe: 'fasilitas' });
