// Properti Fasilitas Payung & Tikar Memancing ('tikarPayungMancing')
// Tikar anyaman pantai/danau di atas bantalan kayu kokoh berpancang ke lereng tepi danau,
// lengkap payung peneduh warna-warni, ember umpan ikan, dan kotak peralatan pancing.
tambahProperti('tikarPayungMancing', (g, opsi, { kotak, tabung, kerucut }) => {
  const warnaPayung = opsi.warna || 0x16a34a;
  const warnaStrip = opsi.warnaStrip || 0xffffff;
  const warnaTikar = opsi.warnaTikar || 0xd4a359;
  const garisTikar = opsi.garisTikar || 0x9a3412;
  const kayu = 0x7c5333;

  // 1. Bantalan dek kayu tipis & 4 pancang tiang kayu tertanam ke lereng tepi danau agar tikar tidak pernah mengambang
  kotak(g, 2.18, 0.08, 2.38, kayu, 0, -0.03, 0);
  for (const sx of [-0.94, 0.94]) {
    for (const sz of [-1.02, 1.02]) {
      kotak(g, 0.14, 1.45, 0.14, 0x5c3a21, sx, -0.76, sz);
    }
  }

  // 2. Tikar anyaman persegi panjang tergelar rapi di atas dek
  kotak(g, 2.05, 0.045, 2.25, warnaTikar, 0, 0.032, 0);
  for (const lz of [-0.82, 0, 0.82]) {
    kotak(g, 2.06, 0.052, 0.14, garisTikar, 0, 0.034, lz);
  }
  for (const lx of [-0.94, 0.94]) {
    kotak(g, 0.09, 0.052, 2.26, garisTikar, lx, 0.034, 0);
  }

  // 3. Payung peneduh memancing tertancap di sisi belakang-samping tikar agar pemancing teduh & joran leluasa ke depan
  tabung(g, 0.036, 0.042, 2.52, 8, 0xe2e8f0, -0.78, 1.26, -0.74);
  kerucut(g, 1.46, 0.52, 10, warnaPayung, -0.78, 2.48, -0.74);
  kerucut(g, 1.04, 0.38, 10, warnaStrip, -0.78, 2.58, -0.74);
  kerucut(g, 0.52, 0.21, 10, warnaPayung, -0.78, 2.69, -0.74);

  // 4. Ember umpan/hasil tangkapan & kotak perlengkapan kail di sudut kanan belakang-samping tikar
  tabung(g, 0.21, 0.16, 0.36, 10, 0x2563eb, 0.72, 0.22, 0.44);
  tabung(g, 0.19, 0.19, 0.03, 10, 0x38bdf8, 0.72, 0.34, 0.44);
  kotak(g, 0.42, 0.22, 0.28, 0xdc2626, 0.68, 0.16, -0.52);
  kotak(g, 0.43, 0.05, 0.29, 0xf8fafc, 0.68, 0.26, -0.52);
}, { tipe: 'fasilitas' });
