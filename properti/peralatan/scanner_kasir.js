// Properti Barcode Scanner Genggam Kasir (properti/peralatan/scanner_kasir.js)
tambahProperti('scannerKasir', (g, opsi, { kotak, tabung }) => {
  const bodi = opsi.warna ?? 0x1e293b;
  tabung(g, 0.024, 0.028, 0.15, 8, bodi, 0, 0.075, 0);
  const kepala = kotak(g, 0.075, 0.068, 0.12, bodi, 0, 0.165, 0.035);
  kepala.rotation.x = 0.22;
  kotak(g, 0.058, 0.032, 0.008, 0xef4444, 0, 0.158, 0.095, { emissive: 0x991b1b }); // kaca laser merah
  kotak(g, 0.022, 0.032, 0.016, 0xfacc15, 0, 0.115, 0.026); // tombol pemicu scan
}, { tipe: 'peralatan' });

