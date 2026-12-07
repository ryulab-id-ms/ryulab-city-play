// Properti Karangan Bunga Papan Duka Cita ("TURUT BERDUKA CITA")
tambahProperti('karanganBungaDuka', (g, opsi, { kotak, tabung, bola, kanvas }) => {
  const namaAlmarhum = opsi.nama || 'ALMARHUM';
  // Penyangga kaki bambu miring
  for (const sx of [-0.82, 0.82]) {
    tabung(g, 0.032, 0.036, 1.88, 6, 0x78492a, sx, 0.94, 0);
    const topang = tabung(g, 0.026, 0.030, 1.45, 6, 0x78492a, sx, 0.68, -0.45);
    if (topang.rotation) topang.rotation.x = 0.56;
  }
  // Papan utama duka hitam-kuning-putih
  kotak(g, 2.05, 1.24, 0.10, 0x111827, 0, 1.38, 0.02);
  kanvas(g, 1.88, 1.06, '#18181b', (ctx, cw, ch) => {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, cw, 18);
    ctx.fillRect(0, ch - 18, cw, 18);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TURUT BERDUKA CITA', cw / 2, ch * 0.34);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(String(namaAlmarhum).slice(0, 18), cw / 2, ch * 0.62);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '18px sans-serif';
    ctx.fillText('Warga & Pengurus RT', cw / 2, ch * 0.82);
  }, 0, 1.38, 0.08, [340, 192]);
  // Hiasan bunga sudut kuning & putih
  const wr = [0xfacc15, 0xfefce8, 0x22c55e];
  for (let i = 0; i < 8; i++) {
    bola(g, 0.09, 6, 5, wr[i % 3], -0.92 + i * 0.26, 2.00, 0.08);
    bola(g, 0.08, 6, 5, wr[(i + 1) % 3], -0.92 + i * 0.26, 0.76, 0.08);
  }
}, { tipe: 'fasilitas' });

