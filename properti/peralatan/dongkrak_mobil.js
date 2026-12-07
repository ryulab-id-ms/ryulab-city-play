// Properti Dongkrak Hidrolik Buaya Bengkel Mobil (properti/peralatan/dongkrak_mobil.js)
tambahProperti('dongkrakMobil', (g, opsi, { kotak, tabung }) => {
  const merah = opsi.warna ?? 0xdc2626;
  const besi = 0x1e293b;
  kotak(g, 0.38, 0.14, 0.78, merah, 0, 0.11, 0);
  const lengan = kotak(g, 0.14, 0.08, 0.56, 0x334155, 0, 0.24, 0.06);
  lengan.rotation.x = -0.35;
  tabung(g, 0.08, 0.08, 0.04, 10, besi, 0, 0.35, 0.26); // sadel angkat
  for (const sx of [-0.21, 0.21]) {
    for (const sz of [-0.30, 0.30]) {
      tabung(g, 0.055, 0.055, 0.04, 8, besi, sx, 0.055, sz).rotation.z = Math.PI / 2;
    }
  }
  const tuas = tabung(g, 0.018, 0.018, 0.92, 6, 0xd4d8de, 0, 0.50, -0.58);
  tuas.rotation.x = -0.62;
}, { tipe: 'peralatan' });

