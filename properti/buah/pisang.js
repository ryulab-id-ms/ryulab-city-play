// Properti sesir pisang realistis: 5 buah pisang melengkung mulus (mesh utuh bersudut 5 halus),
// leher pangkal hijau-kuning, bonggol sisir melengkung bersama, dan ujung cokelat
tambahProperti('pisang', (g, opsi, { THREE, benda, tabung, bola }) => {
  const kuning = opsi.warna || 0xf3cb38;
  const hijauLeher = 0xa4be38;
  const ujungGelap = 0x4f341b;

  // Geometri 1 buah pisang lengkung kontinu sepanjang sumbu Y->Z agar mulus tanpa sambungan patah
  const gPisang = new THREE.CylinderGeometry(1, 1, 1, 10, 22);
  const pos = gPisang.attributes && gPisang.attributes.position;

  function posisiKurva(t) {
    // t=0 di pangkal tangkai (-Z, atas), melengkung lembut turun di perut, naik lagi ke ujung (+Z)
    const sudut = (t - 0.5) * 1.48;
    const R = 0.155;
    return {
      y: R * (1 - Math.cos(sudut)) + 0.024,
      z: R * Math.sin(sudut),
      dy: Math.sin(sudut),
      dz: Math.cos(sudut)
    };
  }

  function radiusPisang(t) {
    if (t < 0.09) return 0.009 + (t / 0.09) * 0.011;
    if (t > 0.88) return 0.018 * (1 - (t - 0.88) / 0.12) + 0.004;
    const m = (t - 0.09) / 0.79;
    return 0.020 + 0.006 * Math.sin(m * Math.PI);
  }

  if (pos && typeof pos.getX === 'function' && Number.isFinite(pos.getX(0))) {
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      const t = Math.max(0, Math.min(1, py + 0.5));
      const c = posisiKurva(t);
      const rBase = radiusPisang(t);
      const rLingkar = Math.hypot(px, pz);
      const sudutPhi = Math.atan2(pz, px);
      // Penampang bersudut 5 lembut khas pisang Cavendish (titik tengah tutup tetap di r=0)
      const rBerusuk = rLingkar > 0.001
        ? rBase * rLingkar * (1 + 0.075 * Math.cos(5 * sudutPhi))
        : 0;
      const nx = Math.cos(sudutPhi) * rBerusuk;
      const np = Math.sin(sudutPhi) * rBerusuk;
      // Normal terhadap arah singgung (dy, dz) pada bidang Y-Z: (-dz, dy)
      const vy = c.y - np * c.dz;
      const vz = c.z + np * c.dy;
      pos.setXYZ(i, nx, vy, vz);
    }
    if (typeof gPisang.computeVertexNormals === 'function') gPisang.computeVertexNormals();
  }

  const p0 = posisiKurva(0);
  const p1 = posisiKurva(1);
  const jumlah = 5;
  for (let i = 0; i < jumlah; i++) {
    const geser = i - (jumlah - 1) / 2;
    const wadah = new THREE.Group();
    wadah.position.set(geser * 0.036, 0.012, 0.015);
    wadah.rotation.y = geser * 0.055;
    wadah.rotation.z = -geser * 0.035;
    g.add(wadah);

    benda(wadah, gPisang, kuning, 0, 0, 0);
    // Pangkal leher hijau menyambung ke bonggol sisir & ujung putik cokelat pas di titik kurva
    const pangkal = tabung(wadah, 0.011, 0.013, 0.028, 8, hijauLeher, 0, p0.y + 0.008, p0.z - 0.009);
    pangkal.rotation.x = 0.78;
    bola(wadah, 0.0065, 7, 6, ujungGelap, 0, p1.y + 0.002, p1.z + 0.003);
  }

  // Bonggol sisir melengkung bersama & potongan batang tangkai di pangkal
  const bonggol = tabung(g, 0.018, 0.020, 0.165, 10, hijauLeher, 0, p0.y + 0.026, p0.z - 0.005);
  bonggol.rotation.z = Math.PI / 2;
  const potong = tabung(g, 0.014, 0.018, 0.026, 8, 0x6b4b2a, 0, p0.y + 0.038, p0.z - 0.018);
  potong.rotation.x = -0.65;
});
