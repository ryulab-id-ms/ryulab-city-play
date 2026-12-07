// Properti Teropong Pantau SAR / Penjaga Pantai (properti/peralatan/teropong.js)
tambahProperti('teropong', (g, opsi, { kotak, tabung }) => {
  const bodi = opsi.warna ?? 0x1e293b;
  const aksen = opsi.aksen ?? 0xf97316;
  const lensa = 0x38bdf8;
  for (const sx of [-0.065, 0.065]) {
    const t = tabung(g, 0.044, 0.032, 0.20, 10, bodi, sx, 0.06, 0);
    t.rotation.x = Math.PI / 2;
    const ring = tabung(g, 0.047, 0.047, 0.025, 10, aksen, sx, 0.06, 0.08);
    ring.rotation.x = Math.PI / 2;
    const kac = tabung(g, 0.036, 0.036, 0.012, 10, lensa, sx, 0.06, 0.102, { emissive: 0x0c4a6e });
    kac.rotation.x = Math.PI / 2;
  }
  kotak(g, 0.10, 0.035, 0.08, bodi, 0, 0.065, -0.01);
  tabung(g, 0.016, 0.016, 0.05, 8, 0x94a3b8, 0, 0.085, -0.01).rotation.x = Math.PI / 2;
}, { tipe: 'peralatan' });

