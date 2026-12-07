// Properti Kerucut Parkir & Perimeter Darurat (properti/fasilitas/kerucut_parkir.js)
tambahProperti('kerucutParkir', (g, opsi, { kotak, kerucut, tabung }) => {
  const oranye = opsi.warna ?? 0xf97316;
  kotak(g, 0.40, 0.05, 0.40, 0x18181b, 0, 0.025, 0);
  kerucut(g, 0.16, 0.62, 10, oranye, 0, 0.35, 0);
  tabung(g, 0.085, 0.115, 0.11, 10, 0xf8fafc, 0, 0.37, 0);
  tabung(g, 0.052, 0.072, 0.07, 10, 0xf8fafc, 0, 0.50, 0);
}, { tipe: 'fasilitas' });

