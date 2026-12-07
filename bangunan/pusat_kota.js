// Kompleks Gedung Pusat Kota realistis:
// 1. Menara Utama pencakar langit 'RYULAB CITY TOWER' (tinggi 38m):
//    - Pintu Kaca Geser Otomatis dijaga karakter Security di depan pintu masuk.
//    - Lobi Korporat berkaca dengan karakter Receptionist standby di meja resepsionis,
//      karpet merah menuju Lift interaktif, sofa tamu, & tanaman hias.
//    - Lift interaktif (Lantai 1 Lobi <-> Lantai Penthouse y=31.0m) dengan pintu geser & kabin bergerak.
//    - Ruangan Boss RYULAB di Lantai Penthouse berpemandangan kaca panorama 270 derajat,
//      meja eksekutif CEO, karakter Boss Raden (karakter_boss_raden.js) yang dikawal 2 Bodyguard kekar.
//    - Plang Merah Tulisan Putih 'RYULAB CITY TOWER' di mahkota & kanopi lobi, helipad + menara antena.
// 2. 4 Gedung Perkantoran Modern bertingkat dengan podium kaca, kanopi, grid curtain wall, & rooftop chiller.
// 3. Plaza Pusat Kota berpaving granit dengan air mancur bundar & pohon peneduh.

tambahBangunan({
  nama: 'Pusat kota',
  tinggiPapan: 46,
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const meta = { punya3D: true };

    // 1. Menara Utama RYULAB CITY TOWER di (60, -112), tapak 14m x 12m, tinggi 38m
    const ux = 60, uz = -112, uw = 14, ud = 12, ut = 38;
    const hLobi = 5.2;
    const yBoss = 31.0;
    const hBoss = 5.2;
    tambahUnit('menaraUtama', ux, uz, uw, ud, { tembus: true, t: ut, c: 0x334155 });
    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Lobi RYULAB CITY TOWER', x: ux, z: uz, w: uw, d: ud, yDasar: 0, tinggiPlafon: hLobi - 0.1, tebalDinding: 0.36 });
      tambahAreaRuangan({ nama: 'Ruangan Boss RYULAB', x: ux, z: uz, w: uw, d: ud, yDasar: yBoss, tinggiPlafon: hBoss - 0.1, tebalDinding: 0.36 });
    }
    // Lantai 1 Lobi & Badan Menara Tengah (di antara plafon Lobi dan lantai Penthouse)
    tambahKolisi3D(ux, -0.02, uz, 15.0, 0.16, 13.0, { kategori: 'lantai' });
    tambahKolisi3D(ux, hLobi, uz, uw + 0.4, (yBoss - 0.20) - hLobi, ud + 0.4, { kategori: 'bangunan' });

    // Dinding & Perabot Lantai 1 Lobi (tengah x=-2..+2 terbuka lebar menuju Lift!)
    const dindingLobi = [
      [ux, uz - ud / 2 + 0.18, uw, 0.36, hLobi],            // belakang utara
      [ux - uw / 2 + 0.18, uz, 0.36, ud - 0.80, hLobi],     // kiri barat
      [ux + uw / 2 - 0.18, uz, 0.36, ud - 0.80, hLobi],     // kanan timur
      // Dinding depan selatan dengan celah pintu kaca geser lebar 4.0m (x: 58..62)
      [ux - 4.50, uz + ud / 2 - 0.18, 4.96, 0.36, hLobi],
      [ux + 4.50, uz + ud / 2 - 0.18, 4.96, 0.36, hLobi],
      // Dinding samping ruang Lift Lobi (dinding utara menjadi belakang poros; kabin tengah terbuka untuk naik lift)
      [ux - 1.56, uz - 4.72, 0.44, 1.72, hLobi],
      [ux + 1.56, uz - 4.72, 0.44, 1.72, hLobi],
      // Meja Resepsionis di sayap kiri lobi & Area Sofa Tunggu di sayap kanan lobi
      [ux - 3.85, uz - 0.30, 3.20, 0.88, 1.12],             // meja resepsionis
      [ux + 4.85, uz + 1.50, 1.10, 2.30, 0.90],             // sofa tunggu kanan depan
      [ux + 4.85, uz - 1.40, 1.10, 2.30, 0.90],             // sofa tunggu kanan belakang
      [ux + 3.55, uz + 0.05, 0.78, 1.40, 0.52]              // meja tamu lobi
    ];
    for (const [cx, cz, cw, cd, ch] of dindingLobi) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0.08, cz, cw, ch, cd);
    }
    tambahKolisi3D(ux, 3.45, uz + ud / 2 - 0.18, 4.0, hLobi - 3.45, 0.36, { kategori: 'bangunan' });

    // Lantai Penthouse Ruangan Boss (yBoss = 31.0 .. 36.2) — hanya di RINTANGAN_3D agar tidak menghalangi Lobi!
    tambahKolisi3D(ux, yBoss - 0.16, uz, uw + 0.2, 0.16, ud + 0.2, { kategori: 'lantai' });
    tambahKolisi3D(ux, yBoss + hBoss, uz, uw + 0.4, ut - (yBoss + hBoss), ud + 0.4, { kategori: 'bangunan' });
    const kolisiPenthouse = [
      // 4 Dinding kaca panorama pengaman keliling Ruangan Boss
      [ux, uz - ud / 2 + 0.18, uw, 0.36, hBoss],
      [ux, uz + ud / 2 - 0.18, uw, 0.36, hBoss],
      [ux - uw / 2 + 0.18, uz, 0.36, ud - 0.60, hBoss],
      [ux + uw / 2 - 0.18, uz, 0.36, ud - 0.60, hBoss],
      // Dinding samping & belakang ruang Lift Penthouse
      [ux, uz - 5.56, 3.40, 0.36, hBoss],
      [ux - 1.56, uz - 4.72, 0.44, 1.72, hBoss],
      [ux + 1.56, uz - 4.72, 0.44, 1.72, hBoss],
      // Perabot Ruangan Boss (meja eksekutif CEO, kursi pimpinan, sofa VIP barat, lemari trofi timur)
      [ux, uz + 2.35, 3.40, 1.15, 0.98],
      [ux, uz + 4.30, 0.96, 0.90, 1.35],
      [ux - 5.15, uz - 0.35, 1.15, 3.10, 0.92],
      [ux - 3.75, uz - 0.35, 0.85, 1.70, 0.52],
      [ux + 6.05, uz - 0.20, 0.85, 3.80, 2.80]
    ];
    for (const [cx, cz, cw, cd, ch] of kolisiPenthouse) {
      tambahKolisi3D(cx, yBoss, cz, cw, ch, cd, { kategori: ch > 3.5 ? 'bangunan' : 'objek' });
    }

    // 2. Empat Gedung Perkantoran Modern Pendukung — masing-masing memiliki Lobi Kaca Lantai 1 berruangan & pintu fungsional!
    [
      [-16, -12, 24, 0x476582, 'GRAHA RYULAB'],
      [16, -12, 22, 0x8f6b4e, 'WISMA NUSANTARA'],
      [-18, 4, 19, 0x4e7562, 'MENARA BARAT'],
      [18, 4, 28, 0x64748b, 'MENARA TIMUR']
    ].forEach(([dx, dz, t, c, namaGedung]) => {
      const mx = 60 + dx, mz = -95 + dz, mw = 10, md = 10, hl = 3.8;
      tambahUnit('menara', mx, mz, mw, md, { tembus: true, t, c, namaGedung });
      if (typeof tambahAreaRuangan === 'function') {
        tambahAreaRuangan({ nama: `Lobi ${namaGedung}`, x: mx, z: mz, w: mw, d: md, tinggiPlafon: hl - 0.1, tebalDinding: 0.28 });
      }
      tambahKolisi3D(mx, hl, mz, mw + 0.3, t - hl, md + 0.3, { kategori: 'bangunan' });
      const dM = [
        [mx, mz - 4.86, 10.0, 0.28, hl],
        [mx - 4.86, mz, 0.28, 9.36, hl],
        [mx + 4.86, mz, 0.28, 9.36, hl],
        [mx - 3.20, mz + 4.86, 3.56, 0.28, hl],
        [mx + 3.20, mz + 4.86, 3.56, 0.28, hl],
        [mx, mz - 2.60, 3.20, 0.85, 1.05]
      ];
      for (const [cx, cz, cw, cd, ch] of dM) {
        rintangan.push([cx, cz, cw, cd, meta]);
        tambahKolisi3D(cx, 0.08, cz, cw, ch, cd, { kategori: ch > 2 ? 'bangunan' : 'objek' });
      }
      tambahKolisi3D(mx, 2.75, mz + 4.86, 2.80, hl - 2.75, 0.28, { kategori: 'bangunan' });
    });

    // 3. Plaza Pusat Kota & Air Mancur Bundar di tengah (60, -92)
    tambahUnit('plazaKota', 60, -92, 24, 16, { tembus: true });
    tambahKolisi3D(60, -0.02, -94, 46, 0.10, 34, { kategori: 'lantai' });
    rintangan.push([60, -92, 4.6, 4.6, meta]);
    tambahKolisi3D(60, 0.08, -92, 4.6, 1.6, 4.6);
  },
  pembuat: {
    menaraUtama(g, b, { THREE, modeEtalase, kotak, kotakKaca, silinder, kerucut, tulisan, daftarPintu, daftarAktor }) {
      const w = b.w, d = b.d, t = b.t || 38;
      const hLobi = 5.2;
      const yBoss = 31.0;
      const hBoss = 5.2;
      const bajaGelap = 0x1e293b;
      const bajaTerang = 0x475569;
      const kacaBiru = 0x38bdf8;
      const kacaLobi = 0x9bd3e6;
      const marmer = 0xe2e8f0;
      const merahPlang = '#dc2626';
      const merahHex = 0xdc2626;
      const emasHex = 0xd9a62e;
      const kayuMewah = 0x3f2314;
      const kulitGelap = 0x18181b;
      const krom = 0xd4d8de;

      // =====================================================================
      // 1. LANTAI 1: LOBI UTAMA RYULAB CITY TOWER (y = 0 .. 5.2m)
      // =====================================================================
      kotak(g, w + 1.2, 0.14, d + 1.2, marmer, 0, 0.07, 0);
      // Karpet merah VIP dari pintu kaca geser langsung menuju Lift RYULAB
      kotak(g, 2.50, 0.02, 9.20, 0x991b1b, 0, 0.15, 0.90);
      kotak(g, 2.66, 0.015, 9.24, emasHex, 0, 0.145, 0.90);
      // Plafon lobi & strip lampu LED modern
      kotak(g, w - 0.2, 0.22, d - 0.2, 0xf1f5f9, 0, hLobi - 0.11, 0);
      for (const lx of [-3.6, 0, 3.6]) kotak(g, 0.24, 0.05, 8.8, 0xfef9c3, lx, hLobi - 0.24, 0.4);

      kotak(g, w, hLobi, 0.36, bajaGelap, 0, hLobi / 2, -d / 2 + 0.18);
      for (const s of [-1, 1]) {
        const xd = s * (w / 2 - 0.18);
        kotak(g, 0.36, 0.90, d - 0.80, bajaGelap, xd, 0.45, 0);
        kotak(g, 0.36, 0.95, d - 0.80, bajaGelap, xd, hLobi - 0.475, 0);
        kotakKaca(g, 0.10, hLobi - 1.85, d - 1.40, kacaLobi, 0.32, xd, hLobi / 2, 0);
        // Segmen kaca depan kiri & kanan pintu lobi
        const xc = s * 4.50;
        const zd = d / 2 - 0.18;
        kotak(g, 4.96, 0.80, 0.36, bajaGelap, xc, 0.40, zd);
        kotak(g, 4.96, 1.00, 0.36, bajaGelap, xc, hLobi - 0.50, zd);
        kotakKaca(g, 4.40, hLobi - 1.80, 0.10, kacaLobi, 0.30, xc, hLobi / 2, zd);
      }
      // Ambang atas pintu lobi + Kanopi kaca depan bertiang marmer
      kotak(g, 4.0, hLobi - 3.45, 0.36, bajaGelap, 0, 3.45 + (hLobi - 3.45) / 2, d / 2 - 0.18);
      kotak(g, 8.8, 0.24, 3.2, bajaGelap, 0, 4.65, d / 2 + 1.55);
      kotakKaca(g, 8.2, 0.08, 2.6, kacaLobi, 0.44, 0, 4.78, d / 2 + 1.55);
      for (const tx of [-4.0, 4.0]) silinder(g, 0.22, 4.55, marmer, tx, 2.30, d / 2 + 2.95, 10);

      // Pos Podium Security ramping di sisi kiri luar pintu utama (tidak menghalangi pintu!)
      kotak(g, 0.62, 1.06, 0.52, bajaGelap, -3.72, 0.67, d / 2 + 0.95);
      kotak(g, 0.66, 0.06, 0.56, merahHex, -3.72, 1.22, d / 2 + 0.95);
      tulisan(g, 'SECURITY', 0.95, '#1e293b', -3.72, 0.85, d / 2 + 1.23);

      // Pintu Kaca Geser Otomatis Lobi RYULAB CITY TOWER
      const wrapPintu = new THREE.Group();
      wrapPintu.position.set(0, 0, d / 2 - 0.18);
      g.add(wrapPintu);
      const buatDaunLobi = (px) => {
        const daun = new THREE.Group();
        kotakKaca(daun, 1.88, 3.24, 0.08, kacaLobi, 0.42, 0, 1.72, 0);
        kotak(daun, 1.98, 0.14, 0.12, merahHex, 0, 0.12, 0);
        kotak(daun, 1.98, 0.14, 0.12, merahHex, 0, 3.36, 0);
        kotak(daun, 0.08, 0.85, 0.16, krom, 0, 1.55, 0.06);
        daun.position.set(px, 0, 0);
        wrapPintu.add(daun);
        return daun;
      };
      const lampuSensor = kotak(g, 0.46, 0.12, 0.18, 0x38c96b, 0, 3.65, d / 2 + 0.05);
      daftarPintu({
        nama: 'Pintu Lobi Ryulab City Tower',
        jenisGerak: 'geser',
        xDunia: b.x,
        zDunia: b.z + d / 2 - 0.18,
        lebar: 4.0,
        tinggi: 3.45,
        tebal: 0.5,
        daunKiri: buatDaunLobi(-1.0),
        daunKanan: buatDaunLobi(1.0),
        geserMax: 1.78,
        lampu: lampuSensor
      });

      // Meja Resepsionis Korporat di sayap kiri lobi (-3.85, -0.30) + komputer & papan RECEPTIONIST
      kotak(g, 3.16, 1.02, 0.84, marmer, -3.85, 0.65, -0.30);
      kotak(g, 3.22, 0.08, 0.90, merahHex, -3.85, 1.18, -0.30);
      kotak(g, 0.62, 0.38, 0.05, 0x0f172a, -3.85, 1.48, -0.22); // monitor resepsionis
      kotak(g, 0.56, 0.32, 0.06, 0x38bdf8, -3.85, 1.48, -0.24); // layar monitor ke arah resepsionis
      kotak(g, 0.12, 0.14, 0.12, krom, -3.85, 1.28, -0.22);
      kotak(g, 0.42, 0.04, 0.24, 0xf8fafc, -2.90, 1.24, -0.28); // buku tamu
      tulisan(g, 'RECEPTIONIST', 2.2, '#1e293b', -3.85, 0.72, 0.14);

      // Area Sofa Tunggu VIP di sayap kanan lobi + Meja Tamu & Tanaman Hias Sudut
      for (const sz of [1.50, -1.40]) {
        kotak(g, 1.02, 0.40, 2.20, 0x334155, 4.85, 0.34, sz);
        kotak(g, 0.22, 0.50, 2.20, bajaGelap, 5.26, 0.74, sz);
      }
      kotak(g, 0.74, 0.44, 1.36, marmer, 3.55, 0.36, 0.05);
      kotakKaca(g, 0.78, 0.05, 1.40, kacaLobi, 0.55, 3.55, 0.60, 0.05);
      for (const [px, pz] of [[-5.8, 4.4], [5.8, 4.4], [-5.8, -4.4], [5.8, -4.4]]) {
        silinder(g, 0.32, 0.54, 0x334155, px, 0.41, pz, 10);
        silinder(g, 0.08, 0.90, 0x5c4033, px, 1.05, pz, 8);
        kerucut(g, 0.58, 1.25, 0x15803d, px, 1.80, pz, 10);
      }

      // =====================================================================
      // 2. POROS & PINTU LIFT INTERAKTIF (LANTAI 1 LOBI & LANTAI PENTHOUSE)
      // =====================================================================
      const buatBingkaiDanPintuLift = (yLantai, teksAtas) => {
        // Dinding samping & belakang poros lift (tengah hollow untuk kabin lift)
        kotak(g, 3.40, hLobi - 0.2, 0.34, bajaTerang, 0, yLantai + (hLobi - 0.2) / 2, -5.56);
        kotak(g, 0.42, hLobi - 0.2, 1.72, bajaTerang, -1.56, yLantai + (hLobi - 0.2) / 2, -4.72);
        kotak(g, 0.42, hLobi - 0.2, 1.72, bajaTerang, 1.56, yLantai + (hLobi - 0.2) / 2, -4.72);
        kotak(g, 3.40, hLobi - 2.95, 0.24, bajaGelap, 0, yLantai + 2.82 + (hLobi - 2.95) / 2, -3.90);
        // Lis bingkai pintu lift stainless + panel tombol panggil
        kotak(g, 2.74, 0.14, 0.26, krom, 0, yLantai + 2.78, -3.86);
        for (const sx of [-1.34, 1.34]) kotak(g, 0.14, 2.78, 0.26, krom, sx, yLantai + 1.39, -3.86);
        kotak(g, 0.24, 0.46, 0.08, bajaGelap, 1.58, yLantai + 1.48, -3.80);
        const lampu = kotak(g, 0.12, 0.14, 0.09, 0xf59e0b, 1.58, yLantai + 1.56, -3.77);
        tulisan(g, teksAtas, 3.1, merahPlang, 0, yLantai + 3.42, -3.76);

        // 2 Daun pintu geser lift stainless steel
        const daunKiri = new THREE.Group();
        kotak(daunKiri, 1.24, 2.70, 0.08, krom, 0, 1.35, 0);
        kotak(daunKiri, 0.04, 2.50, 0.10, bajaGelap, 0.60, 1.35, 0);
        daunKiri.position.set(-0.63, yLantai, -3.86);
        g.add(daunKiri);

        const daunKanan = new THREE.Group();
        kotak(daunKanan, 1.24, 2.70, 0.08, krom, 0, 1.35, 0);
        kotak(daunKanan, 0.04, 2.50, 0.10, bajaGelap, -0.60, 1.35, 0);
        daunKanan.position.set(0.63, yLantai, -3.86);
        g.add(daunKanan);

        return { daunKiri, daunKanan, lampu };
      };

      const liftLobi = buatBingkaiDanPintuLift(0.14, 'LIFT -> RUANGAN BOSS');
      const liftBoss = buatBingkaiDanPintuLift(yBoss, 'LIFT -> LOBI LANTAI 1');

      // Kabin Lift 3D Bergerak Vertikal (Lantai 1 <-> Penthouse Ruangan Boss)
      const kabinLift = new THREE.Group();
      kabinLift.position.set(0, 0.14, -4.65);
      kotak(kabinLift, 2.48, 0.10, 1.48, marmer, 0, 0.05, 0);             // lantai kabin marmer
      kotak(kabinLift, 2.48, 0.12, 1.48, 0x0f172a, 0, 2.66, 0);           // atap kabin
      kotak(kabinLift, 1.80, 0.05, 0.90, 0xfef9c3, 0, 2.58, 0);           // lampu plafon kabin
      kotak(kabinLift, 2.46, 2.62, 0.10, bajaGelap, 0, 1.35, -0.70);      // dinding belakang kabin
      kotakKaca(kabinLift, 1.85, 1.40, 0.04, 0xcbd5e1, 0.65, 0, 1.55, -0.63); // cermin interior lift
      kotak(kabinLift, 2.10, 0.06, 0.08, emasHex, 0, 1.02, -0.58);        // pegangan handrail emas
      for (const sx of [-1.20, 1.20]) {
        kotak(kabinLift, 0.08, 2.62, 1.44, bajaTerang, sx, 1.35, 0);
      }
      g.add(kabinLift);

      if (!modeEtalase && typeof daftarkanLift === 'function') {
        daftarkanLift({
          id: 'lift_ryulab_tower',
          nama: 'Lift RYULAB CITY TOWER',
          xDunia: b.x,
          zPintuDunia: b.z - 3.86,
          zKabinDunia: b.z - 4.65,
          zKeluarDunia: b.z - 2.60,
          geserMax: 0.92,
          jarakInteraksi: 3.1,
          kabin: kabinLift,
          lantai: [
            { nama: 'Lobi RYULAB (Lantai 1)', nomor: 1, y: 0.14, ...liftLobi },
            { nama: 'Ruangan Boss RYULAB (Penthouse)', nomor: 10, y: yBoss, ...liftBoss }
          ]
        });
      }

      // =====================================================================
      // 3. BADAN MENARA TENGAH (y = 5.2 .. 30.8m)
      // =====================================================================
      const tinggiTengah = (yBoss - 0.16) - hLobi;
      kotak(g, w, tinggiTengah, d, bajaGelap, 0, hLobi + tinggiTengah / 2, 0);
      for (let y = hLobi + 1.8; y < yBoss - 1.0; y += 3.2) {
        kotakKaca(g, w + 0.14, 2.10, d - 1.2, kacaBiru, 0.56, 0, y, 0);
        kotakKaca(g, w - 1.2, 2.10, d + 0.14, kacaBiru, 0.56, 0, y, 0);
        kotak(g, w + 0.26, 0.28, d + 0.26, bajaTerang, 0, y - 1.22, 0);
      }

      // =====================================================================
      // 4. LANTAI PENTHOUSE: RUANGAN BOSS RYULAB (y = 31.0 .. 36.2m)
      // =====================================================================
      // Lantai parket kayu walnut mewah + bingkai marmer & karpet eksekutif
      kotak(g, w, 0.20, d, kayuMewah, 0, yBoss - 0.10, 0);
      kotak(g, 3.20, 0.02, 7.20, 0x7f1d1d, 0, yBoss + 0.015, -0.35);
      kotak(g, 3.36, 0.015, 7.36, emasHex, 0, yBoss + 0.01, -0.35);
      // Plafon Penthouse & lampu gantung bar modern
      kotak(g, w + 0.2, 0.24, d + 0.2, 0xf8fafc, 0, yBoss + hBoss - 0.12, 0);
      for (const lx of [-3.6, 0, 3.6]) kotak(g, 0.24, 0.05, 8.8, 0xfef9c3, lx, yBoss + hBoss - 0.26, 0.2);
      kotak(g, 3.6, 0.10, 0.35, emasHex, 0, yBoss + hBoss - 0.55, 2.35);
      kotak(g, 3.4, 0.06, 0.24, 0xfef08a, 0, yBoss + hBoss - 0.61, 2.35);

      // Dinding Utara solid elegan dengan emblem RYULAB EXECUTIVE & 3 Dinding Kaca Panorama 270 derajat!
      kotak(g, w, hBoss, 0.36, bajaGelap, 0, yBoss + hBoss / 2, -d / 2 + 0.18);
      tulisan(g, 'RYULAB EXECUTIVE', 3.4, merahPlang, -4.3, yBoss + 3.05, -d / 2 + 0.42);
      tulisan(g, 'BOSS RADEN SUITE', 3.4, '#0f172a', 4.3, yBoss + 3.05, -d / 2 + 0.42);

      // Dinding kaca panorama Selatan (+Z, belakang meja Boss Raden menghadap pemandangan kota!)
      kotak(g, w, 0.56, 0.36, bajaGelap, 0, yBoss + 0.28, d / 2 - 0.18);
      kotak(g, w, 0.56, 0.36, bajaGelap, 0, yBoss + hBoss - 0.28, d / 2 - 0.18);
      kotakKaca(g, w - 0.8, hBoss - 1.12, 0.10, kacaLobi, 0.26, 0, yBoss + hBoss / 2, d / 2 - 0.18);
      // Dinding kaca panorama Barat & Timur
      for (const s of [-1, 1]) {
        const xd = s * (w / 2 - 0.18);
        kotak(g, 0.36, 0.56, d - 0.60, bajaGelap, xd, yBoss + 0.28, 0);
        kotak(g, 0.36, 0.56, d - 0.60, bajaGelap, xd, yBoss + hBoss - 0.28, 0);
        kotakKaca(g, 0.10, hBoss - 1.12, d - 1.0, kacaLobi, 0.26, xd, yBoss + hBoss / 2, 0);
      }

      // Meja Eksekutif CEO Boss Raden di sisi selatan panorama (x=0, z=+2.35)
      kotak(g, 3.36, 0.88, 1.10, kayuMewah, 0, yBoss + 0.44, 2.35);
      kotak(g, 3.44, 0.08, 1.18, kulitGelap, 0, yBoss + 0.92, 2.35);
      kotak(g, 3.20, 0.04, 0.06, emasHex, 0, yBoss + 0.78, 1.79); // aksen garis emas depan meja
      // Dual monitor CEO, laptop, & papan nama BOSS RADEN
      for (const mx of [-0.55, 0.55]) {
        kotak(g, 0.68, 0.42, 0.05, 0x0f172a, mx, yBoss + 1.24, 2.22);
        kotak(g, 0.62, 0.36, 0.06, 0x38bdf8, mx, yBoss + 1.24, 2.24);
        kotak(g, 0.10, 0.16, 0.10, krom, mx, yBoss + 1.02, 2.22);
      }
      const plangBoss = tulisan(g, 'BOSS RADEN - CEO', 2.4, merahPlang, 0, yBoss + 0.54, 1.76);
      if (plangBoss && plangBoss.rotation) plangBoss.rotation.y = Math.PI;

      // Kursi Eksekutif Kulit Hitam Sandaran Tinggi di belakang Boss Raden (x=0, z=+4.30)
      silinder(g, 0.40, 0.08, krom, 0, yBoss + 0.08, 4.30, 10);
      silinder(g, 0.08, 0.48, krom, 0, yBoss + 0.34, 4.30, 8);
      kotak(g, 0.84, 0.14, 0.78, kulitGelap, 0, yBoss + 0.58, 4.30);
      kotak(g, 0.82, 1.05, 0.16, kulitGelap, 0, yBoss + 1.12, 4.64);
      kotak(g, 0.68, 0.14, 0.18, merahHex, 0, yBoss + 1.56, 4.60);

      // Sofa VIP Tamu di sayap barat Penthouse & Lemari Buku/Trofi Emas di sayap timur
      kotak(g, 1.05, 0.42, 3.00, kulitGelap, -5.15, yBoss + 0.24, -0.35);
      kotak(g, 0.24, 0.56, 3.00, 0x27272a, -5.58, yBoss + 0.68, -0.35);
      kotak(g, 0.82, 0.42, 1.65, marmer, -3.75, yBoss + 0.24, -0.35);
      kotakKaca(g, 0.86, 0.05, 1.70, kacaLobi, 0.55, -3.75, yBoss + 0.48, -0.35);

      kotak(g, 0.78, 2.70, 3.70, kayuMewah, 6.05, yBoss + 1.35, -0.20);
      for (const ry of [0.65, 1.30, 1.95]) {
        kotak(g, 0.62, 0.06, 3.45, emasHex, 5.95, yBoss + ry, -0.20);
      }
      for (const tz of [-1.1, -0.2, 0.7]) {
        silinder(g, 0.11, 0.36, emasHex, 5.88, yBoss + 2.16, tz, 10); // piala/trofi korporat
      }
      for (const [px, pz] of [[-5.6, 4.5], [5.6, 4.5]]) {
        silinder(g, 0.30, 0.50, 0x1e293b, px, yBoss + 0.25, pz, 10);
        silinder(g, 0.08, 0.85, 0x5c4033, px, yBoss + 0.88, pz, 8);
        kerucut(g, 0.55, 1.20, 0x15803d, px, yBoss + 1.60, pz, 10);
      }

      // Mahkota atas di atas plafon Penthouse (y = 36.2 .. 38.0) & Sirip vertikal arsitektur 4 sisi menara
      kotak(g, w, t - (yBoss + hBoss), d, bajaGelap, 0, (yBoss + hBoss) + (t - (yBoss + hBoss)) / 2, 0);
      for (let fx = -w / 2 + 0.6; fx <= w / 2 - 0.5; fx += 2.6) {
        kotak(g, 0.22, t - hLobi, 0.34, krom, fx, hLobi + (t - hLobi) / 2, d / 2 + 0.12);
        kotak(g, 0.22, t - hLobi, 0.34, krom, fx, hLobi + (t - hLobi) / 2, -d / 2 - 0.12);
      }
      for (let fz = -d / 2 + 1.0; fz <= d / 2 - 0.9; fz += 2.5) {
        kotak(g, 0.34, t - hLobi, 0.22, krom, w / 2 + 0.12, hLobi + (t - hLobi) / 2, fz);
        kotak(g, 0.34, t - hLobi, 0.22, krom, -w / 2 - 0.12, hLobi + (t - hLobi) / 2, fz);
      }

      // =====================================================================
      // 5. MAHKOTA PUNCAK, HELIPAD 'H', ANTENA, & PLANG MERAH 'RYULAB CITY TOWER'
      // =====================================================================
      kotak(g, w + 0.6, 1.4, d + 0.6, bajaGelap, 0, t + 0.7, 0);
      kotak(g, w + 0.8, 0.35, d + 0.8, merahHex, 0, t + 1.45, 0);

      kotak(g, 14.4, 3.0, 0.45, merahHex, 0, t + 2.9, d / 2 + 0.15);
      tulisan(g, 'RYULAB CITY TOWER', 14.0, merahPlang, 0, t + 2.9, d / 2 + 0.42);
      const plangBel = tulisan(g, 'RYULAB CITY TOWER', 14.0, merahPlang, 0, t + 2.9, -d / 2 - 0.42);
      if (plangBel && plangBel.rotation) plangBel.rotation.y = Math.PI;
      kotak(g, 8.8, 1.85, 0.28, merahHex, 0, 5.65, d / 2 + 3.05);
      tulisan(g, 'RYULAB CITY TOWER', 8.5, merahPlang, 0, 5.65, d / 2 + 3.22);

      silinder(g, 4.2, 0.18, 0x334155, 0, t + 1.55, 0, 20);
      kotak(g, 0.45, 0.05, 3.0, 0xfacc15, -1.1, t + 1.66, 0);
      kotak(g, 0.45, 0.05, 3.0, 0xfacc15, 1.1, t + 1.66, 0);
      kotak(g, 2.2, 0.05, 0.45, 0xfacc15, 0, t + 1.66, 0);
      silinder(g, 0.16, 7.5, krom, 4.6, t + 5.2, -3.6, 8);
      kotak(g, 0.45, 0.45, 0.45, 0xef4444, 4.6, t + 9.0, -3.6);

      // =====================================================================
      // 6. KARAKTER RYULAB CITY TOWER:
      //    - Security berjaga di depan pintu utama
      //    - Receptionist standby menerima tamu di meja resepsionis lobi
      //    - Boss Raden (karakter_boss_raden.js) di Ruangan Boss Penthouse
      //    - 2 Bodyguard tinggi kekar jas hitam & kacamata hitam mengawal Boss Raden
      // =====================================================================
      if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
        const pasangAktorTower = (namaTokoh, labelNama, lx, ly, lz, rotY, gerakTugas) => {
          const dt = DAFTAR_TOKOH.find(tk => tk.nama === namaTokoh);
          if (!dt) return null;
          const aktor = buatKarakter(THREE, { ...dt, lambai: false });
          const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : (0.72 * (dt.tinggi || 1.0));
          aktor.scale.setScalar(sk);
          aktor.position.set(lx, ly, lz);
          aktor.rotation.y = rotY;
          aktor.userData.nama = labelNama || namaTokoh;
          aktor.userData.namaTokoh = namaTokoh;
          if (gerakTugas) aktor.userData.gerakTugas = gerakTugas;
          g.add(aktor);
          daftarAktor(aktor);
          return aktor;
        };

        // Security menjaga di depan pintu kaca geser utama (sisi kiri luar pintu, menghadap +Z)
        pasangAktorTower('Security', 'Security RYULAB', -2.75, 0.14, d / 2 + 0.95, 0.08, 'jaga_security');
        // Receptionist standby di belakang meja resepsionis lobi menghadap tamu masuk
        pasangAktorTower('Receptionist', 'Receptionist RYULAB', -3.85, 0.14, -1.25, 0.22, 'terima_tamu');
        // Boss Raden berdiri berwibawa di belakang meja eksekutif Penthouse menghadap arah Lift (-Z)
        pasangAktorTower('Boss Raden', 'Boss Raden (CEO RYULAB)', 0.0, yBoss, 3.35, Math.PI, 'bos_eksekutif');
        // Dua Bodyguard tinggi kekar bersetelan jas hitam & kacamata hitam mengawal di kiri & kanan Boss Raden
        pasangAktorTower('Bodyguard', 'Bodyguard 1', -2.55, yBoss, 2.55, Math.PI - 0.18, 'kawal_bodyguard');
        pasangAktorTower('Bodyguard', 'Bodyguard 2', 2.55, yBoss, 2.55, Math.PI + 0.18, 'kawal_bodyguard');
      }
    },

    menara(g, b, { THREE, modeEtalase, kotak, kotakKaca, silinder, tulisan, daftarPintu, grupInterior }) {
      const w = b.w, d = b.d, t = b.t || 22, hl = 3.8;
      const baja = 0x1e293b;
      const kaca = 0x7dd3fc;
      const marmer = 0xe2e8f0;
      const label = b.namaGedung || 'GEDUNG KANTOR';
      // Lantai 1 Lobi Kaca yang dapat dimasuki
      kotak(g, w + 0.6, 0.14, d + 0.6, marmer, 0, 0.07, 0);
      kotak(g, w, hl, 0.28, baja, 0, hl / 2, -4.86);
      kotak(g, 0.28, hl, 9.36, baja, -4.86, hl / 2, 0);
      kotak(g, 0.28, hl, 9.36, baja, 4.86, hl / 2, 0);
      kotakKaca(g, 0.10, 2.5, 6.2, kaca, 0.36, -4.86, 1.9, 0);
      kotakKaca(g, 0.10, 2.5, 6.2, kaca, 0.36, 4.86, 1.9, 0);
      for (const s of [-1, 1]) {
        kotak(g, 3.56, 0.9, 0.28, baja, s * 3.20, 0.45, 4.86);
        kotak(g, 3.56, 0.9, 0.28, baja, s * 3.20, hl - 0.45, 4.86);
        kotakKaca(g, 3.1, 2.0, 0.10, kaca, 0.38, s * 3.20, 1.9, 4.86);
      }
      kotak(g, 2.86, hl - 2.75, 0.28, baja, 0, 2.75 + (hl - 2.75) / 2, 4.86);
      kotak(g, 4.8, 0.22, 1.8, 0xdc2626, 0, 3.45, d / 2 + 0.9);
      tulisan(g, label, 5.4, '#1e293b', 0, 3.92, d / 2 + 1.15);
      // Pintu kaca geser otomatis
      if (typeof daftarPintu === 'function') {
        const wp = new THREE.Group();
        wp.position.set(0, 0, 4.86);
        g.add(wp);
        const buatD = (px) => {
          const dk = new THREE.Group();
          kotakKaca(dk, 1.32, 2.62, 0.06, kaca, 0.44, 0, 1.35, 0);
          kotak(dk, 1.38, 0.09, 0.09, 0xdc2626, 0, 0.08, 0);
          kotak(dk, 1.38, 0.09, 0.09, 0xdc2626, 0, 2.66, 0);
          dk.position.set(px, 0, 0);
          wp.add(dk);
          return dk;
        };
        daftarPintu({
          nama: `Pintu ${label}`,
          jenisGerak: 'geser',
          xDunia: b.x,
          zDunia: b.z + 4.86,
          lebar: 2.80,
          tinggi: 2.75,
          tebal: 0.45,
          daunKiri: buatD(-0.70),
          daunKanan: buatD(0.70),
          geserMax: 1.25
        });
      }
      // Interior lobi sederhana dengan LOD
      const ig = grupInterior ? grupInterior(g, 82) : g;
      kotak(ig, 3.1, 0.98, 0.80, 0xf8fafc, 0, 0.62, -2.6);
      kotak(ig, 3.18, 0.08, 0.86, baja, 0, 1.12, -2.6);
      kotakKaca(ig, 2.6, 0.06, 0.4, 0xfef9c3, 0.9, 0, hl - 0.16, 0);
      if (typeof buatProperti === 'function') {
        buatProperti('tabungApar', THREE, ig, { x: 4.1, y: 0.14, z: -3.9, tanpaLOD: modeEtalase });
      }
      // Badan menara bertingkat curtain-wall & rooftop
      kotak(g, w + 0.3, 0.25, d + 0.3, baja, 0, hl, 0);
      kotak(g, w, t - hl, d, b.c || 0x64748b, 0, hl + (t - hl) / 2, 0);
      for (let y = 5.4; y < t - 1.0; y += 3.0) {
        kotakKaca(g, w + 0.12, 1.75, d - 1.4, kaca, 0.50, 0, y, 0);
        kotakKaca(g, w - 1.4, 1.75, d + 0.12, kaca, 0.50, 0, y, 0);
      }
      for (const sx of [-w / 2, w / 2]) for (const sz of [-d / 2, d / 2]) {
        kotak(g, 0.55, t, 0.55, baja, sx, t / 2, sz);
      }
      kotak(g, w + 0.5, 0.75, d + 0.5, baja, 0, t + 0.35, 0);
      kotak(g, 2.8, 1.2, 2.2, 0x94a3b8, -1.6, t + 1.2, -1.2);
      silinder(g, 0.10, 4.2, 0xd4d8de, 2.4, t + 2.6, 1.8, 8);
    },

    plazaKota(g, b, { THREE, modeEtalase, kotak, kotakKaca, silinder, kerucut }) {
      kotak(g, 46, 0.10, 34, 0xcbd5e1, 0, 0.05, -2.0);
      kotak(g, 18, 0.02, 16, 0x94a3b8, 0, 0.11, 0);
      silinder(g, 2.30, 0.55, 0xe2e8f0, 0, 0.32, 0, 16);
      kotakKaca(g, 3.6, 0.25, 3.6, 0x38bdf8, 0.68, 0, 0.45, 0);
      silinder(g, 0.45, 1.25, 0xcbd5e1, 0, 0.75, 0, 12);
      silinder(g, 1.15, 0.18, 0xe2e8f0, 0, 1.38, 0, 14);
      for (const [px, pz] of [[-8.5, -5.5], [8.5, -5.5], [-8.5, 5.5], [8.5, 5.5]]) {
        kotak(g, 1.4, 0.42, 1.4, 0x64748b, px, 0.24, pz);
        silinder(g, 0.16, 1.6, 0x5c4033, px, 1.0, pz, 8);
        kerucut(g, 1.05, 1.9, 0x15803d, px, 2.4, pz, 10);
      }
      if (typeof buatProperti === 'function') {
        buatProperti('bangkuTaman', THREE, g, { x: -5.2, y: 0.11, z: 0, putarY: Math.PI / 2, tanpaLOD: modeEtalase });
        buatProperti('bangkuTaman', THREE, g, { x: 5.2, y: 0.11, z: 0, putarY: -Math.PI / 2, tanpaLOD: modeEtalase });
        buatProperti('tempatSampah', THREE, g, { x: -6.8, y: 0.11, z: 6.2, tanpaLOD: modeEtalase });
        buatProperti('tempatSampah', THREE, g, { x: 6.8, y: 0.11, z: 6.2, tanpaLOD: modeEtalase });
      }
    }
  }
});
