// Properti Colokan Listrik terminal 4 lubang dengan saklar LED & kabel hitam menuju stopkontak dinding

tambahProperti('colokanListrik', (g, opsi, { THREE, kotak, tabung, cincin }) => {
  const bodiPutih = 0xf1f5f9;
  const abu = 0x334155;
  const kuningan = 0xeab308;
  const hitam = 0x16191e;

  // 1. Bodi terminal listrik 4 colokan + saklar ON merah menyala
  kotak(g, 0.42, 0.044, 0.095, bodiPutih, 0, 0.022, 0);
  kotak(g, 0.43, 0.014, 0.102, 0xcbd5e1, 0, 0.007, 0);
  kotak(g, 0.036, 0.018, 0.026, 0xef4444, -0.165, 0.046, 0, { emissive: 0xdc2626 });

  // 2. 4 lubang colokan bundar teratur dengan 2 lubang pin & klip ground kuningan
  const posisiSoket = [-0.105, -0.035, 0.035, 0.105];
  posisiSoket.forEach((sx, idx) => {
    tabung(g, 0.026, 0.026, 0.012, 14, 0x1e293b, sx, 0.041, 0);
    cincin(g, 0.026, 0.004, 6, 14, 0xe2e8f0, sx, 0.046, 0).rotation.x = Math.PI / 2;
    for (const pinX of [-0.009, 0.009]) {
      tabung(g, 0.0035, 0.0035, 0.014, 6, kuningan, sx + pinX, 0.043, 0);
    }
    // Soket ke-4 terpasang adaptor charger hitam siap ngecas HP / clipper
    if (idx === 3) {
      kotak(g, 0.044, 0.054, 0.038, hitam, sx, 0.072, 0);
      kotak(g, 0.012, 0.008, 0.008, 0x22c55e, sx, 0.096, 0.016, { emissive: 0x16a34a });
    }
  });

  // 3. Pelindung kabel (strain relief) & kabel daya hitam melengkung rapi di lantai menuju steker dinding
  tabung(g, 0.012, 0.016, 0.045, 8, hitam, 0.225, 0.022, 0).rotation.z = Math.PI / 2;
  const jalurKabel = [
    [0.25, 0.014, 0.00], [0.34, 0.014, -0.06], [0.39, 0.014, -0.22],
    [0.32, 0.014, -0.44], [0.16, 0.014, -0.64], [0.06, 0.014, -0.80],
    [0.04, 0.18, -0.84], [0.04, 0.36, -0.84]
  ];
  for (let i = 0; i < jalurKabel.length - 1; i++) {
    const a = jalurKabel[i], b = jalurKabel[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const len = Math.hypot(dx, dy, dz) || 0.01;
    const seg = tabung(g, 0.009, 0.009, len, 8, hitam, (a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
    if (seg.quaternion && typeof seg.quaternion.setFromUnitVectors === 'function' && typeof THREE.Vector3 === 'function') {
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
    }
  }
  // Kotak stopkontak & kepala steker di ujung kabel
  kotak(g, 0.10, 0.10, 0.025, bodiPutih, 0.04, 0.42, -0.86);
  kotak(g, 0.042, 0.044, 0.036, abu, 0.04, 0.42, -0.835);
});
