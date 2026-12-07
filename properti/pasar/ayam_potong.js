// Properti pasar: baki daging ayam potong utuh, paha/dada segar, & talenan kayu
tambahProperti('ayamPotong', (g, opsi, { THREE, kotak, tabung, bola }) => {
  const stainless = 0xd5dce2;
  const stainlessDalam = 0x9aa6b2;
  const dagingAyam = 0xf4cfb0;
  const kulitHangat = 0xe8b992;
  const dagingPotong = 0xe5989b;
  const talenanKayu = 0xa97445;

  // 1. Baki stainless utama + talenan pemotongan di sisi kanan
  kotak(g, 1.32, 0.06, 0.84, stainless, 0, 0.03, 0);
  kotak(g, 1.22, 0.03, 0.74, stainlessDalam, 0, 0.06, 0);
  kotak(g, 0.46, 0.045, 0.66, talenanKayu, 0.38, 0.088, 0);

  // 2. Fungsi pembuat ayam potong utuh realistis
  const buatAyamUtuh = (ax, ay, az, ry, skala = 1.0) => {
    const ayam = new THREE.Group();
    ayam.position.set(ax, ay, az);
    ayam.rotation.y = ry;
    ayam.scale.setScalar(skala);
    g.add(ayam);

    const dada = bola(ayam, 0.135, 14, 10, dagingAyam, 0, 0.085, 0);
    dada.scale.set(1.38, 0.88, 1.04);

    // Sepasang paha & ujung tulang putih
    for (const s of [-1, 1]) {
      const paha = bola(ayam, 0.068, 10, 8, kulitHangat, -0.05, 0.072, s * 0.125);
      paha.scale.set(1.35, 0.78, 0.82);
      const betis = tabung(ayam, 0.022, 0.015, 0.085, 8, 0xf8fafc, -0.14, 0.068, s * 0.145);
      betis.rotation.z = Math.PI / 2;
      const sayap = bola(ayam, 0.048, 10, 8, dagingAyam, 0.09, 0.092, s * 0.115);
      sayap.scale.set(1.15, 0.65, 0.72);
    }
  };

  buatAyamUtuh(-0.34, 0.072, -0.14, 0.25, 0.96);
  buatAyamUtuh(-0.32, 0.072, 0.17, -0.18, 0.92);

  // 3. Potongan paha/dada fillet + pisau golok daging di atas talenan
  for (let i = 0; i < 4; i++) {
    const px = 0.02 + (i % 2) * 0.14;
    const pz = -0.14 + Math.floor(i / 2) * 0.24;
    const pot = bola(g, 0.064, 10, 8, i % 2 === 0 ? dagingPotong : dagingAyam, px, 0.108, pz);
    pot.scale.set(1.22, 0.56, 0.88);
  }
  const potongTalenan = bola(g, 0.078, 10, 8, dagingPotong, 0.36, 0.145, -0.11);
  potongTalenan.scale.set(1.3, 0.55, 0.92);
  // Golok daging pedagang ayam di talenan
  kotak(g, 0.18, 0.012, 0.075, 0xcbd5e1, 0.42, 0.118, 0.15);
  kotak(g, 0.10, 0.024, 0.028, 0x5c3a21, 0.29, 0.122, 0.15);
}, { tipe: 'pasar' });

