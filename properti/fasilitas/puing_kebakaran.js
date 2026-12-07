// Properti Puing & Arang Sisa Kebakaran (visual after kebakaran!)
tambahProperti('puingKebakaran', (g, opsi, { kotak, bola, tabung }) => {
  const arang = 0x1c1917;
  const abu = 0x44403c;
  const bara = 0x7c2d12;
  // Hamparan jelaga/abu datar tipis di tanah
  tabung(g, 1.85, 2.05, 0.06, 10, arang, 0, 0.03, 0);
  tabung(g, 1.25, 1.45, 0.08, 10, abu, 0.2, 0.05, -0.1);
  // Balok kayu hangus berserakan
  const balok = [
    [-0.65, 0.14, 0.32, 1.4, 0.14, 0.16, 0.42, 0.15],
    [0.52, 0.18, -0.25, 1.2, 0.12, 0.14, -0.68, -0.22],
    [0.05, 0.22, 0.10, 1.5, 0.11, 0.12, 1.05, 0.28],
    [-0.25, 0.11, -0.58, 0.95, 0.10, 0.14, 0.18, 0.08]
  ];
  for (const [x, y, z, w, h, d, ry, rz] of balok) {
    const m = kotak(g, w, h, d, arang, x, y, z);
    m.rotation.set(0, ry, rz);
  }
  // Bongkahan beton/bata hangus & sedikit sisa bara redup
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const r = 0.55 + (i % 2) * 0.48;
    bola(g, 0.16 + (i % 3) * 0.04, 6, 5, i % 3 === 0 ? bara : abu, Math.cos(a) * r, 0.12, Math.sin(a) * r);
  }
}, { tipe: 'fasilitas' });

