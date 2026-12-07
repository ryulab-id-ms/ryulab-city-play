// Properti Papan Clipboard Rekam Medis / Administrasi (properti/peralatan/clipboard_medis.js)
tambahProperti('clipboardMedis', (g, opsi, { kotak }) => {
  const papan = opsi.warna ?? 0x7c4a2d;
  kotak(g, 0.24, 0.33, 0.016, papan, 0, 0.165, 0);
  kotak(g, 0.20, 0.27, 0.006, 0xf8fafc, 0, 0.155, 0.011);
  // Garis catatan pada kertas
  for (let i = 0; i < 4; i++) {
    kotak(g, 0.15, 0.012, 0.004, i === 0 ? 0x1d4ed8 : 0x94a3b8, -0.01, 0.23 - i * 0.042, 0.015);
  }
  // Penjepit logam atas
  kotak(g, 0.10, 0.036, 0.024, 0xcbd5e1, 0, 0.305, 0.010);
  kotak(g, 0.04, 0.028, 0.014, 0x94a3b8, 0, 0.330, 0.006);
}, { tipe: 'peralatan' });

