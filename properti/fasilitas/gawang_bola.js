// Properti Gawang Sepak Bola Berjaring (properti/fasilitas/gawang_bola.js)
tambahProperti('gawangBola', (g, opsi, { tabung, kotak }) => {
  const lebar = opsi.lebar ?? 7.2;
  const tinggi = opsi.tinggi ?? 2.6;
  const dalam = opsi.dalam ?? 1.75;
  const putih = 0xf8fafc;
  const jaring = { opacity: 0.42 };
  // Dua tiang depan & mistar atas
  for (const s of [-1, 1]) {
    tabung(g, 0.095, 0.095, tinggi, 10, putih, 0, tinggi / 2, s * lebar / 2);
    // Penyangga belakang jaring
    tabung(g, 0.055, 0.055, tinggi - 0.12, 6, 0xe2e8f0, -dalam, (tinggi - 0.12) / 2, s * lebar / 2);
    kotak(g, dalam, 0.08, 0.08, 0xe2e8f0, -dalam / 2, tinggi - 0.04, s * lebar / 2);
    kotak(g, dalam, 0.08, 0.08, 0xe2e8f0, -dalam / 2, 0.04, s * lebar / 2);
    // Jaring sisi samping transparan ringan
    kotak(g, dalam, tinggi, 0.025, 0xf1f5f9, -dalam / 2, tinggi / 2, s * lebar / 2, jaring);
  }
  kotak(g, 0.19, 0.19, lebar + 0.18, putih, 0, tinggi, 0);
  kotak(g, 0.08, 0.08, lebar, 0xe2e8f0, -dalam, tinggi - 0.08, 0);
  kotak(g, 0.08, 0.08, lebar, 0xe2e8f0, -dalam, 0.04, 0);
  // Panel jaring belakang & atap gawang + kisi garis ringan
  kotak(g, 0.025, tinggi, lebar, 0xf1f5f9, -dalam, tinggi / 2, 0, jaring);
  kotak(g, dalam, 0.025, lebar, 0xf1f5f9, -dalam / 2, tinggi - 0.03, 0, jaring);
  for (let lz = -lebar / 2 + 0.9; lz < lebar / 2; lz += 0.9) {
    kotak(g, 0.02, tinggi, 0.02, 0xcbd5e1, -dalam - 0.01, tinggi / 2, lz);
  }
}, { tipe: 'fasilitas' });

