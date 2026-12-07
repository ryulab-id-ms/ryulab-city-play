// Properti Fasilitas Menara Pantau & Radio Tim SAR ('menaraPantauSar')
// Menara rangka baja oranye-putih tinggi dengan gardu pengawas berkaca, antena komunikasi, & lampu suar.
tambahProperti('menaraPantauSar', (g, opsi, { THREE, kotak, tabung, kerucut }) => {
  const oranye = opsi.warna || 0xf97316;
  const putih = 0xf8fafc;
  const abu = 0x334155;
  const kacaOpt = { opacity: 0.38, depthWrite: false, side: THREE.DoubleSide };

  // Pondasi beton & 4 tiang rangka baja tinggi (y: 0 .. 7.4m)
  kotak(g, 3.6, 0.30, 3.6, abu, 0, 0.15, 0);
  for (const sx of [-1.25, 1.25]) {
    for (const sz of [-1.25, 1.25]) {
      tabung(g, 0.10, 0.13, 7.2, 8, oranye, sx, 3.75, sz);
    }
  }
  // Palang penguat silang dua tingkat
  for (const py of [2.1, 4.6]) {
    kotak(g, 2.55, 0.12, 0.12, putih, 0, py, 1.25);
    kotak(g, 2.55, 0.12, 0.12, putih, 0, py, -1.25);
    kotak(g, 0.12, 0.12, 2.55, putih, 1.25, py, 0);
    kotak(g, 0.12, 0.12, 2.55, putih, -1.25, py, 0);
  }

  // Dek & gardu pengawas atas (y: 7.2 .. 9.6m)
  kotak(g, 3.5, 0.22, 3.5, abu, 0, 7.30, 0);
  // Pagar pengaman balkon
  for (const s of [-1.68, 1.68]) {
    kotak(g, 3.4, 0.08, 0.08, oranye, 0, 8.15, s);
    kotak(g, 0.08, 0.08, 3.4, oranye, s, 8.15, 0);
  }
  // Kabin kaca 360 derajat & atap oranye
  kotak(g, 2.4, 0.72, 2.4, putih, 0, 7.75, 0);
  kotak(g, 2.34, 1.15, 2.34, 0xbae6fd, 0, 8.65, 0, kacaOpt);
  kotak(g, 2.9, 0.24, 2.9, oranye, 0, 9.35, 0);

  // Antena radio tinggi, piringan radar, & lampu suar merah di puncak
  tabung(g, 0.04, 0.07, 2.4, 8, putih, 0, 10.65, 0);
  const radar = kerucut(g, 0.52, 0.28, 12, putih, 0.45, 10.15, 0.35);
  radar.rotation.z = -0.85;
  tabung(g, 0.11, 0.11, 0.18, 10, 0xef4444, 0, 11.90, 0, { emissive: 0xdc2626 });
}, { tipe: 'fasilitas' });

