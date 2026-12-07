// Properti kaleng minuman realistis: kaki melengkung, bodi silinder berlabel, bahu tirus aluminium, dan tuas pembuka (pull-tab)
tambahProperti('kaleng', (g, opsi, { kotak, tabung }) => {
  const warna = opsi.warna || 0xd9473f;
  const label = opsi.label || 0xf4f6f7;
  const aksen = opsi.aksen || 0xe8a91f;
  const metalTerang = 0xdbe0e5;
  const metalRedup = 0x9aa3ab;

  tabung(g, 0.072, 0.058, 0.020, 16, metalTerang, 0, 0.010, 0);   // dasar tirus aluminium
  tabung(g, 0.073, 0.073, 0.168, 16, warna, 0, 0.104, 0);         // bodi utama kaleng
  tabung(g, 0.0745, 0.0745, 0.112, 16, label, 0, 0.105, 0);       // bungkus label merek
  tabung(g, 0.0752, 0.0752, 0.028, 16, aksen, 0, 0.128, 0);       // pita aksen grafis
  tabung(g, 0.058, 0.073, 0.022, 16, metalTerang, 0, 0.199, 0);   // bahu tirus atas
  tabung(g, 0.061, 0.061, 0.008, 16, metalTerang, 0, 0.212, 0);   // bibir tepi atas
  tabung(g, 0.055, 0.055, 0.004, 16, metalRedup, 0, 0.211, 0);    // ceruk tutup atas
  kotak(g, 0.022, 0.005, 0.042, metalTerang, 0, 0.216, 0.012);    // tuas pembuka (pull-tab)
  tabung(g, 0.006, 0.006, 0.007, 8, 0x7a828a, 0, 0.216, 0.002);   // paku keling pembuka
});
