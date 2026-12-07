// Properti Sajadah ('sajadah'): alas kain shalat bermotif kubah mihrab & rumbai emas
tambahProperti('sajadah', (g, opsi, { kotak }) => {
  const dasar = opsi.warna || 0x14532d;
  const bingkai = opsi.warnaBingkai || 0xd9a62e;
  const kubah = opsi.warnaKubah || 0x0f766e;
  const rumbai = 0xfef3c7;

  // Badan alas kain sajadah (ukuran standar ~0.78m x 1.28m, menghadap -Z sebagai arah kiblat)
  kotak(g, 0.78, 0.018, 1.28, dasar, 0, 0.009, 0);
  // Bingkai garis emas keliling
  kotak(g, 0.70, 0.020, 0.04, bingkai, 0, 0.010, -0.58);
  kotak(g, 0.70, 0.020, 0.04, bingkai, 0, 0.010, 0.58);
  kotak(g, 0.04, 0.020, 1.18, bingkai, -0.34, 0.010, 0);
  kotak(g, 0.04, 0.020, 1.18, bingkai, 0.34, 0.010, 0);

  // Motif lengkung mihrab / kubah di bagian depan sajadah (ujung sujud -Z)
  kotak(g, 0.44, 0.021, 0.56, kubah, 0, 0.0105, -0.14);
  kotak(g, 0.30, 0.022, 0.22, bingkai, 0, 0.011, -0.40);
  kotak(g, 0.14, 0.023, 0.14, rumbai, 0, 0.0115, -0.44);

  // Rumbai-rumbai benang di kedua ujung sajadah (-Z dan +Z)
  for (const sz of [-0.67, 0.67]) {
    for (let i = -3; i <= 3; i++) {
      kotak(g, 0.03, 0.010, 0.07, rumbai, i * 0.10, 0.006, sz);
    }
  }
  g.userData.sajadah = { aktif: true };
}, { tipe: 'fasilitas' });

