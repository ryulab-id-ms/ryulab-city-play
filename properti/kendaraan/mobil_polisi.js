// Properti Mobil Patroli Polisi realistis ('mobilPolisi') lengkap dengan warna putih-biru tua,
// tulisan POLISI 110, lightbar sirine merah-biru berkedip, kursi supir polisi, kursi tahanan belakang,
// pintu berengsel buka-tutup, & 4 roda 5-palang kompatibel putarRodaMobil.

tambahProperti('mobilPolisi', (g, opsi, { THREE, kotak, tabung, cincin, kanvas }) => {
  const putih = opsi.warna || 0xf8fafc;
  const biruPolisi = 0x1e3a8a;
  const hitam = 0x161b22;
  const abu = 0x2b3340;
  const perak = 0xd8dee4;
  const kacaOpt = { opacity: 0.34, depthWrite: false, side: THREE.DoubleSide };

  const bodi = new THREE.Group();
  g.add(bodi);
  if (g.rotation) g.rotation.order = 'YXZ';

  // 1. Sasis lebar & lega, bumper depan dengan bull-bar pengaman, bumper belakang, & bagasi
  kotak(bodi, 2.22, 0.16, 4.96, hitam, 0, 0.36, 0);
  kotak(bodi, 2.28, 0.28, 0.32, hitam, 0, 0.44, 2.42);
  kotak(bodi, 1.24, 0.42, 0.08, hitam, 0, 0.68, 2.58); // bull bar depan
  kotak(bodi, 2.28, 0.28, 0.30, hitam, 0, 0.44, -2.42);

  // 2. Kap mesin depan & panel pintu biru-putih khas patroli POLISI 110
  kotak(bodi, 2.20, 0.62, 1.40, putih, 0, 0.78, 1.76);
  kotak(bodi, 2.20, 0.56, 1.04, biruPolisi, 0, 0.78, -1.96);
  kotak(bodi, 2.18, 0.18, 4.78, biruPolisi, 0, 0.54, 0);
  kanvas(bodi, 1.32, 0.34, '#1e3a8a', (ctx, cw, ch) => {
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('POLISI 110', cw / 2, ch / 2);
  }, 0, 0.88, 2.48, [240, 64]);

  const lampuDepan = [];
  for (const sx of [-0.84, 0.84]) {
    lampuDepan.push(kotak(bodi, 0.34, 0.18, 0.06, 0xfef08a, sx, 0.80, 2.47, { emissive: 0x3b4858 }));
  }
  const lampuRem = [];
  for (const sx of [-0.84, 0.84]) {
    lampuRem.push(kotak(bodi, 0.34, 0.18, 0.06, 0xef4444, sx, 0.86, -2.51, { emissive: 0xb91c1c }));
  }

  // 3. Kabin tinggi & lega (atap di y = 2.34 sehingga kepala & topi polisi/penjahat aman di dalam tanpa tembus!)
  kotak(bodi, 2.16, 0.14, 2.62, putih, 0, 2.34, -0.20); // atap kabin tinggi anti-tembus kepala
  for (const sx of [-1.02, 1.02]) {
    const pilD = kotak(bodi, 0.11, 1.32, 0.11, hitam, sx, 1.66, 0.98);
    if (pilD.rotation) pilD.rotation.x = -0.22;
    kotak(bodi, 0.11, 1.28, 0.14, hitam, sx, 1.66, -0.20);
    kotak(bodi, 0.12, 1.28, 0.14, biruPolisi, sx, 1.66, -1.44);
  }
  const kacaDepan = kotak(bodi, 1.94, 1.18, 0.04, 0xbae6fd, 0, 1.68, 1.02, kacaOpt);
  if (kacaDepan.rotation) kacaDepan.rotation.x = -0.22;
  kotak(bodi, 1.94, 1.12, 0.04, 0xbae6fd, 0, 1.68, -1.48, kacaOpt);
  kotak(bodi, 1.98, 0.32, 0.42, 0x1e293b, 0, 1.04, 0.94); // dasbor
  // Sekat terali pembatas tahanan belakang
  kotak(bodi, 1.92, 1.12, 0.05, 0x475569, 0, 1.64, -0.18);

  // Kursi supir (kanan depan) & kursi tahanan (kiri belakang) + setir (y = 0.14 agar ruang kepala ekstra lega)
  kotak(bodi, 0.48, 0.12, 0.48, abu, 0.50, 0.42, 0.32);
  kotak(bodi, 0.48, 0.66, 0.10, abu, 0.50, 0.74, 0.10);
  kotak(bodi, 0.48, 0.12, 0.48, abu, -0.50, 0.42, -0.68);
  kotak(bodi, 0.48, 0.66, 0.10, abu, -0.50, 0.74, -0.90);
  const stir = new THREE.Group();
  stir.position.set(0.50, 1.14, 0.74);
  if (stir.rotation) stir.rotation.x = 0.46;
  bodi.add(stir);
  cincin(stir, 0.18, 0.022, 8, 18, hitam, 0, 0, 0);

  // 4. Pintu depan & belakang tinggi berengsel kiri-kanan
  const buatPintuPol = (sx, zEng, panjangP, depan) => {
    const eng = new THREE.Group();
    eng.position.set(sx * 1.10, 0.84, zEng);
    bodi.add(eng);
    kotak(eng, 0.08, 0.62, panjangP, putih, 0, 0, -panjangP * 0.5);
    kotak(eng, 0.09, 0.16, panjangP, biruPolisi, 0, -0.20, -panjangP * 0.5);
    if (depan) {
      kanvas(eng, 0.78, 0.24, '#f8fafc', (ctx, cw, ch) => {
        ctx.fillStyle = '#1e3a8a';
        ctx.font = 'bold 28px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('POLISI', cw / 2, ch / 2);
      }, sx * 0.046, 0.08, -panjangP * 0.5, [128, 48]).rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    }
    kotak(eng, 0.04, 1.02, panjangP - 0.14, 0xbae6fd, 0, 0.84, -panjangP * 0.5, kacaOpt);
    kotak(eng, 0.07, 0.10, panjangP, putih, 0, 1.40, -panjangP * 0.5);
    return { engsel: eng, target: 0, progres: 0, sudutMaks: 1.05, arah: sx > 0 ? 1 : -1 };
  };
  const pintuKanan = buatPintuPol(1, 0.96, 1.06, true);
  const pintuKiri = buatPintuPol(-1, 0.96, 1.06, true);
  const pintuBelakangKanan = buatPintuPol(1, -0.20, 1.04, false);
  const pintuBelakangKiri = buatPintuPol(-1, -0.20, 1.04, false);

  // 5. Lightbar sirine merah-biru di atas atap tinggi mobil polisi
  kotak(bodi, 1.38, 0.06, 0.30, hitam, 0, 2.42, -0.18);
  const sirineMerah = kotak(bodi, 0.54, 0.14, 0.26, 0xef4444, -0.38, 2.51, -0.18, { emissive: 0x450a0a });
  const sirineBiru = kotak(bodi, 0.54, 0.14, 0.26, 0x3b82f6, 0.38, 2.51, -0.18, { emissive: 0x172554 });
  kotak(bodi, 0.24, 0.14, 0.26, 0xf8fafc, 0, 2.51, -0.18, { emissive: 0x334155 });

  let sirineAktif = false;
  function aturSirine(aktif) {
    sirineAktif = !!aktif;
    if (!sirineAktif) perbaruiSirine(0);
  }
  function perbaruiSirine(waktu = 0) {
    const fase = sirineAktif ? Math.sin((waktu || 0) * 16) : 0;
    const nyalaM = sirineAktif && fase >= 0;
    const nyalaB = sirineAktif && fase < 0;
    if (sirineMerah && sirineMerah.material && sirineMerah.material.emissive && typeof sirineMerah.material.emissive.setHex === 'function') {
      sirineMerah.material.emissive.setHex(nyalaM ? 0xff1e38 : 0x450a0a);
    }
    if (sirineBiru && sirineBiru.material && sirineBiru.material.emissive && typeof sirineBiru.material.emissive.setHex === 'function') {
      sirineBiru.material.emissive.setHex(nyalaB ? 0x38bdf8 : 0x172554);
    }
  }
  function aturPintuBelakang(prog = 0) {
    const p = Math.max(0, Math.min(1, prog));
    if (pintuBelakangKiri.engsel && pintuBelakangKiri.engsel.rotation) pintuBelakangKiri.engsel.rotation.y = p * 1.05;
    if (pintuBelakangKanan.engsel && pintuBelakangKanan.engsel.rotation) pintuBelakangKanan.engsel.rotation.y = -p * 1.05;
  }
  function aturPintuTahanan(prog = 0) {
    const p = Math.max(0, Math.min(1, prog));
    if (pintuBelakangKiri.engsel && pintuBelakangKiri.engsel.rotation) pintuBelakangKiri.engsel.rotation.y = p * 1.15;
  }
  function aturPintuSupir(prog = 0) {
    const p = Math.max(0, Math.min(1, prog));
    if (pintuKanan.engsel && pintuKanan.engsel.rotation) pintuKanan.engsel.rotation.y = -p * 1.10;
  }

  // 6. 4 Roda 5-palang kompatibel putarRodaMobil
  const rodaSemua = [];
  const rodaDepan = [];
  const rBan = 0.42;
  for (const [rz, depan] of [[1.58, true], [-1.52, false]]) {
    for (const rx of [-1.06, 1.06]) {
      const pivotBelok = new THREE.Group();
      pivotBelok.position.set(rx, rBan, rz);
      g.add(pivotBelok);
      const pivotPutar = new THREE.Group();
      pivotBelok.add(pivotPutar);

      tabung(pivotPutar, rBan, rBan, 0.25, 18, 0x171a20, 0, 0, 0).rotation.z = Math.PI / 2;
      tabung(pivotPutar, rBan * 0.62, rBan * 0.62, 0.26, 14, perak, 0, 0, 0).rotation.z = Math.PI / 2;
      tabung(pivotPutar, 0.09, 0.09, 0.27, 10, hitam, 0, 0, 0).rotation.z = Math.PI / 2;
      for (let p = 0; p < 5; p++) {
        kotak(pivotPutar, 0.265, rBan * 1.10, 0.052, 0x334155, 0, 0, 0).rotation.x = (p / 5) * Math.PI;
      }
      const dRoda = { belok: pivotBelok, spin: pivotPutar, depan, sisi: rx > 0 ? 1 : -1 };
      rodaSemua.push(dRoda);
      if (depan) rodaDepan.push(dRoda);
    }
  }

  g.userData.mobilPolisi = {
    bodi,
    aturSirine,
    perbaruiSirine,
    aturPintuBelakang,
    aturPintuTahanan,
    aturPintuSupir,
    pintuKanan,
    pintuBelakangKiri,
    isSirineAktif: () => sirineAktif,
    kursiTahanan: { x: -0.50, y: 0.14, z: -0.68 }
  };

  g.userData.kendaraan = {
    jenis: 'mobil',
    subJenis: 'polisi',
    nama: 'Mobil Polisi',
    lebar: 2.34,
    panjang: 5.20,
    tinggi: 2.52,
    massa: 1950,
    radiusRoda: rBan,
    panjangSumbu: 3.10,
    lebarSumbu: 2.12,
    kursiSupir: { x: 0.50, y: 0.14, z: 0.34 },
    kursiTahanan: { x: -0.50, y: 0.14, z: -0.68 },
    titikMasuk: { x: 1.60, y: 0, z: 0.34 },
    skalaSupir: typeof ATURAN_PROPORSI !== 'undefined' ? ATURAN_PROPORSI.skalaKarakterPeta : 0.72,
    rodaSemua,
    rodaDepan,
    stir,
    bodi,
    lampuDepan,
    lampuRem,
    pintu: { kiri: pintuKiri, kanan: pintuKanan },
    kecepatan: 0,
    sudutStir: 0,
    putaranRoda: 0
  };
});

