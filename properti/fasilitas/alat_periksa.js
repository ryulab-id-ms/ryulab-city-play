// Properti Perlengkapan Periksa Medis (stetoskop chestpiece & set botol infus mini)
// untuk dipegang Dokter & Perawat saat pemeriksaan dan perawatan pasien di Rumah Sakit.

tambahProperti('alatPeriksa', (g, opsi, { kotak, tabung, cincin }) => {
  const mode = opsi.mode || 'lengkap'; // 'stetoskop' | 'infus' | 'lengkap'
  const krom = 0xdbe2e8;
  const kabel = 0x1e293b;
  const cairan = 0x38bdf8;

  if (mode === 'stetoskop' || mode === 'lengkap') {
    const ox = mode === 'lengkap' ? -0.12 : 0;
    cincin(g, 0.055, 0.012, 8, 16, krom, ox, 0.03, 0).rotation.x = Math.PI / 2;
    tabung(g, 0.048, 0.048, 0.025, 14, 0x0f766e, ox, 0.035, 0);
    tabung(g, 0.010, 0.010, 0.24, 8, kabel, ox, 0.14, -0.05).rotation.x = 0.38;
  }

  if (mode === 'infus' || mode === 'lengkap') {
    const ox = mode === 'lengkap' ? 0.12 : 0;
    tabung(g, 0.045, 0.045, 0.14, 12, 0xbae6fd, ox, 0.12, 0, { opacity: 0.65, depthWrite: false });
    tabung(g, 0.038, 0.038, 0.09, 10, cairan, ox, 0.10, 0, { opacity: 0.85, depthWrite: false });
    tabung(g, 0.015, 0.015, 0.03, 8, 0x0f766e, ox, 0.04, 0);
    kotak(g, 0.022, 0.16, 0.022, 0xf8fafc, ox, -0.04, 0.04);
  }
});

