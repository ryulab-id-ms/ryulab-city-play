// Properti Fasilitas Bedug Masjid ('bedugMasjid')
// Bedug kayu jati besar tergantung pada rangka penyangga kayu ukir lengkap kulit gendang,
// paku pasak keliling, pemukul bedug (tabuh), & kentongan bambu di sampingnya.
tambahProperti('bedugMasjid', (g, opsi, { kotak, tabung, bola }) => {
  const kayuTua = 0x5c3a21;
  const kayuJati = 0x7c4a26;
  const kulit = 0xe8d5b5;
  const tali = 0xa16207;
  const logam = 0xd9a62e;

  // Rangka penyangga kayu berbentuk A di kiri-kanan + balok gantung atas
  kotak(g, 2.25, 0.14, 1.35, kayuTua, 0, 0.07, 0);
  for (const sx of [-0.98, 0.98]) {
    const k1 = kotak(g, 0.14, 1.85, 0.14, kayuTua, sx, 0.96, 0.34);
    k1.rotation.x = -0.22;
    const k2 = kotak(g, 0.14, 1.85, 0.14, kayuTua, sx, 0.96, -0.34);
    k2.rotation.x = 0.22;
  }
  kotak(g, 2.35, 0.16, 0.20, kayuTua, 0, 1.88, 0);

  // Badan tabung bedug besar melintang di sumbu X + tali penggantung
  tabung(g, 0.50, 0.50, 1.56, 18, kayuJati, 0, 1.08, 0).rotation.z = Math.PI / 2;
  for (const gx of [-0.52, 0.52]) {
    tabung(g, 0.515, 0.515, 0.08, 18, logam, gx, 1.08, 0).rotation.z = Math.PI / 2;
    tabung(g, 0.025, 0.025, 0.42, 6, tali, gx, 1.66, 0);
  }
  // Kulit bedug di kedua sisi & paku pasak
  tabung(g, 0.48, 0.48, 1.60, 18, kulit, 0, 1.08, 0).rotation.z = Math.PI / 2;
  tabung(g, 0.45, 0.45, 1.54, 18, kayuJati, 0, 1.08, 0).rotation.z = Math.PI / 2;

  // Dua tongkat pemukul bedug (tabuh) bersandar di depan rangka
  for (const tx of [-0.28, 0.28]) {
    const tabuh = tabung(g, 0.028, 0.032, 0.72, 8, kayuJati, tx, 0.46, 0.56);
    tabuh.rotation.z = tx > 0 ? 0.24 : -0.24;
    bola(g, 0.068, 8, 7, kulit, tx + (tx > 0 ? -0.08 : 0.08), 0.78, 0.56);
  }
}, { tipe: 'fasilitas' });

