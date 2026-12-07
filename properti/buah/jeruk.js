// Properti buah jeruk realistis: bentuk bulat sedikit pipih, mahkota kelopak hijau, tangkai, dan sepasang daun jeruk organik
tambahProperti('jeruk', (g, opsi, { THREE, benda, tabung, kotak, daun }) => {
  const warna = opsi.warna || 0xf08519;
  const gJeruk = new THREE.SphereGeometry(0.106, 18, 14);
  const pos = gJeruk.attributes && gJeruk.attributes.position;
  if (pos && typeof pos.getX === 'function' && Number.isFinite(pos.getX(0))) {
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const rH = Math.hypot(x, z) / 0.106;
      const yn = y / 0.106;
      const kerut = Math.exp(-rH * rH * 6) * Math.max(0, yn) * 0.012;
      pos.setXYZ(i, x * 1.04, y * 0.90 - kerut, z * 1.04);
    }
    if (typeof gJeruk.computeVertexNormals === 'function') gJeruk.computeVertexNormals();
  }
  benda(g, gJeruk, warna, 0, 0.095, 0);

  // Kelopak bintang hijau meruncing di puncak & tangkai pendek
  for (let a = 0; a < 5; a++) {
    const ang = (a * Math.PI * 2) / 5;
    const klp = kotak(g, 0.022, 0.006, 0.009, 0x2f7d3a, Math.cos(ang) * 0.012, 0.184, Math.sin(ang) * 0.012);
    klp.rotation.y = -ang;
    klp.rotation.z = -0.18;
  }
  tabung(g, 0.006, 0.009, 0.028, 6, 0x5c3e26, 0, 0.195, 0);

  // Daun jeruk utama + daun kecil pendamping khas tangkai jeruk (daun.js)
  daun(g, {
    jenis: 'jeruk',
    panjang: 0.068,
    lebar: 0.036,
    warna: 0x3b9640,
    tulang: 0x6fd161,
    x: 0.003,
    y: 0.198,
    z: 0,
    rx: 0.14,
    ry: 0.25,
    rz: 0.12
  });
  daun(g, {
    jenis: 'jeruk',
    panjang: 0.044,
    lebar: 0.024,
    warna: 0x4aa84d,
    tulang: 0x7be06c,
    x: -0.002,
    y: 0.200,
    z: 0.003,
    rx: -0.22,
    ry: 2.35,
    rz: 0.18
  });
});
