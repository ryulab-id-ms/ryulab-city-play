// Properti Pesawat Terbang Komersial Bandara (properti/kendaraan/pesawat_terbang.js)
tambahProperti('pesawatTerbang', (g, opsi, { tabung, kerucut, kotak, bola }) => {
  const putih = 0xf8fafc;
  const merah = opsi.warna ?? 0xdc2626;
  const biru = 0x1e3a5f;
  const abu = 0x94a3b8;
  const kaca = 0x0f172a;
  // Badan pesawat (fuselage) menghadap +Z
  const bodi = tabung(g, 1.85, 1.85, 18.5, 16, putih, 0, 3.25, 0);
  bodi.rotation.x = Math.PI / 2;
  // Strip livery merah & navy
  kotak(g, 3.74, 0.38, 17.6, merah, 0, 3.12, 0);
  kotak(g, 3.72, 0.20, 17.6, biru, 0, 2.82, 0);
  // Hidung kokpit aerodinamis & kaca kokpit
  const hidung = kerucut(g, 1.85, 4.4, 16, putih, 0, 3.20, 11.45);
  hidung.rotation.x = Math.PI / 2;
  bola(g, 0.72, 10, 8, kaca, 0, 3.75, 10.1).scale.set(1.75, 0.58, 1.25);
  // Kerucut ekor belakang
  const ekor = kerucut(g, 1.85, 5.2, 14, putih, 0, 3.40, -11.85);
  ekor.rotation.x = -Math.PI / 2;
  // Sirip ekor vertikal & horizontal stabilizer
  const fin = kotak(g, 0.32, 4.9, 3.6, merah, 0, 6.15, -10.8);
  fin.rotation.x = -0.32;
  kotak(g, 0.36, 1.1, 1.5, putih, 0, 6.75, -10.9); // aksen logo RYULAB AIR
  kotak(g, 9.2, 0.22, 1.9, abu, 0, 3.65, -11.4);
  // Sayap utama kiri & kanan + winglet + 2 mesin jet turbofan
  for (const s of [-1, 1]) {
    const sayap = kotak(g, 11.5, 0.28, 3.4, abu, s * 6.9, 2.75, 0.6);
    sayap.rotation.y = s * 0.22;
    sayap.rotation.z = s * 0.05;
    kotak(g, 0.22, 1.25, 1.1, merah, s * 12.4, 3.42, -0.65); // winglet
    // Mesin jet turbofan
    const jet = tabung(g, 0.76, 0.68, 2.7, 12, putih, s * 4.9, 1.88, 1.65);
    jet.rotation.x = Math.PI / 2;
    const intake = tabung(g, 0.66, 0.66, 0.22, 12, 0x1e293b, s * 4.9, 1.88, 2.98);
    intake.rotation.x = Math.PI / 2;
  }
  // Deretan jendela kabin penumpang
  for (let jz = -6.8; jz <= 7.2; jz += 1.25) {
    kotak(g, 3.76, 0.34, 0.28, 0x38bdf8, 0, 3.62, jz);
  }
  // Roda pendaratan (nose gear + 2 main gear)
  for (const [rx, rz] of [[0, 8.2], [-2.5, -0.4], [2.5, -0.4]]) {
    tabung(g, 0.14, 0.14, 1.85, 8, 0x475569, rx, 1.15, rz);
    for (const dx of [-0.26, 0.26]) {
      tabung(g, 0.44, 0.44, 0.26, 10, 0x18181b, rx + dx, 0.44, rz).rotation.z = Math.PI / 2;
    }
  }
}, { tipe: 'kendaraan' });

