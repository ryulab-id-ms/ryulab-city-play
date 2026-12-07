// Properti Papan Nomor Antrian Servis Bengkel / SPBU (properti/fasilitas/papan_antrian_servis.js)
tambahProperti('papanAntrianServis', (g, opsi, { kotak, tabung, kanvas }) => {
  const warna = opsi.warna ?? 0x1e3a5f;
  const judul = opsi.judul || 'ANTRIAN SERVIS';
  kotak(g, 0.56, 0.08, 0.42, 0x334155, 0, 0.04, 0);
  tabung(g, 0.04, 0.045, 1.38, 8, 0x64748b, 0, 0.74, 0);
  kotak(g, 1.08, 0.72, 0.12, warna, 0, 1.56, 0);
  kotak(g, 1.12, 0.08, 0.15, 0xfacc15, 0, 1.94, 0);
  kanvas(g, 0.96, 0.58, '#0b1526', (ctx, cw, ch) => {
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(judul, cw / 2, 28);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 52px monospace';
    ctx.fillText(opsi.nomor || '#01', cw / 2, 92);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '16px sans-serif';
    ctx.fillText('DAFTAR KE RESEPSIONIS', cw / 2, 122);
  }, 0, 1.56, 0.072, [256, 144]);
}, { tipe: 'fasilitas' });

