// Properti Alam Barisan Tanaman Jagung ('tanamanJagung')
// Bedengan ladang jagung berisi deretan batang jagung tinggi berdaun panjang & tongkol jagung kuning mencolok.
tambahProperti('tanamanJagung', (g, opsi, { kotak, tabung, kerucut }) => {
  const panjang = opsi.panjang || 6.8;
  const tanah = 0x6b4c30;
  const batang = 0x4d8b31;
  const daun = 0x3b7a28;
  const tongkol = 0xfacc15;
  const bunga = 0xd9b95b;

  // Guludan tanah ladang jagung
  kotak(g, panjang, 0.20, 1.65, tanah, 0, 0.10, 0);

  const jumlah = Math.max(5, Math.floor(panjang / 1.0));
  for (let i = 0; i < jumlah; i++) {
    const px = -panjang * 0.5 + 0.52 + (i / Math.max(1, jumlah - 1)) * (panjang - 1.04);
    for (const pz of [-0.36, 0.36]) {
      const h = 1.85 + ((i * 7 + (pz > 0 ? 3 : 0)) % 4) * 0.12;
      // Batang jagung tegak & malai bunga di puncak
      tabung(g, 0.036, 0.052, h, 6, batang, px, h * 0.5 + 0.16, pz);
      kerucut(g, 0.08, 0.24, 5, bunga, px, h + 0.26, pz);
      // 2 helai daun panjang melengkung kiri-kanan
      const d1 = kotak(g, 0.58, 0.03, 0.12, daun, px + 0.22, h * 0.58, pz);
      d1.rotation.z = -0.42;
      const d2 = kotak(g, 0.56, 0.03, 0.12, daun, px - 0.22, h * 0.72, pz);
      d2.rotation.z = 0.45;
      // Tongkol jagung kuning cerah menempel di sisi batang
      const tg = tabung(g, 0.055, 0.072, 0.34, 7, tongkol, px + (pz > 0 ? 0.11 : -0.11), h * 0.52, pz + (pz > 0 ? 0.06 : -0.06));
      tg.rotation.z = pz > 0 ? -0.34 : 0.34;
    }
  }
}, { tipe: 'alam' });

