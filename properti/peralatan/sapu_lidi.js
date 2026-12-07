// Properti Sapu Lidi Penjaga Makam / Halaman (properti/peralatan/sapu_lidi.js)
tambahProperti('sapuLidi', (g, opsi, { tabung, kerucut, cincin }) => {
  const gagang = opsi.warnaGagang ?? 0x92653b;
  const lidi = opsi.warna ?? 0xb88940;
  tabung(g, 0.018, 0.020, 1.02, 8, gagang, 0, 0.85, 0);
  kerucut(g, 0.13, 0.42, 10, lidi, 0, 0.21, 0);
  const ikat = cincin(g, 0.045, 0.012, 6, 10, 0x18181b, 0, 0.37, 0);
  ikat.rotation.x = Math.PI / 2;
}, { tipe: 'peralatan' });

