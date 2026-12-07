// Properti pasar: tumpukan kelapa muda hijau, kelapa tua sabut cokelat, & belahan daging kelapa putih
tambahProperti('kelapaSegar', (g, opsi, { THREE, kotak, tabung, bola }) => {
  const kayuRak = 0x8b5a34;
  const kelapaMuda = 0x4d943a;
  const kelapaTua = 0x6e4726;
  const batokCokelat = 0x4a2e16;
  const dagingPutih = 0xfafaf9;

  // 1. Alas keranjang kayu miring rendah agar tumpukan kelapa stabil
  kotak(g, 1.32, 0.04, 0.84, kayuRak, 0, 0.02, 0);
  for (const sx of [-1, 1]) kotak(g, 0.045, 0.14, 0.84, kayuRak, sx * 0.64, 0.07, 0);
  for (const sz of [-1, 1]) kotak(g, 1.32, 0.14, 0.045, kayuRak, 0, 0.07, sz * 0.40);

  // 2. Fungsi pembuat sebutir kelapa hijau muda berkuncup kupas
  const buatKelapaMuda = (kx, ky, kz, skala = 1.0) => {
    const klp = new THREE.Group();
    klp.position.set(kx, ky, kz);
    klp.scale.setScalar(skala);
    g.add(klp);
    const buah = bola(klp, 0.145, 14, 12, kelapaMuda, 0, 0.14, 0);
    buah.scale.set(1, 1.08, 1);
    tabung(klp, 0.052, 0.078, 0.045, 10, 0xf3e5ab, 0, 0.28, 0); // puncak terpangkas untuk sedotan/serat
    kotak(klp, 0.014, 0.16, 0.014, 0xd9463e, 0.02, 0.34, 0.01).rotation.z = -0.25;
  };

  // Deretan kelapa muda di sisi kiri
  buatKelapaMuda(-0.42, 0.03, -0.16, 0.96);
  buatKelapaMuda(-0.14, 0.03, -0.16, 0.94);
  buatKelapaMuda(-0.40, 0.03, 0.16, 0.98);
  buatKelapaMuda(-0.12, 0.03, 0.16, 0.92);
  buatKelapaMuda(-0.27, 0.25, 0.0, 0.90);

  // 3. Kelapa tua sabut cokelat & dua belahan kelapa putih di sisi kanan
  for (const [kx, ky, kz] of [[0.24, 0.155, -0.16], [0.46, 0.155, -0.12], [0.34, 0.33, -0.13]]) {
    const tua = bola(g, 0.125, 12, 10, kelapaTua, kx, ky, kz);
    tua.scale.set(1.06, 0.95, 1.0);
  }
  for (const bx of [0.22, 0.46]) {
    const mangkok = bola(g, 0.105, 12, 10, batokCokelat, bx, 0.095, 0.18);
    mangkok.scale.set(1, 0.65, 1);
    const isiPutih = tabung(g, 0.095, 0.075, 0.04, 12, dagingPutih, bx, 0.132, 0.18);
    isiPutih.scale.z = 1.0;
  }
}, { tipe: 'pasar' });

