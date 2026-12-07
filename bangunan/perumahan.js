// Bangunan Perumahan realistis 2 lantai berpagar & halaman depan-belakang lengkap:
// Pintu fungsional otomatis (gerbang orang, gerbang garasi, pintu utama, pintu garasi, pintu kamar tidur, pintu toilet, pintu belakang),
// jendela kaca bening berbingkai, Ruang Tamu (+ Akuarium + Sofa + AC), Ruang Keluarga (+ TV LED + Tangga ke Lantai 2 + AC),
// Kamar Tidur (kasur Queen + lemari + meja rias + AC), Ruangan Dapur (kitchen set + kompor + wastafel + kulkas 2 pintu + meja makan),
// Toilet (kloset duduk + shower + wastafel) + area Mesin Cuci, Garasi (mobil/skuter + meja perkakas),
// Taman depan + Kolam Ikan Kecil (dengan koi & pancuran), Halaman Belakang, Balkon Lantai 2, serta Ruang Jemur Pakaian.

tambahBangunan({
  nama: 'Perumahan',
  tinggiPapan: 14,
  jenis: 'rumah',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const palet = [
      { c: 0xf4ead8, atap: 0xa6452f, aksen: 0x7c4d2b, pagar: 0xd6d3cd, mobil: 0x2563eb },
      { c: 0xdce8df, atap: 0x3b4858, aksen: 0x5c4330, pagar: 0xcbd5e1, mobil: 0xdc2626 },
      { c: 0xf3ddd5, atap: 0x7c2d12, aksen: 0x6b442a, pagar: 0xd6d3cd, mobil: 0x059669 },
      { c: 0xe3e7f3, atap: 0x334155, aksen: 0x5a4636, pagar: 0xcbd5e1, mobil: 0xd97706 },
      { c: 0xf1ebd7, atap: 0x991b1b, aksen: 0x714427, pagar: 0xd6d3cd, mobil: 0x0284c7 },
      { c: 0xe2ece9, atap: 0x475569, aksen: 0x64452e, pagar: 0xcbd5e1, mobil: 0x4f46e5 }
    ];
    const meta = { punya3D: true };
    const h1 = 3.80;
    const h2 = 3.40;
    const tp = 2.65;

    [-13.0, 8.5].forEach((dz, baris) => {
      [-16.6, 0, 16.6].forEach((dx, kolom) => {
        const idx = baris * 3 + kolom;
        const x = -50 + dx;
        const z = -100 + dz;
        const p = palet[idx % palet.length];
        const w = 15.6;
        const d = 18.4;

        tambahUnit('rumah', x, z, w, d, {
          tembus: true,
          indeksRumah: idx,
          c: p.c,
          warnaAtap: p.atap,
          warnaAksen: p.aksen,
          warnaPagar: p.pagar,
          warnaMobil: p.mobil,
          tinggiDinding: h1 + h2
        });

        if (typeof tambahAreaRuangan === 'function') {
          tambahAreaRuangan({
            nama: `Rumah Perumahan ${idx + 1}`,
            x,
            z,
            w: 14.4,
            d: 10.4,
            tinggiPlafon: h1 - 0.1,
            tebalDinding: 0.28
          });
        }

        // Lantai pijakan halaman, lantai 1, teras, tangga (16 anak tangga, kenaikan 0.23m <= toleransiNaikLantai 0.28m), & lantai 2
        tambahKolisi3D(x, -0.02, z, w, 0.12, d, { kategori: 'lantai' });
        tambahKolisi3D(x, 0.04, z, 14.4, 0.14, 10.4, { kategori: 'lantai' });

        // 16 anak tangga naik dari Ruang Keluarga (barat) ke Lantai 2 (timur)
        for (let st = 0; st < 16; st++) {
          const sx = x - 6.55 + st * 0.25;
          const syTop = 0.12 + (st + 1) * 0.23;
          tambahKolisi3D(sx, 0.08, z - 4.30, 0.32, syTop - 0.08, 0.96, { kategori: 'lantai' });
        }
        // Pelat lantai 2 (terbuka di atas lubang tangga x:[-7.0..-2.5], z:[-4.9..-3.7])
        tambahKolisi3D(x - 2.0, h1 - 0.12, z + 1.1, 10.4, 0.14, 9.6, { kategori: 'lantai' });
        tambahKolisi3D(x + 0.35, h1 - 0.12, z - 4.45, 5.7, 0.14, 1.5, { kategori: 'lantai' });
        tambahKolisi3D(x + 5.2, h1 - 0.12, z, 4.0, 0.14, 10.4, { kategori: 'lantai' });

        // Rintangan dinding, pagar & struktur tetap lantai 1
        const struktur = [
          // Pagar keliling kapling
          [-7.65, 0, 0.26, 17.96, 1.35],
          [7.65, 0, 0.26, 17.96, 1.35],
          [0, -9.05, 14.96, 0.26, 1.65],
          [-6.50, 9.01, 1.96, 0.26, 1.30],
          [-0.20, 9.01, 7.36, 0.26, 1.30],
          [7.20, 9.01, 0.56, 0.26, 1.30],
          // Dinding luar rumah (dengan celah pintu utama, pintu garasi, & pintu belakang)
          [-7.06, 0, 0.28, 9.80, h1 + h2],
          [7.06, 0, 0.28, 9.80, h1],
          [-4.26, -5.06, 5.88, 0.28, h1],
          [3.76, -5.06, 6.88, 0.28, h1],
          [-6.36, 5.06, 1.68, 0.28, h1],
          [-0.10, 5.06, 7.16, 0.28, h1],
          [6.96, 5.06, 0.48, 0.28, h1],
          // Partisi interior lantai 1
          [3.20, -3.46, 0.28, 2.88, h1],
          [3.20, 2.26, 0.28, 5.28, h1],
          [-2.20, -3.96, 0.28, 1.88, h1],
          [-2.20, 1.86, 0.28, 6.08, h1],
          [1.33, 0.20, 3.42, 0.28, h1],
          [1.30, -4.36, 0.28, 1.08, h1],
          [1.30, -2.32, 0.28, 0.52, h1],
          [2.25, -2.20, 1.58, 0.28, h1],
          // Perabot, taman, kolam ikan, & halaman belakang (disusun non-overlapping ketat)
          [-1.00, 7.10, 2.80, 1.80, 0.52],  // Kolam ikan kecil depan
          [1.80, 7.20, 1.20, 1.20, 1.75],   // Pohon hias taman depan
          [-3.40, 2.30, 1.10, 2.20, 0.88],  // Sofa ruang tamu
          [-4.90, 2.30, 0.84, 1.10, 0.55],  // Meja tamu
          [-6.35, 2.30, 0.74, 1.80, 1.55],  // Akuarium ruang tamu
          [-6.40, -1.40, 0.64, 1.90, 1.50], // Rak + TV ruang keluarga
          [-3.60, -1.40, 1.10, 2.20, 0.88], // Sofa ruang keluarga
          [0.55, 3.35, 2.00, 2.20, 0.72],   // Kasur kamar tidur
          [2.45, 2.00, 0.74, 1.80, 2.15],   // Lemari pakaian
          [-1.45, 3.80, 0.84, 1.10, 0.85],  // Meja rias
          [0.58, -2.20, 0.84, 2.40, 0.96],  // Kitchen set + kompor + wastafel
          [0.58, -4.30, 0.84, 0.84, 1.92],  // Kulkas 2 pintu
          [-1.15, -0.70, 1.20, 1.10, 0.80], // Meja makan dapur
          [2.45, -4.35, 0.84, 0.84, 0.90],  // Kloset & bak mandi toilet
          [2.45, -0.55, 0.84, 0.84, 0.95],  // Mesin cuci
          [5.10, -4.25, 2.40, 0.80, 1.00],  // Meja perkakas garasi
          [-4.20, -7.20, 1.80, 0.80, 0.92]  // Bangku kayu halaman belakang
        ];

        for (const [ox, oz, ow, od, oh] of struktur) {
          rintangan.push([x + ox, z + oz, ow, od, meta]);
          tambahKolisi3D(x + ox, 0.1, z + oz, ow, oh, od);
        }

        // Ambang atas semua pintu agar celah pintu dapat dilalui namun tetap punya dinding atas
        tambahKolisi3D(x - 4.60, tp, z + 5.06, 1.80, h1 - tp, 0.28, { kategori: 'bangunan' });
        tambahKolisi3D(x + 5.10, 2.85, z + 5.06, 3.20, h1 - 2.85, 0.28, { kategori: 'bangunan' });
        tambahKolisi3D(x - 0.50, tp, z - 5.06, 1.60, h1 - tp, 0.28, { kategori: 'bangunan' });
        tambahKolisi3D(x - 1.10, 2.45, z + 0.20, 1.40, h1 - 2.45, 0.28, { kategori: 'bangunan' });
        tambahKolisi3D(x + 1.30, 2.45, z - 3.20, 0.28, h1 - 2.45, 1.20, { kategori: 'bangunan' });

        // Kolisi 3D Lantai 2: pagar Balkon Depan, pagar Ruang Jemur, & atap pelana lantai 2
        tambahKolisi3D(x - 2.0, h1, z + 5.78, 10.4, 1.05, 0.16, { kategori: 'bangunan' });
        tambahKolisi3D(x - 7.10, h1, z + 3.8, 0.18, 1.05, 3.8, { kategori: 'bangunan' });
        tambahKolisi3D(x + 7.06, h1, z, 0.24, 1.15, 10.4, { kategori: 'bangunan' });
        tambahKolisi3D(x + 5.2, h1, z + 5.08, 4.0, 1.15, 0.24, { kategori: 'bangunan' });
        tambahKolisi3D(x + 5.2, h1, z - 5.08, 4.0, 1.15, 0.24, { kategori: 'bangunan' });
        tambahKolisi3D(x - 2.0, h1 + h2 - 0.15, z - 1.4, 11.2, 1.3, 8.2, { kategori: 'bangunan' });

        // Mobil keluarga terparkir di garasi (hanya kolisi objek dinamis agar tidak bertabrakan RINTANGAN)
        tambahKolisi3D(x + 5.15, 0.10, z + 0.5, 1.98, 1.56, 4.30, { kategori: 'objek' });
      });
    });
  },
  buat(g, b, { THREE, modeEtalase, kotak, kotakKaca, silinder, kerucut, mobil, daftarPintu }) {
    const h1 = 3.80;
    const h2 = 3.40;
    const tp = 2.65;
    const tw = 0.28;
    const wallOut = b.c || 0xf4ead8;
    const wallIn = 0xfaf8f4;
    const roofCol = b.warnaAtap || 0xa6452f;
    const kayu = b.warnaAksen || 0x7c4d2b;
    const pagarCol = b.warnaPagar || 0xd6d3cd;
    const besi = 0x26292e;
    const kaca = 0x9bd3e6;
    const marmer = 0xe8e4dc;
    const keramikTamu = 0xf3eee6;
    const keramikToilet = 0xdbeafe;
    const lantaiGarasi = 0x7c828a;
    const rumput = 0x4d9444;
    const paving = 0xa8a29e;
    const krom = 0xd4d8de;
    const putih = 0xf8fafc;

    const tandaiLOD = (obj, jarak = 135) => {
      if (!modeEtalase && obj && obj.userData) obj.userData.jarakLOD = jarak;
      return obj;
    };

    const buatPintuAyun = (namaPintu, lx, lz, lebar, tinggi, tebal, warnaDaun, duaDaun, xDuniaOff, zDuniaOff, arahBuka = 1) => {
      const ld = duaDaun ? lebar / 2 : lebar;
      const buatSatuDaun = (sisi) => {
        const engsel = new THREE.Group();
        const posX = duaDaun ? lx + sisi * (lebar / 2) : lx - lebar / 2;
        engsel.position.set(posX, 0, lz);
        const dir = duaDaun ? -sisi : 1;
        kotak(engsel, ld - 0.04, tinggi - 0.04, tebal, warnaDaun, dir * (ld / 2), tinggi / 2, 0);
        // Lis & panel kaca hias vertikal pada pintu
        kotak(engsel, ld * 0.42, tinggi * 0.56, tebal + 0.02, 0x5c371d, dir * (ld / 2), tinggi * 0.54, 0);
        kotakKaca(engsel, ld * 0.24, tinggi * 0.44, tebal + 0.03, kaca, 0.38, dir * (ld / 2), tinggi * 0.54, 0);
        // Gagang pintu kuningan di kedua sisi daun
        kotak(engsel, 0.06, 0.22, tebal + 0.10, 0xe8b923, dir * (ld - 0.16), 1.05, 0);
        g.add(engsel);
        return engsel;
      };
      let daunKiri = null, daunKanan = null;
      if (duaDaun) {
        daunKiri = buatSatuDaun(-1);
        daunKanan = buatSatuDaun(1);
      } else if (arahBuka >= 0) {
        daunKanan = buatSatuDaun(1);
      } else {
        daunKiri = buatSatuDaun(-1);
      }
      daftarPintu({
        nama: namaPintu,
        jenisGerak: 'putar',
        xDunia: b.x + xDuniaOff,
        zDunia: b.z + zDuniaOff,
        lebar,
        tinggi,
        tebal: 0.5,
        daunKiri,
        daunKanan
      });
    };

    const buatJendelaBerbingkai = (lx, ly, lz, wJen, hJen, rotY = 0, buram = false) => {
      const jg = new THREE.Group();
      jg.position.set(lx, ly, lz);
      jg.rotation.y = rotY;
      kotakKaca(jg, wJen - 0.16, hJen - 0.16, 0.06, buram ? 0xcbd5e1 : kaca, buram ? 0.72 : 0.28, 0, 0, 0);
      kotak(jg, wJen + 0.08, 0.09, 0.34, besi, 0, hJen / 2, 0);
      kotak(jg, wJen + 0.12, 0.10, 0.36, besi, 0, -hJen / 2, 0);
      for (const sx of [-wJen / 2, 0, wJen / 2]) {
        kotak(jg, 0.08, hJen, 0.33, besi, sx, 0, 0);
      }
      g.add(jg);
      return tandaiLOD(jg, 175);
    };

    const buatACIndoor = (lx, ly, lz, rotY = 0) => {
      const ac = new THREE.Group();
      ac.position.set(lx, ly, lz);
      ac.rotation.y = rotY;
      kotak(ac, 1.05, 0.30, 0.24, putih, 0, 0, 0);
      kotak(ac, 0.94, 0.04, 0.06, 0x334155, 0, -0.10, 0.11); // kisi pengarah hembusan
      kotak(ac, 0.06, 0.03, 0.03, 0x22c55e, 0.38, -0.02, 0.125); // lampu LED hijau
      g.add(ac);
      return tandaiLOD(ac, 130);
    };

    const buatACOutdoor = (lx, ly, lz, rotY = 0) => {
      const aco = new THREE.Group();
      aco.position.set(lx, ly, lz);
      aco.rotation.y = rotY;
      kotak(aco, 0.78, 0.56, 0.30, 0xe2e8f0, 0, 0, 0);
      silinder(aco, 0.21, 0.04, 0x1e293b, -0.08, 0, 0.15, 12).rotation.x = Math.PI / 2;
      for (const bx of [-0.28, 0.28]) kotak(aco, 0.05, 0.36, 0.34, besi, bx, -0.32, -0.04);
      g.add(aco);
      return tandaiLOD(aco, 145);
    };

    // =========================================================================
    // 1. LANTAI DASAR, HALAMAN DEPAN (TAMAN & DRIVEWAY), & HALAMAN BELAKANG
    // =========================================================================
    kotak(g, 15.6, 0.08, 18.4, rumput, 0, 0.04, 0);
    // Jalan masuk carport/garasi depan & teras depan
    kotak(g, 3.8, 0.09, 4.0, paving, 5.1, 0.055, 7.1);
    kotak(g, 4.2, 0.10, 1.8, marmer, -4.6, 0.06, 6.0);
    // Batu pijakan taman dari gerbang ke kolam & teras
    for (let s = 0; s < 3; s++) kotak(g, 0.9, 0.06, 0.65, paving, -4.7, 0.06, 8.2 - s * 0.85);
    // Lantai keramik ruangan dalam lantai 1
    kotak(g, 10.4, 0.12, 10.4, keramikTamu, -2.0, 0.06, 0);
    kotak(g, 4.0, 0.12, 10.4, lantaiGarasi, 5.2, 0.06, 0);
    kotak(g, 1.7, 0.02, 2.8, keramikToilet, 2.25, 0.125, -3.55); // keramik biru toilet
    kotak(g, 1.8, 0.02, 2.2, 0xe7e5e4, 2.25, 0.125, -1.05);     // keramik area cuci
    // Teras halaman belakang
    kotak(g, 4.2, 0.09, 2.4, paving, -0.5, 0.055, -6.3);

    // =========================================================================
    // 2. PAGAR MINIMALIS KELILING & 2 PINTU GERBANG FUNGSIONAL
    // =========================================================================
    const tinggiPagar = 1.30;
    const buatSegmenPagar = (lx, lz, wP, dP, vertikalZ = false) => {
      kotak(g, vertikalZ ? wP : wP, 0.48, vertikalZ ? dP : dP, pagarCol, lx, 0.24, lz);
      const jumlahPalang = Math.max(2, Math.floor((vertikalZ ? dP : wP) / 0.34));
      for (let i = 0; i <= jumlahPalang; i++) {
        const t = jumlahPalang <= 1 ? 0 : (i / jumlahPalang - 0.5);
        const px = vertikalZ ? lx : lx + t * (wP - 0.12);
        const pz = vertikalZ ? lz + t * (dP - 0.12) : lz;
        kotak(g, 0.05, tinggiPagar - 0.35, 0.05, besi, px, 0.48 + (tinggiPagar - 0.35) / 2, pz);
      }
      kotak(g, vertikalZ ? 0.08 : wP, 0.06, vertikalZ ? dP : 0.08, besi, lx, tinggiPagar - 0.03, lz);
    };
    buatSegmenPagar(-7.65, 0, 0.24, 17.96, true);
    buatSegmenPagar(7.65, 0, 0.24, 17.96, true);
    kotak(g, 14.96, 1.65, 0.24, pagarCol, 0, 0.825, -9.05); // tembok pembatas belakang penuh
    buatSegmenPagar(-6.50, 9.01, 1.96, 0.24, false);
    buatSegmenPagar(-0.20, 9.01, 7.36, 0.24, false);
    buatSegmenPagar(7.20, 9.01, 0.56, 0.24, false);

    // Pilar beton gerbang + lampu taman pagar
    for (const px of [-5.56, -3.84, 3.44, 6.96]) {
      kotak(g, 0.34, 1.56, 0.34, pagarCol, px, 0.78, 9.01);
      kotak(g, 0.22, 0.22, 0.22, 0xfef08a, px, 1.66, 9.01);
    }

    // Pintu Gerbang Orang fungsional (putar)
    const engGerbangOrang = new THREE.Group();
    engGerbangOrang.position.set(-5.48, 0, 9.01);
    kotak(engGerbangOrang, 1.56, 0.06, 0.06, besi, 0.78, 0.25, 0);
    kotak(engGerbangOrang, 1.56, 0.06, 0.06, besi, 0.78, 1.24, 0);
    for (let k = 0; k < 6; k++) kotak(engGerbangOrang, 0.05, 1.04, 0.05, kayu, 0.14 + k * 0.26, 0.75, 0);
    g.add(engGerbangOrang);
    daftarPintu({
      nama: 'Gerbang Depan Rumah',
      jenisGerak: 'putar',
      xDunia: b.x - 4.70,
      zDunia: b.z + 9.01,
      lebar: 1.60,
      tinggi: 1.4,
      tebal: 0.45,
      daunKiri: null,
      daunKanan: engGerbangOrang
    });

    // Pintu Gerbang Garasi fungsional (2 daun putar lebar)
    const buatDaunGerbangGarasi = (sisi) => {
      const eng = new THREE.Group();
      eng.position.set(5.20 + sisi * 1.68, 0, 9.01);
      const dir = -sisi;
      kotak(eng, 1.64, 0.07, 0.07, besi, dir * 0.82, 0.26, 0);
      kotak(eng, 1.64, 0.07, 0.07, besi, dir * 0.82, 1.28, 0);
      for (let k = 0; k < 6; k++) kotak(eng, 0.06, 1.06, 0.05, besi, dir * (0.14 + k * 0.26), 0.77, 0);
      g.add(eng);
      return eng;
    };
    daftarPintu({
      nama: 'Gerbang Garasi Rumah',
      jenisGerak: 'putar',
      xDunia: b.x + 5.20,
      zDunia: b.z + 9.01,
      lebar: 3.40,
      tinggi: 1.4,
      tebal: 0.5,
      daunKiri: buatDaunGerbangGarasi(-1),
      daunKanan: buatDaunGerbangGarasi(1)
    });

    // =========================================================================
    // 3. KOLAM IKAN KECIL & TAMAN DEPAN + HALAMAN BELAKANG
    // =========================================================================
    const kolamG = new THREE.Group();
    kolamG.position.set(-1.00, 0, 7.10);
    kotak(kolamG, 2.75, 0.34, 1.75, 0x57534e, 0, 0.17, 0);          // dinding batu alam
    kotakKaca(kolamG, 2.38, 0.22, 1.38, 0x38bdf8, 0.68, 0, 0.20, 0);   // air kolam biru bening
    // Pancuran bambu & daun teratai mini + 4 ekor ikan koi warna-warni
    kotak(kolamG, 0.34, 0.52, 0.34, 0x44403c, 1.10, 0.38, -0.52);
    silinder(kolamG, 0.04, 0.42, 0x65a30d, 0.90, 0.56, -0.52).rotation.z = 1.15;
    kotakKaca(kolamG, 0.05, 0.36, 0.05, 0xbae6fd, 0.75, 0.72, 0.36, -0.52); // aliran air pancuran
    for (const [lx, lz] of [[-0.65, -0.25], [0.20, 0.35], [-0.15, -0.35]]) {
      silinder(kolamG, 0.15, 0.03, 0x22c55e, lx, 0.32, lz, 10);
    }
    const warnaKoi = [0xf97316, 0xffffff, 0xef4444, 0xfacc15];
    for (let i = 0; i < 4; i++) {
      const fx = -0.65 + i * 0.42;
      const fz = (i % 2 === 0 ? 0.16 : -0.18);
      kotak(kolamG, 0.22, 0.07, 0.09, warnaKoi[i], fx, 0.22, fz);
      kotak(kolamG, 0.08, 0.06, 0.04, 0xffffff, fx - 0.12, 0.22, fz);
    }
    g.add(kolamG);
    tandaiLOD(kolamG, 130);

    // Pohon hias & semak bunga taman depan
    const pohonDepan = new THREE.Group();
    pohonDepan.position.set(1.80, 0, 7.20);
    kotak(pohonDepan, 0.92, 0.36, 0.92, 0x9a3412, 0, 0.18, 0);
    silinder(pohonDepan, 0.12, 1.10, 0x5c4033, 0, 0.85, 0);
    kerucut(pohonDepan, 0.62, 1.05, 0x15803d, 0, 1.62, 0, 10);
    kerucut(pohonDepan, 0.46, 0.85, 0x22c55e, 0, 2.08, 0, 10);
    g.add(pohonDepan);
    for (const [bx, bz, wr] of [[-6.4, 7.6, 0xf43f5e], [-6.6, 6.4, 0xfacc15], [2.4, 6.2, 0xfb7185]]) {
      kotak(g, 0.65, 0.38, 0.65, 0x16a34a, bx, 0.24, bz);
      kotak(g, 0.25, 0.14, 0.25, wr, bx, 0.46, bz);
    }

    // Halaman belakang: bangku kayu taman, keran air taman, & pohon sudut belakang
    const bangkuBel = new THREE.Group();
    bangkuBel.position.set(-4.20, 0, -7.20);
    kotak(bangkuBel, 1.75, 0.10, 0.56, kayu, 0, 0.44, 0);
    kotak(bangkuBel, 1.75, 0.42, 0.10, kayu, 0, 0.72, -0.24);
    for (const sx of [-0.75, 0.75]) kotak(bangkuBel, 0.10, 0.44, 0.50, besi, sx, 0.22, 0);
    g.add(bangkuBel);
    tandaiLOD(bangkuBel, 130);
    for (const [bx, bz] of [[-6.4, -7.8], [5.8, -7.8]]) {
      silinder(g, 0.10, 1.05, 0x5c4033, bx, 0.52, bz);
      kerucut(g, 0.58, 1.15, 0x15803d, bx, 1.45, bz, 10);
    }
    kotak(g, 0.12, 0.75, 0.12, 0x475569, 0.8, 0.40, -5.28); // keran taman belakang

    // =========================================================================
    // 4. DINDING LUAR LANTAI 1, JENDELA BERKACA, & PINTU UTAMA / GARASI / BELAKANG
    // =========================================================================
    // Dinding kiri (dengan jendela besar Ruang Tamu & Ruang Keluarga)
    kotak(g, tw, 1.05, 9.80, wallOut, -7.06, 0.525, 0);
    kotak(g, tw, 1.15, 9.80, wallOut, -7.06, h1 - 0.575, 0);
    kotak(g, tw, 1.60, 2.20, wallOut, -7.06, 1.85, 3.80);
    kotak(g, tw, 1.60, 2.30, wallOut, -7.06, 1.85, 0.35);
    kotak(g, tw, 1.60, 2.30, wallOut, -7.06, 1.85, -3.75);
    buatJendelaBerbingkai(-7.06, 1.85, 2.10, 1.20, 1.60, Math.PI / 2);
    buatJendelaBerbingkai(-7.06, 1.85, -1.70, 1.80, 1.60, Math.PI / 2);

    // Dinding kanan (Garasi) + Unit Outdoor AC
    kotak(g, tw, h1, 9.80, wallOut, 7.06, h1 / 2, 0);
    buatACOutdoor(7.35, 2.4, 2.6, Math.PI / 2);
    buatACOutdoor(-7.35, 2.4, 0.3, -Math.PI / 2);

    // Dinding belakang (Dapur + Ruang Keluarga + Jendela Dapur + Ventilasi Toilet + Pintu Belakang)
    kotak(g, 5.88, 1.10, tw, wallOut, -4.26, 0.55, -5.06);
    kotak(g, 5.88, 1.20, tw, wallOut, -4.26, h1 - 0.60, -5.06);
    kotak(g, 2.40, 1.50, tw, wallOut, -6.00, 1.85, -5.06);
    kotak(g, 1.80, 1.50, tw, wallOut, -2.22, 1.85, -5.06);
    buatJendelaBerbingkai(-3.95, 1.85, -5.06, 1.68, 1.50, 0);

    kotak(g, 6.88, 1.15, tw, wallOut, 3.76, 0.575, -5.06);
    kotak(g, 6.88, 1.35, tw, wallOut, 3.76, h1 - 0.675, -5.06);
    kotak(g, 5.40, 1.30, tw, wallOut, 4.50, 1.80, -5.06);
    buatJendelaBerbingkai(1.06, 1.80, -5.06, 1.48, 1.30, 0, true); // jendela/ventilasi toilet

    kotak(g, 1.60, h1 - tp, tw, wallOut, -0.50, tp + (h1 - tp) / 2, -5.06);
    buatPintuAyun('Pintu Belakang Rumah', -0.50, -5.06, 1.60, tp, 0.08, kayu, false, -0.50, -5.06, 1);

    // Dinding depan (Ruang Tamu, Pintu Utama, Jendela Besar Kamar Tidur, & Pintu Garasi Geser)
    kotak(g, 1.68, 0.95, tw, wallOut, -6.36, 0.475, 5.06);
    kotak(g, 1.68, 1.10, tw, wallOut, -6.36, h1 - 0.55, 5.06);
    kotak(g, 0.46, 1.75, tw, wallOut, -6.97, 1.825, 5.06);
    buatJendelaBerbingkai(-6.13, 1.825, 5.06, 1.22, 1.75, 0);

    // Pintu Utama Ganda (Ruang Tamu) + kanopi teras
    kotak(g, 1.80, h1 - tp, tw, wallOut, -4.60, tp + (h1 - tp) / 2, 5.06);
    buatPintuAyun('Pintu Utama Rumah', -4.60, 5.06, 1.80, tp, 0.09, kayu, true, -4.60, 5.06);
    kotak(g, 2.8, 0.16, 1.5, roofCol, -4.60, 3.15, 5.75);
    for (const px of [-5.8, -3.4]) kotak(g, 0.14, 3.10, 0.14, wallOut, px, 1.55, 6.38);

    // Dinding depan tengah (Kamar Tidur dengan jendela ganda besar yang transparan melihat ke dalam)
    kotak(g, 7.16, 0.95, tw, wallOut, -0.10, 0.475, 5.06);
    kotak(g, 7.16, 1.10, tw, wallOut, -0.10, h1 - 0.55, 5.06);
    kotak(g, 1.60, 1.75, tw, wallOut, -2.88, 1.825, 5.06);
    kotak(g, 2.40, 1.75, tw, wallOut, 2.28, 1.825, 5.06);
    buatJendelaBerbingkai(-0.50, 1.825, 5.06, 3.16, 1.75, 0);

    // Pintu Garasi Geser Fungsional + Lampu Indikator Sensor
    kotak(g, 0.48, h1, tw, wallOut, 6.96, h1 / 2, 5.06);
    kotak(g, 3.20, h1 - 2.85, tw, wallOut, 5.10, 2.85 + (h1 - 2.85) / 2, 5.06);
    const lampuGarasi = kotak(g, 0.32, 0.10, 0.14, 0xe0483e, 5.10, 2.95, 5.24);
    const buatPanelGarasi = (posX) => {
      const panel = new THREE.Group();
      kotak(panel, 1.58, 2.76, 0.10, 0x475569, 0, 1.38, 0);
      for (let ly = 0.45; ly <= 2.4; ly += 0.48) kotak(panel, 1.48, 0.04, 0.12, 0xcbd5e1, 0, ly, 0);
      panel.position.set(posX, 0, 5.06);
      g.add(panel);
      return panel;
    };
    // Catatan: daun geser menggunakan koordinat relatif terhadap pusat rumah (x = +5.10 -> dihitung langsung saat geser,
    // sehingga pintu garasi dibungkus grup wrapper pada x=5.10 agar posisi x daun kiri=-0.8 & kanan=+0.8 tepat)
    const garasiDoorWrap = new THREE.Group();
    garasiDoorWrap.position.set(5.10, 0, 5.06);
    g.add(garasiDoorWrap);
    const dGarKiri = buatPanelGarasi(-0.80);
    const dGarKanan = buatPanelGarasi(0.80);
    g.remove(dGarKiri); g.remove(dGarKanan);
    dGarKiri.position.set(-0.80, 0, 0);
    dGarKanan.position.set(0.80, 0, 0);
    garasiDoorWrap.add(dGarKiri);
    garasiDoorWrap.add(dGarKanan);
    daftarPintu({
      nama: 'Pintu Garasi Rumah',
      jenisGerak: 'geser',
      xDunia: b.x + 5.10,
      zDunia: b.z + 5.06,
      lebar: 3.20,
      tinggi: 2.85,
      tebal: 0.5,
      daunKiri: dGarKiri,
      daunKanan: dGarKanan,
      geserMax: 1.32,
      lampu: lampuGarasi
    });

    // =========================================================================
    // 5. PARTISI INTERIOR LANTAI 1 & PINTU KAMAR / TOILET FUNGSIONAL
    // =========================================================================
    kotak(g, 0.26, h1, 2.88, wallIn, 3.20, h1 / 2, -3.46); // sekat garasi utara
    kotak(g, 0.26, h1, 5.28, wallIn, 3.20, h1 / 2, 2.26);  // sekat garasi selatan
    kotak(g, 0.26, h1 - 2.45, 1.60, wallIn, 3.20, 2.45 + (h1 - 2.45) / 2, -1.20); // ambang pintu garasi-rumah

    kotak(g, 0.26, h1, 1.88, wallIn, -2.20, h1 / 2, -3.96); // sekat tengah utara
    kotak(g, 0.26, h1, 6.08, wallIn, -2.20, h1 / 2, 1.86);  // sekat tengah selatan
    kotak(g, 0.26, h1 - 2.45, 1.80, wallIn, -2.20, 2.45 + (h1 - 2.45) / 2, -2.10);

    // Sekat Kamar Tidur (selatan-utara) + Pintu Kamar Tidur Fungsional
    kotak(g, 3.42, h1, 0.26, wallIn, 1.33, h1 / 2, 0.20);
    kotak(g, 1.40, h1 - 2.45, 0.26, wallIn, -1.10, 2.45 + (h1 - 2.45) / 2, 0.20);
    buatPintuAyun('Pintu Kamar Tidur', -1.10, 0.20, 1.40, 2.45, 0.08, kayu, false, -1.10, 0.20, 1);

    // Dinding Toilet + Pintu Toilet Fungsional
    kotak(g, 0.26, h1, 1.08, wallIn, 1.30, h1 / 2, -4.36);
    kotak(g, 0.26, h1, 0.52, wallIn, 1.30, h1 / 2, -2.32);
    kotak(g, 0.26, h1 - 2.45, 1.20, wallIn, 1.30, 2.45 + (h1 - 2.45) / 2, -3.20);
    kotak(g, 1.58, h1, 0.26, wallIn, 2.25, h1 / 2, -2.20);
    const engToilet = new THREE.Group();
    engToilet.position.set(1.30, 0, -2.62);
    kotak(engToilet, 0.07, 2.38, 1.14, 0xcbd5e1, 0, 1.19, -0.57);
    kotak(engToilet, 0.12, 0.20, 0.08, krom, 0, 1.05, -1.04);
    g.add(engToilet);
    daftarPintu({
      nama: 'Pintu Toilet Rumah',
      jenisGerak: 'putar',
      xDunia: b.x + 1.30,
      zDunia: b.z - 3.20,
      lebar: 1.20,
      tinggi: 2.45,
      tebal: 0.45,
      daunKiri: engToilet,
      daunKanan: null
    });

    // =========================================================================
    // 6. PERABOTAN & ELEKTRONIK DETAIL TIAP RUANGAN LANTAI 1
    // =========================================================================
    // --- A. RUANG TAMU: Sofa, Meja Tamu, Karpet, Akuarium Ikan, & AC ---
    kotak(g, 2.6, 0.025, 2.8, 0xc4b5a0, -4.2, 0.135, 2.3); // karpet ruang tamu
    const sofaTamu = new THREE.Group();
    sofaTamu.position.set(-3.40, 0.12, 2.30);
    kotak(sofaTamu, 0.96, 0.38, 2.10, 0x475569, 0, 0.19, 0);
    kotak(sofaTamu, 0.22, 0.48, 2.10, 0x334155, 0.37, 0.62, 0);
    for (const sz of [-0.95, 0.95]) kotak(sofaTamu, 0.94, 0.34, 0.18, 0x334155, 0, 0.54, sz);
    for (const bz of [-0.48, 0.48]) kotak(sofaTamu, 0.18, 0.28, 0.34, 0xfbbf24, 0.18, 0.52, bz);
    g.add(sofaTamu);
    tandaiLOD(sofaTamu);

    const mejaTamu = new THREE.Group();
    mejaTamu.position.set(-4.90, 0.12, 2.30);
    kotak(mejaTamu, 0.78, 0.05, 1.02, marmer, 0, 0.42, 0);
    kotak(mejaTamu, 0.68, 0.38, 0.90, kayu, 0, 0.20, 0);
    g.add(mejaTamu);
    tandaiLOD(mejaTamu);

    // Akuarium Ruang Tamu (bercahaya biru + batu karang + tanaman air + ikan hias)
    const akuarium = new THREE.Group();
    akuarium.position.set(-6.35, 0.12, 2.30);
    kotak(akuarium, 0.66, 0.76, 1.66, kayu, 0, 0.38, 0);                 // kabinet penyangga
    kotak(akuarium, 0.68, 0.06, 1.70, besi, 0, 0.78, 0);                 // bingkai bawah
    kotak(akuarium, 0.68, 0.08, 1.70, besi, 0, 1.44, 0);                 // tutup + lampu LED akuarium
    kotakKaca(akuarium, 0.58, 0.60, 1.58, 0x38bdf8, 0.52, 0, 1.11, 0);   // air kaca menyala biru
    kotak(akuarium, 0.50, 0.06, 1.48, 0xe7e5e4, 0, 0.84, 0);             // pasir putih dasar
    for (const az of [-0.45, 0.12, 0.48]) kotak(akuarium, 0.12, 0.26, 0.12, 0x22c55e, 0, 0.98, az); // rumput air
    for (let i = 0; i < 4; i++) {
      kotak(akuarium, 0.05, 0.06, 0.14, i % 2 === 0 ? 0xf97316 : 0xfacc15, -0.06 + (i % 2) * 0.12, 1.02 + (i % 3) * 0.09, -0.42 + i * 0.28);
    }
    g.add(akuarium);
    tandaiLOD(akuarium);
    buatACIndoor(-4.5, 3.15, 0.36, 0);

    // --- B. RUANG KELUARGA: TV LED Besar, Sofa Keluarga, AC, & Tangga ke Lantai 2 ---
    kotak(g, 2.5, 0.025, 2.4, 0xd6d3d1, -4.8, 0.135, -1.4);
    const unitTV = new THREE.Group();
    unitTV.position.set(-6.40, 0.12, -1.40);
    kotak(unitTV, 0.52, 0.48, 1.80, kayu, 0, 0.24, 0);              // rak meja TV
    kotak(unitTV, 0.10, 0.86, 1.48, besi, -0.06, 1.04, 0);          // bodi panel TV LED
    kotak(unitTV, 0.03, 0.76, 1.38, 0x38bdf8, 0.0, 1.04, 0);        // layar menyala
    kotak(unitTV, 0.14, 0.08, 0.85, 0x1e293b, 0.06, 0.52, 0);       // soundbar
    for (const sz of [-0.80, 0.80]) kotak(unitTV, 0.24, 0.72, 0.22, besi, 0.04, 0.84, sz); // speaker kiri kanan
    g.add(unitTV);
    tandaiLOD(unitTV);

    const sofaKel = new THREE.Group();
    sofaKel.position.set(-3.60, 0.12, -1.40);
    kotak(sofaKel, 0.96, 0.38, 2.10, 0x64748b, 0, 0.19, 0);
    kotak(sofaKel, 0.22, 0.48, 2.10, 0x475569, 0.37, 0.62, 0);
    for (const sz of [-0.95, 0.95]) kotak(sofaKel, 0.94, 0.34, 0.18, 0x475569, 0, 0.54, sz);
    g.add(sofaKel);
    tandaiLOD(sofaKel);
    buatACIndoor(-2.45, 3.15, -1.4, -Math.PI / 2);

    // 16 Anak Tangga Naik ke Lantai 2 + Railing Tangga
    for (let st = 0; st < 16; st++) {
      const sx = -6.55 + st * 0.25;
      const syTop = 0.12 + (st + 1) * 0.23;
      kotak(g, 0.30, syTop - 0.12, 0.92, kayu, sx, 0.12 + (syTop - 0.12) / 2, -4.30);
    }
    const pegangTangga = kotak(g, 4.10, 0.07, 0.07, besi, -4.65, 2.70, -3.86);
    if (pegangTangga && pegangTangga.rotation) pegangTangga.rotation.z = 0.74;

    // --- C. KAMAR TIDUR UTAMA: Kasur Queen, Nakas, Lemari, Meja Rias, & AC ---
    const kasur = new THREE.Group();
    kasur.position.set(0.55, 0.12, 3.35);
    kotak(kasur, 1.92, 0.26, 2.10, kayu, 0, 0.13, 0);            // dipan kayu
    kotak(kasur, 1.92, 0.92, 0.12, kayu, 0, 0.58, 1.00);         // headboard
    kotak(kasur, 1.82, 0.26, 1.96, putih, 0, 0.38, -0.04);       // kasur empuk
    kotak(kasur, 1.84, 0.08, 1.24, 0x3b82f6, 0, 0.52, -0.36);    // selimut biru
    for (const bx of [-0.46, 0.46]) kotak(kasur, 0.62, 0.12, 0.38, putih, bx, 0.56, 0.68); // 2 bantal
    g.add(kasur);
    tandaiLOD(kasur);

    const lemari = new THREE.Group();
    lemari.position.set(2.45, 0.12, 2.00);
    kotak(lemari, 0.68, 2.00, 1.72, kayu, 0, 1.00, 0);
    kotakKaca(lemari, 0.03, 1.45, 0.52, 0xe0f2fe, 0.72, -0.34, 1.08, -0.38); // cermin pintu lemari
    for (const hz of [-0.08, 0.08]) kotak(lemari, 0.04, 0.26, 0.04, krom, -0.35, 1.04, hz);
    g.add(lemari);
    tandaiLOD(lemari);

    const mejaRias = new THREE.Group();
    mejaRias.position.set(-1.45, 0.12, 3.80);
    kotak(mejaRias, 0.78, 0.72, 1.04, kayu, 0, 0.36, 0);
    kotakKaca(mejaRias, 0.04, 0.68, 0.74, 0xe0f2fe, 0.72, -0.32, 1.08, 0);
    g.add(mejaRias);
    tandaiLOD(mejaRias);
    buatACIndoor(0.55, 3.15, 0.38, 0);

    // --- D. RUANGAN DAPUR: Kitchen Set, Kompor, Wastafel, Kulkas 2 Pintu, Meja Makan ---
    const kitchenSet = new THREE.Group();
    kitchenSet.position.set(0.58, 0.12, -2.20);
    kotak(kitchenSet, 0.78, 0.86, 2.34, putih, 0, 0.43, 0);        // kabinet bawah
    kotak(kitchenSet, 0.82, 0.06, 2.38, marmer, 0, 0.88, 0);       // top marmer
    kotak(kitchenSet, 0.66, 0.06, 0.74, 0x1e293b, 0, 0.93, -0.58); // kompor 2 tungku
    for (const tz of [-0.76, -0.40]) silinder(kitchenSet, 0.11, 0.03, 0x475569, 0, 0.97, tz, 10);
    kotak(kitchenSet, 0.54, 0.05, 0.62, krom, 0, 0.91, 0.56);      // wastafel cuci piring
    kotak(kitchenSet, 0.05, 0.28, 0.05, krom, 0.24, 1.06, 0.56);   // keran air
    kotak(kitchenSet, 0.46, 0.64, 2.28, kayu, 0.14, 2.15, 0);      // kabinet gantung atas
    g.add(kitchenSet);
    tandaiLOD(kitchenSet);

    const kulkas = new THREE.Group();
    kulkas.position.set(0.58, 0.12, -4.30);
    kotak(kulkas, 0.76, 1.80, 0.78, 0xcbd5e1, 0, 0.90, 0);        // bodi silver kulkas 2 pintu
    kotak(kulkas, 0.04, 0.04, 0.76, 0x475569, -0.38, 1.18, 0);     // pemisah pintu freezer atas-bawah
    kotak(kulkas, 0.04, 0.36, 0.05, krom, -0.40, 1.44, -0.26);     // gagang freezer
    kotak(kulkas, 0.04, 0.52, 0.05, krom, -0.40, 0.78, -0.26);     // gagang pendingin
    kotak(kulkas, 0.04, 0.22, 0.20, 0x1e293b, -0.39, 0.88, 0.08);  // dispenser air kulkas
    g.add(kulkas);
    tandaiLOD(kulkas);

    const mejaMakan = new THREE.Group();
    mejaMakan.position.set(-1.15, 0.12, -0.70);
    kotak(mejaMakan, 1.12, 0.06, 1.02, kayu, 0, 0.74, 0);
    for (const [kx, kz] of [[-0.46, -0.42], [0.46, -0.42], [-0.46, 0.42], [0.46, 0.42]]) {
      kotak(mejaMakan, 0.07, 0.72, 0.07, besi, kx, 0.36, kz);
    }
    g.add(mejaMakan);
    tandaiLOD(mejaMakan);

    // --- E. TOILET (Kloset, Shower, Wastafel) & AREA CUCI (Mesin Cuci) ---
    const toiletSet = new THREE.Group();
    toiletSet.position.set(2.45, 0.12, -4.35);
    kotak(toiletSet, 0.48, 0.38, 0.52, putih, -0.10, 0.19, 0.08);   // mangkuk kloset duduk
    kotak(toiletSet, 0.48, 0.46, 0.22, putih, -0.10, 0.54, -0.24);  // tangki air kloset
    kotak(toiletSet, 0.42, 0.04, 0.42, 0xe2e8f0, -0.10, 0.40, 0.08);// tutup kloset
    kotak(toiletSet, 0.05, 1.95, 0.05, krom, 0.40, 0.98, -0.30);    // tiang shower
    kotak(toiletSet, 0.22, 0.04, 0.22, krom, 0.24, 1.92, -0.30);    // kepala pancuran
    g.add(toiletSet);
    tandaiLOD(toiletSet);

    const mesinCuci = new THREE.Group();
    mesinCuci.position.set(2.45, 0.12, -0.55);
    kotak(mesinCuci, 0.72, 0.86, 0.72, putih, 0, 0.43, 0);             // bodi front-loading
    kotak(mesinCuci, 0.04, 0.16, 0.64, 0x334155, -0.36, 0.76, 0);      // panel tombol digital
    silinder(mesinCuci, 0.22, 0.06, besi, -0.36, 0.40, 0, 14).rotation.z = Math.PI / 2; // pintu drum bulat
    kotakKaca(mesinCuci, 0.04, 0.30, 0.30, 0xbae6fd, 0.62, -0.38, 0.40, 0);
    g.add(mesinCuci);
    tandaiLOD(mesinCuci);

    // --- F. GARASI: Meja Perkakas + Mobil Keluarga Terparkir ---
    kotak(g, 2.35, 0.88, 0.74, kayu, 5.10, 0.56, -4.25);
    kotak(g, 2.40, 0.06, 0.78, besi, 5.10, 1.02, -4.25);
    mobil(g, 5.15, 0.12, 0.50, b.warnaMobil || 0x2563eb);

    // =========================================================================
    // 7. LANTAI 2: BALKON DEPAN, RUANG JEMUR PAKAIAN, & ATAP MODERN LANTAI 2
    // =========================================================================
    // Pelat Lantai 2 (tepat mengelilingi lubang tangga terbuka di x:-7.0..-2.5, z:-4.9..-3.7)
    kotak(g, 10.4, 0.16, 9.6, marmer, -2.0, h1 - 0.08, 1.1);
    kotak(g, 5.7, 0.16, 1.5, marmer, 0.35, h1 - 0.08, -4.45);
    kotak(g, 4.0, 0.16, 10.4, paving, 5.2, h1 - 0.08, 0); // teras lantai 2 atas garasi = Ruang Jemur Pakaian

    // Balkon Depan (z: +2.6 .. +5.8, pagar kaca & besi, 2 kursi santai + meja + pot)
    kotak(g, 10.4, 0.14, 1.05, marmer, -2.0, h1 + 0.02, 5.38); // bibir lantai balkon menjorok ke depan
    kotakKaca(g, 10.2, 0.92, 0.05, kaca, 0.36, -2.0, h1 + 0.55, 5.82);
    kotak(g, 10.4, 0.07, 0.10, besi, -2.0, h1 + 1.04, 5.82);
    for (let bx = -7.0; bx <= 3.1; bx += 2.52) kotak(g, 0.08, 1.04, 0.08, besi, bx, h1 + 0.52, 5.82);
    kotakKaca(g, 0.05, 0.92, 3.3, kaca, 0.36, -7.12, h1 + 0.55, 4.15);
    kotak(g, 0.10, 0.07, 3.4, besi, -7.12, h1 + 1.04, 4.15);
    kotakKaca(g, 0.05, 0.92, 3.3, kaca, 0.36, 3.12, h1 + 0.55, 4.15);
    kotak(g, 0.10, 0.07, 3.4, besi, 3.12, h1 + 1.04, 4.15);
    // Kursi santai & meja kecil di Balkon Depan
    for (const [kx, kz] of [[-4.8, 4.4], [-2.8, 4.4]]) {
      kotak(g, 0.62, 0.36, 0.62, kayu, kx, h1 + 0.22, kz);
      kotak(g, 0.62, 0.42, 0.10, kayu, kx, h1 + 0.56, kz - 0.26);
    }
    silinder(g, 0.36, 0.48, besi, -3.8, h1 + 0.26, 4.4, 12);

    // Ruang Tertutup Lantai 2 (Galeri atas & akses Balkon/Ruang Jemur) + Atap Pelana
    kotak(g, 10.4, h2, 0.26, wallOut, -2.0, h1 + h2 / 2, -5.06);
    kotak(g, 0.26, h2, 7.60, wallOut, -7.06, h1 + h2 / 2, -1.25);
    kotak(g, 0.26, h2, 3.40, wallOut, 3.10, h1 + h2 / 2, -3.35);
    // Pintu & jendela kaca menghadap Balkon Depan
    kotak(g, 10.4, h2 - 2.35, 0.24, wallOut, -2.0, h1 + 2.35 + (h2 - 2.35) / 2, 2.50);
    kotak(g, 3.4, 2.35, 0.24, wallOut, -5.45, h1 + 1.18, 2.50);
    kotak(g, 2.4, 2.35, 0.24, wallOut, 2.00, h1 + 1.18, 2.50);
    kotakKaca(g, 4.5, 2.28, 0.08, kaca, 0.28, -1.5, h1 + 1.16, 2.50); // pintu kaca geser lebar ke balkon
    // Atap pelana Lantai 2 (kiri-tengah)
    for (const s of [-1, 1]) {
      const mAtap = kotak(g, 11.4, 0.22, 5.2, roofCol, -2.0, h1 + h2 + 0.72, -1.3 + s * 2.15);
      if (mAtap && mAtap.rotation) mAtap.rotation.x = s * 0.42;
    }
    kotak(g, 10.6, 0.85, 0.32, wallOut, -2.0, h1 + h2 + 0.45, -1.3);

    // =========================================================================
    // 8. RUANG JEMUR PAKAIAN (Lantai 2 atas Garasi: pergola fiber transparan & jemuran baju)
    // =========================================================================
    kotak(g, 4.0, 1.15, 0.22, wallOut, 5.2, h1 + 0.575, 5.08);
    kotak(g, 4.0, 1.15, 0.22, wallOut, 5.2, h1 + 0.575, -5.08);
    kotak(g, 0.22, 1.15, 10.4, wallOut, 7.06, h1 + 0.575, 0);
    // Rangka kanopi pergola + atap kaca fiber semi-transparan agar cahaya matahari masuk untuk menjemur
    for (const px of [3.3, 6.95]) for (const pz of [-4.6, 0, 4.6]) {
      kotak(g, 0.14, 2.65, 0.14, besi, px, h1 + 1.32, pz);
    }
    kotakKaca(g, 3.85, 0.06, 9.6, 0xe0f2fe, 0.26, 5.12, h1 + 2.66, 0);
    // 2 Rak Jemuran Stainless Steel lengkap Baju, Celana, & Handuk Warna-Warni
    const buatJemuran = (jx, jz) => {
      const jm = new THREE.Group();
      jm.position.set(jx, h1, jz);
      for (const sz of [-1.25, 1.25]) kotak(jm, 0.06, 1.35, 0.06, krom, 0, 0.675, sz);
      kotak(jm, 0.05, 0.05, 2.65, krom, 0, 1.34, 0);
      kotak(jm, 0.04, 0.04, 2.40, krom, 0, 0.92, 0);
      const wrPakaian = [0xef4444, 0x3b82f6, 0xfacc15, 0x10b981, 0xf472b6, 0xffffff];
      for (let i = 0; i < 6; i++) {
        const pz = -1.0 + i * 0.40;
        kotak(jm, 0.06, 0.48, 0.28, wrPakaian[i], 0, 1.06, pz); // baju kaos/kemeja tergantung
      }
      kotak(jm, 0.42, 0.30, 0.42, 0xf59e0b, 0.55, 0.15, 0.8); // keranjang baju bersih
      g.add(jm);
      return tandaiLOD(jm, 140);
    };
    buatJemuran(4.6, 1.4);
    buatJemuran(5.8, -1.8);
  }
});
