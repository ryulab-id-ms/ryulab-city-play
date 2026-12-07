// Properti Perancah / Scaffolding Renovasi Tukang Bangunan (properti/fasilitas/perancah_bangunan.js)
tambahProperti('perancahBangunan', (g, opsi, { tabung, kotak }) => {
  const w = opsi.w ?? 4.8;
  const h = opsi.h ?? 4.4;
  const d = opsi.d ?? 1.4;
  const pipa = 0x2563eb;
  const silang = 0xfacc15;
  const papan = 0xa16207;
  for (const sx of [-w / 2, 0, w / 2]) {
    for (const sz of [-d / 2, d / 2]) {
      tabung(g, 0.048, 0.052, h, 6, pipa, sx, h / 2, sz);
    }
    kotak(g, 0.07, 0.07, d, pipa, sx, 2.0, 0);
    kotak(g, 0.07, 0.07, d, pipa, sx, 3.85, 0);
  }
  // 2 tingkat papan pijakan kayu kerja
  kotak(g, w + 0.25, 0.08, d - 0.16, papan, 0, 2.06, 0);
  kotak(g, w + 0.25, 0.08, d - 0.16, papan, 0, 3.91, 0);
  // Palang pengaman & cross-brace kuning proyek
  kotak(g, w + 0.1, 0.06, 0.06, silang, 0, 4.40, d / 2);
  kotak(g, w + 0.1, 0.06, 0.06, silang, 0, 2.95, d / 2);
  for (const bx of [-w / 4, w / 4]) {
    const br = kotak(g, w / 2, 0.045, 0.045, silang, bx, 1.05, d / 2);
    br.rotation.z = bx < 0 ? 0.62 : -0.62;
  }
  // Ember cat & kotak perkakas di papan bawah
  tabung(g, 0.16, 0.13, 0.28, 8, 0xf8fafc, -1.2, 2.24, 0.1);
  kotak(g, 0.42, 0.22, 0.24, 0xdc2626, 1.1, 2.21, -0.08);
}, { tipe: 'fasilitas' });

