// Properti Komidi Putar Anak (Merry-Go-Round) (properti/fasilitas/komidi_putar.js)
tambahProperti('komidiPutar', (g, opsi, { tabung, cincin, kotak }) => {
  const warnaDek = [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6];
  tabung(g, 0.25, 0.30, 0.22, 10, 0x334155, 0, 0.11, 0);
  tabung(g, 1.48, 1.48, 0.14, 16, 0xe2e8f0, 0, 0.26, 0);
  // 4 sekat pegangan warna-warni & roda putar tengah
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const rx = Math.cos(a) * 1.15;
    const rz = Math.sin(a) * 1.15;
    tabung(g, 0.04, 0.04, 0.92, 6, warnaDek[i], rx, 0.78, rz);
    const pal = kotak(g, 0.92, 0.06, 0.06, warnaDek[i], rx * 0.58, 1.12, rz * 0.58);
    pal.rotation.y = -a;
  }
  const peg = cincin(g, 1.15, 0.04, 6, 20, 0xf97316, 0, 1.22, 0);
  peg.rotation.x = Math.PI / 2;
  tabung(g, 0.07, 0.07, 1.05, 8, 0x1e293b, 0, 0.80, 0);
  const setir = cincin(g, 0.36, 0.038, 6, 14, 0xfacc15, 0, 1.28, 0);
  setir.rotation.x = Math.PI / 2;
}, { tipe: 'fasilitas' });

