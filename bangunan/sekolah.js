// Bangunan Sekolah realistis berbentuk U lengkap dengan halaman upacara, tiang bendera, gerbang sekolah fungsional,
// Ruang Kelas A, Ruang Kelas B, Ruang Kelas C / Perpustakaan, Ruangan Kepala Sekolah, Ruang Guru, Ruangan UKS,
// Toilet Putra & Putri, papan tulis, meja kursi siswa, lemari piala, ranjang UKS & P3K, bilik toilet + wastafel,
// serta 22 karakter sekolah (Kepala Sekolah, Guru, & 20 Murid Sekolah bernama).

tambahBangunan({
  nama: 'Sekolah',
  tinggiPapan: 16,
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const meta = { punya3D: true };
    const tambahKotak = (cx, cz, w, d, h) => {
      rintangan.push([cx, cz, w, d, meta]);
      tambahKolisi3D(cx, 0.1, cz, w, h, d);
    };

    // 1. Gedung Utama Utara (41m x 10m): Ruang Kelas A, R. Kepala Sekolah, Ruang Guru, Ruang Kelas B
    const tUtama = 4.80;
    const tp = 2.75;
    tambahUnit('gedungUtamaSekolah', 60, -200.5, 41.0, 10.0, {
      tembus: true,
      papan: 'SEKOLAH',
      tinggiDinding: tUtama
    });
    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Gedung Utama Sekolah', x: 60, z: -200.5, w: 41.0, d: 10.0, tinggiPlafon: tUtama - 0.1, tebalDinding: 0.28 });
    }
    tambahKolisi3D(60, 0.0, -200.5, 41.0, 0.12, 10.0, { kategori: 'lantai' });
    tambahKolisi3D(60, tUtama - 0.1, -200.5, 41.6, 0.9, 10.6, { kategori: 'bangunan' });

    const dindingUtama = [
      [60.0, -205.36, 41.00, 0.28, tUtama], // belakang utara
      [39.64, -200.50, 0.28, 9.40, tUtama], // samping kiri
      [80.36, -200.50, 0.28, 9.40, tUtama], // samping kanan
      // Sekat pembatas 4 ruang utama
      [54.50, -200.50, 0.28, 9.40, tUtama], // Kelas A | R. Kepsek
      [60.00, -200.50, 0.28, 9.40, tUtama], // R. Kepsek | R. Guru
      [65.50, -200.50, 0.28, 9.40, tUtama], // R. Guru | Kelas B
      // Dinding depan selatan dengan 4 celah pintu fungsional (x=50, 57.25, 62.75, 70)
      [44.24, -195.64, 9.48, 0.28, tUtama],
      [53.725, -195.64, 5.41, 0.28, tUtama],
      [60.00, -195.64, 3.86, 0.28, tUtama],
      [66.275, -195.64, 5.41, 0.28, tUtama],
      [75.76, -195.64, 9.48, 0.28, tUtama]
    ];
    for (const [cx, cz, cw, cd, ch] of dindingUtama) tambahKotak(cx, cz, cw, cd, ch);
    for (const [px, lw] of [[50.0, 2.0], [57.25, 1.6], [62.75, 1.6], [70.0, 2.0]]) {
      tambahKolisi3D(px, tp, -195.64, lw, tUtama - tp, 0.28, { kategori: 'bangunan' });
    }

    // Perabot Gedung Utama (non-overlapping ketat)
    const perabotUtama = [
      // Ruang Kelas A
      [42.5, -202.8, 1.60, 0.85, 0.85], // Meja guru Kelas A
      [53.6, -204.2, 0.80, 1.10, 1.85], // Rak buku Kelas A
      // Ruang Kepala Sekolah
      [57.25, -203.1, 2.00, 1.00, 0.85], // Meja Kepala Sekolah
      [55.60, -199.2, 1.00, 2.20, 0.90], // Sofa tamu Kepsek
      [59.15, -203.8, 0.75, 1.60, 2.10], // Lemari piala prestasi
      // Ruang Guru
      [61.60, -203.4, 1.40, 0.85, 0.85],
      [64.00, -203.4, 1.40, 0.85, 0.85],
      [61.60, -200.6, 1.40, 0.85, 0.85],
      [64.50, -199.6, 0.80, 1.60, 1.95], // Lemari arsip & dispenser
      // Ruang Kelas B
      [77.5, -202.8, 1.60, 0.85, 0.85],  // Meja guru Kelas B
      [66.5, -204.2, 0.80, 1.10, 1.85]   // Rak buku Kelas B
    ];
    for (const mx of [45.5, 48.2, 50.9, 69.1, 71.8, 74.5]) {
      for (const mz of [-203.2, -200.4]) perabotUtama.push([mx, mz, 1.25, 0.75, 0.78]);
    }
    for (const [ox, oz, ow, od, oh] of perabotUtama) tambahKotak(ox, oz, ow, od, oh);

    // 2. Sayap Barat (7m x 17m): Ruang UKS & Toilet Putra / Putri
    const tSayap = 4.60;
    tambahUnit('sayapUksToilet', 43.0, -186.98, 7.0, 17.0, { tembus: true, tinggiDinding: tSayap });
    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Ruang UKS & Toilet Sekolah', x: 43.0, z: -186.98, w: 7.0, d: 17.0, tinggiPlafon: tSayap - 0.1, tebalDinding: 0.28 });
    }
    tambahKolisi3D(43.0, 0.0, -186.98, 7.0, 0.12, 17.0, { kategori: 'lantai' });
    tambahKolisi3D(43.0, tSayap - 0.1, -186.98, 7.6, 0.8, 17.4, { kategori: 'bangunan' });

    const dindingBarat = [
      [39.64, -186.98, 0.28, 16.96, tSayap], // dinding barat luar
      [43.00, -195.32, 6.40, 0.28, tSayap],  // utara sayap
      [43.00, -178.62, 6.40, 0.28, tSayap],  // selatan sayap
      [43.00, -187.00, 6.40, 0.28, tSayap],  // sekat UKS | Toilet Putra
      [43.00, -183.00, 6.40, 0.28, tSayap],  // sekat Toilet Putra | Toilet Putri
      // Dinding timur menghadap halaman (celah pintu UKS z=-191.1, Toilet Putra z=-184.9, Toilet Putri z=-181.0)
      [46.36, -193.74, 0.28, 3.44, tSayap],
      [46.36, -187.90, 0.28, 4.56, tSayap],
      [46.36, -182.95, 0.28, 2.46, tSayap],
      [46.36, -179.53, 0.28, 1.50, tSayap],
      // Perabot Ruang UKS & Toilet
      [41.30, -193.60, 2.10, 1.00, 0.72], // Ranjang UKS 1
      [41.30, -190.20, 2.10, 1.00, 0.72], // Ranjang UKS 2
      [44.60, -194.20, 1.40, 0.70, 1.95], // Lemari obat P3K
      [44.50, -188.60, 1.50, 0.80, 0.85], // Meja periksa UKS
      [40.90, -185.60, 1.40, 1.40, 1.90], // Bilik kloset Toilet Putra
      [44.20, -183.70, 1.60, 0.65, 0.90], // Wastafel Toilet Putra
      [40.90, -180.60, 1.40, 1.40, 1.90], // Bilik kloset Toilet Putri
      [44.20, -179.40, 1.60, 0.65, 0.90]  // Wastafel Toilet Putri
    ];
    for (const [cx, cz, cw, cd, ch] of dindingBarat) tambahKotak(cx, cz, cw, cd, ch);
    for (const [pz, ld] of [[-191.1, 1.8], [-184.9, 1.4], [-181.0, 1.4]]) {
      tambahKolisi3D(46.36, 2.55, pz, 0.28, tSayap - 2.55, ld, { kategori: 'bangunan' });
    }

    // 3. Sayap Timur (7m x 17m): Ruang Kelas C & Perpustakaan
    tambahUnit('sayapKelasTimur', 77.0, -186.98, 7.0, 17.0, { tembus: true, tinggiDinding: tSayap });
    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Ruang Kelas C & Perpustakaan', x: 77.0, z: -186.98, w: 7.0, d: 17.0, tinggiPlafon: tSayap - 0.1, tebalDinding: 0.28 });
    }
    tambahKolisi3D(77.0, 0.0, -186.98, 7.0, 0.12, 17.0, { kategori: 'lantai' });
    tambahKolisi3D(77.0, tSayap - 0.1, -186.98, 7.6, 0.8, 17.4, { kategori: 'bangunan' });

    const dindingTimur = [
      [80.36, -186.98, 0.28, 16.96, tSayap],
      [77.00, -195.32, 6.40, 0.28, tSayap],
      [77.00, -178.62, 6.40, 0.28, tSayap],
      [73.64, -191.59, 0.28, 7.14, tSayap], // sisi lapangan utara pintu
      [73.64, -182.38, 0.28, 7.20, tSayap], // sisi lapangan selatan pintu
      // Perabot Kelas C / Perpustakaan
      [76.80, -194.20, 3.20, 0.75, 2.10],
      [78.60, -190.20, 1.20, 1.60, 0.80],
      [78.60, -186.80, 1.20, 1.60, 0.80],
      [78.60, -182.40, 1.20, 1.40, 0.85]
    ];
    for (const [cx, cz, cw, cd, ch] of dindingTimur) tambahKotak(cx, cz, cw, cd, ch);
    tambahKolisi3D(73.64, tp, -187.0, 0.28, tSayap - tp, 2.0, { kategori: 'bangunan' });

    // 4. Halaman Upacara, Tiang Bendera, Podium, Taman, & Pagar Sekolah Berpintu Gerbang
    tambahUnit('halamanSekolah', 60, -175.8, 41.0, 17.6, { tembus: true });
    tambahKolisi3D(60, -0.02, -181.0, 41.0, 0.10, 28.0, { kategori: 'lantai' });
    const objekHalaman = [
      [60.0, -183.5, 1.20, 1.20, 9.20],  // Tiang Bendera Merah Putih
      [60.0, -190.5, 2.40, 1.40, 0.48],  // Podium Pembina Upacara
      [39.64, -172.90, 0.28, 10.96, 1.55], // Pagar samping barat
      [80.36, -172.90, 0.28, 10.96, 1.55], // Pagar samping timur
      [48.24, -167.20, 17.48, 0.28, 1.55], // Pagar depan kiri gerbang
      [71.76, -167.20, 17.48, 0.28, 1.55]  // Pagar depan kanan gerbang
    ];
    for (const [cx, cz, cw, cd, ch] of objekHalaman) tambahKotak(cx, cz, cw, cd, ch);
  },
  pembuat: {
    gedungUtamaSekolah(g, b, { THREE, modeEtalase, kotak, kotakKaca, silinder, tulisan, daftarPintu, daftarAktor }) {
      const h = 4.80;
      const tp = 2.75;
      const krem = 0xf3e8c8;
      const krimDalam = 0xfaf7ef;
      const atapCol = 0xa6452f;
      const kayu = 0x7c4d2b;
      const besi = 0x334155;
      const kaca = 0x8fd0e4;
      const keramik = 0xe7e5e4;
      const hijauPapan = 0x166534;

      const ox = b.x; // 60
      const oz = b.z; // -200.5
      const rel = (wx, wz) => [wx - ox, wz - oz];
      const tandaiLOD = (o, d = 140) => {
        if (!modeEtalase && o && o.userData) o.userData.jarakLOD = d;
        return o;
      };

      const buatPintuSekolah = (nama, wx, wz, lebar, tinggi, duaDaun, putarY = 0) => {
        const [lx, lz] = rel(wx, wz);
        const wadah = new THREE.Group();
        wadah.position.set(lx, 0, lz);
        wadah.rotation.y = putarY;
        g.add(wadah);

        const ld = duaDaun ? lebar / 2 : lebar;
        const buatDaun = (sisi) => {
          const eng = new THREE.Group();
          eng.position.set(duaDaun ? sisi * (lebar / 2) : -lebar / 2, 0, 0);
          const dir = duaDaun ? -sisi : 1;
          kotak(eng, ld - 0.04, tinggi - 0.04, 0.08, kayu, dir * (ld / 2), tinggi / 2, 0);
          kotakKaca(eng, ld * 0.40, tinggi * 0.38, 0.10, kaca, 0.42, dir * (ld / 2), tinggi * 0.62, 0);
          kotak(eng, 0.06, 0.22, 0.14, 0xe8b923, dir * (ld - 0.16), 1.05, 0);
          wadah.add(eng);
          return eng;
        };
        daftarPintu({
          nama,
          jenisGerak: 'putar',
          xDunia: wx,
          zDunia: wz,
          lebar,
          tinggi,
          tebal: 0.5,
          daunKiri: duaDaun ? buatDaun(-1) : null,
          daunKanan: duaDaun ? buatDaun(1) : buatDaun(1)
        });
      };

      const buatJendelaSekolah = (wx, wy, wz, lebarJ, tinggiJ) => {
        const [lx, lz] = rel(wx, wz);
        kotakKaca(g, lebarJ - 0.12, tinggiJ - 0.12, 0.06, kaca, 0.30, lx, wy, lz);
        kotak(g, lebarJ + 0.08, 0.09, 0.34, besi, lx, wy + tinggiJ / 2, lz);
        kotak(g, lebarJ + 0.10, 0.10, 0.36, besi, lx, wy - tinggiJ / 2, lz);
        for (const sx of [-lebarJ / 2, 0, lebarJ / 2]) kotak(g, 0.08, tinggiJ, 0.32, besi, lx + sx, wy, lz);
      };

      const buatSetSiswa = (wx, wz, hadapBarat) => {
        const [lx, lz] = rel(wx, wz);
        const sg = new THREE.Group();
        sg.position.set(lx, 0.12, lz);
        if (!hadapBarat) sg.rotation.y = Math.PI;
        kotak(sg, 0.62, 0.06, 1.18, 0xd99b52, 0, 0.70, 0); // daun meja kayu siswa
        kotak(sg, 0.58, 0.66, 0.06, besi, 0, 0.35, -0.52);
        kotak(sg, 0.58, 0.66, 0.06, besi, 0, 0.35, 0.52);
        for (const kz of [-0.30, 0.30]) {
          kotak(sg, 0.38, 0.05, 0.38, kayu, 0.56, 0.42, kz); // 2 bangku kursi berdampingan
          kotak(sg, 0.06, 0.40, 0.38, kayu, 0.72, 0.64, kz);
          kotak(sg, 0.34, 0.40, 0.06, besi, 0.56, 0.21, kz - 0.14);
          kotak(sg, 0.34, 0.40, 0.06, besi, 0.56, 0.21, kz + 0.14);
        }
        g.add(sg);
        tandaiLOD(sg, 130);
      };

      // Lantai keramik gedung utama & teras selasar depan
      kotak(g, 41.0, 0.12, 10.0, keramik, 0, 0.06, 0);
      kotak(g, 28.0, 0.10, 2.40, 0xd6d3cd, 0, 0.05, 6.2); // lantai selasar depan
      // Kanopi selasar depan + 4 tiang putih
      kotak(g, 28.0, 0.18, 2.40, atapCol, 0, 3.65, 6.2);
      for (const tx of [-11.5, -4.5, 4.5, 11.5]) kotak(g, 0.26, 3.60, 0.26, 0xf8fafc, tx, 1.80, 7.15);

      // Dinding luar utara, barat, timur, & sekat 4 ruangan
      kotak(g, 41.0, h, 0.28, krem, 0, h / 2, -4.86);
      kotak(g, 0.28, h, 9.40, krem, -20.36, h / 2, 0);
      kotak(g, 0.28, h, 9.40, krem, 20.36, h / 2, 0);
      for (const sx of [54.5, 60.0, 65.5]) kotak(g, 0.26, h, 9.40, krimDalam, sx - ox, h / 2, 0);

      // Dinding depan selatan dengan 4 jendela & 4 pintu fungsional
      kotak(g, 9.48, 1.15, 0.28, krem, 44.24 - ox, 0.575, 4.86);
      kotak(g, 9.48, 1.25, 0.28, krem, 44.24 - ox, h - 0.625, 4.86);
      kotak(g, 7.10, 2.40, 0.28, krem, 43.05 - ox, 2.35, 4.86);
      buatJendelaSekolah(47.8, 2.35, -195.64, 2.36, 2.38);

      kotak(g, 5.41, 1.15, 0.28, krem, 53.725 - ox, 0.575, 4.86);
      kotak(g, 5.41, 1.25, 0.28, krem, 53.725 - ox, h - 0.625, 4.86);
      kotak(g, 1.60, 2.40, 0.28, krem, 54.50 - ox, 2.35, 4.86);
      buatJendelaSekolah(52.35, 2.35, -195.64, 2.66, 2.38);
      buatJendelaSekolah(55.85, 2.35, -195.64, 1.10, 2.38);

      kotak(g, 3.86, 1.15, 0.28, krem, 60.00 - ox, 0.575, 4.86);
      kotak(g, 3.86, 1.25, 0.28, krem, 60.00 - ox, h - 0.625, 4.86);
      kotak(g, 1.10, 2.40, 0.28, krem, 60.00 - ox, 2.35, 4.86);
      buatJendelaSekolah(58.75, 2.35, -195.64, 1.35, 2.38);
      buatJendelaSekolah(61.25, 2.35, -195.64, 1.35, 2.38);

      kotak(g, 5.41, 1.15, 0.28, krem, 66.275 - ox, 0.575, 4.86);
      kotak(g, 5.41, 1.25, 0.28, krem, 66.275 - ox, h - 0.625, 4.86);
      kotak(g, 1.60, 2.40, 0.28, krem, 65.50 - ox, 2.35, 4.86);
      buatJendelaSekolah(64.15, 2.35, -195.64, 1.10, 2.38);
      buatJendelaSekolah(67.65, 2.35, -195.64, 2.66, 2.38);

      kotak(g, 9.48, 1.15, 0.28, krem, 75.76 - ox, 0.575, 4.86);
      kotak(g, 9.48, 1.25, 0.28, krem, 75.76 - ox, h - 0.625, 4.86);
      kotak(g, 7.10, 2.40, 0.28, krem, 76.95 - ox, 2.35, 4.86);
      buatJendelaSekolah(72.2, 2.35, -195.64, 2.36, 2.38);

      for (const [px, lw, label] of [
        [50.0, 2.0, 'RUANG KELAS A'],
        [57.25, 1.6, 'R. KEPALA SEKOLAH'],
        [62.75, 1.6, 'RUANG GURU'],
        [70.0, 2.0, 'RUANG KELAS B']
      ]) {
        const [lx, lz] = rel(px, -195.64);
        kotak(g, lw, h - tp, 0.28, krem, lx, tp + (h - tp) / 2, lz);
        buatPintuSekolah(label, px, -195.64, lw, tp, lw >= 1.9);
        tulisan(g, label, lw + 1.0, '#1e3a8a', lx, tp + 0.42, lz + 0.18);
      }

      // Atap gedung utama & papan nama besar SEKOLAH
      kotak(g, 41.8, 0.65, 10.8, atapCol, 0, h + 0.28, 0);
      tulisan(g, b.papan || 'SEKOLAH', 12, '#8a2f24', 0, h + 1.15, 4.8);

      // Papan tulis & meja guru Kelas A (barat) & Kelas B (timur)
      for (const [xPapan, xMeja, xRak, xKursiG] of [
        [39.85, 42.5, 53.6, 41.6],
        [80.15, 77.5, 66.5, 78.4]
      ]) {
        const [px, pz] = rel(xPapan, -200.5);
        kotak(g, 0.08, 1.60, 4.40, hijauPapan, px, 2.05, pz);
        kotak(g, 0.12, 1.72, 4.54, kayu, px - (xPapan < 60 ? 0.04 : -0.04), 2.05, pz);
        const [mx, mz] = rel(xMeja, -202.8);
        kotak(g, 1.50, 0.78, 0.80, kayu, mx, 0.50, mz);
        const [kx, kz] = rel(xKursiG, -202.8);
        kotak(g, 0.42, 0.46, 0.42, besi, kx, 0.35, kz);
        const [rx, rz] = rel(xRak, -204.2);
        kotak(g, 0.76, 1.80, 1.04, kayu, rx, 1.02, rz);
      }
      for (const sx of [45.5, 48.2, 50.9]) for (const sz of [-203.2, -200.4]) buatSetSiswa(sx, sz, true);
      for (const sx of [69.1, 71.8, 74.5]) for (const sz of [-203.2, -200.4]) buatSetSiswa(sx, sz, false);

      // Ruangan Kepala Sekolah: karpet merah, meja besar + laptop, sofa tamu, & lemari piala emas
      const [kxM, kzM] = rel(57.25, -203.1);
      kotak(g, 3.8, 0.02, 4.6, 0x991b1b, kxM, 0.13, kzM + 1.6);
      kotak(g, 1.92, 0.78, 0.94, kayu, kxM, 0.50, kzM);
      kotak(g, 0.52, 0.04, 0.36, 0x1e293b, kxM, 0.91, kzM); // laptop Kepsek
      const [kxS, kzS] = rel(55.6, -199.2);
      kotak(g, 0.90, 0.62, 2.10, 0x5c371d, kxS, 0.43, kzS);
      const [kxP, kzP] = rel(59.15, -203.8);
      kotak(g, 0.70, 2.05, 1.52, kayu, kxP, 1.14, kzP);
      for (let t = 0; t < 3; t++) silinder(g, 0.08, 0.28, 0xfacc15, kxP - 0.12, 1.48, kzP - 0.42 + t * 0.42, 8);

      // Ruang Guru: 3 meja kerja guru + komputer + papan jadwal + lemari arsip & dispenser
      for (const [gx, gz] of [[61.6, -203.4], [64.0, -203.4], [61.6, -200.6]]) {
        const [lx, lz] = rel(gx, gz);
        kotak(g, 1.34, 0.78, 0.80, kayu, lx, 0.50, lz);
        kotak(g, 0.52, 0.38, 0.08, 0x1e293b, lx, 1.10, lz - 0.20);
      }
      const [lxA, lzA] = rel(64.5, -199.6);
      kotak(g, 0.76, 1.90, 1.10, besi, lxA, 1.07, lzA - 0.22);
      kotak(g, 0.42, 1.15, 0.42, 0xf8fafc, lxA, 0.70, lzA + 0.58);
      kotak(g, 0.28, 0.40, 0.28, 0x38bdf8, lxA, 1.45, lzA + 0.58); // galon dispenser

      // Spawn 22 Karakter Sekolah di Peta Besar: Kepala Sekolah, Guru, & 20 Murid Sekolah
      if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
        const formasiSekolah = [
          { nama: 'Kepala Sekolah', wx: 57.25, wy: 0.14, wz: -204.4, rotY: 0 },
          { nama: 'Guru', wx: 42.5, wy: 0.14, wz: -201.2, rotY: Math.PI / 2 },
          // 8 Murid duduk tepat di atas kursi kayu Ruang Kelas A (kursi pada mx + 0.56, mz +- 0.30, dudukan y = 0.565)
          { nama: 'Adit (Murid)', wx: 46.06, wy: 0.28, wz: -203.50, rotY: -Math.PI / 2 },
          { nama: 'Alya (Murid)', wx: 46.06, wy: 0.28, wz: -202.90, rotY: -Math.PI / 2 },
          { nama: 'Bayu (Murid)', wx: 46.06, wy: 0.28, wz: -200.70, rotY: -Math.PI / 2 },
          { nama: 'Citra (Murid)', wx: 46.06, wy: 0.28, wz: -200.10, rotY: -Math.PI / 2 },
          { nama: 'Dani (Murid)', wx: 48.76, wy: 0.28, wz: -203.50, rotY: -Math.PI / 2 },
          { nama: 'Elsa (Murid)', wx: 48.76, wy: 0.28, wz: -202.90, rotY: -Math.PI / 2 },
          { nama: 'Farhan (Murid)', wx: 48.76, wy: 0.28, wz: -200.70, rotY: -Math.PI / 2 },
          { nama: 'Hana (Murid)', wx: 48.76, wy: 0.28, wz: -200.10, rotY: -Math.PI / 2 },
          // 1 Murid duduk istirahat tepat di tepi Ranjang UKS 1 (x = 41.3, z = -193.6, kasur y = 0.63)
          { nama: 'Ilham (Murid)', wx: 41.55, wy: 0.34, wz: -193.20, rotY: 0 },
          // 7 Murid duduk tepat di atas kursi kayu Ruang Kelas B (kursi pada mx - 0.56, mz +- 0.30)
          { nama: 'Intan (Murid)', wx: 68.54, wy: 0.28, wz: -203.50, rotY: Math.PI / 2 },
          { nama: 'Kevin (Murid)', wx: 68.54, wy: 0.28, wz: -202.90, rotY: Math.PI / 2 },
          { nama: 'Kirana (Murid)', wx: 68.54, wy: 0.28, wz: -200.70, rotY: Math.PI / 2 },
          { nama: 'Lukman (Murid)', wx: 68.54, wy: 0.28, wz: -200.10, rotY: Math.PI / 2 },
          { nama: 'Melati (Murid)', wx: 71.24, wy: 0.28, wz: -203.50, rotY: Math.PI / 2 },
          { nama: 'Naufal (Murid)', wx: 71.24, wy: 0.28, wz: -202.90, rotY: Math.PI / 2 },
          { nama: 'Putri (Murid)', wx: 71.24, wy: 0.28, wz: -200.70, rotY: Math.PI / 2 },
          // 2 Murid membaca di Ruang Kelas C / Perpustakaan (berdiri dekat rak & meja baca)
          { nama: 'Rendi (Murid)', wx: 76.2, wy: 0.14, wz: -190.5, rotY: Math.PI / 2 },
          { nama: 'Salma (Murid)', wx: 76.2, wy: 0.14, wz: -186.8, rotY: Math.PI / 2 },
          // 2 Murid di Halaman Upacara / Tiang Bendera
          { nama: 'Tegar (Murid)', wx: 57.8, wy: 0.14, wz: -182.5, rotY: 0.55 },
          { nama: 'Zahra (Murid)', wx: 62.2, wy: 0.14, wz: -182.5, rotY: -0.55 }
        ];
        for (const fs of formasiSekolah) {
          const dt = DAFTAR_TOKOH.find(tk => tk.nama === fs.nama);
          if (!dt) continue;
          const aktor = buatKarakter(THREE, { ...dt, lambai: false });
          const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
          const [lx, lz] = rel(fs.wx, fs.wz);
          aktor.scale.setScalar(sk);
          aktor.position.set(lx, fs.wy !== undefined ? fs.wy : 0.14, lz);
          aktor.rotation.y = fs.rotY;
          aktor.userData.nama = fs.nama;
          aktor.userData.namaTokoh = fs.nama;
          aktor.userData.gerakTugas = fs.nama === 'Kepala Sekolah'
            ? 'kerja_kantor'
            : (fs.nama === 'Guru'
              ? 'mengajar'
              : (fs.nama === 'Ilham (Murid)'
                ? 'istirahat_uks'
                : ((fs.nama === 'Tegar (Murid)' || fs.nama === 'Zahra (Murid)' || fs.nama === 'Rendi (Murid)' || fs.nama === 'Salma (Murid)') ? 'bermain_halaman' : 'belajar_kelas')));
          g.add(aktor);
          daftarAktor(aktor);
        }
      }
    },

    sayapUksToilet(g, b, { THREE, kotak, kotakKaca, silinder, tulisan, daftarPintu }) {
      const h = 4.60;
      const krem = 0xf3e8c8;
      const atapCol = 0xa6452f;
      const kayu = 0x7c4d2b;
      const kaca = 0x8fd0e4;
      const putih = 0xf8fafc;
      const merah = 0xdc2626;
      const biruToilet = 0xdbeafe;

      const ox = b.x; // 43.0
      const oz = b.z; // -186.98
      const rel = (wx, wz) => [wx - ox, wz - oz];

      kotak(g, 7.0, 0.12, 17.0, 0xe7e5e4, 0, 0.06, 0);
      kotak(g, 6.4, 0.02, 8.0, biruToilet, 0, 0.13, -182.9 - oz); // lantai biru Toilet Putra & Putri
      kotak(g, 0.28, h, 16.96, krem, -3.36, h / 2, 0);
      kotak(g, 6.70, h, 0.28, krem, 0.15, h / 2, -195.32 - oz);
      kotak(g, 6.70, h, 0.28, krem, 0.15, h / 2, -178.62 - oz);
      kotak(g, 6.40, h, 0.28, 0xfaf7ef, 0, h / 2, -187.00 - oz); // sekat UKS | Toilet
      kotak(g, 6.40, h, 0.28, 0xfaf7ef, 0, h / 2, -183.00 - oz); // sekat Putra | Putri

      // Dinding timur sayap barat + 3 pintu fungsional (UKS, Toilet Putra, Toilet Putri)
      for (const [cz, dSeg] of [[-193.74, 3.44], [-187.90, 4.56], [-182.95, 2.46], [-179.53, 1.50]]) {
        kotak(g, 0.28, h, dSeg, krem, 3.36, h / 2, cz - oz);
      }
      // Jendela UKS menghadap lapangan + ventilasi kaca buram toilet
      kotakKaca(g, 0.08, 1.80, 1.80, kaca, 0.30, 3.36, 2.25, -188.6 - oz);
      kotakKaca(g, 0.08, 0.70, 1.20, 0xcbd5e1, 0.72, -3.36, 3.10, -185.0 - oz);
      kotakKaca(g, 0.08, 0.70, 1.20, 0xcbd5e1, 0.72, -3.36, 3.10, -181.0 - oz);

      for (const [nm, wz, ld, bg] of [
        ['Pintu Ruang UKS', -191.10, 1.80, '#b91c1c'],
        ['Pintu Toilet Putra', -184.90, 1.40, '#0284c7'],
        ['Pintu Toilet Putri', -181.00, 1.40, '#db2777']
      ]) {
        const lz = wz - oz;
        kotak(g, 0.28, h - 2.55, ld, krem, 3.36, 2.55 + (h - 2.55) / 2, lz);
        const eng = new THREE.Group();
        eng.position.set(3.36, 0, lz - ld / 2);
        kotak(eng, 0.08, 2.50, ld - 0.04, nm.includes('UKS') ? putih : kayu, 0, 1.25, ld / 2);
        kotak(eng, 0.14, 0.20, 0.06, 0xe8b923, 0, 1.05, ld - 0.16);
        g.add(eng);
        daftarPintu({
          nama: nm,
          jenisGerak: 'putar',
          xDunia: 46.36,
          zDunia: wz,
          lebar: ld,
          tinggi: 2.55,
          tebal: 0.45,
          daunKiri: eng,
          daunKanan: null
        });
        const lbl = tulisan(g, nm.replace('Pintu ', ''), 2.2, bg, 3.55, 2.95, lz);
        if (lbl && lbl.rotation) lbl.rotation.y = Math.PI / 2;
      }

      // Simbol Palang Merah di luar UKS + Atap sayap barat
      kotak(g, 0.10, 0.90, 0.28, merah, 3.54, 3.3, -193.5 - oz);
      kotak(g, 0.10, 0.28, 0.90, merah, 3.54, 3.3, -193.5 - oz);
      kotak(g, 7.6, 0.55, 17.6, atapCol, 0, h + 0.22, 0);

      // Perabot Ruang UKS (2 Ranjang UKS putih, lemari obat P3K, meja periksa)
      for (const rz of [-193.60, -190.20]) {
        const [rx, rzz] = rel(41.30, rz);
        kotak(g, 2.00, 0.24, 0.92, 0x94a3b8, rx, 0.34, rzz);
        kotak(g, 1.92, 0.18, 0.86, putih, rx, 0.54, rzz);
        kotak(g, 0.36, 0.10, 0.58, putih, rx - 0.72, 0.66, rzz);
      }
      const [lxP3K, lzP3K] = rel(44.60, -194.20);
      kotak(g, 1.32, 1.85, 0.64, putih, lxP3K, 1.04, lzP3K);
      kotak(g, 0.40, 0.14, 0.04, merah, lxP3K, 1.45, lzP3K + 0.33);
      kotak(g, 0.14, 0.40, 0.04, merah, lxP3K, 1.45, lzP3K + 0.33);
      const [lxMP, lzMP] = rel(44.50, -188.60);
      kotak(g, 1.44, 0.78, 0.74, kayu, lxMP, 0.50, lzMP);

      // Toilet Putra & Toilet Putri: bilik kloset duduk + wastafel cermin
      for (const [tz, wz] of [[-185.60, -183.70], [-180.60, -179.40]]) {
        const [bx, bz] = rel(40.90, tz);
        kotak(g, 1.32, 1.80, 0.10, 0x94a3b8, bx, 1.02, bz + 0.64);
        kotak(g, 0.48, 0.42, 0.56, putih, bx - 0.2, 0.33, bz);
        kotak(g, 0.48, 0.42, 0.22, putih, bx - 0.2, 0.68, bz - 0.26);
        const [wx, wzz] = rel(44.20, wz);
        kotak(g, 1.50, 0.82, 0.56, putih, wx, 0.52, wzz);
        silinder(g, 0.06, 0.18, 0xd4d8de, wx - 0.35, 0.98, wzz, 8);
        silinder(g, 0.06, 0.18, 0xd4d8de, wx + 0.35, 0.98, wzz, 8);
        kotakKaca(g, 1.30, 0.65, 0.04, 0xe0f2fe, 0.75, wx, 1.45, wzz + 0.25);
      }
    },

    sayapKelasTimur(g, b, { THREE, kotak, kotakKaca, tulisan, daftarPintu }) {
      const h = 4.60;
      const tp = 2.75;
      const krem = 0xf3e8c8;
      const atapCol = 0xa6452f;
      const kayu = 0x7c4d2b;
      const kaca = 0x8fd0e4;

      const ox = b.x; // 77.0
      const oz = b.z; // -186.98
      const rel = (wx, wz) => [wx - ox, wz - oz];

      kotak(g, 7.0, 0.12, 17.0, 0xe7e5e4, 0, 0.06, 0);
      kotak(g, 0.28, h, 16.96, krem, 3.36, h / 2, 0);
      kotak(g, 6.70, h, 0.28, krem, -0.15, h / 2, -195.32 - oz);
      kotak(g, 6.70, h, 0.28, krem, -0.15, h / 2, -178.62 - oz);
      kotak(g, 0.28, h, 7.14, krem, -3.36, h / 2, -191.59 - oz);
      kotak(g, 0.28, h, 7.20, krem, -3.36, h / 2, -182.38 - oz);
      kotakKaca(g, 0.08, 1.80, 2.80, kaca, 0.30, -3.36, 2.25, -191.6 - oz);
      kotakKaca(g, 0.08, 1.80, 2.80, kaca, 0.30, -3.36, 2.25, -182.4 - oz);
      kotak(g, 0.28, h - tp, 2.00, krem, -3.36, tp + (h - tp) / 2, -187.00 - oz);

      const engC = new THREE.Group();
      engC.position.set(-3.36, 0, -187.00 - oz - 1.0);
      kotak(engC, 0.08, tp - 0.04, 1.94, kayu, 0, tp / 2, 0.97);
      kotak(engC, 0.14, 0.22, 0.06, 0xe8b923, 0, 1.05, 1.76);
      g.add(engC);
      daftarPintu({
        nama: 'Pintu Ruang Kelas C',
        jenisGerak: 'putar',
        xDunia: 73.64,
        zDunia: -187.00,
        lebar: 2.00,
        tinggi: tp,
        tebal: 0.45,
        daunKiri: null,
        daunKanan: engC
      });
      const lblC = tulisan(g, 'KELAS C & PERPUS', 2.8, '#1e3a8a', -3.55, 3.15, -187.00 - oz);
      if (lblC && lblC.rotation) lblC.rotation.y = -Math.PI / 2;

      kotak(g, 7.6, 0.55, 17.6, atapCol, 0, h + 0.22, 0);

      // Rak perpustakaan, 2 meja baca panjang, papan tulis & meja guru
      const [rx, rz] = rel(76.8, -194.2);
      kotak(g, 3.10, 2.00, 0.68, kayu, rx, 1.12, rz);
      for (const mz of [-190.2, -186.8]) {
        const [mx, mzz] = rel(78.6, mz);
        kotak(g, 1.12, 0.76, 1.52, kayu, mx, 0.50, mzz);
      }
      const [gx, gz] = rel(78.6, -182.4);
      kotak(g, 1.12, 0.80, 1.32, kayu, gx, 0.52, gz);
      kotak(g, 0.08, 1.50, 3.60, 0x166534, 3.18, 2.05, 0);
    },

    halamanSekolah(g, b, { THREE, kotak, silinder, kerucut, warna, daftarPintu }) {
      const ox = b.x; // 60
      const oz = b.z; // -175.8
      const rel = (wx, wz) => [wx - ox, wz - oz];

      // Paving halaman upacara sekolah
      kotak(g, 41.0, 0.10, 28.0, 0xd4d4d8, 0, 0.05, -181.0 - oz);
      kotak(g, 22.0, 0.02, 13.0, 0x9ca3af, 0, 0.105, -184.5 - oz);

      // Podium pembina upacara & Tiang Bendera Merah Putih
      const [px, pz] = rel(60.0, -190.5);
      kotak(g, 2.30, 0.36, 1.30, 0x64748b, px, 0.24, pz);
      const [bx, bz] = rel(60.0, -183.5);
      kotak(g, 1.10, 0.36, 1.10, 0xf8fafc, bx, 0.24, bz);
      silinder(g, 0.10, 9.0, 0xd4d8de, bx, 4.70, bz, 10);
      kotak(g, 2.4, 0.75, 0.07, warna.merah, bx + 1.25, 8.70, bz);
      kotak(g, 2.4, 0.75, 0.07, warna.putih, bx + 1.25, 7.95, bz);

      // Pagar depan & samping + Gerbang Sekolah fungsional 2 daun
      for (const [cx, cz, cw, cd] of [
        [39.64, -172.90, 0.24, 10.96],
        [80.36, -172.90, 0.24, 10.96],
        [48.24, -167.20, 17.48, 0.24],
        [71.76, -167.20, 17.48, 0.24]
      ]) {
        const [lx, lz] = rel(cx, cz);
        kotak(g, cw, 0.55, cd, 0xf1f5f9, lx, 0.28, lz);
        kotak(g, cw, 0.90, cd, 0x334155, lx, 1.00, lz);
      }
      for (const pxG of [56.9, 63.1]) {
        const [lx, lz] = rel(pxG, -167.20);
        kotak(g, 0.45, 2.20, 0.45, 0xa6452f, lx, 1.10, lz);
      }
      const buatDaunGerbang = (sisi) => {
        const eng = new THREE.Group();
        eng.position.set(sisi * 2.95, 0, -167.20 - oz);
        const dir = -sisi;
        kotak(eng, 2.90, 0.08, 0.08, 0x1e293b, dir * 1.45, 0.28, 0);
        kotak(eng, 2.90, 0.08, 0.08, 0x1e293b, dir * 1.45, 1.48, 0);
        for (let i = 0; i < 8; i++) kotak(eng, 0.06, 1.26, 0.06, 0xfacc15, dir * (0.20 + i * 0.36), 0.88, 0);
        g.add(eng);
        return eng;
      };
      daftarPintu({
        nama: 'Gerbang Utama Sekolah',
        jenisGerak: 'putar',
        xDunia: 60.0,
        zDunia: -167.20,
        lebar: 6.0,
        tinggi: 1.6,
        tebal: 0.5,
        daunKiri: buatDaunGerbang(-1),
        daunKanan: buatDaunGerbang(1)
      });

      // Pohon peneduh taman depan halaman sekolah
      for (const tx of [48.5, 71.5]) {
        const [lx, lz] = rel(tx, -172.0);
        silinder(g, 0.14, 1.40, 0x5c4033, lx, 0.70, lz);
        kerucut(g, 0.85, 1.60, 0x15803d, lx, 2.00, lz, 10);
      }
    }
  }
});
