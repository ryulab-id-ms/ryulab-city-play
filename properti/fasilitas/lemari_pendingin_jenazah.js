// Properti Lemari Pendingin Jenazah / Morgue 6 Kompartemen (Ruang Jenazah RS)
tambahProperti('lemariPendinginJenazah', (g, opsi, { kotak, kanvas }) => {
  const baja = 0xdbe2ea;
  const bingkai = 0x64748b;
  const pintu = 0xe2e8f0;
  const pegangan = 0x334155;
  // Bodi lemari pendingin besar (3 kolom x 2 tingkat)
  kotak(g, 3.10, 2.15, 2.10, baja, 0, 1.075, 0);
  kotak(g, 3.18, 0.14, 2.18, bingkai, 0, 2.18, 0);
  for (let col = 0; col < 3; col++) {
    const px = (col - 1) * 0.98;
    for (let row = 0; row < 2; row++) {
      const py = 0.56 + row * 0.92;
      kotak(g, 0.86, 0.78, 0.07, pintu, px, py, 1.06);
      kotak(g, 0.90, 0.82, 0.04, bingkai, px, py, 1.04);
      kotak(g, 0.26, 0.04, 0.08, pegangan, px + 0.20, py, 1.11); // tuas pengunci krom
      kotak(g, 0.18, 0.08, 0.02, 0x0ea5e9, px - 0.22, py + 0.24, 1.10); // label nomor + suhu
    }
  }
  kanvas(g, 1.85, 0.26, '#0f172a', (ctx, cw, ch) => {
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UNIT PENDINGIN 4°C', cw / 2, ch / 2);
  }, 0, 2.02, 1.08, [260, 44]);
}, { tipe: 'fasilitas' });

