// Properti Kain Penutup Keranda Hijau Tua Berlis Emas & Kaligrafi Duka
tambahProperti('kainKerandaHijau', (g, opsi, { kotak, tabung, kanvas }) => {
  const hijau = 0x14532d;
  const hijauTengah = 0x166534;
  const emas = 0xeab308;
  // Lengkungan atas kain beludru hijau menutupi busur keranda
  const atas = tabung(g, 0.45, 0.45, 2.08, 12, hijauTengah, 0, 0.14, 0);
  if (atas.rotation) atas.rotation.x = Math.PI / 2;
  if (atas.scale) atas.scale.set(1.0, 1.0, 0.96);
  // Tirai samping kiri-kanan & depan-belakang menjuntai rapi + rumbai emas
  for (const sx of [-0.45, 0.45]) {
    kotak(g, 0.04, 0.36, 2.10, hijau, sx, 0.02, 0);
    kotak(g, 0.05, 0.055, 2.12, emas, sx, -0.15, 0);
    const pl = kanvas(g, 1.65, 0.24, '#14532d', (ctx, cw, ch) => {
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, 0, cw, 5);
      ctx.fillRect(0, ch - 5, cw, 5);
      ctx.font = 'bold 20px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('INNA LILLAHI WA INNA ILAIHI RAJIUN', cw / 2, ch / 2);
    }, sx + (sx > 0 ? 0.03 : -0.03), 0.10, 0, [380, 56]);
    if (pl.rotation) pl.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
  }
  for (const sz of [-1.04, 1.04]) {
    kotak(g, 0.90, 0.56, 0.04, hijau, 0, 0.14, sz);
    kotak(g, 0.92, 0.055, 0.05, emas, 0, -0.14, sz);
  }
  // Lis emas puncak memanjang
  kotak(g, 0.10, 0.03, 2.10, emas, 0, 0.57, 0);
}, { tipe: 'fasilitas' });

