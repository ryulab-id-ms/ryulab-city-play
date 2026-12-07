// Properti Stik Lampu LED Pengatur Parkir (properti/peralatan/stik_parkir.js)
tambahProperti('stikParkir', (g, opsi, { tabung, bola }) => {
  tabung(g, 0.022, 0.025, 0.16, 8, 0x18181b, 0, 0.08, 0);
  tabung(g, 0.026, 0.026, 0.02, 8, 0xcbd5e1, 0, 0.165, 0);
  tabung(g, 0.022, 0.022, 0.30, 10, 0xef4444, 0, 0.32, 0, { emissive: 0xdc2626 });
  tabung(g, 0.023, 0.023, 0.04, 10, 0xf8fafc, 0, 0.25, 0, { emissive: 0x94a3b8 });
  tabung(g, 0.023, 0.023, 0.04, 10, 0xf8fafc, 0, 0.37, 0, { emissive: 0x94a3b8 });
  bola(g, 0.024, 8, 6, 0xfef08a, 0, 0.475, 0, { emissive: 0xfacc15 });
}, { tipe: 'peralatan' });

