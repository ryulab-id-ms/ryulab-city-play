// Properti Kemoceng ('kemoceng'): alat pembersih debu berbulu warna cerah untuk Marbot Masjid
tambahProperti('kemoceng', (g, opsi, { kotak, tabung }) => {
  const gagang = opsi.warnaGagang || 0x8a5a37;
  const warnaBulu = opsi.warnaBulu || [0xef4444, 0xfacc15, 0x38bdf8, 0xf8fafc, 0x22c55e];

  // Gagang rotan/kayu panjang (pangkal di y = 0 agar mudah digenggam tangan karakter)
  tabung(g, 0.018, 0.022, 0.56, 8, gagang, 0, 0.28, 0);
  tabung(g, 0.028, 0.028, 0.08, 8, 0x1e293b, 0, 0.04, 0); // pegangan karet & tali gantung
  tabung(g, 0.024, 0.024, 0.05, 8, 0xe8b923, 0, 0.50, 0); // ikatan pengunci bulu

  // Rumpun bulu kemoceng tebal berlapis di bagian atas
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const lapis = i % 3;
    const r = 0.055 + lapis * 0.024;
    const by = 0.56 + lapis * 0.095;
    const bulu = kotak(g, 0.048, 0.14, 0.032, warnaBulu[i % warnaBulu.length], Math.cos(a) * r, by, Math.sin(a) * r);
    if (bulu && bulu.rotation) {
      bulu.rotation.y = -a;
      bulu.rotation.z = Math.cos(a) * 0.35;
      bulu.rotation.x = Math.sin(a) * 0.35;
    }
  }
  // Puncak bulu kemoceng
  tabung(g, 0.035, 0.085, 0.14, 10, warnaBulu[0], 0, 0.80, 0);
  g.userData.kemoceng = { aktif: true };
}, { tipe: 'rumah_tangga' });

