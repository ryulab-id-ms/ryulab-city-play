// Properti Fasilitas Kandang Ternak Kayu Beratap ('kandangTernak', lebar ~5.6m, kedalaman ~3.8m)
// Kandang teduh untuk sapi dan kambing: tiang kayu, dinding pagar bilah, atap miring seng/kayu,
// palungan pakan rumput hijau, bak minum air, & tumpukan jerami kering.
tambahProperti('kandangTernak', (g, opsi, { kotak, tabung }) => {
  const kayuTua = 0x5c3a21;
  const kayuSedang = 0x8a5a37;
  const papan = 0xa8764c;
  const atap = opsi.warnaAtap || 0x7c3f2c;
  const jerami = 0xd4a84f;
  const rumput = 0x4d8b31;
  const air = 0x38bdf8;

  // Lantai tanah/semen alas kandang
  kotak(g, 5.6, 0.14, 3.8, 0x9b8b72, 0, 0.07, 0);

  // 6 tiang penyangga kayu (lebih tinggi di depan +Z agar atap miring mengalirkan hujan ke belakang)
  for (const tx of [-2.55, 0, 2.55]) {
    kotak(g, 0.18, 2.85, 0.18, kayuTua, tx, 1.48, 1.65);
    kotak(g, 0.18, 2.25, 0.18, kayuTua, tx, 1.18, -1.65);
  }

  // Balok rangka atap & pelindung belakang/samping berbilah
  kotak(g, 5.4, 0.16, 0.16, kayuTua, 0, 2.84, 1.65);
  kotak(g, 5.4, 0.16, 0.16, kayuTua, 0, 2.24, -1.65);
  for (const py of [0.55, 0.98, 1.40]) {
    kotak(g, 5.2, 0.16, 0.10, papan, 0, py, -1.65);
    for (const sx of [-2.55, 2.55]) {
      kotak(g, 0.10, 0.16, 3.35, papan, sx, py, 0);
    }
  }

  // Atap miring pelindung panas & hujan
  const pelatAtap = kotak(g, 6.2, 0.14, 4.4, atap, 0, 2.66, 0);
  pelatAtap.rotation.x = -0.18;
  for (let gx = -2.6; gx <= 2.6; gx += 0.65) {
    const rusuk = kotak(g, 0.06, 0.06, 4.35, 0x5c2d1f, gx, 2.74, 0);
    rusuk.rotation.x = -0.18;
  }

  // Palungan pakan kayu berisi rumput segar di sepanjang bagian belakang dalam kandang
  kotak(g, 3.6, 0.42, 0.62, kayuSedang, -0.55, 0.35, -1.18);
  kotak(g, 3.35, 0.24, 0.46, rumput, -0.55, 0.54, -1.18);

  // Bak minum ternak di sisi kanan depan kandang
  kotak(g, 1.15, 0.40, 0.72, 0x64748b, 1.78, 0.27, -1.05);
  kotak(g, 0.96, 0.08, 0.54, air, 1.78, 0.45, -1.05);

  // Tumpukan bal jerami kering di pojok samping luar kandang
  kotak(g, 1.05, 0.52, 0.72, jerami, -3.38, 0.26, -0.85);
  kotak(g, 1.05, 0.52, 0.72, 0xc79940, -3.38, 0.26, -0.02);
  const jeramiAtas = kotak(g, 0.98, 0.48, 0.68, jerami, -3.36, 0.74, -0.44);
  jeramiAtas.rotation.y = 0.08;
  // Tali pengikat bal jerami
  for (const jz of [-0.85, -0.02]) {
    tabung(g, 0.02, 0.02, 0.54, 5, kayuTua, -3.12, 0.26, jz);
  }
}, { tipe: 'fasilitas' });

