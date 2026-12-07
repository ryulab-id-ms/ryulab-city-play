// Properti Kursi Cukur Barbershop hidrolik realistis: dasar krom, tuas pompa, pijakan kaki, jok kulit, sandaran tangan, & sandaran kepala

tambahProperti('kursiCukur', (g, opsi, { kotak, tabung, cincin }) => {
  const kulit = opsi.warna || 0x2a1e1a;
  const kulitAksen = 0x3b2a24;
  const krom = 0xdbe2e8;
  const gelap = 0x181b20;

  // 1. Pelat dasar krom bundar, tiang pompa hidrolik, & pedal pengatur tinggi
  tabung(g, 0.34, 0.36, 0.04, 20, krom, 0, 0.02, 0);
  tabung(g, 0.068, 0.078, 0.42, 16, krom, 0, 0.24, 0);
  cincin(g, 0.078, 0.012, 6, 16, gelap, 0, 0.14, 0).rotation.x = Math.PI / 2;
  tabung(g, 0.014, 0.014, 0.24, 8, krom, 0.12, 0.16, -0.18).rotation.x = Math.PI / 2;
  kotak(g, 0.09, 0.02, 0.06, gelap, 0.12, 0.16, -0.30);

  // 2. Dudukan jok empuk, penopang kaki depan (leg rest & footrest krom)
  kotak(g, 0.56, 0.11, 0.52, kulit, 0, 0.52, 0.02);
  kotak(g, 0.50, 0.05, 0.46, kulitAksen, 0, 0.57, 0.02);
  kotak(g, 0.42, 0.26, 0.06, gelap, 0, 0.36, 0.28).rotation.x = -0.22;
  tabung(g, 0.016, 0.016, 0.44, 8, krom, 0, 0.18, 0.38).rotation.z = Math.PI / 2;
  kotak(g, 0.34, 0.028, 0.14, krom, 0, 0.20, 0.41);

  // 3. Sandaran punggung berjahitan, tuas rebah samping, & sandaran kepala (headrest)
  const sandaran = kotak(g, 0.52, 0.54, 0.11, kulit, 0, 0.84, -0.24);
  sandaran.rotation.x = -0.14;
  kotak(g, 0.42, 0.42, 0.04, kulitAksen, 0, 0.84, -0.185).rotation.x = -0.14;
  tabung(g, 0.016, 0.016, 0.16, 8, krom, 0, 1.13, -0.29).rotation.x = -0.14;
  kotak(g, 0.26, 0.15, 0.09, kulit, 0, 1.24, -0.31).rotation.x = -0.10;

  // 4. Sepasang sandaran tangan berlapis kulit dengan rangka pipa krom
  for (const sx of [-1, 1]) {
    kotak(g, 0.032, 0.22, 0.032, krom, sx * 0.29, 0.62, 0.14);
    kotak(g, 0.032, 0.22, 0.032, krom, sx * 0.29, 0.62, -0.18);
    kotak(g, 0.075, 0.048, 0.42, kulit, sx * 0.29, 0.75, -0.02);
  }

  g.userData.kursiCukur = { tinggiDuduk: 0.59 };
});

