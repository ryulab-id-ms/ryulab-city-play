// Properti Majalah gaya rambut & bacaan meja tunggu Barbershop (tumpukan + majalah terbuka bergambar)

tambahProperti('majalah', (g, opsi, { kotak, kanvas }) => {
  const kertas = 0xf8fafc;
  const sampul1 = opsi.warna || 0x1e3a5f;
  const sampul2 = 0xb91c1c;

  // Tumpukan majalah bawah di atas meja tunggu
  const maj1 = kotak(g, 0.26, 0.018, 0.34, sampul1, -0.08, 0.009, 0.02);
  maj1.rotation.y = 0.14;
  kotak(g, 0.255, 0.012, 0.335, kertas, -0.08, 0.011, 0.02).rotation.y = 0.14;

  const maj2 = kotak(g, 0.26, 0.018, 0.34, sampul2, -0.06, 0.028, -0.01);
  maj2.rotation.y = -0.18;
  const sampulAtas = kanvas(g, 0.25, 0.33, '#0f172a', (ctx, cw, ch) => {
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(0, 0, cw, 64);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BARBER', cw / 2, 42);
    ctx.fillStyle = '#cbd5e1';
    if (typeof ctx.beginPath === 'function') {
      ctx.beginPath();
      ctx.arc(cw / 2, ch * 0.56, 46, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('TREND RAMBUT', cw / 2, ch * 0.86);
  }, -0.06, 0.039, -0.01, [192, 256]);
  sampulAtas.rotation.x = -Math.PI / 2;
  sampulAtas.rotation.z = -0.18;

  // Satu majalah terbuka di sampingnya siap dibaca pelanggan
  for (const s of [-1, 1]) {
    const hal = kotak(g, 0.22, 0.012, 0.31, kertas, 0.24 + s * 0.105, 0.012, 0.04);
    hal.rotation.z = -s * 0.08;
    kotak(g, 0.16, 0.004, 0.04, 0x94a3b8, 0.24 + s * 0.105, 0.020, -0.03).rotation.z = -s * 0.08;
    kotak(g, 0.15, 0.004, 0.10, s > 0 ? 0x38bdf8 : 0x64748b, 0.24 + s * 0.105, 0.020, 0.07).rotation.z = -s * 0.08;
  }
});
