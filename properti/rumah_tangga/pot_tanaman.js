// Properti pot tanaman hias pembatas trotoar/parkir supermarket: pot beton berlis, tanah gelap, batang, & tajuk rimbun hijau
tambahProperti('potTanaman', (g, opsi, { kotak, tabung, bola }) => {
  const potWarna = opsi.warnaPot || 0xd8d3c8;
  const tajukWarna = opsi.warna || 0x3b8c42;

  // Pot beton berlis bawah & bibir atas + media tanah subur
  kotak(g, 0.86, 0.08, 0.86, 0x8f9499, 0, 0.04, 0);
  kotak(g, 0.76, 0.48, 0.76, potWarna, 0, 0.32, 0);
  kotak(g, 0.84, 0.09, 0.84, 0xbab4a8, 0, 0.56, 0);
  kotak(g, 0.70, 0.04, 0.70, 0x4b3624, 0, 0.59, 0);

  // Batang bercabang & rumpun dedaunan bertingkat
  tabung(g, 0.045, 0.065, 0.72, 8, 0x6b472a, 0, 0.94, 0);
  const gumpalan = [
    [0, 1.38, 0, 0.36, 0x347d3b],
    [-0.20, 1.18, 0.14, 0.26, tajukWarna],
    [0.22, 1.20, -0.10, 0.25, 0x4aa64e],
    [0.05, 1.16, -0.22, 0.24, tajukWarna],
    [-0.12, 1.24, -0.16, 0.24, 0x4aa64e],
    [0, 1.58, 0, 0.24, 0x52b556]
  ];
  for (const [bx, by, bz, br, bw] of gumpalan) {
    bola(g, br, 10, 8, bw, bx, by, bz);
  }
  g.userData.dapatDigeser = true;
  g.userData.massa = 45;
});

