// Properti Menara Perosotan Taman Bermain (properti/fasilitas/perosotan_taman.js)
tambahProperti('perosotanTaman', (g, opsi, { kotak, tabung, kerucut }) => {
  const tiang = 0x2563eb;
  const lantai = 0xf59e0b;
  const luncur = 0xdc2626;
  const atap = 0x16a34a;
  // Menara panggung beratap
  kotak(g, 2.1, 0.18, 2.1, lantai, -1.0, 2.25, 0);
  for (const tx of [-1.95, -0.05]) {
    for (const tz of [-0.95, 0.95]) {
      tabung(g, 0.085, 0.095, 4.1, 8, tiang, tx, 2.05, tz);
    }
  }
  // Pagar pengaman samping menara
  for (const pz of [-0.95, 0.95]) {
    kotak(g, 1.9, 0.08, 0.08, 0xfacc15, -1.0, 3.05, pz);
    kotak(g, 1.9, 0.08, 0.08, 0xfacc15, -1.0, 2.65, pz);
  }
  const roof = kerucut(g, 1.75, 1.05, 4, atap, -1.0, 4.58, 0);
  roof.rotation.y = Math.PI / 4;
  // Tangga naik di sisi -X
  for (const sz of [-0.55, 0.55]) {
    const rel = kotak(g, 0.09, 2.55, 0.09, tiang, -2.55, 1.15, sz);
    rel.rotation.z = -0.42;
  }
  for (let i = 0; i < 6; i++) {
    kotak(g, 0.30, 0.09, 1.12, 0xfacc15, -2.95 + i * 0.19, 0.32 + i * 0.37, 0);
  }
  // Papan seluncur miring dengan bibir pengaman kiri-kanan ke arah +X
  const s = kotak(g, 4.1, 0.12, 1.16, luncur, 1.65, 1.25, 0);
  s.rotation.z = -0.52;
  for (const bz of [-0.56, 0.56]) {
    const bibir = kotak(g, 4.1, 0.28, 0.08, 0xf59e0b, 1.65, 1.38, bz);
    bibir.rotation.z = -0.52;
  }
  kotak(g, 0.72, 0.12, 1.16, luncur, 3.65, 0.24, 0); // ujung datar pendaratan
}, { tipe: 'fasilitas' });

