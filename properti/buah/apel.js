// Properti buah apel realistis: siluet apel berkontur cekung atas-bawah, tangkai kayu melengkung, & daun organik berujung lancip
tambahProperti('apel', (g, opsi, { THREE, benda, tabung, daun }) => {
  const warna = opsi.warna || 0xd63229;
  const gApel = new THREE.SphereGeometry(0.115, 18, 14);
  const pos = gApel.attributes && gApel.attributes.position;
  if (pos && typeof pos.getX === 'function' && Number.isFinite(pos.getX(0))) {
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const yn = y / 0.115;
      const rHorizontal = Math.hypot(x, z) / 0.115;
      const skalaR = 0.94 + 0.13 * Math.sin((yn + 1) * 0.45 * Math.PI) + 0.06 * yn;
      const cekungAtas = Math.exp(-rHorizontal * rHorizontal * 5.2) * Math.max(0, yn) * 0.032;
      const cekungBawah = Math.exp(-rHorizontal * rHorizontal * 4.5) * Math.max(0, -yn) * 0.022;
      pos.setXYZ(i, x * skalaR, y * 0.96 - cekungAtas + cekungBawah, z * skalaR);
    }
    if (typeof gApel.computeVertexNormals === 'function') gApel.computeVertexNormals();
  }
  benda(g, gApel, warna, 0, 0.106, 0);

  // Kelopak bawah & tangkai kayu miring
  tabung(g, 0.018, 0.008, 0.01, 8, 0x5c3e26, 0, 0.006, 0);
  const tangkai = tabung(g, 0.006, 0.010, 0.058, 8, 0x6b4528, 0.004, 0.214, 0);
  tangkai.rotation.z = -0.18;

  // Daun apel organik berpucuk lancip & bertulang tengah (daun.js)
  daun(g, {
    jenis: 'oval',
    panjang: 0.072,
    lebar: 0.044,
    warna: 0x3b8f42,
    tulang: 0x6bc45e,
    x: 0.007,
    y: 0.224,
    z: 0.002,
    rx: 0.18,
    ry: 0.28,
    rz: 0.15
  });
});
