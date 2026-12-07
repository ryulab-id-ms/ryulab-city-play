// Properti Alam Bedengan Kebun Sayuran ('bedenganSayur')
// Guludan tanah gembur berbingkai kayu berisi tanaman kol, tomat bertiang lanjaran, cabai, & sawi hijau.
tambahProperti('bedenganSayur', (g, opsi, { kotak, tabung, bola }) => {
  const panjang = opsi.panjang || 6.4;
  const lebar = opsi.lebar || 2.1;
  const jenis = opsi.jenisSayur || 'campuran';
  const tanah = 0x5c3d28;
  const kayu = 0x8a5a37;
  const daun = 0x2e8540;
  const kol = 0x84cc16;

  // Bingkai kayu & guludan tanah gembur
  kotak(g, panjang + 0.18, 0.20, lebar + 0.18, kayu, 0, 0.10, 0);
  kotak(g, panjang, 0.26, lebar, tanah, 0, 0.15, 0);

  const jumlah = Math.max(4, Math.floor(panjang / 1.05));
  for (let i = 0; i < jumlah; i++) {
    const px = -panjang * 0.5 + 0.58 + (i / Math.max(1, jumlah - 1)) * (panjang - 1.16);
    for (const pz of [-lebar * 0.26, lebar * 0.26]) {
      const tipe = jenis === 'campuran' ? (i % 3) : (jenis === 'tomat' ? 1 : (jenis === 'kol' ? 0 : 2));
      if (tipe === 0) {
        // Kubis / Kol hijau bulat berdaun luar
        bola(g, 0.24, 8, 6, daun, px, 0.36, pz);
        bola(g, 0.18, 8, 6, kol, px, 0.44, pz);
      } else if (tipe === 1) {
        // Tomat / Cabai dengan tiang bambu lanjaran & buah merah
        tabung(g, 0.025, 0.025, 1.05, 5, kayu, px, 0.72, pz);
        bola(g, 0.24, 7, 6, daun, px, 0.62, pz);
        bola(g, 0.07, 6, 5, 0xef4444, px + 0.14, 0.64, pz + 0.10);
        bola(g, 0.065, 6, 5, 0xef4444, px - 0.12, 0.54, pz - 0.08);
      } else {
        // Sawi / Bayam daun rimbun + wortel oranye pangkal
        bola(g, 0.22, 7, 6, 0x16a34a, px, 0.42, pz);
        bola(g, 0.16, 6, 5, 0x4ade80, px + 0.08, 0.50, pz - 0.06);
        tabung(g, 0.04, 0.02, 0.14, 6, 0xf97316, px, 0.28, pz + 0.12);
      }
    }
  }
}, { tipe: 'alam' });

