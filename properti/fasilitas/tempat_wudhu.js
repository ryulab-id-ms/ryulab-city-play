// Properti Fasilitas Tempat Wudhu Masjid ('tempatWudhu')
// Bak wudhu keramik hijau-putih dengan dinding rendah, 4 kran air krom, parit saluran air, & kanopi teduh.
tambahProperti('tempatWudhu', (g, opsi, { kotak, tabung }) => {
  const keramik = 0xe2e8f0;
  const hijau = 0x15803d;
  const abu = 0x64748b;
  const krom = 0xd8dee4;
  const air = 0x38bdf8;

  // Lantai keramik anti-selip & saluran parit drainase air wudhu
  kotak(g, 4.4, 0.16, 2.2, keramik, 0, 0.08, 0);
  kotak(g, 4.0, 0.06, 0.48, air, 0, 0.15, -0.32);
  for (let gx = -1.8; gx <= 1.8; gx += 0.36) {
    kotak(g, 0.05, 0.07, 0.52, abu, gx, 0.16, -0.32); // kisi-kisi drainase
  }
  // Dinding tempat kran berlapis keramik hijau-putih + batu pijakan kaki
  kotak(g, 4.4, 1.32, 0.28, keramik, 0, 0.78, -0.88);
  kotak(g, 4.42, 0.22, 0.30, hijau, 0, 1.38, -0.88);
  kotak(g, 4.2, 0.12, 0.34, abu, 0, 0.22, 0.42); // undakan pijakan kaki wudhu

  // 4 kran air krom & pipa saluran horizontal
  tabung(g, 0.032, 0.032, 4.0, 8, krom, 0, 0.98, -0.72).rotation.z = Math.PI / 2;
  for (const kx of [-1.45, -0.48, 0.48, 1.45]) {
    tabung(g, 0.026, 0.026, 0.22, 8, krom, kx, 0.98, -0.60).rotation.x = Math.PI / 2;
    tabung(g, 0.022, 0.022, 0.12, 8, krom, kx, 0.92, -0.50);
    kotak(g, 0.08, 0.03, 0.04, hijau, kx, 1.05, -0.58); // tuas kran
  }

  // Kanopi teduh di atas area tempat wudhu
  for (const sx of [-2.05, 2.05]) {
    tabung(g, 0.06, 0.06, 2.65, 8, hijau, sx, 1.42, -0.88);
    tabung(g, 0.055, 0.055, 2.45, 8, hijau, sx, 1.32, 0.95);
  }
  const atapW = kotak(g, 4.65, 0.12, 2.35, hijau, 0, 2.66, 0.05);
  atapW.rotation.x = 0.10;
}, { tipe: 'fasilitas' });

