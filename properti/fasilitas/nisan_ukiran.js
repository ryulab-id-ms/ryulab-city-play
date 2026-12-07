// Properti Nisan Ukiran Nama Almarhum (diukir Tukang Ukir Nisan & ditancapkan di makam baru)
tambahProperti('nisanUkiran', (g, opsi, { kotak, kanvas }) => {
  const nama = String(opsi.nama || 'ALM. WARGA').slice(0, 18);
  const batu = 0x3b2618; // kayu jati ukir / batu tua elegan
  const lis = 0xd9a62e;
  // Dua patok nisan (kepala & kaki) jika opsi.lengkap, atau satu papan nisan kepala utama
  kotak(g, 0.56, 0.14, 0.24, 0x57534e, 0, 0.07, 0); // umpak
  kotak(g, 0.44, 0.78, 0.10, batu, 0, 0.50, 0);
  kotak(g, 0.34, 0.16, 0.10, batu, 0, 0.94, 0);     // mahkota lengkung/berundak atas
  kotak(g, 0.46, 0.04, 0.12, lis, 0, 0.87, 0);
  kanvas(g, 0.38, 0.54, '#292018', (ctx, cw, ch) => {
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#eab308';
    ctx.strokeRect(8, 8, cw - 16, ch - 16);
    ctx.font = 'bold 20px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ALM.', cw / 2, ch * 0.24);
    ctx.fillStyle = '#fef9c3';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(nama, cw / 2, ch * 0.52);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '16px sans-serif';
    ctx.fillText('WAFAT', cw / 2, ch * 0.78);
  }, 0, 0.50, 0.06, [180, 240]);

  if (opsi.denganKaki !== false) {
    kotak(g, 0.28, 0.52, 0.09, batu, 0, 0.32, 1.48);
    kotak(g, 0.20, 0.10, 0.09, batu, 0, 0.61, 1.48);
  }
}, { tipe: 'fasilitas' });

