// Properti Keranjang Anyaman Punggung Pemetik Teh (properti/peralatan/keranjang_teh.js)
tambahProperti('keranjangTeh', (g, opsi, { tabung, bola, cincin, kotak }) => {
  const bambu = opsi.warna ?? 0xa97c46;
  const bambuGelap = 0x7c5529;
  const daunTeh = 0x2f9e44;
  tabung(g, 0.26, 0.17, 0.56, 12, bambu, 0, 0.28, 0);
  for (const ry of [0.12, 0.28, 0.44, 0.55]) {
    const r = 0.17 + (ry / 0.56) * 0.095;
    const c = cincin(g, r, 0.014, 6, 14, bambuGelap, 0, ry, 0);
    c.rotation.x = Math.PI / 2;
  }
  // Tumpukan pucuk daun teh hijau segar di bagian atas keranjang
  bola(g, 0.23, 10, 8, daunTeh, 0, 0.55, 0).scale.set(1.0, 0.45, 1.0);
  bola(g, 0.12, 8, 6, 0x52b755, -0.09, 0.61, 0.05).scale.set(1.0, 0.55, 1.0);
  bola(g, 0.11, 8, 6, 0x40a848, 0.09, 0.60, -0.04).scale.set(1.0, 0.55, 1.0);
  // Tali gendong bahu
  for (const sx of [-0.14, 0.14]) {
    kotak(g, 0.036, 0.44, 0.022, 0x5c3a21, sx, 0.30, 0.22);
  }
}, { tipe: 'peralatan' });

