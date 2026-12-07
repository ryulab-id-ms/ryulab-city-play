// Properti Mesin X-Ray Keamanan Bagasi Bandara (properti/fasilitas/xray_bagasi.js)
tambahProperti('xrayBagasi', (g, opsi, { kotak }) => {
  const bodi = 0xe2e8f0;
  const navy = 0x1e3a5f;
  const sabuk = 0x18181b;
  // Meja konveyor masuk-keluar
  kotak(g, 3.1, 0.68, 0.96, 0x64748b, 0, 0.34, 0);
  kotak(g, 3.16, 0.05, 0.84, sabuk, 0, 0.70, 0);
  // Terowongan pemindai X-Ray di tengah
  kotak(g, 1.45, 0.95, 1.08, bodi, 0, 1.20, 0);
  kotak(g, 1.50, 0.18, 1.12, navy, 0, 1.62, 0);
  for (const sx of [-0.73, 0.73]) {
    kotak(g, 0.04, 0.72, 0.78, 0x0f172a, sx, 1.08, 0); // tirai timbal hitam
  }
  kotak(g, 0.12, 0.12, 0.12, 0x22c55e, 0.58, 1.76, 0.40, { emissive: 0x15803d });
  // Koper biru sedang masuk pemindai
  kotak(g, 0.56, 0.38, 0.40, 0x2563eb, -1.10, 0.92, 0);
  // Monitor petugas X-Ray
  kotak(g, 0.60, 0.42, 0.06, 0x0f172a, 0, 2.02, 0.32);
  kotak(g, 0.54, 0.34, 0.015, 0x38bdf8, 0, 2.02, 0.36, { emissive: 0x0284c7 });
}, { tipe: 'elektronik' });

