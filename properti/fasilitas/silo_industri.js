// Properti Silo Industri Baja (properti/fasilitas/silo_industri.js)
tambahProperti('siloIndustri', (g, opsi, { tabung, kerucut, kotak, cincin }) => {
  const baja = opsi.warna ?? 0xcbd5e1;
  const atap = 0x475569;
  const pipa = 0x64748b;
  // Pondasi beton & 6 kaki penopang
  tabung(g, 2.55, 2.75, 0.45, 14, 0x64748b, 0, 0.225, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    tabung(g, 0.14, 0.16, 2.1, 8, atap, Math.cos(a) * 1.9, 1.35, Math.sin(a) * 1.9);
  }
  // Kerucut corong bawah
  const bawah = kerucut(g, 2.28, 1.6, 14, 0x94a3b8, 0, 1.65, 0);
  bawah.rotation.x = Math.PI;
  // Silinder bodi utama & cincin penguat
  tabung(g, 2.30, 2.30, 7.2, 16, baja, 0, 5.95, 0);
  for (const ry of [3.2, 5.1, 7.0, 8.9]) {
    const c = cincin(g, 2.34, 0.055, 6, 18, pipa, 0, ry, 0);
    c.rotation.x = Math.PI / 2;
  }
  // Strip aksen pabrik hijau/oranye
  tabung(g, 2.33, 2.33, 0.55, 16, opsi.aksen ?? 0xea580c, 0, 7.9, 0);
  // Atap kerucut + tangga inspeksi samping
  kerucut(g, 2.48, 1.95, 16, atap, 0, 10.52, 0);
  kotak(g, 0.08, 8.8, 0.08, 0x334155, -0.22, 4.9, 2.42);
  kotak(g, 0.08, 8.8, 0.08, 0x334155, 0.22, 4.9, 2.42);
  for (let ly = 1.0; ly <= 9.0; ly += 0.72) {
    kotak(g, 0.44, 0.04, 0.05, 0x94a3b8, 0, ly, 2.42);
  }
}, { tipe: 'fasilitas' });

