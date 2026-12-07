// Properti kotak minuman (susu/jus karton gable-top & UHT): lipatan bawah, label grafis, atap pelana, dan tutup ulir berkerah
tambahProperti('kotakSusu', (g, opsi, { kotak, tabung, bola }) => {
  const warna = opsi.warna || 0xf6f7f9;
  const aksen = opsi.aksen || 0x2f6fb3;
  const pita = opsi.pita || 0xe8a91f;

  // Bodi utama karton + lipatan alas bawah
  kotak(g, 0.156, 0.018, 0.148, aksen, 0, 0.009, 0);
  kotak(g, 0.152, 0.232, 0.142, warna, 0, 0.125, 0);
  // Pita label depan-belakang + strip nutrisi atas & ikon bulat rasa
  kotak(g, 0.157, 0.105, 0.146, aksen, 0, 0.122, 0);
  kotak(g, 0.159, 0.022, 0.148, pita, 0, 0.165, 0);
  bola(g, 0.032, 10, 8, pita, 0, 0.118, 0.062);

  // Atap pelana miring + kerut puncak segel panas
  for (const s of [-1, 1]) {
    const bidang = kotak(g, 0.152, 0.092, 0.076, warna, 0, 0.264, s * 0.032);
    bidang.rotation.x = -s * 0.66;
    const lis = kotak(g, 0.154, 0.022, 0.078, aksen, 0, 0.242, s * 0.050);
    lis.rotation.x = -s * 0.66;
  }
  kotak(g, 0.152, 0.026, 0.016, warna, 0, 0.318, 0);
  kotak(g, 0.154, 0.010, 0.018, aksen, 0, 0.328, 0);

  // Kerah & tutup ulir miring di sisi depan atas
  const kerah = tabung(g, 0.027, 0.027, 0.010, 12, warna, 0.032, 0.282, 0.044);
  kerah.rotation.x = 0.66;
  const tutup = tabung(g, 0.023, 0.024, 0.022, 12, aksen, 0.032, 0.292, 0.052);
  tutup.rotation.x = 0.66;
});
