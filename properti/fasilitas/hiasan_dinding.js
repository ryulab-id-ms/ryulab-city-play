// Properti Hiasan Dinding Barbershop: plakat gunting & pisau cukur klasik + rak gantung botol tonik & pomade

tambahProperti('hiasanDinding', (g, opsi, { kotak, tabung, kanvas }) => {
  const kayu = 0x5c3a21;
  const emas = 0xd9a036;

  // 1. Plakat emblem Barbershop klasik berbingkai kayu
  kotak(g, 0.88, 0.62, 0.04, kayu, 0, 0.24, -0.02);
  kanvas(g, 0.78, 0.52, '#1e293b', (ctx, cw, ch) => {
    ctx.strokeStyle = '#d9a036';
    ctx.lineWidth = 6;
    if (typeof ctx.strokeRect === 'function') ctx.strokeRect(10, 10, cw - 20, ch - 20);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GENTLEMAN CUT', cw / 2, ch * 0.36);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('EST. 2026', cw / 2, ch * 0.68);
  }, 0, 0.24, 0.005, [256, 170]);

  // 2. Ambalan rak kayu di bawahnya dengan jar pomade, botol hair tonic, & kuas bedak
  kotak(g, 0.96, 0.045, 0.22, kayu, 0, -0.22, 0.09);
  for (const bx of [-0.34, 0.34]) kotak(g, 0.04, 0.14, 0.16, 0x1f242c, bx, -0.30, 0.07);
  tabung(g, 0.055, 0.055, 0.075, 12, 0x111827, -0.24, -0.16, 0.10);
  tabung(g, 0.057, 0.057, 0.020, 12, emas, -0.24, -0.115, 0.10); // tutup jar emas
  tabung(g, 0.042, 0.048, 0.16, 12, 0x0ea5e9, 0.0, -0.12, 0.10, { opacity: 0.78 });
  tabung(g, 0.018, 0.022, 0.05, 10, 0xe2e8f0, 0.0, -0.02, 0.10);  // botol hair tonic
  tabung(g, 0.045, 0.032, 0.08, 10, kayu, 0.24, -0.16, 0.10);
  tabung(g, 0.052, 0.038, 0.06, 10, 0xf3e8d2, 0.24, -0.09, 0.10); // kuas bedak
});

