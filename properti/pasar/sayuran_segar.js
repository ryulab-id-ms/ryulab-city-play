// Properti pasar: peti/keranjang sayur segar (sawi hijau, kol, wortel, tomat, & cabai)
tambahProperti('sayuranSegar', (g, opsi, { THREE, kotak, tabung, bola, daun }) => {
  const kayuPeti = 0xa97647;
  const alasKraft = 0xeddcb8;
  const hijauSawi = 0x3b8f42;
  const hijauKol = 0x76b852;
  const oranyeWortel = 0xed7324;
  const merahTomat = 0xd63229;

  // 1. Peti kayu pasar bersekat
  kotak(g, 1.32, 0.035, 0.84, kayuPeti, 0, 0.018, 0);
  kotak(g, 1.24, 0.012, 0.76, alasKraft, 0, 0.04, 0);
  for (const sx of [-1, 1]) kotak(g, 0.04, 0.16, 0.84, kayuPeti, sx * 0.64, 0.08, 0);
  for (const sz of [-1, 1]) kotak(g, 1.32, 0.16, 0.04, kayuPeti, 0, 0.08, sz * 0.40);
  kotak(g, 0.035, 0.14, 0.76, kayuPeti, -0.20, 0.08, 0);
  kotak(g, 0.035, 0.14, 0.76, kayuPeti, 0.22, 0.08, 0);

  // 2. Sekat Kiri: Kubis & ikatan sawi hijau dengan helai daun organik (daun.js)
  for (const [kx, kz, rK] of [[-0.44, -0.18, 0.115], [-0.40, 0.15, 0.105]]) {
    bola(g, rK, 12, 10, hijauKol, kx, 0.135, kz);
    for (let s = 0; s < 3; s++) {
      const ang = s * 2.1;
      daun(g, {
        jenis: 'oval', panjang: 0.15, lebar: 0.11, warna: hijauSawi, tulang: 0x9ce072,
        x: kx + Math.cos(ang) * 0.04, y: 0.175, z: kz + Math.sin(ang) * 0.04,
        rx: 0.55, ry: ang, rz: 0.22
      });
    }
  }

  // 3. Sekat Tengah: Deretan wortel oranye berkuncup hijau
  for (let w = 0; w < 6; w++) {
    const wx = -0.12 + (w % 3) * 0.11;
    const wz = -0.16 + Math.floor(w / 3) * 0.28;
    const br = tabung(g, 0.014, 0.042, 0.21, 8, oranyeWortel, wx, 0.086, wz);
    br.rotation.x = Math.PI * 0.44;
    br.rotation.z = (w % 2 ? 0.2 : -0.18);
    daun(g, {
      jenis: 'runcing', panjang: 0.09, lebar: 0.04, warna: 0x2f7d32, tulang: 0x6ac45e,
      x: wx, y: 0.115, z: wz - 0.10, rx: -0.5, ry: 0, rz: 0.1
    });
  }

  // 4. Sekat Kanan: Tumpukan tomat merah & cabai merah
  for (let t = 0; t < 6; t++) {
    const tx = 0.34 + (t % 3) * 0.12;
    const tz = -0.16 + Math.floor(t / 3) * 0.22;
    const tm = bola(g, 0.058, 10, 8, merahTomat, tx, 0.102, tz);
    tm.scale.set(1.05, 0.84, 1.05);
    tabung(g, 0.010, 0.006, 0.025, 6, 0x2f7d32, tx, 0.152, tz);
  }
  for (let c = 0; c < 5; c++) {
    const cb = tabung(g, 0.008, 0.018, 0.12, 6, 0xb91c1c, 0.36 + (c % 3) * 0.10, 0.082, 0.22 + (c > 2 ? 0.06 : 0));
    cb.rotation.z = Math.PI / 2 - 0.15;
    cb.rotation.y = c * 0.5;
  }
}, { tipe: 'pasar' });

