// ============================================================================
// PROPERTI KENDARAAN MOBIL MOLEN PENGECORAN ('mobilMolen')
// - Truk Ready-Mix Concrete Mixer 3D realistis lengkap dengan:
//   * Kabin truk kuning-oranye berkontur, kaca depan miring + wiper + spion,
//     gril krom, lampu LED proyektor, bumper baja berat, rotator atap oranye,
//     dasbor, setir berputar, kursi pengemudi & penumpang, serta 2 PINTU KABIN
//     BERENGSEL FUNGSIONAL (`pintu.kanan` & `pintu.kiri`)!
//   * Drum molen beton miring (`drumMolen`) bermotif spiral putih-oranye yang
//     berputar saat melaju maupun saat pengecoran, tangki air, corong pengisi
//     (hopper), & talang tuang beton belakang (`talangCor`)!
//   * 6 roda truk (2 depan dapat berbelok + 4 tandem belakang) & terdaftar
//     sebagai kendaraan penuh (`userData.kendaraan`) sehingga dapat dikendarai
//     layaknya mobil oleh pemain maupun kru Tukang Bangunan!
// ============================================================================
tambahProperti('mobilMolen', (g, opsi, { THREE, benda, kotak, tabung, kerucut, cincin, kanvas }) => {
  const kuning = opsi.warna || 0xf59e0b;
  const oranye = 0xd97706;
  const putih = 0xf8fafc;
  const abuBaja = 0x334155;
  const gelap = 0x161b22;
  const interior = 0x1f2937;
  const jok = 0x374151;
  const perak = 0xd8dee4;
  const krom = 0xe8edf2;
  const kacaOpt = { opacity: 0.34, depthWrite: false, side: THREE.DoubleSide };

  const bodi = new THREE.Group();
  g.add(bodi);
  if (g.rotation) g.rotation.order = 'YXZ';

  // 1. Sasis baja C-channel berat, tangki solar, pelindung samping, & bumper depan-belakang
  for (const sx of [-0.46, 0.46]) {
    kotak(bodi, 0.16, 0.24, 6.75, gelap, sx, 0.56, 0.02);
  }
  kotak(bodi, 1.08, 0.14, 6.50, 0x11161d, 0, 0.50, 0);
  // Bumper baja depan dengan lampu kabut & kait derek
  kotak(bodi, 2.38, 0.36, 0.36, abuBaja, 0, 0.62, 3.44);
  kotak(bodi, 2.40, 0.09, 0.38, kuning, 0, 0.78, 3.44);
  for (const sx of [-0.72, 0.72]) {
    kotak(bodi, 0.10, 0.10, 0.12, 0xdc2626, sx, 0.52, 3.64); // kait derek merah
    const fog = tabung(bodi, 0.06, 0.06, 0.05, 10, 0xfef3c7, sx * 1.32, 0.60, 3.62, { emissive: 0xd97706 });
    fog.rotation.x = Math.PI / 2;
  }
  // Bumper belakang + reflektor strip kuning-hitam + mudflap karet
  kotak(bodi, 2.32, 0.28, 0.24, abuBaja, 0, 0.58, -3.44);
  for (let kx = -0.96; kx <= 0.96; kx += 0.32) {
    kotak(bodi, 0.16, 0.12, 0.04, Math.round(kx * 10) % 2 === 0 ? 0xfacc15 : gelap, kx, 0.58, -3.57);
  }
  // Tangki solar aluminium kiri & kotak aki kanan + side guard
  tabung(bodi, 0.22, 0.22, 1.15, 12, perak, 0.92, 0.66, 0.62).rotation.x = Math.PI / 2;
  kotak(bodi, 0.42, 0.34, 0.68, abuBaja, -0.92, 0.66, 0.78);
  for (const sx of [-1.14, 1.14]) {
    kotak(bodi, 0.05, 0.08, 1.75, perak, sx, 0.52, 0.25);
    kotak(bodi, 0.05, 0.08, 1.75, perak, sx, 0.72, 0.25);
    // Mudflap karet belakang roda tandem
    kotak(bodi, 0.46, 0.52, 0.04, gelap, sx * 0.88, 0.42, -3.14);
    // Lengkung fender depan & tandem belakang
    const fDepan = cincin(bodi, 0.56, 0.045, 6, 14, gelap, sx * 0.98, 0.52, 2.24, Math.PI);
    fDepan.rotation.y = Math.PI / 2;
    kotak(bodi, 0.56, 0.06, 2.75, abuBaja, sx * 0.86, 1.08, -1.68); // fender datar di atas roda tandem
  }

  // 2. Kabin depan Truk Molen berkontur (z: +1.50 .. +3.40) dengan ruang interior terbuka!
  kotak(bodi, 2.22, 0.12, 1.82, interior, 0, 0.90, 2.40);      // lantai kabin
  kotak(bodi, 2.26, 1.72, 0.14, kuning, 0, 1.76, 1.54);        // dinding belakang kabin
  kotak(bodi, 1.50, 0.52, 0.05, 0x93c5fd, 0, 2.16, 1.48, kacaOpt); // kaca belakang kabin
  kotak(bodi, 2.28, 0.82, 0.22, kuning, 0, 1.32, 3.28);        // fascia depan bawah
  kotak(bodi, 2.30, 0.12, 0.24, putih, 0, 1.34, 3.29);         // garis putih depan
  // Atap kabin + topi pelindung matahari (sun visor)
  kotak(bodi, 2.26, 0.14, 1.86, kuning, 0, 2.66, 2.38);
  kotak(bodi, 2.28, 0.12, 0.34, oranye, 0, 2.60, 3.36).rotation.x = 0.22;
  // Pilar A depan miring + kaca depan lebar + 2 wiper
  for (const sx of [-1.06, 1.06]) {
    const pilA = kotak(bodi, 0.12, 0.96, 0.12, kuning, sx, 2.18, 3.24);
    pilA.rotation.x = -0.14;
    kotak(bodi, 0.12, 0.96, 0.14, kuning, sx, 2.18, 1.62);     // pilar B belakang pintu
  }
  const kacaDepan = kotak(bodi, 2.02, 0.90, 0.05, 0x93c5fd, 0, 2.18, 3.27, kacaOpt);
  kacaDepan.rotation.x = -0.14;
  kotak(bodi, 0.62, 0.03, 0.03, gelap, -0.42, 1.82, 3.35).rotation.z = 0.08;
  kotak(bodi, 0.62, 0.03, 0.03, gelap, 0.42, 1.82, 3.35).rotation.z = -0.08;

  // Gril radiator krom modern + emblem + lampu proyektor LED + plat nomor
  kotak(bodi, 1.46, 0.48, 0.08, 0x11151b, 0, 1.24, 3.38);
  for (let gi = -2; gi <= 2; gi++) {
    kotak(bodi, 1.38, 0.032, 0.04, krom, 0, 1.24 + gi * 0.085, 3.42);
  }
  kotak(bodi, 0.22, 0.12, 0.05, krom, 0, 1.32, 3.44);
  const lampuDepan = [];
  const sorotDepan = [];
  const matDepan = new THREE.MeshLambertMaterial({ color: 0xf8fbff, emissive: 0x3b4858 });
  for (const sx of [-0.90, 0.90]) {
    kotak(bodi, 0.38, 0.20, 0.08, gelap, sx, 1.02, 3.38);
    const ld = benda(bodi, new THREE.BoxGeometry(0.32, 0.14, 0.06), matDepan, sx, 1.02, 3.41);
    lampuDepan.push(ld);
    kotak(bodi, 0.12, 0.14, 0.06, 0xf59e0b, sx + (sx > 0 ? 0.18 : -0.18), 1.02, 3.40, { emissive: 0xb45309 });
    const sorot = typeof buatBerkasVolumetrik === 'function'
      ? buatBerkasVolumetrik(THREE, bodi, { x: sx, y: 1.02, z: 3.45, radiusDekat: 0.14, radiusJauh: 1.15, panjang: 7.0, warna: 0xfff6d2, opacity: 0.22, kemiringan: 0.10 })
      : (() => {
          const k = kerucut(bodi, 0.95, 5.8, 12, 0xfff8cf, sx, 0.72, 6.2, { emissive: 0xfef3c7, opacity: 0.11, depthWrite: false, side: THREE.DoubleSide });
          k.rotation.x = -Math.PI / 2 - 0.08;
          k.visible = false;
          return k;
        })();
    sorotDepan.push(sorot);
  }
  const lampuRem = [];
  const pendarRem = [];
  const matRem = new THREE.MeshLambertMaterial({ color: 0xe11d48, emissive: 0x3b080d });
  for (const sx of [-0.88, 0.88]) {
    kotak(bodi, 0.40, 0.16, 0.08, gelap, sx, 0.62, -3.56);
    const lr = benda(bodi, new THREE.BoxGeometry(0.32, 0.11, 0.06), matRem, sx, 0.62, -3.59);
    lampuRem.push(lr);
    const pr = typeof buatHaloRem === 'function'
      ? buatHaloRem(THREE, bodi, { x: sx, y: 0.62, z: -3.63, ukuran: 0.68, warna: 0xff223d, opacity: 0.75 })
      : (() => {
          const p = kerucut(bodi, 0.34, 1.05, 10, 0xff2b43, sx, 0.62, -4.10, { emissive: 0xff1e38, opacity: 0.20, depthWrite: false, side: THREE.DoubleSide });
          p.rotation.x = Math.PI / 2;
          p.visible = false;
          return p;
        })();
    pendarRem.push(pr);
  }
  if (typeof kanvas === 'function') {
    kanvas(bodi, 0.56, 0.13, '#11161c', (ctx, cw, ch) => {
      ctx.fillStyle = '#facc15'; ctx.font = 'bold 38px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('B 8804 COR', cw / 2, ch * 0.52);
    }, 0, 0.62, 3.63, [256, 64]);
    const platBlkg = kanvas(bodi, 0.56, 0.13, '#11161c', (ctx, cw, ch) => {
      ctx.fillStyle = '#facc15'; ctx.font = 'bold 38px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('B 8804 COR', cw / 2, ch * 0.52);
    }, 0, 0.58, -3.59, [256, 64]);
    platBlkg.rotation.y = Math.PI;
  }

  // Lampu rotator kuning konstruksi & klakson angin di atap kabin
  kotak(bodi, 0.96, 0.08, 0.24, gelap, 0, 2.75, 2.55);
  const rotatorKiri = tabung(bodi, 0.09, 0.11, 0.16, 10, 0xf59e0b, -0.34, 2.86, 2.55, { emissive: 0xd97706 });
  const rotatorKanan = tabung(bodi, 0.09, 0.11, 0.16, 10, 0xf59e0b, 0.34, 2.86, 2.55, { emissive: 0xd97706 });
  tabung(bodi, 0.04, 0.07, 0.34, 8, krom, 0.68, 2.78, 2.68).rotation.x = Math.PI / 2;

  // Knalpot vertikal krom di belakang kabin + api turbo
  tabung(bodi, 0.065, 0.065, 2.15, 10, krom, -1.06, 1.88, 1.38);
  const apiKnalpot = kerucut(bodi, 0.09, 0.55, 8, 0x38bdf8, -1.06, 3.22, 1.38, { emissive: 0x0ea5e9, opacity: 0.82, depthWrite: false });
  apiKnalpot.visible = false;

  // 3. Interior kabin lengkap (dasbor, spidometer, setir berputar, tuas, & 2 kursi)
  kotak(bodi, 2.04, 0.34, 0.44, interior, 0, 1.50, 2.98);
  kotak(bodi, 0.42, 0.14, 0.05, 0x38bdf8, -0.52, 1.56, 2.76, { emissive: 0x0284c7 });
  kotak(bodi, 0.36, 0.16, 0.05, 0x22c55e, 0.02, 1.56, 2.76, { emissive: 0x15803d }); // panel kontrol molen
  const batangSetir = tabung(bodi, 0.032, 0.038, 0.36, 8, gelap, -0.52, 1.48, 2.74);
  batangSetir.rotation.x = Math.PI / 2 - 0.55;
  const setirGrup = new THREE.Group();
  setirGrup.position.set(-0.52, 1.62, 2.62);
  setirGrup.rotation.x = 0.62;
  cincin(setirGrup, 0.18, 0.024, 8, 18, gelap, 0, 0, 0);
  kotak(setirGrup, 0.32, 0.03, 0.022, perak, 0, 0, 0);
  kotak(setirGrup, 0.036, 0.14, 0.022, perak, 0, -0.07, 0);
  bodi.add(setirGrup);
  for (const sx of [-0.52, 0.52]) {
    kotak(bodi, 0.54, 0.14, 0.52, jok, sx, 1.06, 2.28);
    kotak(bodi, 0.52, 0.62, 0.12, jok, sx, 1.42, 2.02).rotation.x = -0.10;
    kotak(bodi, 0.24, 0.16, 0.09, gelap, sx, 1.80, 1.98);
  }

  // 4. Dua pintu kabin truk berengsel fungsional (membuka & menutup bersama jendela, gagang, tangga pijakan, & spion)
  const buatPintuKabin = (sisi) => {
    // sisi = -1 (pintu kanan/pengemudi -X), +1 (pintu kiri/penumpang +X)
    const engsel = new THREE.Group();
    engsel.position.set(sisi * 1.13, 0, 3.16);
    bodi.add(engsel);

    // Panel pintu bawah + strip putih + gagang pintu krom + pijakan naik kabin
    kotak(engsel, 0.09, 0.88, 1.44, kuning, 0, 1.34, -0.72);
    kotak(engsel, 0.03, 0.12, 1.42, putih, sisi * 0.045, 1.34, -0.72);
    kotak(engsel, 0.04, 0.045, 0.16, krom, sisi * 0.055, 1.44, -1.24);
    kotak(engsel, 0.04, 0.78, 1.34, interior, -sisi * 0.04, 1.34, -0.72);
    // Bingkai jendela pintu + kaca jendela samping
    kotak(engsel, 0.08, 0.08, 1.42, kuning, 0, 2.58, -0.72);
    kotak(engsel, 0.08, 0.82, 0.09, kuning, 0, 2.18, -1.39);
    kotak(engsel, 0.04, 0.76, 1.24, 0x93c5fd, 0, 2.18, -0.72, kacaOpt);
    // Pijakan kaki besi naik truk + pegangan tangan
    kotak(engsel, 0.14, 0.05, 0.62, perak, sisi * 0.06, 0.68, -0.74);
    tabung(engsel, 0.018, 0.018, 0.56, 6, krom, sisi * 0.065, 1.88, -1.34);
    // Spion truk besar bertangkai ganda (ikut berayun saat pintu dibuka)
    for (const dy of [1.82, 2.34]) {
      kotak(engsel, 0.22, 0.025, 0.025, gelap, sisi * 0.14, dy, -0.14);
    }
    kotak(engsel, 0.06, 0.46, 0.16, gelap, sisi * 0.24, 2.08, -0.14);
    kotak(engsel, 0.015, 0.40, 0.12, 0xdbeafe, sisi * 0.24, 2.08, -0.225);

    return {
      engsel,
      arah: -sisi, // kanan (-1) buka ke +rotY; kiri (+1) buka ke -rotY
      progres: 0,
      target: 0,
      sudutMaks: 1.08
    };
  };
  const pintu = {
    kanan: buatPintuKabin(-1),
    kiri: buatPintuKabin(1)
  };

  // 5. Sub-rangka molen, tangki air cuci, DRUM MOLEN BERPUTAR bermotif spiral, hopper & talang cor belakang!
  // Tangki air silinder perak di belakang kabin
  tabung(bodi, 0.30, 0.30, 1.52, 12, perak, 0, 1.88, 1.12).rotation.z = Math.PI / 2;
  kotak(bodi, 1.24, 0.92, 0.28, abuBaja, 0, 1.12, 1.06); // pedestal penyangga depan drum
  // Rangka A-frame penyangga roller belakang
  for (const sx of [-0.68, 0.68]) {
    kotak(bodi, 0.14, 1.48, 0.22, abuBaja, sx, 1.38, -2.62);
  }
  kotak(bodi, 1.56, 0.16, 0.28, abuBaja, 0, 2.08, -2.62);

  // Poros kemiringan drum molen (miring ke atas arah belakang -Z seperti truk molen asli!)
  const dudukanDrum = new THREE.Group();
  dudukanDrum.position.set(0, 1.78, -0.82);
  dudukanDrum.rotation.x = -0.22;
  bodi.add(dudukanDrum);

  const drumMolen = new THREE.Group();
  dudukanDrum.add(drumMolen);

  // 3 segmen kerucut-silinder membentuk perut drum molen autentik (sumbu Z lokal)
  const kerucutDepan = tabung(drumMolen, 0.96, 0.56, 1.12, 18, kuning, 0, 0, 1.46);
  kerucutDepan.rotation.x = Math.PI / 2;
  const perutTengah = tabung(drumMolen, 1.08, 0.96, 1.55, 18, kuning, 0, 0, 0.16);
  perutTengah.rotation.x = Math.PI / 2;
  const kerucutBlkg = tabung(drumMolen, 0.58, 1.08, 1.58, 18, oranye, 0, 0, -1.36);
  kerucutBlkg.rotation.x = Math.PI / 2;
  // Cincin baja rel roller drum
  const relRoller = cincin(drumMolen, 0.84, 0.055, 8, 20, perak, 0, 0, -1.62);
  // Strip spiral putih-oranye & sirip luar agar putaran drum terlihat SANGAT jelas!
  for (let sp = 0; sp < 10; sp++) {
    const tSp = sp / 9;
    const ang = tSp * Math.PI * 2.6;
    const zSp = 1.45 - tSp * 2.85;
    const rSp = tSp < 0.35 ? (0.64 + tSp * 1.15) : (tSp < 0.65 ? 1.07 : (1.07 - (tSp - 0.65) * 1.25));
    const sirip = kotak(drumMolen, 0.14, 0.06, 0.44, sp % 2 === 0 ? putih : 0x1e293b, Math.cos(ang) * rSp, Math.sin(ang) * rSp, zSp);
    sirip.rotation.z = ang + Math.PI / 2;
  }
  // Isi adukan beton abu-abu di mulut belakang drum
  const adukan = tabung(drumMolen, 0.48, 0.48, 0.12, 14, 0x94a3b8, 0, 0, -2.14);
  adukan.rotation.x = Math.PI / 2;

  // Corong isi atas (loading hopper) & talang pengecoran berputar (discharge chute) di buritan
  const hopper = kerucut(bodi, 0.52, 0.72, 12, abuBaja, 0, 2.82, -2.92);
  hopper.rotation.x = Math.PI;
  const talangCor = new THREE.Group();
  talangCor.position.set(0, 1.66, -3.12);
  bodi.add(talangCor);
  kotak(talangCor, 0.42, 0.08, 1.18, perak, 0, -0.18, -0.46).rotation.x = 0.38;
  for (const sx of [-0.21, 0.21]) {
    kotak(talangCor, 0.04, 0.18, 1.18, abuBaja, sx, -0.12, -0.46).rotation.x = 0.38;
  }
  // Tangga inspeksi belakang
  for (const sx of [0.84, 1.14]) kotak(bodi, 0.04, 2.10, 0.04, perak, sx, 1.68, -2.92);
  for (let ay = 0.85; ay <= 2.55; ay += 0.32) {
    kotak(bodi, 0.30, 0.03, 0.03, perak, 0.99, ay, -2.92);
  }

  // Tulisan identitas KARYA KONSTRUKSI di kanan-kiri tangki/samping
  if (typeof kanvas === 'function') {
    for (const sx of [-1, 1]) {
      const pNama = kanvas(bodi, 1.30, 0.24, '#1e293b', (ctx, cw, ch) => {
        ctx.fillStyle = '#facc15'; ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('MOLEN COR', cw / 2, ch / 2);
      }, sx * 1.16, 1.08, 2.44, [256, 48]);
      pNama.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    }
  }

  // 6. 6 Roda truk besar (2 depan dapat berbelok + 4 tandem belakang) berputar penuh
  const radiusRoda = 0.50;
  const rodaSemua = [];
  const rodaDepan = [];
  const porosZ = [2.24, -1.04, -2.26];
  for (let zi = 0; zi < porosZ.length; zi++) {
    const sz = porosZ[zi];
    const depan = zi === 0;
    for (const sx of [-1.04, 1.04]) {
      const porosBelok = new THREE.Group();
      porosBelok.position.set(sx, radiusRoda, sz);
      g.add(porosBelok);

      const rodaSpin = new THREE.Group();
      porosBelok.add(rodaSpin);
      const lebarBan = depan ? 0.30 : 0.42;
      tabung(rodaSpin, radiusRoda, radiusRoda, lebarBan, 16, 0x161a20, 0, 0, 0).rotation.z = Math.PI / 2;
      const bibir = cincin(rodaSpin, radiusRoda * 0.72, 0.11, 6, 16, 0x111418, 0, 0, 0);
      bibir.rotation.y = Math.PI / 2;
      tabung(rodaSpin, radiusRoda * 0.54, radiusRoda * 0.54, lebarBan + 0.02, 12, perak, 0, 0, 0).rotation.z = Math.PI / 2;
      tabung(rodaSpin, 0.12, 0.12, lebarBan + 0.06, 8, oranye, 0, 0, 0).rotation.z = Math.PI / 2;

      const entriRoda = { belok: porosBelok, spin: rodaSpin, depan, sisiX: sx };
      rodaSemua.push(entriRoda);
      if (depan) rodaDepan.push(entriRoda);
    }
  }

  g.userData.nama = 'Mobil Molen Pengecoran';
  g.userData.molen = {
    bodi,
    drumMolen,
    talangCor,
    rotator: [rotatorKiri, rotatorKanan],
    kecepatanDrum: 0.9,
    sedangCor: false
  };
  g.userData.kendaraan = {
    jenis: 'mobil',
    subJenis: 'mobil_molen',
    bodi,
    pintu,
    rodaSemua,
    rodaDepan,
    stir: setirGrup,
    lampuRem,
    pendarRem,
    lampuDepan,
    sorotDepan,
    knalpotApi: [apiKnalpot],
    drumMolen,
    talangCor,
    rotatorMolen: [rotatorKiri, rotatorKanan],
    ujungKnalpot: { x: -1.06, y: 2.95, z: 1.38 },
    titikRodaJejak: [
      { x: -1.04, z: -2.26, lebar: 0.42 },
      { x: 1.04, z: -2.26, lebar: 0.42 }
    ],
    kursiSupir: { x: -0.52, y: 1.04, z: 2.36 },
    kursiPenumpang: [
      { x: 0.52, y: 1.04, z: 2.36 }
    ],
    skalaSupir: 0.56,
    offsetAmbang: 1.72,
    ambangZ: 2.36,
    panjang: 7.35,
    lebar: 2.40,
    tinggi: 3.10,
    panjangSumbu: 4.10,
    lebarSumbu: 2.08,
    radiusRoda,
    massa: 6800,
    putaranRoda: 0,
    putaranRodaDepan: 0,
    putaranDrum: 0,
    sudutWheelie: 0,
    rollJatuh: 0,
    sudutStir: 0,
    kecepatan: 0,
    turbo: false
  };
}, { tipe: 'kendaraan' });

