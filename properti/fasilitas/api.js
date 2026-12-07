// Properti Api Unggun Realistis ('api') lengkap dengan tumpukan kayu bakar menyilang,
// hamparan bara menyala, lidah api 3 lapis dinamis, pendar cahaya hangat,
// sistem partikel firespark & asap (particle.js), serta padam otomatis saat hujan atau disiram air.

tambahProperti('api', (g, opsi, { THREE, benda, bahan, kotak, tabung }) => {
  const skala = opsi.skala || 1.0;
  const wadah = new THREE.Group();
  wadah.scale.setScalar(skala);
  g.add(wadah);

  // 1. Tumpukan 4 kayu bakar bertumpu silang + potongan kayu dalam hamparan abu
  const kayuLuarMat = new THREE.MeshLambertMaterial({ color: 0x4b2e1b });
  const kayuHangusMat = new THREE.MeshLambertMaterial({ color: 0x261a14, emissive: 0x3b1206 });
  for (let i = 0; i < 4; i++) {
    const sud = (i * Math.PI) / 2 + 0.35;
    const kayu = new THREE.Group();
    kayu.rotation.y = sud;
    const balok = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.38, 8), kayuLuarMat);
    balok.rotation.z = 1.08;
    balok.position.set(0.24, 0.22, 0);
    kayu.add(balok);
    const ujungBara = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.11, 0.24, 8), kayuHangusMat);
    ujungBara.rotation.z = 1.08;
    ujungBara.position.set(0.06, 0.40, 0);
    kayu.add(ujungBara);
    wadah.add(kayu);
  }

  // 2. Hamparan bara arang panas menyala di dasar kayu
  const matBara = new THREE.MeshLambertMaterial({ color: 0x451208, emissive: 0xd9380b });
  const matBaraInti = new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.92 });
  const daftarBara = [];
  const baraPusat = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 6), matBaraInti);
  baraPusat.scale.set(1.15, 0.26, 1.15);
  baraPusat.position.set(0, 0.08, 0);
  wadah.add(baraPusat);
  for (let b = 0; b < 9; b++) {
    const sb = (b / 9) * Math.PI * 2;
    const rb = b === 0 ? 0 : 0.22 + (b % 3) * 0.12;
    const chunk = new THREE.Mesh(new THREE.SphereGeometry(0.11 + (b % 2) * 0.03, 6, 4), matBara);
    chunk.scale.set(1.2, 0.65, 0.9);
    chunk.position.set(Math.cos(sb) * rb, 0.10, Math.sin(sb) * rb);
    chunk.rotation.y = sb;
    wadah.add(chunk);
    daftarBara.push(chunk);
  }

  // 3. Lidah api 3 lapis (luar merah-oranye, tengah kuning-jingga, inti putih-kuning hangat)
  const grupApi = new THREE.Group();
  grupApi.position.set(0, 0.14, 0);
  wadah.add(grupApi);

  const daftarLidah = [];
  const matLuar = new THREE.MeshBasicMaterial({ color: 0xff4500, transparent: true, opacity: 0.78, depthWrite: false });
  const matTengah = new THREE.MeshBasicMaterial({ color: 0xff9e1b, transparent: true, opacity: 0.88, depthWrite: false });
  const matInti = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.94, depthWrite: false });

  // 5 lidah api luar berlapis
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const r = 0.18;
    const h = 1.05 + (i % 2) * 0.22;
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.30, h, 8), matLuar);
    c.position.set(Math.cos(a) * r, h * 0.45, Math.sin(a) * r);
    c.rotation.z = -Math.cos(a) * 0.18;
    c.rotation.x = Math.sin(a) * 0.18;
    grupApi.add(c);
    daftarLidah.push({ mesh: c, hDasar: 1.0, fase: i * 1.4, kec: 9.5 + i * 1.3, miringX: Math.sin(a) * 0.18, miringZ: -Math.cos(a) * 0.18 });
  }
  // 3 lidah api tengah terang
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.92, 8), matTengah);
    c.position.set(Math.cos(a) * 0.09, 0.42, Math.sin(a) * 0.09);
    grupApi.add(c);
    daftarLidah.push({ mesh: c, hDasar: 1.0, fase: i * 2.1 + 0.7, kec: 12.0 + i * 1.6, miringX: 0.08, miringZ: -0.08 });
  }
  // Inti api panas di tengah
  const intiApi = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.68, 8), matInti);
  intiApi.position.set(0, 0.32, 0);
  grupApi.add(intiApi);
  daftarLidah.push({ mesh: intiApi, hDasar: 1.0, fase: 0.2, kec: 14.5, miringX: 0, miringZ: 0 });

  // 4. Pendar tanah oranye lembut & PointLight hangat
  const matHalo = new THREE.MeshBasicMaterial({ color: 0xff7b1c, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide });
  const haloTanah = new THREE.Mesh(new THREE.CircleGeometry(1.45, 20), matHalo);
  haloTanah.rotation.x = -Math.PI / 2;
  haloTanah.position.set(0, 0.03, 0);
  wadah.add(haloTanah);

  let cahayaApi = null;
  if (typeof THREE.PointLight === 'function') {
    cahayaApi = new THREE.PointLight(0xff8c2b, 1.85, 11.0, 1.8);
    cahayaApi.position.set(0, 0.85, 0);
    wadah.add(cahayaApi);
  }

  // 5. Sistem Partikel Firespark & Asap dari sistem/particle.js
  const partikel = typeof buatSistemPartikelApi === 'function'
    ? buatSistemPartikelApi(THREE, wadah, { tinggiApi: 1.25, radiusApi: 0.42, jumlahSparks: 28, jumlahAsap: 18, jumlahUap: 16 })
    : null;

  let waktu = 0;
  let intensitas = 1.0;
  let padamOlehAir = false;
  let timerUapPadam = 0;

  function aturVisualIntensitas(v) {
    const f = Math.max(0, Math.min(1, v));
    grupApi.visible = f > 0.03;
    const skApi = Math.max(0.01, f);
    if (grupApi.scale && typeof grupApi.scale.set === 'function') grupApi.scale.set(0.55 + 0.45 * skApi, skApi, 0.55 + 0.45 * skApi);
    if ('opacity' in matLuar) matLuar.opacity = 0.78 * f;
    if ('opacity' in matTengah) matTengah.opacity = 0.88 * f;
    if ('opacity' in matInti) matInti.opacity = 0.94 * f;
    if ('opacity' in matBaraInti) matBaraInti.opacity = 0.92 * f;
    if ('opacity' in matHalo) matHalo.opacity = 0.26 * f;
    if (matBara.emissive && typeof matBara.emissive.setHex === 'function') {
      matBara.emissive.setHex(f > 0.15 ? 0xd9380b : 0x1e1410);
    }
    if (kayuHangusMat.emissive && typeof kayuHangusMat.emissive.setHex === 'function') {
      kayuHangusMat.emissive.setHex(f > 0.15 ? 0x3b1206 : 0x050505);
    }
    if (cahayaApi) cahayaApi.intensity = 1.85 * f;
    haloTanah.visible = f > 0.05;
  }

  function siramAir(jumlah = 1.0) {
    padamOlehAir = true;
    intensitas = Math.max(0, intensitas - Math.max(0.45, jumlah));
    timerUapPadam = Math.max(timerUapPadam, 2.2);
    if (partikel && typeof partikel.spawnUapPadam === 'function') partikel.spawnUapPadam(8);
    aturVisualIntensitas(intensitas);
  }

  function padamkan() {
    padamOlehAir = true;
    intensitas = 0;
    timerUapPadam = 1.6;
    if (partikel && typeof partikel.spawnUapPadam === 'function') partikel.spawnUapPadam(6);
    aturVisualIntensitas(0);
  }

  function nyalakan() {
    padamOlehAir = false;
    intensitas = Math.max(0.25, intensitas);
  }

  function perbarui(dt = 0.016, opsiUpdate = {}) {
    const langkah = Math.max(0.001, Math.min(0.1, dt || 0.016));
    waktu += langkah;
    const hujan = !!opsiUpdate.hujan;

    if (hujan) {
      if (intensitas > 0) {
        intensitas = Math.max(0, intensitas - langkah * 0.72);
        timerUapPadam = Math.max(timerUapPadam, 1.5);
      }
    } else if (!padamOlehAir) {
      if (intensitas < 1.0) intensitas = Math.min(1.0, intensitas + langkah * 0.55);
    } else if (intensitas > 0) {
      intensitas = Math.max(0, intensitas - langkah * 1.4);
    }

    if (timerUapPadam > 0) timerUapPadam = Math.max(0, timerUapPadam - langkah);
    aturVisualIntensitas(intensitas);

    if (intensitas > 0.03) {
      for (let i = 0; i < daftarLidah.length; i++) {
        const l = daftarLidah[i];
        const denyut = 0.86 + Math.sin(waktu * l.kec + l.fase) * 0.16 + Math.sin(waktu * (l.kec * 1.65) + l.fase * 1.7) * 0.08;
        const lebarD = 0.94 + Math.cos(waktu * 7.8 + l.fase) * 0.08;
        if (l.mesh.scale && typeof l.mesh.scale.set === 'function') l.mesh.scale.set(lebarD, l.hDasar * denyut, lebarD);
        if (l.mesh.rotation) {
          l.mesh.rotation.x = l.miringX + Math.sin(waktu * 6.5 + l.fase) * 0.07;
          l.mesh.rotation.z = l.miringZ + Math.cos(waktu * 6.0 + l.fase) * 0.07;
        }
      }
      const kerdip = 1.0 + Math.sin(waktu * 15.0) * 0.12 + Math.cos(waktu * 23.0) * 0.07;
      if (cahayaApi) cahayaApi.intensity = 1.85 * intensitas * kerdip;
      if (haloTanah.scale && typeof haloTanah.scale.set === 'function') {
        const hs = 0.94 + Math.sin(waktu * 9.0) * 0.08;
        haloTanah.scale.set(hs, hs, 1);
      }
    }

    if (partikel) {
      partikel.perbarui(langkah, {
        hujan,
        intensitasApi: intensitas,
        sedangPadamBasah: timerUapPadam > 0 || (hujan && intensitas > 0.02)
      });
    }
  }

  g.userData.apiUnggun = {
    perbarui,
    siramAir,
    padamkan,
    nyalakan,
    partikel,
    get intensitas() { return intensitas; },
    get padam() { return intensitas <= 0.02; }
  };
}, { tipe: 'perkemahan' });

