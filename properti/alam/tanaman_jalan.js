// Properti alam jalan: Tanaman hias penghias trotoar & median jalan (pot beton + semak pangkas rapi)
tambahProperti('tanamanJalan', (g, opsi, { kotak, tabung, bola, kerucut, daun }) => {
  const panjang = opsi.panjang || 1.6;
  const potWarna = 0x7c838a;
  const tanahWarna = 0x4b3621;

  // Bak beton penghias jalan & media tanah
  kotak(g, panjang, 0.36, 0.62, potWarna, 0, 0.18, 0);
  kotak(g, panjang - 0.14, 0.08, 0.48, tanahWarna, 0, 0.34, 0);

  // Semak hijau berundak sepanjang pot
  const jumlah = Math.max(3, Math.round(panjang / 0.45));
  const warnaSemak = [0x2f7d32, 0x3b8f42, 0x4caf50, 0x2a6f2e];
  for (let i = 0; i < jumlah; i++) {
    const px = -panjang * 0.36 + (jumlah > 1 ? i * ((panjang * 0.72) / (jumlah - 1)) : 0);
    const r = 0.22 + (i % 2) * 0.04;
    bola(g, r, 9, 7, warnaSemak[i % warnaSemak.length], px, 0.50, (i % 2 ? 0.03 : -0.03));
    bola(g, r * 0.75, 8, 6, 0x66bb6a, px + 0.05, 0.62, 0);
  }
  // Aksen daun pucuk merah / pucuk kuning
  for (let i = 0; i < 4; i++) {
    const px = -panjang * 0.32 + i * (panjang * 0.21);
    kerucut(g, 0.09, 0.22, 6, i % 2 === 0 ? 0xd97706 : 0xef4444, px, 0.72, 0.02);
    daun(g, { panjang: 0.08, lebar: 0.045, warna: 0x4caf50, x: px, y: 0.60, z: 0.18, ry: i * 0.8 });
  }
  tabung(g, 0.025, 0.03, 0.18, 6, 0x5c4033, 0, 0.44, 0);
}, { tipe: 'alam' });

