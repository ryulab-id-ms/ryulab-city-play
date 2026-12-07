// Properti Bendera Kuning Duka Tiang Bambu (dipasang di depan Rumah Duka & sudut jalan)
tambahProperti('benderaKuning', (g, opsi, { THREE, tabung, kotak }) => {
  // Dudukan/pot semen kecil + tiang bambu tinggi 3.2m
  tabung(g, 0.16, 0.20, 0.24, 8, 0x57534e, 0, 0.12, 0);
  tabung(g, 0.032, 0.042, 3.20, 7, 0xa16207, 0, 1.65, 0);
  // Ruas bambu
  for (const ry of [0.8, 1.5, 2.2, 2.9]) {
    tabung(g, 0.044, 0.044, 0.03, 7, 0x713f12, 0, ry, 0);
  }
  // Kain bendera kuning cerah bersegmen (dapat dikibarkan di loop!)
  const segmen = [];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Group();
    s.position.set(0.11 + i * 0.21, 2.86, 0);
    kotak(s, 0.22, 0.56 - i * 0.02, 0.025, i % 2 === 0 ? 0xfacc15 : 0xeab308, 0, 0, 0);
    g.add(s);
    segmen.push(s);
  }
  // Pita hitam kecil tanda duka di ujung tiang
  kotak(g, 0.12, 0.42, 0.03, 0x111827, 0.04, 2.38, 0.02);
  g.userData.segmenKibar = segmen;
}, { tipe: 'fasilitas' });

