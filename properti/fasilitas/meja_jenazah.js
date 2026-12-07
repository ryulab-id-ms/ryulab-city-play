// Properti Meja Jenazah Ruang Kamar Mayat RS (stainless steel + kain penutup putih)
tambahProperti('mejaJenazah', (g, opsi, { kotak, tabung }) => {
  const baja = 0xcbd5e1;
  const bajaTua = 0x64748b;
  const putih = 0xf8fafc;
  // 4 kaki stainless beroda + rangka tengah
  for (const sx of [-0.42, 0.42]) {
    for (const sz of [-0.92, 0.92]) {
      tabung(g, 0.035, 0.035, 0.78, 8, bajaTua, sx, 0.42, sz);
      tabung(g, 0.055, 0.055, 0.04, 8, 0x1e293b, sx, 0.055, sz).rotation.z = Math.PI / 2;
    }
  }
  kotak(g, 0.84, 0.06, 1.84, bajaTua, 0, 0.30, 0);
  // Permukaan meja baki stainless steel
  kotak(g, 1.02, 0.09, 2.22, baja, 0, 0.84, 0);
  // Alas kain putih bersih
  kotak(g, 0.92, 0.06, 2.08, putih, 0, 0.91, 0);
  if (opsi.denganPenutup) {
    const kain = kotak(g, 0.68, 0.24, 1.72, putih, 0, 1.06, 0);
    g.userData.kainJenazah = kain;
  }
}, { tipe: 'fasilitas' });

