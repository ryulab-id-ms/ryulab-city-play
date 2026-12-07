// ============================================================================
// PROPERTI KENDARAAN MOBIL PEMADAM KEBAKARAN REALISTIS ('mobilPemadam')
// - Truk Damkar 113 berproporsi modern & detail tinggi:
//   * Kabin crew-cab berkontur merah-putih-kuning, kaca depan miring + wiper +
//     sun visor, gril krom berbilah + lampu proyektor LED + strobo gril,
//     bumper baja berat + kait derek + foglamp + plat DAMKAR 113!
//   * Interior kabin lengkap (dasbor, panel pompa, setir berputar, kursi supir,
//     kursi komandan, & bangku kru) + 2 PINTU KABIN BERENGSEL FUNGSIONAL
//     (`pintu.kanan` & `pintu.kiri`) lengkap dengan kaca, gagang krom, pijakan,
//     & spion truk besar bertangkai ganda!
//   * Bodi belakang kompartemen 3 rolling-door aluminium berbingkai + panel
//     kontrol pompa air dengan manometer & kopling kuningan + gulungan selang
//     merah + tangga atap aluminium 2 tingkat + meriam air berputar + lightbar
//     LED multi-ruang + 6 roda truk (2 depan berbelok + 4 belakang)!
//   * Mendukung penuh `userData.kendaraan` (dapat dikendarai & naik/turun pintu
//     realistis oleh kru Damkar maupun pemain) + `userData.damkar`!
// ============================================================================
tambahProperti('mobilPemadam', (g, opsi, { THREE, benda, kotak, tabung, kerucut, cincin, kanvas }) => {
  const merah = opsi.warna || 0xd91e25;
  const merahTua = 0x991b1b;
  const putih = 0xf8fafc;
  const kuning = 0xfacc15;
  const abu = 0x334155;
  const gelap = 0x161b22;
  const interior = 0x1f2937;
  const jok = 0x374151;
  const perak = 0xd8dee4;
  const krom = 0xe8edf2;
  const kacaOpt = { opacity: 0.34, depthWrite: false, side: THREE.DoubleSide };

  const bodi = new THREE.Group();
  g.add(bodi);
  if (g.rotation) g.rotation.order = 'YXZ';

  // 1. Sasis baja berat, bumper depan baja + kait derek + foglamp, & bumper pijakan belakang chevron
  for (const sx of [-0.46, 0.46]) {
    kotak(bodi, 0.16, 0.24, 6.72, gelap, sx, 0.54, 0.04);
  }
  kotak(bodi, 1.12, 0.14, 6.45, 0x11161d, 0, 0.48, 0.04);
  // Bumper depan baja krom + overrider karet + kait derek
  kotak(bodi, 2.46, 0.36, 0.40, perak, 0, 0.58, 3.44);
  kotak(bodi, 2.48, 0.06, 0.42, abu, 0, 0.42, 3.44);
  for (const sx of [-0.64, 0.64]) {
    kotak(bodi, 0.12, 0.34, 0.08, gelap, sx, 0.58, 3.66); // overrider karet
    kotak(bodi, 0.09, 0.09, 0.12, kuning, sx * 1.18, 0.48, 3.66);
    const fog = tabung(bodi, 0.065, 0.065, 0.05, 10, 0xfef3c7, sx * 1.48, 0.58, 3.65, { emissive: 0xd97706 });
    fog.rotation.x = Math.PI / 2;
  }
  // Bumper belakang pijakan + pola chevron merah-kuning peringatan
  kotak(bodi, 2.42, 0.28, 0.34, perak, 0, 0.54, -3.38);
  for (let kx = -1.0; kx <= 1.0; kx += 0.28) {
    kotak(bodi, 0.14, 0.44, 0.04, Math.round(kx * 8) % 2 === 0 ? kuning : merahTua, kx, 0.94, -3.34);
  }
  // Fender lengkung roda depan & belakang + mudflap karet
  for (const sx of [-1.14, 1.14]) {
    const fDepan = cincin(bodi, 0.56, 0.05, 6, 14, gelap, sx * 0.99, 0.52, 2.18, Math.PI);
    fDepan.rotation.y = Math.PI / 2;
    const fBlkg = cincin(bodi, 0.58, 0.055, 6, 14, gelap, sx * 0.99, 0.52, -1.86, Math.PI);
    fBlkg.rotation.y = Math.PI / 2;
    kotak(bodi, 0.42, 0.46, 0.04, gelap, sx * 0.88, 0.38, -2.48);
    kotak(bodi, 0.05, 0.10, 6.10, krom, sx * 1.03, 0.68, 0.02); // trim krom bawah
  }

  // 2. Crew-Cab depan berkontur (z: +1.15 .. +3.32) dengan interior terbuka!
  kotak(bodi, 2.24, 0.12, 2.08, interior, 0, 0.88, 2.24);        // lantai kabin
  kotak(bodi, 2.34, 1.72, 0.14, merah, 0, 1.74, 1.22);           // sekat belakang kabin
  kotak(bodi, 2.34, 0.84, 0.22, merah, 0, 1.30, 3.24);           // panel muka depan
  kotak(bodi, 2.36, 0.16, 0.24, putih, 0, 1.26, 3.25);           // strip livery putih depan
  kotak(bodi, 2.37, 0.06, 0.24, kuning, 0, 1.38, 3.25);          // garis kuning reflektor
  // Atap kabin + sun visor aerodinamis + pilar A & C
  kotak(bodi, 2.32, 0.14, 2.12, merah, 0, 2.66, 2.24);
  kotak(bodi, 2.34, 0.11, 0.34, merahTua, 0, 2.60, 3.34).rotation.x = 0.22;
  for (const sx of [-1.10, 1.10]) {
    kotak(bodi, 0.12, 0.98, 0.12, merah, sx, 2.18, 3.20).rotation.x = -0.15; // Pilar A
    kotak(bodi, 0.12, 0.98, 0.14, merah, sx, 2.18, 1.32);                    // Pilar belakang kabin
    // Jendela samping kru belakang kabin (z: 1.35 .. 1.82)
    kotak(bodi, 0.10, 0.84, 0.46, merah, sx * 1.02, 1.30, 1.54);
    kotak(bodi, 0.04, 0.72, 0.38, 0x93c5fd, sx * 1.03, 2.16, 1.54, kacaOpt);
  }
  // Kaca depan lebar miring + bingkai karet gelap + 2 wiper
  const kacaDepan = kotak(bodi, 2.08, 0.92, 0.05, 0x93c5fd, 0, 2.18, 3.23, kacaOpt);
  kacaDepan.rotation.x = -0.15;
  kotak(bodi, 0.64, 0.03, 0.03, gelap, -0.44, 1.80, 3.31).rotation.z = 0.08;
  kotak(bodi, 0.64, 0.03, 0.03, gelap, 0.44, 1.80, 3.31).rotation.z = -0.08;

  // Gril radiator krom berbilah + emblem perisai + lampu proyektor LED + strobo gril
  kotak(bodi, 1.48, 0.50, 0.08, 0x11151b, 0, 1.18, 3.34);
  for (let gi = -2; gi <= 2; gi++) {
    kotak(bodi, 1.40, 0.032, 0.04, krom, 0, 1.18 + gi * 0.09, 3.38);
  }
  kotak(bodi, 0.22, 0.18, 0.05, krom, 0, 1.24, 3.40);
  const stroboGrilKiri = kotak(bodi, 0.16, 0.07, 0.05, 0xef4444, -0.44, 1.34, 3.40, { emissive: 0xdc2626 });
  const stroboGrilKanan = kotak(bodi, 0.16, 0.07, 0.05, 0x3b82f6, 0.44, 1.34, 3.40, { emissive: 0x1d4ed8 });

  const lampuDepan = [];
  const sorotDepan = [];
  const matDepan = new THREE.MeshLambertMaterial({ color: 0xf8fbff, emissive: 0x3b4858 });
  for (const sx of [-0.94, 0.94]) {
    kotak(bodi, 0.40, 0.22, 0.08, gelap, sx, 1.00, 3.34);
    const ld = benda(bodi, new THREE.BoxGeometry(0.32, 0.14, 0.06), matDepan, sx, 1.00, 3.37);
    lampuDepan.push(ld);
    kotak(bodi, 0.10, 0.14, 0.06, 0xf59e0b, sx + (sx > 0 ? 0.17 : -0.17), 1.00, 3.36, { emissive: 0xb45309 });
    const sorot = typeof buatBerkasVolumetrik === 'function'
      ? buatBerkasVolumetrik(THREE, bodi, { x: sx, y: 1.00, z: 3.42, radiusDekat: 0.14, radiusJauh: 1.2, panjang: 7.4, warna: 0xfff6d2, opacity: 0.22, kemiringan: 0.10 })
      : (() => {
          const k = kerucut(bodi, 0.98, 6.0, 12, 0xfff8cf, sx, 0.70, 6.3, { emissive: 0xfef3c7, opacity: 0.11, depthWrite: false, side: THREE.DoubleSide });
          k.rotation.x = -Math.PI / 2 - 0.08;
          k.visible = false;
          return k;
        })();
    sorotDepan.push(sorot);
  }
  const lampuRem = [];
  const pendarRem = [];
  const matRem = new THREE.MeshLambertMaterial({ color: 0xe11d48, emissive: 0x3b080d });
  for (const sx of [-0.96, 0.96]) {
    kotak(bodi, 0.36, 0.22, 0.08, gelap, sx, 0.72, -3.34);
    const lr = benda(bodi, new THREE.BoxGeometry(0.28, 0.14, 0.06), matRem, sx, 0.74, -3.37);
    lampuRem.push(lr);
    kotak(bodi, 0.28, 0.05, 0.06, 0xf59e0b, sx, 0.64, -3.37, { emissive: 0xb45309 });
    const pr = typeof buatHaloRem === 'function'
      ? buatHaloRem(THREE, bodi, { x: sx, y: 0.74, z: -3.41, ukuran: 0.70, warna: 0xff223d, opacity: 0.75 })
      : (() => {
          const p = kerucut(bodi, 0.36, 1.08, 10, 0xff2b43, sx, 0.74, -3.92, { emissive: 0xff1e38, opacity: 0.20, depthWrite: false, side: THREE.DoubleSide });
          p.rotation.x = Math.PI / 2;
          p.visible = false;
          return p;
        })();
    pendarRem.push(pr);
  }

  // 3. Interior Crew-Cab lengkap (dasbor, layar dispatch, setir berputar, kursi supir + komandan + kru)
  kotak(bodi, 2.08, 0.34, 0.44, interior, 0, 1.48, 2.94);
  kotak(bodi, 0.42, 0.14, 0.05, 0x38bdf8, -0.52, 1.54, 2.72, { emissive: 0x0284c7 });
  kotak(bodi, 0.34, 0.16, 0.05, 0xef4444, 0.02, 1.54, 2.72, { emissive: 0xb91c1c }); // panel kontrol sirine & pompa
  const batangSetir = tabung(bodi, 0.032, 0.038, 0.36, 8, gelap, -0.52, 1.46, 2.70);
  batangSetir.rotation.x = Math.PI / 2 - 0.55;
  const setirGrup = new THREE.Group();
  setirGrup.position.set(-0.52, 1.60, 2.58);
  setirGrup.rotation.x = 0.62;
  cincin(setirGrup, 0.18, 0.024, 8, 18, gelap, 0, 0, 0);
  kotak(setirGrup, 0.32, 0.03, 0.022, perak, 0, 0, 0);
  kotak(setirGrup, 0.036, 0.14, 0.022, perak, 0, -0.07, 0);
  bodi.add(setirGrup);
  for (const sx of [-0.52, 0.52]) {
    kotak(bodi, 0.52, 0.14, 0.50, jok, sx, 1.04, 2.24);
    kotak(bodi, 0.50, 0.60, 0.12, jok, sx, 1.40, 1.98).rotation.x = -0.10;
    kotak(bodi, 0.22, 0.16, 0.09, gelap, sx, 1.76, 1.94);
  }
  // Bangku kru belakang dalam crew-cab
  kotak(bodi, 1.78, 0.14, 0.44, jok, 0, 1.04, 1.56);
  kotak(bodi, 1.76, 0.54, 0.10, jok, 0, 1.38, 1.34);

  // 4. Dua pintu kabin berengsel fungsional (lengkap kaca, strip livery, gagang krom, pijakan, & spion truk besar)
  const buatPintuDamkar = (sisi) => {
    const engsel = new THREE.Group();
    engsel.position.set(sisi * 1.15, 0, 3.12);
    bodi.add(engsel);

    kotak(engsel, 0.09, 0.88, 1.36, merah, 0, 1.32, -0.68);
    kotak(engsel, 0.03, 0.16, 1.34, putih, sisi * 0.045, 1.26, -0.68);
    kotak(engsel, 0.03, 0.06, 1.34, kuning, sisi * 0.048, 1.38, -0.68);
    kotak(engsel, 0.04, 0.045, 0.16, krom, sisi * 0.055, 1.48, -1.16);
    kotak(engsel, 0.04, 0.78, 1.26, interior, -sisi * 0.04, 1.32, -0.68);
    // Bingkai jendela + kaca jendela samping
    kotak(engsel, 0.08, 0.08, 1.34, merah, 0, 2.58, -0.68);
    kotak(engsel, 0.08, 0.82, 0.09, merah, 0, 2.18, -1.32);
    kotak(engsel, 0.04, 0.76, 1.18, 0x93c5fd, 0, 2.18, -0.68, kacaOpt);
    // Pijakan besi & pegangan tangan krom
    kotak(engsel, 0.14, 0.05, 0.60, perak, sisi * 0.06, 0.66, -0.68);
    tabung(engsel, 0.018, 0.018, 0.56, 6, krom, sisi * 0.065, 1.88, -1.26);
    // Spion truk West-Coast besar bertangkai ganda
    for (const dy of [1.80, 2.34]) {
      kotak(engsel, 0.24, 0.025, 0.025, gelap, sisi * 0.15, dy, -0.14);
    }
    kotak(engsel, 0.06, 0.48, 0.16, gelap, sisi * 0.26, 2.07, -0.14);
    kotak(engsel, 0.015, 0.42, 0.12, 0xdbeafe, sisi * 0.26, 2.07, -0.225);

    return {
      engsel,
      arah: -sisi,
      progres: 0,
      target: 0,
      sudutMaks: 1.08
    };
  };
  const pintu = {
    kanan: buatPintuDamkar(-1),
    kiri: buatPintuDamkar(1)
  };

  // 5. Bodi belakang kompartemen pompa & tangki air (z: -3.28 .. +1.08)
  kotak(bodi, 2.36, 1.84, 4.36, merah, 0, 1.56, -1.10);
  kotak(bodi, 2.38, 0.18, 4.38, putih, 0, 1.26, -1.10);
  kotak(bodi, 2.39, 0.07, 4.38, kuning, 0, 1.38, -1.10);
  kotak(bodi, 2.38, 0.12, 4.40, merahTua, 0, 2.52, -1.10); // parapet atap bodi

  // Kompartemen rolling-door aluminium berbingkai + panel pompa ber-manometer + gulungan selang!
  for (const sx of [-1, 1]) {
    for (const rz of [-2.52, -1.10, 0.28]) {
      const tinggiPintu = rz === -1.10 ? 1.18 : 1.12;
      kotak(bodi, 0.05, tinggiPintu + 0.08, 1.16, abu, sx * 1.17, 1.48, rz);
      if (sx < 0 && rz === 0.28) {
        // Panel kontrol pompa air & kopling selang kuningan di sisi kiri depan bodi
        kotak(bodi, 0.06, 1.04, 1.06, 0x1e293b, sx * 1.19, 1.48, rz);
        for (let gi = 0; gi < 3; gi++) {
          const gauge = tabung(bodi, 0.07, 0.07, 0.04, 10, putih, sx * 1.22, 1.82, rz - 0.28 + gi * 0.28);
          gauge.rotation.z = Math.PI / 2;
        }
        for (const kz of [-0.24, 0.24]) {
          const kopling = tabung(bodi, 0.09, 0.09, 0.14, 10, 0xd9a62e, sx * 1.24, 1.22, rz + kz);
          kopling.rotation.z = Math.PI / 2;
        }
      } else if (sx > 0 && rz === 0.28) {
        // Gulungan selang pemadam merah di sisi kanan depan bodi
        kotak(bodi, 0.06, 1.04, 1.06, 0x1e293b, sx * 1.19, 1.48, rz);
        const reel = tabung(bodi, 0.34, 0.34, 0.26, 14, 0xb91c1c, sx * 1.21, 1.46, rz);
        reel.rotation.x = Math.PI / 2;
        tabung(bodi, 0.12, 0.12, 0.30, 10, perak, sx * 1.21, 1.46, rz).rotation.x = Math.PI / 2;
      } else {
        kotak(bodi, 0.05, tinggiPintu, 1.08, perak, sx * 1.19, 1.48, rz);
        for (let sl = -3; sl <= 3; sl++) {
          kotak(bodi, 0.06, 0.022, 1.04, abu, sx * 1.20, 1.48 + sl * 0.14, rz);
        }
        kotak(bodi, 0.06, 0.05, 0.42, krom, sx * 1.21, 0.98, rz); // gagang tarik rolling-door
      }
    }
  }
  // Tangga naik atap di sisi belakang bodi
  for (const sx of [0.58, 0.92]) kotak(bodi, 0.045, 1.72, 0.045, krom, sx, 1.68, -3.32);
  for (let ay = 0.98; ay <= 2.38; ay += 0.28) {
    kotak(bodi, 0.34, 0.032, 0.032, krom, 0.75, ay, -3.32);
  }
  // Identitas DAMKAR 113 depan & kanan-kiri atas bodi
  if (typeof kanvas === 'function') {
    for (const sx of [-1, 1]) {
      const plat = kanvas(bodi, 2.75, 0.36, '#991b1b', (ctx, cw, ch) => {
        ctx.fillStyle = '#fef08a'; ctx.font = 'bold 34px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('DAMKAR 113', cw / 2, ch / 2);
      }, sx * 1.20, 2.26, -1.10, [256, 44]);
      plat.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    }
    kanvas(bodi, 0.62, 0.14, '#11161c', (ctx, cw, ch) => {
      ctx.fillStyle = '#fef08a'; ctx.font = 'bold 36px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('DAMKAR 113', cw / 2, ch * 0.52);
    }, 0, 0.58, 3.66, [256, 64]);
  }

  // 6. Superstruktur Atap: Rel pengaman krom, tangga aluminium 2 tingkat, tabung hisap, MERIAM AIR, & LIGHTBAR LED!
  for (const sx of [-1.10, 1.10]) {
    kotak(bodi, 0.04, 0.04, 4.10, krom, sx, 2.74, -1.10);
    for (const tz of [-2.95, -1.10, 0.75]) {
      kotak(bodi, 0.04, 0.20, 0.04, krom, sx, 2.64, tz);
    }
  }
  // Tangga penyelamatan aluminium 2 tingkat di sisi kiri atap
  for (const tx of [-0.66, -0.10]) {
    kotak(bodi, 0.06, 0.15, 4.45, perak, tx, 2.68, -0.92);
  }
  for (let az = -2.92; az <= 1.08; az += 0.36) {
    tabung(bodi, 0.022, 0.022, 0.56, 6, perak, -0.38, 2.68, az).rotation.z = Math.PI / 2;
  }
  // Tabung penyimpanan selang hisap di sisi kanan atap
  tabung(bodi, 0.10, 0.10, 3.80, 10, abu, 0.68, 2.66, -1.05).rotation.x = Math.PI / 2;

  // Meriam semprot air (water cannon) krom berputar di atas dek pompa
  const porosMeriam = new THREE.Group();
  porosMeriam.position.set(0.18, 2.70, 0.88);
  bodi.add(porosMeriam);
  tabung(porosMeriam, 0.13, 0.16, 0.34, 12, merahTua, 0, 0, 0);
  tabung(porosMeriam, 0.09, 0.09, 0.24, 10, krom, 0, 0.22, 0);
  const nozel = tabung(porosMeriam, 0.055, 0.085, 0.72, 10, krom, 0, 0.30, 0.28);
  nozel.rotation.x = Math.PI / 2 - 0.18;
  tabung(porosMeriam, 0.075, 0.06, 0.12, 10, kuning, 0, 0.37, 0.62).rotation.x = Math.PI / 2 - 0.18;

  // Lightbar LED aerodinamis multi-ruang (merah - putih - biru - oranye) di atap kabin depan
  kotak(bodi, 1.78, 0.07, 0.32, gelap, 0, 2.75, 2.52);
  for (const sx of [-0.72, 0.72]) kotak(bodi, 0.08, 0.08, 0.26, abu, sx, 2.71, 2.52);
  const sirineKiri = kotak(bodi, 0.54, 0.16, 0.26, 0xef4444, -0.56, 2.86, 2.52, { emissive: 0xdc2626, opacity: 0.90 });
  const sirineTengah = kotak(bodi, 0.44, 0.15, 0.24, 0xf59e0b, 0, 2.86, 2.52, { emissive: 0xd97706, opacity: 0.92 });
  const sirineKanan = kotak(bodi, 0.54, 0.16, 0.26, 0x3b82f6, 0.56, 2.86, 2.52, { emissive: 0x1d4ed8, opacity: 0.90 });

  // Knalpot samping + turbo flame
  const apiKnalpot = kerucut(bodi, 0.08, 0.52, 8, 0x38bdf8, -0.82, 0.48, -3.65, { emissive: 0x0ea5e9, opacity: 0.80, depthWrite: false });
  apiKnalpot.rotation.x = -Math.PI / 2;
  apiKnalpot.visible = false;

  // 7. 4 Roda truk heavy-duty berbelok (depan) & berputar independen (pelek krom, lug ring, hub merah)
  const radiusRoda = 0.50;
  const rodaSemua = [];
  const rodaDepan = [];
  const daftarRoda = [];
  for (const rz of [2.18, -1.86]) {
    const depan = rz > 0;
    for (const rx of [-1.06, 1.06]) {
      const porosBelok = new THREE.Group();
      porosBelok.position.set(rx, radiusRoda, rz);
      g.add(porosBelok);

      const rodaSpin = new THREE.Group();
      porosBelok.add(rodaSpin);
      const lebarBan = depan ? 0.30 : 0.40;
      tabung(rodaSpin, radiusRoda, radiusRoda, lebarBan, 16, 0x161a20, 0, 0, 0).rotation.z = Math.PI / 2;
      const bibir = cincin(rodaSpin, radiusRoda * 0.72, 0.11, 6, 16, 0x111418, 0, 0, 0);
      bibir.rotation.y = Math.PI / 2;
      tabung(rodaSpin, radiusRoda * 0.54, radiusRoda * 0.54, lebarBan + 0.02, 12, krom, 0, 0, 0).rotation.z = Math.PI / 2;
      tabung(rodaSpin, 0.14, 0.14, lebarBan + 0.06, 10, merahTua, 0, 0, 0).rotation.z = Math.PI / 2;

      const entriRoda = { belok: porosBelok, spin: rodaSpin, depan, sisiX: rx };
      rodaSemua.push(entriRoda);
      if (depan) rodaDepan.push(entriRoda);
      daftarRoda.push(rodaSpin);
    }
  }

  g.userData.nama = 'Mobil Pemadam 113';
  // Metadata kontrol dinamis unit Damkar 113 (kompatibel penuh dengan kebakaran.js & uji.js)
  g.userData.damkar = {
    bodi,
    porosMeriam,
    nozel,
    sirine: [sirineKiri, sirineKanan, sirineTengah, stroboGrilKiri, stroboGrilKanan],
    roda: daftarRoda,
    pintu,
    sirineAktif: false,
    tangkiAir: 20, // % awal agar wajib mengisi air ke sungai/danau terdekat saat misi pertama!
    kapasitasAir: 100
  };
  // Metadata kendaraan penuh (bisa dikendarai pemain & buka/tutup pintu realistis oleh kru Damkar!)
  g.userData.kendaraan = {
    jenis: 'mobil',
    subJenis: 'mobil_pemadam',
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
    ujungKnalpot: { x: -0.82, y: 0.48, z: -3.45 },
    titikRodaJejak: [
      { x: -1.06, z: -1.86, lebar: 0.40 },
      { x: 1.06, z: -1.86, lebar: 0.40 }
    ],
    kursiSupir: { x: -0.52, y: 1.02, z: 2.30 },
    kursiPenumpang: [
      { x: 0.52, y: 1.02, z: 2.30 },
      { x: 0.0, y: 1.02, z: 1.62 }
    ],
    skalaSupir: 0.56,
    offsetAmbang: 1.74,
    ambangZ: 2.30,
    panjang: 7.10,
    lebar: 2.46,
    tinggi: 2.95,
    panjangSumbu: 4.04,
    lebarSumbu: 2.12,
    radiusRoda,
    massa: 7200,
    putaranRoda: 0,
    putaranRodaDepan: 0,
    sudutWheelie: 0,
    rollJatuh: 0,
    sudutStir: 0,
    kecepatan: 0,
    turbo: false
  };
}, { tipe: 'kendaraan' });
