// Properti Cangkir Kopi Hangat ('cangkirKopi') untuk aktivitas santai Hansip di Pos Ronda
// lengkap dengan cangkir keramik berpegangan lengkung, isi kopi panas, busa crema, & kepulan uap hangat.

tambahProperti('cangkirKopi', (g, opsi, { THREE, kotak, tabung }) => {
  const keramik = opsi.warna || 0xf8fafc;
  const lesCangkir = 0x1e3a2f;
  const kopi = 0x3b1f0e;
  const busaCrema = 0xd97706;

  // Badan cangkir keramik proporsional terhadap genggaman tangan (~tinggi 0.15, diameter ~0.13)
  tabung(g, 0.066, 0.054, 0.145, 14, keramik, 0, 0.072, 0);
  tabung(g, 0.069, 0.069, 0.018, 14, lesCangkir, 0, 0.140, 0);

  // Permukaan kopi hitam pekat & cincin busa crema hangat
  tabung(g, 0.058, 0.058, 0.010, 12, kopi, 0, 0.134, 0);
  tabung(g, 0.040, 0.040, 0.005, 10, busaCrema, 0.006, 0.139, -0.004);

  // Pegangan lengkung cangkir di sisi kanan (+X)
  kotak(g, 0.032, 0.020, 0.020, keramik, 0.074, 0.110, 0);
  kotak(g, 0.020, 0.072, 0.020, keramik, 0.086, 0.076, 0);
  kotak(g, 0.032, 0.020, 0.020, keramik, 0.074, 0.042, 0);

  // Kepulan uap panas lembut (berkurang saat ditiup)
  const uapGrup = new THREE.Group();
  uapGrup.position.set(0, 0.168, 0);
  g.add(uapGrup);
  const matUap = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.44, depthWrite: false });
  const daftarUap = [];
  for (let u = 0; u < 3; u++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.020 - u * 0.003, 7, 6), matUap);
    m.position.set((u % 2 === 0 ? -1 : 1) * 0.011, u * 0.036, 0);
    uapGrup.add(m);
    daftarUap.push(m);
  }

  g.userData.cangkirKopi = {
    uapGrup,
    daftarUap,
    aturUap(faktor = 1, waktu = 0) {
      const vis = Math.max(0, Math.min(1, faktor));
      uapGrup.visible = vis > 0.05;
      for (let i = 0; i < daftarUap.length; i++) {
        const um = daftarUap[i];
        um.position.y = (i * 0.036 + ((waktu * 0.06 + i * 0.024) % 0.045));
        um.position.x = Math.sin(waktu * 3.5 + i * 1.8) * 0.014;
        um.scale.setScalar(vis);
      }
    }
  };
}, { tipe: 'rumah_tangga' });
