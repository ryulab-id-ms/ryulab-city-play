// Properti Wadah Bank Rambut Barbershop: tabung kaca akrilik transparan berstandar pedestal,
// corong tutup pengumpul rambut hasil cukuran, papan label 'BANK RAMBUT', skala takaran, & isi rambut dinamis.

tambahProperti('bankRambut', (g, opsi, { THREE, kotak, tabung, cincin, kanvas }) => {
  const bodi = 0x1e293b;
  const krom = 0xdbe2e8;
  const aksen = 0x10b981;
  const kaca = 0xdbeafe;

  // 1. Alas pedestal berat & cincin penyangga bawah
  kotak(g, 0.56, 0.08, 0.56, bodi, 0, 0.04, 0);
  tabung(g, 0.25, 0.27, 0.22, 18, 0x334155, 0, 0.19, 0);
  cincin(g, 0.255, 0.016, 8, 22, krom, 0, 0.30, 0).rotation.x = Math.PI / 2;

  // 2. Plakat label depan 'BANK RAMBUT'
  kotak(g, 0.34, 0.14, 0.03, 0x0f172a, 0, 0.19, 0.25);
  kanvas(g, 0.31, 0.11, '#0f172a', (ctx, cw, ch) => {
    ctx.fillStyle = '#10b981';
    ctx.fillRect(0, 0, cw, 16);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BANK RAMBUT', cw / 2, ch * 0.60);
  }, 0, 0.19, 0.268, [220, 80]);

  // 3. Isi rambut terkumpul di dalam wadah (mengembang bertahap saat Tukang Cukur menyetor potongan rambut)
  const wadahIsi = new THREE.Group();
  wadahIsi.position.set(0, 0.31, 0);
  g.add(wadahIsi);
  const matIsi = new THREE.MeshLambertMaterial({ color: opsi.warnaRambut || 0x1f1714 });
  const blokIsi = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.66, 16), matIsi);
  blokIsi.position.set(0, 0.33, 0);
  wadahIsi.add(blokIsi);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const gumpal = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), matIsi);
    gumpal.position.set(Math.cos(a) * 0.08, 0.65 + (i % 2) * 0.025, Math.sin(a) * 0.08);
    gumpal.scale.set(1.1, 0.55, 1.1);
    wadahIsi.add(gumpal);
  }

  // 4. Tabung wadah akrilik transparan, 3 tiang pelindung krom, & garis indikator takaran
  for (let ti = 0; ti < 3; ti++) {
    const sud = (ti / 3) * Math.PI * 2 + 0.5;
    tabung(g, 0.012, 0.012, 0.72, 8, krom, Math.cos(sud) * 0.245, 0.66, Math.sin(sud) * 0.245);
  }
  for (let s = 1; s <= 3; s++) {
    kotak(g, 0.06, 0.010, 0.012, aksen, 0, 0.30 + s * 0.17, 0.228);
  }
  tabung(g, 0.225, 0.225, 0.72, 20, kaca, 0, 0.66, 0, { opacity: 0.34, depthWrite: false });

  // 5. Tutup atas bercorong pengumpul & pegangan tutup
  cincin(g, 0.23, 0.016, 8, 22, krom, 0, 1.02, 0).rotation.x = Math.PI / 2;
  tabung(g, 0.14, 0.24, 0.11, 18, bodi, 0, 1.08, 0);
  tabung(g, 0.12, 0.14, 0.05, 16, 0x0f172a, 0, 1.15, 0);
  kotak(g, 0.11, 0.028, 0.03, krom, 0, 1.18, 0);

  let level = opsi.levelAwal !== undefined ? opsi.levelAwal : 0.24;
  function aturLevel(nilai) {
    level = Math.max(0, Math.min(1, Number.isFinite(nilai) ? nilai : 0));
    wadahIsi.visible = level > 0.015;
    if (wadahIsi.scale) {
      wadahIsi.scale.set(1, Math.max(0.05, level), 1);
    }
  }
  function tambahIsi(delta = 0.22, warnaBaru = null) {
    if (Number.isFinite(warnaBaru) && matIsi.color && typeof matIsi.color.setHex === 'function') {
      matIsi.color.setHex(warnaBaru);
    }
    aturLevel(level >= 0.98 ? 0.25 : Math.min(1, level + delta));
    return level;
  }
  aturLevel(level);

  g.userData.bankRambut = {
    wadahIsi,
    aturLevel,
    tambahIsi,
    getLevel: () => level
  };
});

