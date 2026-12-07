// Properti Radio Komunikasi HT / Walkie-Talkie (properti/peralatan/radio_ht.js)
tambahProperti('radioHt', (g, opsi, { kotak, tabung }) => {
  const bodi = opsi.warna ?? 0x18181b;
  const layar = 0x86efac;
  kotak(g, 0.082, 0.19, 0.048, bodi, 0, 0.095, 0);
  kotak(g, 0.062, 0.042, 0.008, layar, 0, 0.14, 0.024, { emissive: 0x14532d });
  kotak(g, 0.062, 0.065, 0.008, 0x334155, 0, 0.072, 0.024); // grill speaker & tombol
  kotak(g, 0.012, 0.045, 0.022, 0xdc2626, -0.044, 0.13, 0); // tombol PTT merah
  tabung(g, 0.007, 0.011, 0.18, 6, bodi, 0.026, 0.275, 0);  // antena
  tabung(g, 0.012, 0.012, 0.028, 6, 0x64748b, -0.018, 0.20, 0); // knob volume
}, { tipe: 'peralatan' });

