// Properti Fasilitas Saung Sawah Tradisional ('saungSawah')
// Saung bambu panggung berpelana jerami untuk petani berteduh, lengkap tangga kayu & orang-orangan sawah.
tambahProperti('saungSawah', (g, opsi, { kotak, tabung, kerucut, bola }) => {
  const bambu = 0xb48a54;
  const kayuTua = 0x6d4c33;
  const jerami = 0xc9a252;
  const jeramiGelap = 0xa8823c;

  // 4 tiang penyangga panggung & lantai anyaman bambu (y = 0.65m)
  for (const sx of [-1.45, 1.45]) {
    for (const sz of [-1.25, 1.25]) {
      tabung(g, 0.08, 0.09, 2.55, 8, kayuTua, sx, 1.28, sz);
    }
  }
  kotak(g, 3.25, 0.14, 2.85, bambu, 0, 0.68, 0);
  // Sandaran pagar belakang & samping
  kotak(g, 3.05, 0.08, 0.08, bambu, 0, 1.22, -1.25);
  for (const sx of [-1.45, 1.45]) {
    kotak(g, 0.08, 0.08, 2.55, bambu, sx, 1.22, 0);
  }
  // Tangga naik depan
  for (const sx of [-0.45, 0.45]) kotak(g, 0.08, 0.72, 0.10, kayuTua, sx, 0.34, 1.56);
  kotak(g, 0.96, 0.07, 0.24, bambu, 0, 0.34, 1.56);

  // Atap limas/pelana jerami teduh
  const atap1 = kotak(g, 4.10, 0.18, 2.20, jerami, 0, 2.85, -0.78);
  atap1.rotation.x = -0.44;
  const atap2 = kotak(g, 4.10, 0.18, 2.20, jerami, 0, 2.85, 0.78);
  atap2.rotation.x = 0.44;
  kotak(g, 4.18, 0.18, 0.32, jeramiGelap, 0, 3.30, 0);

  // Orang-orangan sawah kecil di samping saung
  tabung(g, 0.04, 0.04, 1.95, 6, kayuTua, 2.35, 0.98, 0.45);
  tabung(g, 0.035, 0.035, 1.25, 6, kayuTua, 2.35, 1.45, 0.45).rotation.z = Math.PI / 2;
  kotak(g, 0.44, 0.52, 0.22, 0x2563eb, 2.35, 1.38, 0.45);
  bola(g, 0.16, 8, 7, 0xe7c99b, 2.35, 1.82, 0.45);
  kerucut(g, 0.36, 0.18, 10, jerami, 2.35, 2.02, 0.45);
}, { tipe: 'fasilitas' });

