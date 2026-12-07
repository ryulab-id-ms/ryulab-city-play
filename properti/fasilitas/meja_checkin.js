// Properti Meja Check-In Penumpang Bandara (properti/fasilitas/meja_checkin.js)
tambahProperti('mejaCheckin', (g, opsi, { kotak, kanvas }) => {
  const putih = 0xf8fafc;
  const navy = opsi.warna ?? 0x1e3a5f;
  const merah = 0xdc2626;
  kotak(g, 3.4, 1.05, 0.92, putih, 0, 0.525, 0);
  kotak(g, 3.44, 0.28, 0.94, navy, 0, 0.14, 0);
  kotak(g, 3.48, 0.08, 1.00, 0x334155, 0, 1.08, 0);
  // Timbangan & konveyor bagasi mini di sisi kanan
  kotak(g, 1.15, 0.22, 0.90, 0x1e293b, 2.28, 0.11, 0);
  kotak(g, 0.52, 0.36, 0.34, 0xdc2626, 2.28, 0.40, 0); // koper penumpang
  // 2 monitor check-in & papan tiang GATE / CHECK-IN
  for (const mx of [-0.85, 0.85]) {
    kotak(g, 0.58, 0.38, 0.05, 0x0f172a, mx, 1.38, -0.10);
    kotak(g, 0.52, 0.31, 0.015, 0x38bdf8, mx, 1.38, -0.13, { emissive: 0x0369a1 });
  }
  kotak(g, 0.12, 2.4, 0.12, navy, -1.45, 1.75, -0.35);
  kotak(g, 0.12, 2.4, 0.12, navy, 1.45, 1.75, -0.35);
  kotak(g, 3.2, 0.65, 0.12, merah, 0, 2.85, -0.35);
  kanvas(g, 3.0, 0.52, '#dc2626', (ctx, cw, ch) => {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(opsi.label || 'CHECK-IN • GATE 1', cw / 2, ch * 0.66);
  }, 0, 2.85, -0.28, [320, 64]);
}, { tipe: 'fasilitas' });

