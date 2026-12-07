// Properti komputer POS kasir: laci uang, monitor layar sentuh kasir, layar pelanggan, printer struk, dan mesin EDC
tambahProperti('komputer', (g, opsi, { THREE, kotak, tabung, kanvas }) => {
  const gelap = 0x23282e;
  const belakang = 0x343b42;
  const metal = 0xb8c0c7;
  const layarBg = '#14242b';

  // 1. Laci uang (cash drawer) di dasar POS
  kotak(g, 0.56, 0.13, 0.50, gelap, 0, 0.065, 0);
  kotak(g, 0.03, 0.09, 0.44, metal, -0.275, 0.065, 0); // panel depan laci menghadap kasir (-X)
  kotak(g, 0.04, 0.025, 0.16, gelap, -0.29, 0.065, 0); // pegangan laci
  kotak(g, 0.02, 0.02, 0.02, 0xe8b923, -0.29, 0.085, 0.16); // kunci

  // 2. Stand & grup monitor POS (miring bersama dalam satu grup agar layar & bingkai tidak bergeser)
  tabung(g, 0.032, 0.042, 0.22, 10, gelap, -0.04, 0.22, 0);
  const layarGrup = new THREE.Group();
  layarGrup.position.set(-0.04, 0.39, 0);
  layarGrup.rotation.z = -0.22; // miring ke belakang (+X) menghadap kasir (-X)
  g.add(layarGrup);

  kotak(layarGrup, 0.042, 0.34, 0.46, gelap, 0, 0, 0);       // bingkai monitor
  kotak(layarGrup, 0.026, 0.18, 0.22, belakang, 0.025, 0, 0); // cangkang belakang VESA
  const layarKasir = kanvas(layarGrup, 0.42, 0.30, layarBg, (c, w, h) => {
    c.fillStyle = '#2f6fb3'; c.fillRect(0, 0, w, 34);
    c.fillStyle = '#ffffff'; c.font = 'bold 18px system-ui, sans-serif';
    c.fillText('KASIR POS', 12, 23);
    c.fillStyle = '#1e353f'; c.fillRect(10, 44, 136, 134);
    c.fillStyle = '#eef3ef'; c.font = '14px system-ui, sans-serif';
    c.fillText('1. Susu    15.000', 16, 72);
    c.fillText('2. Roti    18.000', 16, 100);
    c.fillText('3. Snack   12.000', 16, 128);
    c.fillStyle = '#38c96b'; c.fillRect(156, 44, 90, 56);
    c.fillStyle = '#0f2018'; c.font = 'bold 16px system-ui, sans-serif';
    c.fillText('BAYAR', 174, 78);
    c.fillStyle = '#e8b923'; c.fillRect(156, 112, 90, 66);
    c.fillStyle = '#1a1a1a'; c.font = 'bold 16px system-ui, sans-serif';
    c.fillText('45.000', 172, 151);
  }, -0.023, 0, 0, [256, 192]);
  layarKasir.rotation.y = -Math.PI / 2;

  // 3. Tiang layar pelanggan di sudut belakang menghadap +X (arah pembeli)
  tabung(g, 0.018, 0.024, 0.44, 8, gelap, 0.18, 0.34, -0.20);
  kotak(g, 0.045, 0.14, 0.26, gelap, 0.18, 0.55, -0.20);
  const layarPembeli = kanvas(g, 0.22, 0.10, '#0c1f17', (c) => {
    c.fillStyle = '#38c96b'; c.font = 'bold 26px system-ui, sans-serif';
    c.fillText('TOTAL', 16, 36);
    c.fillStyle = '#eef3ef'; c.font = 'bold 32px system-ui, sans-serif';
    c.fillText('Rp 45.000', 16, 78);
  }, 0.206, 0.55, -0.20, [256, 112]);
  layarPembeli.rotation.y = Math.PI / 2;

  // 4. Printer struk thermal dengan kertas putih menjulur keluar
  kotak(g, 0.16, 0.13, 0.18, gelap, -0.06, 0.19, 0.34);
  kotak(g, 0.09, 0.09, 0.01, 0xf4f6f7, -0.06, 0.27, 0.34).rotation.x = 0.35;

  // 5. Mesin EDC kartu di sisi pelanggan (+X)
  const edc = kotak(g, 0.14, 0.05, 0.09, 0x2c343d, 0.20, 0.155, 0.14);
  edc.rotation.z = 0.28;
  kotak(g, 0.05, 0.01, 0.06, 0x6ec3e8, 0.185, 0.185, 0.14).rotation.z = 0.28;
  kotak(g, 0.055, 0.01, 0.06, 0x9aa2a8, 0.225, 0.172, 0.14).rotation.z = 0.28;
});
