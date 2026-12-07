// Properti Tongkat Pendaki / Trekking Pole (properti/peralatan/tongkat_pendaki.js)
tambahProperti('tongkatPendaki', (g, opsi, { tabung, kerucut, cincin }) => {
  const batang = opsi.warna ?? 0x94a3b8;
  const aksen = opsi.aksen ?? 0xea580c;
  const grip = 0x18181b;
  tabung(g, 0.013, 0.011, 0.56, 8, aksen, 0, 0.88, 0);
  tabung(g, 0.011, 0.008, 0.60, 8, batang, 0, 0.34, 0);
  tabung(g, 0.020, 0.018, 0.16, 8, grip, 0, 1.18, 0);
  // Snow/mud basket ring bawah
  const bsk = cincin(g, 0.042, 0.008, 6, 12, grip, 0, 0.12, 0);
  bsk.rotation.x = Math.PI / 2;
  const ujung = kerucut(g, 0.009, 0.06, 6, 0x334155, 0, 0.03, 0);
  ujung.rotation.x = Math.PI;
}, { tipe: 'peralatan' });

