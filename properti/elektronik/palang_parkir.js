// Properti palang parkir otomatis & dispenser tiket: bodi kabinet motor, lengan pivot palang merah-putih berkolisi, lampu indikator LED, & tombol karcis
tambahProperti('palangParkir', (g, opsi, { THREE, kotak, tabung, kanvas }) => {
  const terbuka = !!opsi.terbuka;
  const panjangPalang = opsi.panjang || 2.8;
  const arahPalang = opsi.arah || 1; // +1 ke kanan (+X), -1 ke kiri (-X)
  const oranye = 0xe87b1e;
  const gelap = 0x22282f;

  // Pulau beton mini & kabinet dispenser/motor palang
  kotak(g, 0.72, 0.14, 0.72, 0x9aa3ab, 0, 0.07, 0);
  kotak(g, 0.44, 1.18, 0.44, oranye, 0, 0.73, 0);
  kotak(g, 0.48, 0.10, 0.48, gelap, 0, 1.34, 0);
  const matLampu = new THREE.MeshLambertMaterial({
    color: terbuka ? 0x2fc96a : 0xe0483e,
    emissive: terbuka ? 0x26a657 : 0x8f1e1e
  });
  const lampu = kotak(g, 0.24, 0.08, 0.12, matLampu, 0, 1.41, 0);

  // Panel mesin tiket di sisi depan (+Z): layar teks & tombol karcis hijau
  kanvas(g, 0.34, 0.24, '#112229', (ctx, cw, ch) => {
    ctx.fillStyle = '#5ef29c';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PARKIR', cw / 2, ch * 0.36);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('TEKAN KARCIS', cw / 2, ch * 0.72);
  }, 0, 1.02, 0.225, [192, 128]);
  tabung(g, 0.04, 0.04, 0.04, 10, 0x2fc96a, -0.09, 0.76, 0.23).rotation.x = Math.PI / 2;
  kotak(g, 0.14, 0.03, 0.03, 0x161b20, 0.08, 0.76, 0.225); // celah keluar karcis

  // Poros engsel & grup lengan pivot agar palang dapat berotasi buka/tutup otomatis oleh sensor.js
  tabung(g, 0.08, 0.08, 0.16, 12, gelap, arahPalang * 0.24, 0.96, 0).rotation.x = Math.PI / 2;
  const lengan = new THREE.Group();
  if (lengan.position && typeof lengan.position.set === 'function') {
    lengan.position.set(arahPalang * 0.24, 0.96, 0);
  }
  const sudutBuka = arahPalang * 1.32;
  if (lengan.rotation) lengan.rotation.z = terbuka ? sudutBuka : 0;
  g.add(lengan);

  const seg = Math.max(4, Math.round(panjangPalang / 0.35));
  const stepP = panjangPalang / seg;
  for (let i = 0; i < seg; i++) {
    const px = arahPalang * (0.04 + (i + 0.5) * stepP);
    kotak(lengan, stepP + 0.01, 0.085, 0.045, i % 2 === 0 ? 0xd9382f : 0xf4f6f7, px, 0, 0);
  }

  g.userData.palang = {
    lengan,
    lampu,
    arah: arahPalang,
    panjang: panjangPalang,
    sudutTutup: 0,
    sudutBuka,
    terbukaAwal: terbuka
  };
});
