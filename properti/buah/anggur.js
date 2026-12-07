// Properti tandan buah anggur realistis: rangkaian butiran anggur kerucut rapat, tangkai ranting, sulur, & daun anggur menjari 5
tambahProperti('anggur', (g, opsi, { bola, tabung, cincin, daun }) => {
  const warna = opsi.warna || 0x6b2c6f;
  const rButir = 0.029;

  // Susun butiran bertingkat membentuk kerucut tandan anggur alami
  const susunan = [
    { y: 0.195, rad: 0.055, jumlah: 6 },
    { y: 0.158, rad: 0.046, jumlah: 6 },
    { y: 0.122, rad: 0.036, jumlah: 5 },
    { y: 0.088, rad: 0.024, jumlah: 4 },
    { y: 0.056, rad: 0.010, jumlah: 2 },
    { y: 0.032, rad: 0.0, jumlah: 1 }
  ];
  susunan.forEach((lapis, idx) => {
    for (let k = 0; k < lapis.jumlah; k++) {
      const a = (k / Math.max(1, lapis.jumlah)) * Math.PI * 2 + idx * 0.45;
      const bx = Math.cos(a) * lapis.rad;
      const bz = Math.sin(a) * lapis.rad;
      const wVariasi = (k + idx) % 3 === 0 ? 0x57225b : warna;
      bola(g, rButir, 8, 7, wVariasi, bx, lapis.y, bz);
    }
  });

  // Tangkai utama, sulur melingkar halus, & daun anggur menjari 5 dari daun.js
  tabung(g, 0.008, 0.012, 0.088, 8, 0x5e4228, 0, 0.252, 0);
  const sulur = cincin(g, 0.015, 0.003, 6, 12, 0x5f8f3e, -0.016, 0.258, 0.004, Math.PI * 1.45);
  sulur.rotation.set(0.35, 0.4, 0.6);

  daun(g, {
    jenis: 'anggur',
    panjang: 0.102,
    lebar: 0.102,
    warna: 0x438f3d,
    tulang: 0x79c964,
    x: 0.005,
    y: 0.246,
    z: 0.002,
    rx: 0.28,
    ry: 0.18,
    rz: 0.18
  });
});
