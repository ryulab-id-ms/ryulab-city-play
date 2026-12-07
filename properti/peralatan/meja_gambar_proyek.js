// Properti Peralatan Meja Gambar Proyek & Blueprint Konstruksi ('mejaGambarProyek')
tambahProperti('mejaGambarProyek', (g, opsi, { kotak, tabung }) => {
  const kayu = 0x7c4a26;
  const besi = 0x334155;
  const biru = 0x1d4ed8;
  const putih = 0xf8fafc;
  const kuning = 0xfacc15;

  // Rangka kaki baja penyangga meja arsitek
  for (const sx of [-0.72, 0.72]) {
    for (const sz of [-0.36, 0.36]) {
      kotak(g, 0.06, 0.88, 0.06, besi, sx, 0.44, sz);
    }
    kotak(g, 0.06, 0.06, 0.76, besi, sx, 0.18, 0);
  }
  kotak(g, 1.48, 0.06, 0.06, besi, 0, 0.28, 0);

  // Papan meja miring + lembar blueprint gambar gedung + gulungan cetak biru + helm proyek kuning
  const papan = kotak(g, 1.72, 0.05, 0.96, kayu, 0, 0.92, 0);
  papan.rotation.x = 0.14;
  const bp = kotak(g, 1.32, 0.015, 0.74, biru, -0.06, 0.955, 0.01);
  bp.rotation.x = 0.14;
  // Garis denah putih di atas blueprint
  for (const dz of [-0.18, 0, 0.18]) {
    const gr = kotak(g, 1.04, 0.008, 0.018, putih, -0.06, 0.965 - dz * 0.14, dz);
    gr.rotation.x = 0.14;
  }
  // Gulungan blueprint & penggaris T
  const gulung = tabung(g, 0.045, 0.045, 0.56, 8, putih, 0.64, 0.99, -0.10);
  gulung.rotation.x = Math.PI / 2 + 0.14;
  kotak(g, 0.04, 0.018, 0.62, 0xe2e8f0, -0.68, 0.97, 0.02).rotation.x = 0.14;
  // Helm proyek kuning di pojok meja
  tabung(g, 0.11, 0.14, 0.10, 10, kuning, 0.58, 0.98, 0.24);
}, { tipe: 'peralatan' });
