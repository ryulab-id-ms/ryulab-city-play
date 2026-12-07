// Properti Alam Gelembung Air Danau ('gelembungAir')
// Rumpun gelembung udara transparan yang naik perlahan dari bawah permukaan air & ikan berenang lalu pecah di permukaan.
tambahProperti('gelembungAir', (g, opsi, { THREE }) => {
  const jumlah = opsi.jumlah || 7;
  const tinggiNaik = opsi.tinggiNaik || 1.15;
  const matGelembung = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.62
  });
  const daftar = [];
  for (let i = 0; i < jumlah; i++) {
    const r = 0.024 + (i % 3) * 0.014;
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), matGelembung);
    const ox = Math.cos(i * 2.1) * (0.08 + (i % 3) * 0.06);
    const oz = Math.sin(i * 2.1) * (0.08 + (i % 2) * 0.06);
    const fase = i / jumlah;
    m.position.set(ox, fase * tinggiNaik, oz);
    g.add(m);
    daftar.push({
      mesh: m,
      ox,
      oz,
      fase,
      kec: 0.42 + (i % 4) * 0.11,
      ampGoyang: 0.03 + (i % 3) * 0.015
    });
  }

  g.userData.gelembungAir = {
    daftar,
    tinggiNaik,
    perbarui(dt, waktu = 0) {
      const t = typeof waktu === 'number' && Number.isFinite(waktu) ? waktu : 0;
      for (let i = 0; i < daftar.length; i++) {
        const b = daftar[i];
        const p = (t * b.kec + b.fase) % 1;
        b.mesh.position.x = b.ox + Math.sin(t * 3.4 + i * 1.7) * b.ampGoyang;
        b.mesh.position.y = p * tinggiNaik;
        b.mesh.position.z = b.oz + Math.cos(t * 2.9 + i * 1.3) * b.ampGoyang;
        const sk = p > 0.88 ? Math.max(0.15, (1 - p) / 0.12) : (0.65 + p * 0.55);
        if (b.mesh.scale && typeof b.mesh.scale.setScalar === 'function') {
          b.mesh.scale.setScalar(sk);
        }
      }
    }
  };
}, { tipe: 'alam' });

