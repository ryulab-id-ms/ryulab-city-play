// Properti Fasilitas Hidran Air Pemadam Kebakaran ('hidranAir')
// Pilar hidran merah bertekanan tinggi lengkap tutup kubah, dua katup sambungan selang samping, & tuas atas.
tambahProperti('hidranAir', (g, opsi, { kotak, tabung, bola }) => {
  const merah = opsi.warna || 0xdc2626;
  const merahTua = 0x991b1b;
  const perak = 0xd8dee4;
  const abu = 0x475569;

  // Pondasi beton & flensa baut bawah
  tabung(g, 0.28, 0.32, 0.10, 12, abu, 0, 0.05, 0);
  tabung(g, 0.22, 0.24, 0.08, 12, merahTua, 0, 0.14, 0);
  // Badan silinder hidran utama
  tabung(g, 0.15, 0.17, 0.74, 14, merah, 0, 0.54, 0);
  tabung(g, 0.19, 0.19, 0.07, 14, merahTua, 0, 0.88, 0);
  // Kubah atas & mur pengoperasian
  bola(g, 0.16, 12, 10, merah, 0, 0.94, 0);
  tabung(g, 0.045, 0.045, 0.12, 6, perak, 0, 1.10, 0);
  // Dua katup nozzle selang samping kiri-kanan + tutup rantai depan
  for (const sx of [-1, 1]) {
    tabung(g, 0.065, 0.065, 0.16, 10, perak, sx * 0.19, 0.68, 0).rotation.z = Math.PI / 2;
    tabung(g, 0.075, 0.075, 0.05, 6, merahTua, sx * 0.27, 0.68, 0).rotation.z = Math.PI / 2;
  }
  tabung(g, 0.08, 0.08, 0.14, 10, perak, 0, 0.64, 0.17).rotation.x = Math.PI / 2;
  kotak(g, 0.06, 0.06, 0.05, merahTua, 0, 0.64, 0.25);
}, { tipe: 'fasilitas' });

