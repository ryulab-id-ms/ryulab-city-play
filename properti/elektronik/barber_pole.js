// Properti Barber Pole klasik bermotor: silinder kaca transparan dengan gulungan garis spiral
// merah-putih-biru yang berputar mulus, tutup krom mengilap, bola lampu puncak menyala, & braket dinding.

tambahProperti('barberPole', (g, opsi, { THREE, kotak, tabung, cincin }) => {
  const krom = 0xdbe2e8;
  const gelap = 0x1b2430;
  const kaca = 0xe0f2fe;

  // 1. Tiang alas & dudukan penyangga bawah agar kokoh di lantai maupun etalase
  tabung(g, 0.17, 0.21, 0.08, 18, gelap, 0, 0.04, 0);
  tabung(g, 0.075, 0.095, 0.78, 14, 0x26303d, 0, 0.47, 0);
  tabung(g, 0.19, 0.14, 0.10, 18, krom, 0, 0.90, 0);
  cincin(g, 0.185, 0.015, 8, 20, krom, 0, 0.96, 0).rotation.x = Math.PI / 2;

  // 2. Braket penambat dinding belakang (lengan atas & bawah)
  if (opsi.denganBraket !== false) {
    for (const by of [1.04, 2.26]) {
      kotak(g, 0.18, 0.18, 0.035, gelap, 0, by, -0.26);
      tabung(g, 0.022, 0.022, 0.24, 10, krom, 0, by, -0.14).rotation.x = Math.PI / 2;
    }
  }

  // 3. Inti silinder motif spiral merah-putih-biru yang berputar (CanvasTexture mulus seamless)
  const putar = new THREE.Group();
  putar.position.set(0, 1.65, 0);
  g.add(putar);

  let matSpiral;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 256);
    const warnaPita = ['#dc2626', '#f8fafc', '#1d4ed8', '#f8fafc'];
    const lebarBand = 64;
    for (let y = 0; y < 256; y += 2) {
      const geser = Math.floor((y * 2) % 256);
      for (let x = 0; x < 256; x += 8) {
        const u = (x + geser) % 256;
        const idx = Math.floor(u / lebarBand) % 4;
        ctx.fillStyle = warnaPita[idx];
        ctx.fillRect(x, y, 8, 2);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    if (THREE.RepeatWrapping !== undefined) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    matSpiral = new THREE.MeshLambertMaterial({ map: tex, emissive: 0x22262e });
  } else {
    matSpiral = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
  }
  const silinderSpiral = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 1.24, 24), matSpiral);
  putar.add(silinderSpiral);

  // 4. Tabung kaca pelindung transparan & 3 batang penjaga krom vertikal
  tabung(g, 0.162, 0.162, 1.28, 22, kaca, 0, 1.65, 0, { opacity: 0.30, depthWrite: false });
  for (let r = 0; r < 3; r++) {
    const a = (r / 3) * Math.PI * 2 + 0.52;
    tabung(g, 0.010, 0.010, 1.30, 8, krom, Math.cos(a) * 0.178, 1.65, Math.sin(a) * 0.178);
  }

  // 5. Tutup kubah krom atas, bola lampu hangat puncak, & mahkota finial
  cincin(g, 0.185, 0.015, 8, 20, krom, 0, 2.31, 0).rotation.x = Math.PI / 2;
  tabung(g, 0.14, 0.19, 0.10, 18, krom, 0, 2.37, 0);
  const matLampu = new THREE.MeshLambertMaterial({ color: 0xfff7dc, emissive: 0xffe49c });
  const bolaLampu = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 12), matLampu);
  bolaLampu.position.set(0, 2.51, 0);
  g.add(bolaLampu);
  tabung(g, 0.015, 0.045, 0.10, 12, krom, 0, 2.66, 0);

  g.userData.barberPole = { putar, lampuMaterial: matLampu };
});

