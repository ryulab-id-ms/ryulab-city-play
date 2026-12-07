// Properti Alam Daun Teratai & Bunga Teratai ('daunTeratai')
// Hamparan daun teratai hijau lebar mengapung di permukaan Danau lengkap dengan bunga teratai merah muda / putih mekar.
tambahProperti('daunTeratai', (g, opsi, { tabung, bola, kerucut }) => {
  const skala = opsi.skala || 1.0;
  const warnaBunga = opsi.warnaBunga || 0xf472b6;
  const daunTua = 0x1f7a3d;
  const daunMuda = 0x35964f;
  const benangSari = 0xfacc15;

  // 4 helai daun teratai lebar mengapung datar di permukaan air
  const posisiDaun = [
    { x: 0, z: 0, r: 0.44, warna: daunTua },
    { x: 0.62, z: 0.24, r: 0.36, warna: daunMuda },
    { x: -0.54, z: 0.32, r: 0.38, warna: daunMuda },
    { x: -0.18, z: -0.58, r: 0.32, warna: daunTua }
  ];
  for (const d of posisiDaun) {
    tabung(g, d.r * skala, d.r * skala, 0.022 * skala, 12, d.warna, d.x * skala, 0.015 * skala, d.z * skala);
    // Tulang daun tipis di permukaan atas
    tabung(g, d.r * 0.82 * skala, d.r * 0.82 * skala, 0.026 * skala, 8, 0x2a8a47, d.x * skala, 0.017 * skala, d.z * skala);
  }

  // Bunga teratai mekar berlapis kelopak di atas daun utama & satu kuncup di daun samping
  const pasangBunga = (bx, bz, sB) => {
    for (let p = 0; p < 7; p++) {
      const a = (p / 7) * Math.PI * 2;
      const kelopakLuar = kerucut(g, 0.065 * sB, 0.18 * sB, 5, warnaBunga,
        bx + Math.cos(a) * 0.11 * sB, 0.08 * sB, bz + Math.sin(a) * 0.11 * sB);
      kelopakLuar.rotation.z = -Math.cos(a) * 0.72;
      kelopakLuar.rotation.x = Math.sin(a) * 0.72;
    }
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 + 0.35;
      const kelopakDalam = kerucut(g, 0.052 * sB, 0.15 * sB, 5, 0xfdf2f8,
        bx + Math.cos(a) * 0.065 * sB, 0.11 * sB, bz + Math.sin(a) * 0.065 * sB);
      kelopakDalam.rotation.z = -Math.cos(a) * 0.42;
      kelopakDalam.rotation.x = Math.sin(a) * 0.42;
    }
    bola(g, 0.055 * sB, 8, 6, benangSari, bx, 0.095 * sB, bz);
  };

  pasangBunga(0.02 * skala, 0.02 * skala, skala);
  pasangBunga(-0.50 * skala, 0.30 * skala, skala * 0.68);
}, { tipe: 'alam' });

