// Properti Wahana Ayunan Taman Bermain (properti/fasilitas/ayunan_taman.js)
tambahProperti('ayunanTaman', (g, opsi, { kotak, tabung }) => {
  const rangka = opsi.warna ?? 0xdc2626;
  const palang = 0xfacc15;
  const rantai = 0x475569;
  for (const x of [-2.8, 2.8]) {
    for (const s of [-1, 1]) {
      const kaki = tabung(g, 0.08, 0.09, 3.85, 8, rangka, x, 1.82, s * 0.72);
      kaki.rotation.x = -s * 0.28;
    }
    kotak(g, 0.12, 0.10, 1.55, rangka, x, 1.35, 0);
  }
  tabung(g, 0.10, 0.10, 6.2, 10, palang, 0, 3.60, 0).rotation.z = Math.PI / 2;
  // 2 dudukan ayunan (biru & hijau)
  const kursi = [[-1.25, 0x2563eb], [1.25, 0x16a34a]];
  for (const [kx, kw] of kursi) {
    for (const rs of [-0.42, 0.42]) {
      tabung(g, 0.022, 0.022, 2.75, 6, rantai, kx + rs, 2.22, 0);
    }
    kotak(g, 1.02, 0.12, 0.44, kw, kx, 0.86, 0);
  }
}, { tipe: 'fasilitas' });

