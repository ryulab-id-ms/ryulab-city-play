// Properti Palu Karet / Cungkil Tambal Ban (properti/peralatan/palu_tambal.js)
tambahProperti('paluTambal', (g, opsi, { kotak, tabung }) => {
  const kayu = opsi.warnaGagang ?? 0x8a5a37;
  const kepala = opsi.warna ?? 0x1e293b;
  tabung(g, 0.020, 0.024, 0.34, 8, kayu, 0, 0.17, 0);
  const k = tabung(g, 0.048, 0.048, 0.14, 10, kepala, 0, 0.34, 0);
  k.rotation.z = Math.PI / 2;
  kotak(g, 0.055, 0.055, 0.055, 0x94a3b8, 0, 0.34, 0);
}, { tipe: 'peralatan' });

