// Properti Papan Skor Digital Lapangan Olahraga (properti/fasilitas/papan_skor.js)
tambahProperti('papanSkor', (g, opsi, { kotak, tabung, kanvas }) => {
  const tiang = 0x1e293b;
  for (const sx of [-1.55, 1.55]) {
    tabung(g, 0.11, 0.13, 3.6, 8, tiang, sx, 1.8, 0);
  }
  kotak(g, 4.2, 1.95, 0.28, 0x0f172a, 0, 3.35, 0);
  kotak(g, 4.3, 0.14, 0.34, 0xdc2626, 0, 4.35, 0);
  kanvas(g, 3.9, 1.68, '#09111f', (ctx, cw, ch) => {
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RYULAB ARENA  45:00', cw / 2, 34);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('TUAN RUMAH', cw * 0.26, 74);
    ctx.fillText('TAMU', cw * 0.74, 74);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 72px monospace';
    ctx.fillText('2', cw * 0.26, 154);
    ctx.fillText('1', cw * 0.74, 154);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(':', cw * 0.50, 148);
  }, 0, 3.35, 0.155, [384, 192]);
}, { tipe: 'fasilitas' });

