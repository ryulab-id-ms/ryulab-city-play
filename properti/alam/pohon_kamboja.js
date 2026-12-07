// Properti Alam Pohon Kamboja Peneduh Pemakaman ('pohonKamboja')
// Pohon kamboja bercabang 4 berkayu abu-cokelat terang dengan tajuk organik berlapis & gugusan bunga putih-kuning.
tambahProperti('pohonKamboja', (g, opsi, { THREE, tabung, bola }) => {
  const skala = opsi.skala || 1.0;
  const batang = 0x8d7b68;
  const batangGelap = 0x6f5f4e;
  const bungaPutih = 0xf8fafc;
  const bungaKuning = 0xfef08a;

  // Pangkal batang + 4 cabang lebar khas pohon kamboja
  tabung(g, 0.18 * skala, 0.28 * skala, 1.50 * skala, 8, batangGelap, 0, 0.74 * skala, 0);
  const cabang = [
    [-0.50, 1.85, 0.24, 0.62, 0.22],
    [0.54, 1.92, -0.20, -0.62, -0.20],
    [0.08, 1.98, 0.52, -0.14, 0.60],
    [-0.14, 1.96, -0.48, 0.18, -0.58]
  ];
  for (const [cx, cy, cz, rz, rx] of cabang) {
    const c = tabung(g, 0.08 * skala, 0.13 * skala, 1.38 * skala, 6, batang, cx * skala, cy * skala, cz * skala);
    c.rotation.z = rz;
    c.rotation.x = rx;
  }

  // Tajuk daun organik rimbun dari dunia/pohon.js (1 Mesh saja) + gugusan kuntum bunga kamboja
  if (typeof buatGeometriDaunRindang === 'function') {
    const geoD = buatGeometriDaunRindang(THREE, { warnaBawah: 0x1e4a22, warnaTengah: 0x2f6b32, warnaAtas: 0x4b944e });
    const mD = new THREE.Mesh(geoD, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }));
    mD.position.set(0, 0.25 * skala, 0);
    mD.scale.set(0.95 * skala, 0.74 * skala, 0.95 * skala);
    g.add(mD);
  } else {
    bola(g, 0.92 * skala, 8, 6, 0x2f6b32, 0, 2.85 * skala, 0);
  }

  const bungaPos = [
    [-0.86, 2.95, 0.38], [0.92, 3.02, -0.34], [0.16, 3.18, 0.88],
    [-0.22, 3.12, -0.82], [0.35, 3.45, 0.22], [-0.38, 3.38, -0.18]
  ];
  for (const [bx, by, bz] of bungaPos) {
    bola(g, 0.13 * skala, 5, 4, bungaPutih, bx * skala, by * skala, bz * skala);
    bola(g, 0.08 * skala, 5, 4, bungaKuning, (bx + 0.06) * skala, (by + 0.05) * skala, (bz + 0.04) * skala);
  }
}, { tipe: 'alam' });

