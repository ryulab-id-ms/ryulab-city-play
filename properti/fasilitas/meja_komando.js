// Properti Meja Komando Peta Operasi & Radio (properti/fasilitas/meja_komando.js)
tambahProperti('mejaKomando', (g, opsi, { kotak, kanvas }) => {
  const aksen = opsi.warna ?? 0x1e3a5f;
  const judul = opsi.judul || 'PETA OPERASI';
  kotak(g, 2.8, 0.86, 1.35, aksen, 0, 0.43, 0);
  kotak(g, 2.94, 0.08, 1.48, 0x334155, 0, 0.88, 0);
  // Peta topografi di atas meja komando
  const peta = kanvas(g, 1.65, 0.96, '#0f2f2e', (ctx, cw, ch) => {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    if (typeof ctx.moveTo === 'function' && typeof ctx.lineTo === 'function') {
      for (let x = 24; x < cw; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke(); }
      for (let y = 24; y < ch; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
    } else {
      ctx.strokeRect(12, 12, cw - 24, ch - 24);
    }
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.arc(cw * 0.35, ch * 0.45, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.arc(cw * 0.68, ch * 0.62, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(judul, 14, 28);
  }, -0.15, 0.93, 0, [256, 160]);
  peta.rotation.x = -Math.PI / 2;
  // 2 monitor layar dispatch di tepi belakang meja
  for (const mx of [-0.65, 0.65]) {
    kotak(g, 0.08, 0.24, 0.08, 0x0f172a, mx, 1.04, -0.52);
    kotak(g, 0.72, 0.44, 0.05, 0x0f172a, mx, 1.30, -0.52);
    kotak(g, 0.64, 0.36, 0.015, 0x38bdf8, mx, 1.30, -0.49, { emissive: 0x0369a1 });
  }
  // Unit radio base station di sisi kanan
  kotak(g, 0.42, 0.16, 0.28, 0x18181b, 1.08, 1.00, 0.18);
  kotak(g, 0.18, 0.06, 0.015, 0x4ade80, 1.08, 1.01, 0.325, { emissive: 0x15803d });
}, { tipe: 'fasilitas' });
