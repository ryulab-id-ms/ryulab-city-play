// Properti cokelat batangan realistis: bungkus kertas bermerek, kerah foil emas, dan blok kotak cokelat timbul
tambahProperti('cokelat', (g, opsi, { kotak, kanvas }) => {
  const warna = opsi.warna || 0x7b3fe4;
  const foil = opsi.foil || 0xe8b931;
  const cokelatGelap = opsi.cokelat || 0x4b2814;
  const cokelatCerah = 0x5c331b;
  const judul = opsi.nama || 'COKELAT';

  const w = 0.132;
  const d = 0.024;

  // Batang dasar cokelat + kotak-kotak cokelat timbul di bagian atas yang terbuka
  kotak(g, w * 0.92, 0.215, d * 0.75, cokelatGelap, 0, 0.125, 0);
  for (let baris = 0; baris < 3; baris++) {
    for (let kol = 0; kol < 3; kol++) {
      const kx = (kol - 1) * 0.038;
      const ky = 0.172 + baris * 0.028;
      kotak(g, 0.032, 0.022, d * 1.05, cokelatCerah, kx, ky, 0);
      kotak(g, 0.026, 0.016, d * 1.15, cokelatGelap, kx, ky, 0);
    }
  }

  // Kerah foil metalik emas sobekan di tengah
  kotak(g, w * 0.96, 0.044, d * 1.12, foil, 0, 0.142, 0);

  // Selongsong bungkus kertas bagian bawah + label grafis depan
  kotak(g, w, 0.145, d * 1.24, warna, 0, 0.075, 0);
  kotak(g, w * 1.01, 0.014, d * 1.26, foil, 0, 0.144, 0);
  const hexWarna = '#' + (typeof warna === 'number' ? warna.toString(16).padStart(6, '0') : '7b3fe4');
  const hexFoil = '#' + (typeof foil === 'number' ? foil.toString(16).padStart(6, '0') : 'e8b931');
  kanvas(g, w * 0.88, 0.122, hexWarna, (ctx, cw, ch) => {
    ctx.fillStyle = hexFoil;
    ctx.fillRect(0, 18, cw, 44);
    ctx.fillStyle = '#2b160a';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(judul.slice(0, 8), cw / 2, 40);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('MILK 85g', cw / 2, ch - 24);
  }, 0, 0.075, d * 0.635, [192, 160]);
});

