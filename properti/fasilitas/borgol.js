// Properti Borgol Polisi ('borgol'): sepasang gelang baja ganda & rantai penyambung untuk memborgol Penjahat.

tambahProperti('borgol', (g, opsi, { kotak, tabung, cincin }) => {
  const baja = opsi.warna || 0xd1d5db;
  const gelap = 0x334155;
  const ukuran = opsi.skala || 1;

  // Dua cincin borgol pergelangan tangan kiri & kanan + engsel kunci + rantai tengah
  for (const sx of [-0.14 * ukuran, 0.14 * ukuran]) {
    cincin(g, 0.075 * ukuran, 0.016 * ukuran, 8, 16, baja, sx, 0.05 * ukuran, 0);
    kotak(g, 0.042 * ukuran, 0.055 * ukuran, 0.032 * ukuran, gelap, sx, 0.125 * ukuran, 0);
  }
  for (let i = -2; i <= 2; i++) {
    const rotR = i % 2 === 0 ? 0 : Math.PI / 2;
    const cn = cincin(g, 0.022 * ukuran, 0.008 * ukuran, 6, 10, baja, i * 0.028 * ukuran, 0.13 * ukuran, 0);
    if (cn.rotation) cn.rotation.x = rotR;
  }
  tabung(g, 0.012 * ukuran, 0.012 * ukuran, 0.035 * ukuran, 8, gelap, -0.08 * ukuran, 0.13 * ukuran, 0).rotation.z = Math.PI / 2;
  tabung(g, 0.012 * ukuran, 0.012 * ukuran, 0.035 * ukuran, 8, gelap, 0.08 * ukuran, 0.13 * ukuran, 0).rotation.z = Math.PI / 2;
});

