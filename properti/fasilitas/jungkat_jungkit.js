// Properti Wahana Jungkat-Jungkit Taman Bermain (properti/fasilitas/jungkat_jungkit.js)
tambahProperti('jungkatJungkit', (g, opsi, { kotak, tabung }) => {
  // Poros tengah
  kotak(g, 0.55, 0.62, 0.55, 0x334155, 0, 0.31, 0);
  tabung(g, 0.14, 0.14, 0.78, 10, 0xfacc15, 0, 0.62, 0).rotation.x = Math.PI / 2;
  // Papan miring dengan 2 jok & pegangan tangan
  const papan = new (g.constructor || Object)();
  if (papan && papan.position) {
    papan.position.set(0, 0.68, 0);
    papan.rotation.z = 0.14;
    kotak(papan, 5.2, 0.14, 0.52, opsi.warna ?? 0x16a34a, 0, 0, 0);
    for (const sx of [-2.15, 2.15]) {
      kotak(papan, 0.56, 0.10, 0.46, sx < 0 ? 0x2563eb : 0xdc2626, sx, 0.11, 0);
      const hx = sx < 0 ? sx + 0.58 : sx - 0.58;
      tabung(papan, 0.03, 0.03, 0.42, 6, 0xfacc15, hx, 0.26, 0);
      tabung(papan, 0.028, 0.028, 0.42, 6, 0xfacc15, hx, 0.45, 0).rotation.x = Math.PI / 2;
    }
    g.add(papan);
  } else {
    kotak(g, 5.2, 0.14, 0.52, 0x16a34a, 0, 0.68, 0).rotation.z = 0.14;
  }
}, { tipe: 'fasilitas' });

