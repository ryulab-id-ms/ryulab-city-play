// Properti Batang Kayu Duduk ('batangDuduk') lengkap dengan kulit kayu tua,
// penampang serat cincin kayu di kedua ujung, & balok ganjal penahan tanah.

tambahProperti('batangDuduk', (g, opsi, { THREE, bahan, kotak, tabung }) => {
  const panjang = opsi.panjang || 3.0;
  const radius = opsi.radius || 0.34;
  const kulitMat = bahan(opsi.warnaKulit || 0x5c3d28);
  const dalamMat = bahan(opsi.warnaDalam || 0xd6b07c);

  // Badan batang kayu melintang horizontal
  const badan = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.03, panjang, 10), kulitMat);
  badan.rotation.x = Math.PI / 2;
  badan.position.set(0, radius + 0.06, 0);
  g.add(badan);

  // Penampang cincin kayu terang & hati kayu di kedua ujung batang
  for (const s of [-1, 1]) {
    const tutup = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.90, radius * 0.90, 0.02, 10), dalamMat);
    tutup.rotation.x = Math.PI / 2;
    tutup.position.set(0, radius + 0.06, s * (panjang / 2 + 0.005));
    g.add(tutup);

    const hati = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.42, radius * 0.42, 0.024, 8), kulitMat);
    hati.rotation.x = Math.PI / 2;
    hati.position.set(0, radius + 0.06, s * (panjang / 2 + 0.010));
    g.add(hati);
  }

  // Sepasang ganjalan kayu penahan agar batang tidak menggelinding
  for (const gz of [-panjang * 0.32, panjang * 0.32]) {
    kotak(g, radius * 2.1, 0.14, 0.24, 0x3b2718, 0, 0.07, gz);
  }
}, { tipe: 'perkemahan' });

