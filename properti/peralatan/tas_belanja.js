// Properti Tas Belanja NPC Pasar / Supermarket (properti/peralatan/tas_belanja.js)
tambahProperti('tasBelanja', (g, opsi, { kotak, cincin }) => {
  const warna = opsi.warna ?? 0x16a34a;
  const aksen = 0xfef08a;
  kotak(g, 0.28, 0.30, 0.15, warna, 0, 0.15, 0);
  kotak(g, 0.285, 0.045, 0.155, 0x14532d, 0, 0.285, 0);
  kotak(g, 0.14, 0.08, 0.008, aksen, 0, 0.16, 0.077);
  // Dua tali jinjing tas
  for (const sz of [-0.045, 0.045]) {
    cincin(g, 0.065, 0.010, 5, 10, 0xf8fafc, 0, 0.30, sz, Math.PI);
  }
}, { tipe: 'peralatan' });

