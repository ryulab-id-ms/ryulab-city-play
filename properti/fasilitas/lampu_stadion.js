// Properti Tiang Lampu Sorot Stadion / Lapangan (properti/fasilitas/lampu_stadion.js)
tambahProperti('lampuStadion', (g, opsi, { tabung, kotak }) => {
  const tinggi = opsi.tinggi ?? 10.5;
  const tiang = 0x475569;
  kotak(g, 0.72, 0.55, 0.72, 0x64748b, 0, 0.275, 0); // pondasi beton
  tabung(g, 0.14, 0.24, tinggi, 10, tiang, 0, tinggi / 2 + 0.3, 0);
  // Bingkai panel 6 lampu sorot LED miring ke arah lapangan (+Z)
  kotak(g, 2.25, 0.92, 0.20, 0x1e293b, 0, tinggi + 0.45, 0.16).rotation.x = 0.28;
  for (const lx of [-0.72, 0, 0.72]) {
    for (const ly of [-0.20, 0.20]) {
      const m = kotak(g, 0.52, 0.26, 0.08, 0xfef9c3, lx, tinggi + 0.45 + ly, 0.28, { emissive: 0xfde047 });
      m.rotation.x = 0.28;
    }
  }
}, { tipe: 'elektronik' });

