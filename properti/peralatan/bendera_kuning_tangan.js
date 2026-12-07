// Properti Bendera Kuning Tangan (untuk dikibarkan pembonceng motor konvoi pemakaman!)
tambahProperti('benderaKuningTangan', (g, opsi, { THREE, tabung, kotak }) => {
  // Tongkat bambu ramping pegangan tangan
  tabung(g, 0.016, 0.019, 0.92, 6, 0xa16207, 0, 0.42, 0);
  tabung(g, 0.024, 0.024, 0.04, 6, 0x713f12, 0, 0.88, 0);

  // Kain bendera kuning bersegmen agar bisa bergelombang ditiup angin saat dikibarkan!
  const segmen = [];
  const kuning = 0xfacc15;
  const kuningLis = 0xeab308;
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Group();
    s.position.set(0, 0.68, -(i * 0.13) - 0.065);
    kotak(s, 0.016, 0.34 - i * 0.02, 0.135, i % 2 === 0 ? kuning : kuningLis, 0, 0, 0);
    g.add(s);
    segmen.push(s);
  }
  g.userData.segmenKibar = segmen;
}, { tipe: 'peralatan' });

