// Properti Tumpukan Rambut hasil cukuran di lantai Barbershop (tumbuh progresif saat proses mencukur & mengikuti warna rambut)

tambahProperti('tumpukanRambut', (g, opsi, { THREE, kotak, bola }) => {
  const matRambut = new THREE.MeshLambertMaterial({ color: opsi.warna || 0x1f1714 });
  const wadah = new THREE.Group();
  g.add(wadah);

  const sebaran = [
    [0.00, 0.026, 0.00, 0.16, 0.045, 0.15, 0.2],
    [-0.18, 0.018, 0.12, 0.13, 0.032, 0.11, 0.8],
    [0.20, 0.016, 0.09, 0.14, 0.030, 0.10, -0.6],
    [0.08, 0.020, -0.19, 0.12, 0.034, 0.12, 1.2],
    [-0.14, 0.015, -0.15, 0.11, 0.028, 0.09, -1.1],
    [0.28, 0.010, -0.10, 0.09, 0.018, 0.07, 0.5],
    [-0.29, 0.010, -0.04, 0.08, 0.018, 0.06, 2.1],
    [0.02, 0.012, 0.27, 0.10, 0.020, 0.08, -0.4]
  ];
  sebaran.forEach(([sx, sy, sz, w, h, d, ry]) => {
    const gumpal = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 7), matRambut);
    gumpal.position.set(sx, sy, sz);
    gumpal.scale.set(w, h, d);
    gumpal.rotation.y = ry;
    wadah.add(gumpal);
  });

  // Helai-helai potongan rambut halus berserakan di sekitar tumpukan
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.3;
    const r = 0.22 + (i % 4) * 0.11;
    const helai = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.010, 0.016), matRambut);
    helai.position.set(Math.cos(a) * r, 0.008, Math.sin(a) * r);
    helai.rotation.y = a + (i % 3) * 0.6;
    wadah.add(helai);
  }

  function setWarna(hex) {
    if (Number.isFinite(hex) && matRambut.color && typeof matRambut.color.setHex === 'function') {
      matRambut.color.setHex(hex);
    }
  }
  function aturProgres(p) {
    const f = Math.max(0, Math.min(1, p));
    g.visible = f > 0.01;
    if (wadah.scale) {
      const s = 0.15 + f * 0.95;
      wadah.scale.set(s, 0.35 + f * 0.85, s);
    }
  }

  g.userData.tumpukanRambut = { wadah, bahanRambut: matRambut, setWarna, aturProgres };
});

