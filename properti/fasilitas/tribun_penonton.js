// Properti Tribun Penonton Beratap Lapangan Olahraga (properti/fasilitas/tribun_penonton.js)
tambahProperti('tribunPenonton', (g, opsi, { kotak, tabung }) => {
  const w = opsi.w ?? 16.0;
  const beton = 0x94a3b8;
  const kursiA = 0x1d4ed8;
  const kursiB = 0xfacc15;
  const besi = 0x1e293b;
  const atap = 0x0f2544;
  // 3 trap undakan beton & deretan bangku penonton
  for (let i = 0; i < 3; i++) {
    const ty = 0.45 + i * 0.58;
    const tz = 1.15 - i * 1.05;
    kotak(g, w, 0.45 + i * 0.58, 1.02, beton, 0, ty / 2, tz);
    kotak(g, w - 0.5, 0.12, 0.46, i % 2 === 0 ? kursiA : kursiB, 0, ty + 0.08, tz + 0.12);
  }
  // Pagar pengaman belakang & samping
  kotak(g, w, 1.1, 0.14, 0x64748b, 0, 2.25, -1.52);
  for (const sx of [-w / 2 + 0.10, w / 2 - 0.10]) {
    kotak(g, 0.14, 1.6, 3.2, 0x64748b, sx, 1.45, 0.05);
  }
  // 4 tiang baja & kanopi atap miring
  for (const tx of [-w / 2 + 0.4, -w / 6, w / 6, w / 2 - 0.4]) {
    tabung(g, 0.11, 0.11, 4.4, 8, besi, tx, 2.35, -1.42);
  }
  const roof = kotak(g, w + 0.8, 0.16, 4.4, atap, 0, 4.55, 0.15);
  roof.rotation.x = -0.14;
  kotak(g, w + 0.84, 0.22, 0.12, 0xdc2626, 0, 4.86, 2.32); // lis depan merah
}, { tipe: 'fasilitas' });

