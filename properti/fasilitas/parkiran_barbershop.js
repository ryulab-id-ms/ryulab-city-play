// Properti Area Parkir Mobil & Motor khusus Barbershop:
// 2 slot parkir motor beratap kanopi di sisi kiri, jalur masuk tengah bebas hambatan menuju pintu kaca,
// serta 2 slot parkir mobil & rambu di sisi kanan agar kendaraan pelanggan rapi tertata.

tambahProperti('parkiranBarbershop', (g, opsi, { THREE, kotak, tabung }) => {
  const aspal = 0x3b424c;
  const garis = 0xf1f5f9;
  const kanstin = 0xcfd4da;

  // 1. Pelat aspal utama (24m x 12.6m), trotoar depan pintu, & kanstin tepi kuning-hitam
  kotak(g, 24.0, 0.07, 12.6, aspal, 0, 0.035, 0);
  kotak(g, 24.0, 0.12, 2.2, kanstin, 0, 0.06, -5.2);
  for (let kx = -11.4; kx <= 11.4; kx += 1.2) {
    const warnaKanstin = Math.round(kx * 2) % 2 === 0 ? 0xf2c14e : 0x20252d;
    kotak(g, 1.15, 0.14, 0.24, warnaKanstin, kx, 0.07, -4.1);
  }

  // 2. Marka 2 slot parkir mobil di sisi kanan (x = +4.8 & +9.0) + wheel stop
  for (const gx of [2.8, 6.9, 11.0]) {
    kotak(g, 0.14, 0.015, 5.2, garis, gx, 0.076, 1.8);
  }
  for (const sx of [4.8, 9.0]) {
    kotak(g, 1.5, 0.08, 0.16, 0x22262d, sx, 0.11, -0.5);
  }

  // 3. Zona parkir motor & kanopi baja biru-gelap di sisi kiri (x = -6.0, z = 1.6)
  kotak(g, 4.6, 0.02, 4.2, 0x455162, -6.0, 0.075, 1.6);
  kotak(g, 4.6, 0.016, 0.12, garis, -6.0, 0.082, 3.65);
  for (const tx of [-8.0, -4.0]) {
    for (const tz of [-0.2, 3.4]) {
      tabung(g, 0.06, 0.06, 2.65, 8, 0x1e293b, tx, 1.38, tz);
    }
  }
  kotak(g, 4.7, 0.08, 4.3, 0x1d4ed8, -6.0, 2.72, 1.6, { opacity: 0.44, depthWrite: false });
  for (const tz of [-0.35, 3.55]) kotak(g, 4.76, 0.11, 0.11, 0x1e293b, -6.0, 2.66, tz);

  // 4. Penempatan kendaraan terparkir (mobil, motor sport, skuter matic), rambu parkir, pot, & lampu
  if (typeof buatProperti === 'function') {
    buatProperti('mobilParkir', THREE, g, { x: 9.0, y: 0.07, z: 2.1, warna: 0x334155, putarY: Math.PI });
    buatProperti('motorParkir', THREE, g, { x: -6.9, y: 0.08, z: 1.6, warna: 0x1d68a8, putarY: Math.PI });
    buatProperti('skuterMatic', THREE, g, { x: -5.0, y: 0.08, z: 1.6, warna: 0xf8fafc, aksen: 0xb91c1c, putarY: Math.PI });

    buatProperti('rambuParkir', THREE, g, { x: -6.0, y: 0.07, z: 5.5, teks: 'MOTOR', sub: 'PARKIR BARBER' });
    buatProperti('rambuParkir', THREE, g, { x: 6.9, y: 0.07, z: 5.5, teks: 'PARKIR', sub: 'MOBIL BARBER' });

    buatProperti('potTanaman', THREE, g, { x: -3.2, y: 0.12, z: -5.2 });
    buatProperti('potTanaman', THREE, g, { x: 3.2, y: 0.12, z: -5.2 });

    buatProperti('tiangLampu', THREE, g, { x: -10.8, y: 0.12, z: -5.0, duaLengan: false, tinggi: 4.8 });
    buatProperti('tiangLampu', THREE, g, { x: 10.8, y: 0.12, z: -5.0, duaLengan: false, tinggi: 4.8 });
  }
});
