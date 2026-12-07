// Properti alam jalan: Pohon peneduh pinggir jalan realistis (bak pohon, akar banir, batang bercabang, & 9 rumpun daun organik hemat Draw Call)
tambahProperti('pohonJalan', (g, opsi, { THREE, kotak, tabung, bola }) => {
  const skalaTinggi = opsi.skalaTinggi || 1.0;

  // Pembatas bak pohon & tanah gembur di pinggir trotoar
  kotak(g, 1.22, 0.16, 1.22, 0x64748b, 0, 0.08, 0);
  kotak(g, 1.00, 0.06, 1.00, 0x4b3621, 0, 0.15, 0);

  if (typeof buatGeometriBatangRindang === 'function' && typeof buatGeometriDaunRindang === 'function') {
    const matVC = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
    const mBatang = new THREE.Mesh(buatGeometriBatangRindang(THREE), matVC);
    mBatang.position.set(0, 0.14, 0);
    mBatang.scale.set(0.86 * skalaTinggi, 0.92 * skalaTinggi, 0.86 * skalaTinggi);
    g.add(mBatang);

    const mDaun = new THREE.Mesh(buatGeometriDaunRindang(THREE), matVC);
    mDaun.position.set(0, 0.14, 0);
    mDaun.scale.set(0.86 * skalaTinggi, 0.92 * skalaTinggi, 0.86 * skalaTinggi);
    g.add(mDaun);
    return;
  }

  // Fallback jika dunia/pohon.js belum dimuat
  const kayu = 0x5c4033;
  const kayuMuda = 0x6d4c41;
  const tinggiBatang = 2.4 * skalaTinggi;
  tabung(g, 0.16, 0.24, tinggiBatang, 9, kayu, 0, tinggiBatang * 0.5 + 0.14, 0);
  const cab1 = tabung(g, 0.08, 0.12, 1.1 * skalaTinggi, 7, kayuMuda, -0.28, tinggiBatang * 0.85, 0.10);
  cab1.rotation.z = 0.52;
  cab1.rotation.x = 0.18;
  const cab2 = tabung(g, 0.08, 0.12, 1.05 * skalaTinggi, 7, kayuMuda, 0.30, tinggiBatang * 0.88, -0.12);
  cab2.rotation.z = -0.48;
  cab2.rotation.x = -0.20;
  const yKanopi = tinggiBatang + 0.35;
  bola(g, 1.05 * skalaTinggi, 9, 7, 0x2e7d32, 0, yKanopi, 0);
  bola(g, 0.78 * skalaTinggi, 8, 6, 0x388e3c, -0.58 * skalaTinggi, yKanopi - 0.18, 0.22);
  bola(g, 0.75 * skalaTinggi, 8, 6, 0x388e3c, 0.56 * skalaTinggi, yKanopi - 0.14, -0.24);
  bola(g, 0.72 * skalaTinggi, 8, 6, 0x43a047, 0.12, yKanopi + 0.52 * skalaTinggi, 0.15);
}, { tipe: 'alam' });

