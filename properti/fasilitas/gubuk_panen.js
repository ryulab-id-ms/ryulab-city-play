// Properti Fasilitas Gubuk Panen Kebun Jagung ('gubukPanen')
// Gubuk kayu beratap seng/jerami dengan keranjang hasil panen tongkol jagung kuning & karung hasil tani.
tambahProperti('gubukPanen', (g, opsi, { kotak, tabung }) => {
  const kayu = 0x7c5333;
  const papan = 0x9c6d42;
  const atap = 0xb45309;
  const jagung = 0xfacc15;
  const karung = 0xd6c3a5;

  // Lantai panggung & 4 tiang gubuk (3.6m x 2.8m)
  kotak(g, 3.6, 0.22, 2.8, kayu, 0, 0.11, 0);
  for (const sx of [-1.62, 1.62]) {
    for (const sz of [-1.22, 1.22]) {
      tabung(g, 0.09, 0.10, 2.65, 8, kayu, sx, 1.42, sz);
    }
  }
  // Dinding papan belakang & meja sortir hasil panen
  kotak(g, 3.32, 2.20, 0.12, papan, 0, 1.32, -1.22);
  kotak(g, 2.40, 0.10, 0.85, papan, -0.35, 0.92, -0.55);
  for (const sx of [-1.42, 0.72]) kotak(g, 0.10, 0.74, 0.72, kayu, sx, 0.52, -0.55);

  // Atap miring tunggal pelindung hujan
  const atapG = kotak(g, 4.30, 0.16, 3.55, atap, 0, 2.86, 0);
  atapG.rotation.x = 0.16;

  // Keranjang tongkol jagung kuning segar di atas meja & karung hasil panen di lantai
  for (const kx of [-0.92, -0.22, 0.44]) {
    kotak(g, 0.52, 0.24, 0.44, 0x854d0e, kx, 1.09, -0.55);
    for (const jx of [-0.12, 0, 0.12]) {
      tabung(g, 0.042, 0.052, 0.24, 7, jagung, kx + jx, 1.22, -0.55).rotation.x = Math.PI / 2;
    }
  }
  for (const [cx, cz] of [[1.05, 0.35], [1.18, -0.25], [0.72, 0.52]]) {
    tabung(g, 0.26, 0.32, 0.56, 10, karung, cx, 0.50, cz);
    tabung(g, 0.10, 0.14, 0.12, 8, 0xb8a382, cx, 0.82, cz);
  }
}, { tipe: 'fasilitas' });

