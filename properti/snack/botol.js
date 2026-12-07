// Properti botol minuman PET realistis: dasar kelopak, lekuk pinggang, label berpita, bahu kubah, cincin segel, dan tutup ulir
tambahProperti('botol', (g, opsi, { tabung }) => {
  const warna = opsi.warna || 0x2f8f6b;
  const label = opsi.label || 0xf4f6f7;
  const aksen = opsi.aksen || 0xe8a91f;
  const tutup = opsi.tutup || 0xc0392b;

  // Dasar botol agak meruncing & bagian bawah berlekuk
  tabung(g, 0.084, 0.072, 0.036, 14, warna, 0, 0.018, 0);       // kaki kelopak bawah
  tabung(g, 0.085, 0.084, 0.105, 14, warna, 0, 0.088, 0);       // badan bawah
  tabung(g, 0.088, 0.088, 0.092, 14, label, 0, 0.106, 0);       // pita label utama
  tabung(g, 0.0895, 0.0895, 0.018, 14, aksen, 0, 0.132, 0);     // garis aksen label
  tabung(g, 0.076, 0.084, 0.034, 14, warna, 0, 0.156, 0);       // lekukan pinggang
  tabung(g, 0.083, 0.076, 0.048, 14, warna, 0, 0.197, 0);       // badan atas
  tabung(g, 0.052, 0.083, 0.052, 14, warna, 0, 0.247, 0);       // bahu kubah bawah
  tabung(g, 0.029, 0.052, 0.040, 14, warna, 0, 0.293, 0);       // bahu kubah atas
  tabung(g, 0.028, 0.029, 0.028, 12, 0xe8f4fa, 0, 0.326, 0);    // leher botol
  tabung(g, 0.036, 0.036, 0.010, 12, tutup, 0, 0.340, 0);       // cincin pengaman tutup
  tabung(g, 0.034, 0.034, 0.034, 12, tutup, 0, 0.360, 0);       // tutup ulir atas
});
