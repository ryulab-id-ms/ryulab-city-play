// Properti Poster Model Rambut Barbershop berbingkai kayu (menampilkan katalog gaya cukur saat ini: Botak)

tambahProperti('posterRambut', (g, opsi, { kotak, kanvas }) => {
  const bingkai = 0x3f2718;
  const judul = opsi.judul || 'MODEL RAMBUT';
  const modelAktif = opsi.model || '1. BOTAK KLASIK';

  // Bingkai belakang & 4 lis kayu poster
  kotak(g, 0.94, 1.24, 0.035, bingkai, 0, 0, -0.02);
  kotak(g, 0.94, 0.05, 0.05, bingkai, 0, 0.60, 0);
  kotak(g, 0.94, 0.05, 0.05, bingkai, 0, -0.60, 0);
  kotak(g, 0.05, 1.24, 0.05, bingkai, -0.45, 0, 0);
  kotak(g, 0.05, 1.24, 0.05, bingkai, 0.45, 0, 0);

  kanvas(g, 0.84, 1.12, '#f4efe4', (ctx, cw, ch) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, cw, 64);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(judul, cw / 2, 32);

    // Ilustrasi kepala model botak bersih + kilau
    if (typeof ctx.beginPath === 'function') {
      ctx.fillStyle = '#d49a6a';
      ctx.beginPath();
      ctx.arc(cw / 2, ch * 0.44, 68, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Kilau plontos di kening atas
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      if (typeof ctx.ellipse === 'function') ctx.ellipse(cw / 2 - 22, ch * 0.44 - 30, 16, 8, -0.5, 0, Math.PI * 2);
      ctx.fill();

      // Mata & senyum ilustrasi
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(cw / 2 - 22, ch * 0.44 + 4, 7, 0, Math.PI * 2);
      ctx.arc(cw / 2 + 22, ch * 0.44 + 4, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cw / 2, ch * 0.44 + 22, 18, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }

    // Label gaya
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(28, ch * 0.72, cw - 56, 46);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText(modelAktif, cw / 2, ch * 0.72 + 24);

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('BERSIH • RAPI • SEGAR', cw / 2, ch * 0.90);
  }, 0, 0, 0.002, [256, 340]);
});
