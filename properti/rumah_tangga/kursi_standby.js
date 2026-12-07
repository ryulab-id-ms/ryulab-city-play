// Properti Kursi Standby Supir Ambulan di luar Rumah Sakit: kursi tunggu tunggal ergonomis
// berangka baja tahan karat & bantalan empuk nyaman untuk berjaga di dekat halaman ambulan.

tambahProperti('kursiStandby', (g, opsi, { kotak, tabung }) => {
  const bantalan = opsi.warna || 0x0f766e;
  const rangka = 0x1e293b;
  const krom = 0xcbd5e1;

  // Kaki penyangga & rangka bawah
  for (const kx of [-0.30, 0.30]) {
    for (const kz of [-0.24, 0.24]) {
      tabung(g, 0.022, 0.018, 0.40, 8, krom, kx, 0.20, kz);
    }
    kotak(g, 0.05, 0.24, 0.52, rangka, kx * 1.10, 0.54, 0);
    kotak(g, 0.065, 0.04, 0.50, bantalan, kx * 1.10, 0.67, 0);
  }
  kotak(g, 0.64, 0.06, 0.50, rangka, 0, 0.38, 0);
  kotak(g, 0.62, 0.09, 0.52, bantalan, 0, 0.45, 0.02);

  // Sandaran punggung tegak nyaman
  const sandar = kotak(g, 0.62, 0.50, 0.09, bantalan, 0, 0.72, -0.22);
  sandar.rotation.x = -0.14;
  kotak(g, 0.52, 0.38, 0.03, 0x134e4a, 0, 0.73, -0.17).rotation.x = -0.14;

  g.userData.kursiStandby = { tinggiDuduk: 0.50 };
});

