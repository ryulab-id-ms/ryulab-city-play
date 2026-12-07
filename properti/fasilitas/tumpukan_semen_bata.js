// Properti Fasilitas Tumpukan Sak Semen & Batu Bata Merah ('tumpukanSemenBata')
tambahProperti('tumpukanSemenBata', (g, opsi, { kotak }) => {
  const palet = 0x85532c;
  const semen = 0xb8b2a6;
  const stripSemen = 0x1e3a8a;
  const bata = 0xb44c2d;
  const bataGelap = 0x923b20;

  // Palet kayu kiri: tumpukan sak semen Portland (3 tingkat)
  kotak(g, 1.38, 0.10, 1.05, palet, -0.82, 0.05, 0);
  for (let row = 0; row < 3; row++) {
    const ry = 0.18 + row * 0.15;
    for (const dx of [-0.32, 0.32]) {
      kotak(g, 0.56, 0.13, 0.84, semen, -0.82 + dx, ry, (row % 2) * 0.03);
      kotak(g, 0.58, 0.04, 0.34, stripSemen, -0.82 + dx, ry, (row % 2) * 0.03);
    }
  }

  // Palet kayu kanan: tumpukan batu bata merah rapi
  kotak(g, 1.24, 0.10, 1.05, palet, 0.82, 0.05, 0);
  for (let row = 0; row < 4; row++) {
    const ry = 0.16 + row * 0.12;
    for (let cx = -0.36; cx <= 0.38; cx += 0.36) {
      kotak(g, 0.32, 0.10, 0.86, (row + Math.round(cx * 3)) % 2 === 0 ? bata : bataGelap, 0.82 + cx, ry, 0);
    }
  }
}, { tipe: 'fasilitas' });
