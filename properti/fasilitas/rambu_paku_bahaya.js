// Properti Rambu Peringatan Bahaya / Area Paku / Kebakaran (properti/fasilitas/rambu_paku_bahaya.js)
tambahProperti('rambuPakuBahaya', (g, opsi, { kotak, tabung, kanvas }) => {
  kotak(g, 0.50, 0.08, 0.36, 0x1e293b, 0, 0.04, 0);
  tabung(g, 0.035, 0.04, 1.15, 6, 0x334155, 0, 0.62, 0);
  kotak(g, 0.92, 0.56, 0.08, 0xfacc15, 0, 1.24, 0);
  kanvas(g, 0.84, 0.48, '#facc15', (ctx, cw, ch) => {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, cw - 8, ch - 8);
    ctx.fillStyle = '#18181b';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(opsi.teks || 'AWAS BAHAYA!', cw / 2, ch * 0.60);
  }, 0, 1.24, 0.048, [256, 128]);
}, { tipe: 'fasilitas' });

