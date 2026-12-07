// Properti kemasan wafer/biskuit (flow-pack panjang): bodi foil berkontur, segel lipatan atas-bawah, dan label wafer berlapis
tambahProperti('wafer', (g, opsi, { THREE, benda, kotak, kanvas }) => {
  const warna = opsi.warna || 0x2f6fb3;
  const aksen = opsi.aksen || 0xe8a91f;
  const isi = opsi.isi || 0x6f4325;
  const judul = opsi.nama || 'WAFER';

  const w = 0.115;
  const h = 0.255;
  const d = 0.046;
  const hexWarna = '#' + (typeof warna === 'number' ? warna.toString(16).padStart(6, '0') : '2f6fb3');
  const hexAksen = '#' + (typeof aksen === 'number' ? aksen.toString(16).padStart(6, '0') : 'e8a91f');
  const hexIsi = '#' + (typeof isi === 'number' ? isi.toString(16).padStart(6, '0') : '6f4325');

  // Bodi utama bungkus wafer dengan tepi menggelembung tipis
  kotak(g, w, h, d, warna, 0, h * 0.5 + 0.015, 0);
  for (const s of [-1, 1]) {
    kotak(g, w * 0.94, h * 0.88, 0.008, warna, 0, h * 0.5 + 0.015, s * (d * 0.52));
  }

  // Segel gerigi atas & bawah tipis
  for (const sy of [0.010, h + 0.020]) {
    kotak(g, w * 1.04, 0.016, 0.007, aksen, 0, sy, 0);
    for (let rx = -0.048; rx <= 0.048; rx += 0.016) {
      kotak(g, 0.004, 0.018, 0.009, 0xeaeff3, rx, sy, 0);
    }
  }

  // Lipatan segel vertikal belakang rata
  kotak(g, 0.010, h * 0.88, 0.005, aksen, 0, h * 0.5 + 0.015, -(d * 0.5 + 0.004));

  // Label kanvas depan: nama merek & ilustrasi potongan wafer berlapis krim
  kanvas(g, w * 0.88, h * 0.80, hexWarna, (ctx, cw, ch) => {
    ctx.fillStyle = hexAksen;
    ctx.fillRect(0, 18, cw, 58);
    ctx.fillStyle = '#1b262c';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(judul.slice(0, 7), cw / 2, 47);

    // Ilustrasi 5 lapis wafer renyah
    const wx = cw * 0.18, ww = cw * 0.64;
    for (let l = 0; l < 5; l++) {
      ctx.fillStyle = l % 2 === 0 ? '#e3b86d' : hexIsi;
      ctx.fillRect(wx, 94 + l * 14, ww, 11);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('KRISPI 60g', cw / 2, ch - 22);
  }, 0, h * 0.5 + 0.015, d * 0.5 + 0.006, [192, 224]);
});

