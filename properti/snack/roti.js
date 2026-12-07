// Properti roti artisan panggangan (sourdough/baguette): badan keemasan berbahu, kerak tepi renyah, & guratan atas
tambahProperti('roti', (g, opsi, { THREE, benda, kotak }) => {
  const kulit = opsi.warna || 0xd69449;
  const kerak = 0xb56e28;
  const guratan = 0xf2cfa0;

  const gRoti = new THREE.SphereGeometry(0.115, 14, 12);
  const pos = gRoti.attributes && gRoti.attributes.position;
  if (pos && typeof pos.getX === 'function' && Number.isFinite(pos.getX(0))) {
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      // Ratakan alas bawah roti agar duduk mantap di rak
      const yb = y < -0.025 ? -0.025 : y;
      pos.setXYZ(i, x * 0.92, yb * 0.72, z * 1.72);
    }
    if (typeof gRoti.computeVertexNormals === 'function') gRoti.computeVertexNormals();
  }
  benda(g, gRoti, kulit, 0, 0.022, 0);

  // Sabuk panggang renyah & guratan miring (scoring) dengan bagian dalam keemasan muda
  for (const sz of [-0.095, 0, 0.095]) {
    const s1 = kotak(g, 0.135, 0.014, 0.026, kerak, 0, 0.098, sz);
    s1.rotation.y = 0.42;
    const s2 = kotak(g, 0.115, 0.010, 0.014, guratan, 0, 0.104, sz);
    s2.rotation.y = 0.42;
  }
});

