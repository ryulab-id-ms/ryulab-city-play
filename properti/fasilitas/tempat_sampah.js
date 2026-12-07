// Properti Tempat Sampah Pilah 2 Warna (properti/fasilitas/tempat_sampah.js)
tambahProperti('tempatSampah', (g, opsi, { kotak, tabung }) => {
  const rangka = 0x334155;
  kotak(g, 1.06, 0.08, 0.44, rangka, 0, 0.04, 0);
  for (const sx of [-0.48, 0, 0.48]) {
    tabung(g, 0.028, 0.028, 0.86, 6, rangka, sx, 0.45, 0);
  }
  // Tong kiri Organik (hijau) & tong kanan Anorganik (kuning)
  const daftar = [[-0.24, 0x16a34a], [0.24, 0xeab308]];
  for (const [tx, wr] of daftar) {
    kotak(g, 0.38, 0.56, 0.34, wr, tx, 0.46, 0);
    kotak(g, 0.41, 0.12, 0.37, wr, tx, 0.78, 0);
    kotak(g, 0.24, 0.07, 0.04, 0x0f172a, tx, 0.77, 0.175); // lubang buang
  }
}, { tipe: 'fasilitas' });

