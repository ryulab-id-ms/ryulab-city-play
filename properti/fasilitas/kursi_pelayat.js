// Properti Kursi Lipat Pelayat Duka (properti/fasilitas/kursi_pelayat.js)
tambahProperti('kursiPelayat', (g, opsi, { kotak, tabung }) => {
  const rangka = 0x94a3b8;
  const kain = opsi.warna || 0x1e293b; // hitam/abu gelap sopan
  for (const sx of [-0.20, 0.20]) {
    for (const sz of [-0.19, 0.19]) {
      tabung(g, 0.016, 0.016, 0.44, 6, rangka, sx, 0.22, sz);
    }
    tabung(g, 0.016, 0.016, 0.42, 6, rangka, sx, 0.64, -0.19);
  }
  kotak(g, 0.44, 0.05, 0.42, kain, 0, 0.44, 0);
  kotak(g, 0.44, 0.28, 0.05, kain, 0, 0.72, -0.19);
}, { tipe: 'fasilitas' });

