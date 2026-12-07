// Properti Papan Kayu Penutup Liang Lahat (6 bilah papan kayu jati dipasang berurutan)
tambahProperti('papanLiangLahat', (g, opsi, { kotak }) => {
  const kayu1 = 0x8a5a37;
  const kayu2 = 0x78492a;
  const bilah = [];
  for (let i = 0; i < 6; i++) {
    const z = -0.92 + i * 0.368;
    const p = kotak(g, 1.12, 0.06, 0.32, i % 2 === 0 ? kayu1 : kayu2, 0, 0.09, z);
    if (p.rotation) p.rotation.z = 0.05 * (i % 2 === 0 ? 1 : -1);
    bilah.push(p);
  }
  const aturJumlahTerpasang = (n) => {
    const jml = Math.max(0, Math.min(bilah.length, Math.round(n)));
    for (let i = 0; i < bilah.length; i++) bilah[i].visible = i < jml;
  };
  g.userData.papan = { bilah, aturJumlahTerpasang };
}, { tipe: 'fasilitas' });

