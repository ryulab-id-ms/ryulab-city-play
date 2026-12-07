// Properti Lingkaran Batu Api Unggun ('batuUnggun') dengan abu perapian tengah
// dan susunan batu sungai berfaset alami untuk area Perkemahan.

tambahProperti('batuUnggun', (g, opsi, { THREE, benda, bahan }) => {
  const radius = opsi.radius || 1.25;
  const jumlah = opsi.jumlah || 10;

  // Dasar abu & tanah hangus di tengah lingkaran batu
  const alasAbu = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.82, radius * 0.92, 0.06, 16),
    bahan(0x3f3f46)
  );
  alasAbu.position.set(0, 0.03, 0);
  g.add(alasAbu);

  const paletBatu = [0x6b7280, 0x78716c, 0x57534e, 0x64748b];
  for (let i = 0; i < jumlah; i++) {
    const a = (i / jumlah) * Math.PI * 2 + (i % 2) * 0.06;
    const uk = 0.28 + (i % 3) * 0.045;
    const geoBatu = typeof THREE.IcosahedronGeometry === 'function'
      ? new THREE.IcosahedronGeometry(uk, 0)
      : new THREE.SphereGeometry(uk, 5, 4);
    const bt = benda(g, geoBatu, bahan(paletBatu[i % paletBatu.length]), Math.sin(a) * radius, uk * 0.62, Math.cos(a) * radius);
    if (bt.scale && typeof bt.scale.set === 'function') {
      bt.scale.set(1.18 - (i % 2) * 0.14, 0.72 + (i % 3) * 0.10, 1.05);
    }
    if (bt.rotation) bt.rotation.set((i % 3) * 0.25, a + 0.4, (i % 2) * 0.2);
  }
}, { tipe: 'perkemahan' });
