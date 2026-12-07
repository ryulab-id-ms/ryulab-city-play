// Area Peternakan Kambing dan Sapi ('Peternakan') di bekas lokasi Pos Ronda (-106, -52)
// Dilengkapi gerbang kayu PETERNAKAN KAMBING & SAPI, 2 kandangTernak beratap, padang rumput pagar kayu
// terpisah untuk sapiTernak (kiri) dan kambingTernak (kanan), tempat pakan/minum, serta karakter Petani.
tambahBangunan({
  nama: 'Peternakan',
  tinggiPapan: 12,
  jenis: 'peternakan',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = -106, z = -52;
    const w = 28, d = 26;
    const meta = { punya3D: true };
    tambahUnit('peternakan', x, z, w, d, { tembus: true });

    // 2 Kandang ternak utama di sisi utara (-Z) kandang sapi (barat) & kandang kambing (timur)
    rintangan.push([x - 7.5, z - 8.2, 6.2, 4.4, meta]);
    tambahKolisi3D(x - 7.5, 0, z - 8.2, 6.2, 3.0, 4.4, { kategori: 'bangunan' });
    rintangan.push([x + 7.5, z - 8.2, 6.2, 4.4, meta]);
    tambahKolisi3D(x + 7.5, 0, z - 8.2, 6.2, 3.0, 4.4, { kategori: 'bangunan' });

    // Pagar batas peternakan belakang & kiri-kanan + pagar depan kiri/kanan (sisakan gerbang tengah terbuka)
    tambahKolisi3D(x, 0, z - 12.6, w, 1.35, 0.35, { kategori: 'bangunan' });
    for (const sx of [-1, 1]) {
      tambahKolisi3D(x + sx * 13.8, 0, z, 0.35, 1.35, d, { kategori: 'bangunan' });
      tambahKolisi3D(x + sx * 8.6, 0, z + 12.6, 10.6, 1.35, 0.35, { kategori: 'bangunan' });
    }
  },
  buat(g, b, { THREE, modeEtalase, kotak, silinder, tulisan, daftarAktor }) {
    const kayuTua = 0x5c3a21;
    const kayuPagar = 0x8a5a37;
    const rumputPadang = 0x5b8f38;
    const tanahJalur = 0xb59568;

    // 1. Hamparan rumput padang penggembalaan & jalur tanah masuk dari gerbang depan (+Z)
    kotak(g, 28, 0.10, 26, rumputPadang, 0, 0.05, 0);
    kotak(g, 4.6, 0.13, 24.4, tanahJalur, 0, 0.07, 0.4);
    kotak(g, 25.4, 0.13, 3.4, tanahJalur, 0, 0.07, -4.6);

    // 2. Pagar kayu keliling peternakan + penyekat antara kandang sapi (barat -X) & kandang kambing (timur +X)
    // Pagar belakang (-Z)
    for (const py of [0.52, 0.98]) kotak(g, 27.6, 0.13, 0.12, kayuPagar, 0, py, -12.6);
    for (let px = -13.8; px <= 13.8; px += 3.45) kotak(g, 0.20, 1.32, 0.20, kayuTua, px, 0.66, -12.6);
    // Pagar kiri (-X) & kanan (+X)
    for (const sx of [-13.8, 13.8]) {
      for (const py of [0.52, 0.98]) kotak(g, 0.12, 0.13, 25.4, kayuPagar, sx, py, 0);
      for (let pz = -12.6; pz <= 12.6; pz += 3.6) kotak(g, 0.20, 1.32, 0.20, kayuTua, sx, 0.66, pz);
    }
    // Pagar depan (+Z) kiri & kanan gerbang
    for (const sx of [-1, 1]) {
      for (const py of [0.52, 0.98]) kotak(g, 10.6, 0.13, 0.12, kayuPagar, sx * 8.5, py, 12.6);
      for (let k = 0; k <= 3; k++) {
        const px = sx * (3.2 + k * 3.53);
        kotak(g, 0.20, 1.32, 0.20, kayuTua, px, 0.66, 12.6);
      }
      // Pagar pembatas paddock dalam sepanjang jalur tengah (menyisakan pintu akses ke kandang)
      for (const py of [0.50, 0.94]) kotak(g, 0.11, 0.12, 13.6, kayuPagar, sx * 2.5, py, 4.4);
      for (let pz = -2.4; pz <= 11.2; pz += 3.4) kotak(g, 0.18, 1.24, 0.18, kayuTua, sx * 2.5, 0.62, pz);
    }

    // 3. Gapura kayu & papan nama PETERNAKAN KAMBING & SAPI di gerbang depan (+Z)
    for (const sx of [-3.1, 3.1]) {
      kotak(g, 0.30, 3.65, 0.30, kayuTua, sx, 1.82, 12.6);
    }
    kotak(g, 6.8, 0.24, 0.36, kayuTua, 0, 3.55, 12.6);
    tulisan(g, 'PETERNAKAN KAMBING & SAPI', 6.4, '#6b3e1b', 0, 3.18, 12.78);

    // Papan penanda kecil Area Sapi & Area Kambing
    tulisan(g, 'AREA SAPI', 3.2, '#7c3f2c', -7.5, 3.10, -6.3);
    tulisan(g, 'AREA KAMBING', 3.4, '#3f6212', 7.5, 3.10, -6.3);

    // 4. Dua Kandang Ternak, kawanan Sapi (kiri/-X), & kawanan Kambing (kanan/+X)
    if (typeof buatProperti === 'function') {
      buatProperti('kandangTernak', THREE, g, { x: -7.5, y: 0.10, z: -8.2, warnaAtap: 0x7c3f2c, tanpaLOD: modeEtalase });
      buatProperti('kandangTernak', THREE, g, { x: 7.5, y: 0.10, z: -8.2, warnaAtap: 0x4d5d38, tanpaLOD: modeEtalase });

      // 4 Sapi ternak di padang barat (-X)
      const daftarSapi = [
        { x: -9.8, z: 1.5, putarY: 0.65, varian: 'perah' },
        { x: -5.4, z: 4.8, putarY: -0.45, varian: 'limousin' },
        { x: -10.2, z: 7.6, putarY: 1.35, varian: 'perah' },
        { x: -6.2, z: -1.6, putarY: 2.35, varian: 'limousin' }
      ];
      for (const s of daftarSapi) {
        buatProperti('sapiTernak', THREE, g, { x: s.x, y: 0.10, z: s.z, putarY: s.putarY, varian: s.varian, tanpaLOD: modeEtalase });
      }

      // 5 Kambing ternak di padang timur (+X)
      const daftarKambing = [
        { x: 6.2, z: 1.2, putarY: -0.75, varian: 'putih' },
        { x: 10.4, z: 3.4, putarY: -2.1, varian: 'cokelat' },
        { x: 7.4, z: 6.6, putarY: 0.45, varian: 'hitam' },
        { x: 10.8, z: 8.6, putarY: -1.4, varian: 'putih' },
        { x: 5.8, z: -1.8, putarY: 2.6, varian: 'cokelat' }
      ];
      for (const k of daftarKambing) {
        buatProperti('kambingTernak', THREE, g, { x: k.x, y: 0.10, z: k.z, putarY: k.putarY, varian: k.varian, tanpaLOD: modeEtalase });
      }
    }

    // 5. Kaleng susu (milk can) & karung pakan di dekat gerbang dalam
    for (const mx of [-1.55, -1.10]) {
      silinder(g, 0.18, 0.56, 0xcbd5e1, mx, 0.38, 9.6, 10);
      silinder(g, 0.12, 0.12, 0x94a3b8, mx, 0.72, 9.6, 10);
    }
    kotak(g, 0.72, 0.44, 0.50, 0xc29b61, 1.45, 0.32, 9.5);
    kotak(g, 0.68, 0.40, 0.46, 0xb58d52, 1.48, 0.72, 9.52);

    // 6. Karakter Petani pengurus peternakan di jalur tengah dekat kandang
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const dtPetani = DAFTAR_TOKOH.find(tk => tk.nama === 'Petani');
      if (dtPetani) {
        const aktorPeternak = buatKarakter(THREE, { ...dtPetani, lambai: false });
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtPetani.tinggi || 1.0) : 0.72;
        aktorPeternak.scale.setScalar(sk);
        aktorPeternak.position.set(0.2, 0.13, 3.8);
        aktorPeternak.rotation.y = -Math.PI * 0.32;
        aktorPeternak.userData.namaTokoh = 'Petani';
        // Pasang garpu jerami / alat pakan di genggaman tangan kanan Petani agar tidak mengayunkan tangan kosong
        if (aktorPeternak.userData && aktorPeternak.userData.sendi && aktorPeternak.userData.sendi.lenganKanan) {
          const sikuR = aktorPeternak.userData.sendi.lenganKanan.siku;
          const garpu = new THREE.Group();
          garpu.position.set(0, -0.34, 0.04);
          garpu.rotation.set(Math.PI * 0.72, 0, 0);
          silinder(garpu, 0.025, 1.25, 0x8a5a37, 0, 0.45, 0, 6);
          kotak(garpu, 0.34, 0.05, 0.05, 0x475569, 0, 1.08, 0);
          for (const gx of [-0.14, 0, 0.14]) kotak(garpu, 0.03, 0.24, 0.03, 0x64748b, gx, 1.20, 0);
          sikuR.add(garpu);
        }
        g.add(aktorPeternak);
        daftarAktor(aktorPeternak);
      }
    }
  }
});

