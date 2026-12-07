// Bangunan Pom Bensin (SPBU) realistis: Kanopi SPBU merah-putih luas berlampu plafon, Totem harga BBM,
// 3 pulau dispenser BBM digital lengkap selang & nozzle + APAR, mobil pengisi BBM,
// gedung kantor Minimarket & Toilet Umum SPBU di belakang dengan 2 pintu fungsional, serta Pegawai Pom Bensin.

tambahBangunan({
  nama: 'Pom bensin',
  tinggiPapan: 12,
  jenis: 'pomBensin',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = 315;
    const meta = { punya3D: true };

    // 1. Gedung Kantor Kasir, Minimarket, & Toilet Umum SPBU di sisi utara (z = -43.5, 16m x 6.5m)
    const zKantor = -43.5;
    const hk = 4.00;
    tambahUnit('kantorPom', x, zKantor, 16.0, 6.5, { tembus: true, tinggiDinding: hk });
    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Kantor & Toilet SPBU', x, z: zKantor, w: 16.0, d: 6.5, tinggiPlafon: hk - 0.1, tebalDinding: 0.28 });
    }
    tambahKolisi3D(x, 0.0, zKantor, 16.4, 0.12, 6.8, { kategori: 'lantai' });
    tambahKolisi3D(x, hk - 0.1, zKantor, 16.6, 0.65, 7.0, { kategori: 'bangunan' });

    const strukturKantor = [
      [x, -46.61, 16.00, 0.28, hk],          // dinding belakang
      [x - 7.86, zKantor, 0.28, 5.90, hk],  // dinding kiri
      [x + 7.86, zKantor, 0.28, 5.90, hk],  // dinding kanan
      [x + 2.50, zKantor, 0.28, 5.90, hk],  // sekat Minimarket/Kasir | Toilet Umum
      // Dinding depan selatan dengan 2 celah pintu (Pintu Kantor SPBU x=312, w=2.6; Pintu Toilet SPBU x=320.2, w=1.4)
      [308.84, -40.39, 3.68, 0.28, hk],
      [316.40, -40.39, 6.16, 0.28, hk],
      [321.96, -40.39, 2.08, 0.28, hk],
      // Perabot dalam Kantor, Minimarket & Toilet SPBU
      [310.20, -44.60, 2.60, 0.90, 1.15],   // meja kasir SPBU
      [315.40, -45.50, 2.40, 0.80, 1.95],   // lemari showcase minuman dingin
      [320.50, -45.40, 1.60, 1.10, 1.10]    // bilik kloset & wastafel Toilet SPBU
    ];
    for (const [cx, cz, cw, cd, ch] of strukturKantor) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0.08, cz, cw, ch, cd);
    }
    tambahKolisi3D(312.0, 2.65, -40.39, 2.60, hk - 2.65, 0.28, { kategori: 'bangunan' });
    tambahKolisi3D(320.2, 2.50, -40.39, 1.40, hk - 2.50, 0.28, { kategori: 'bangunan' });

    // 2. Kanopi Utama & 3 Pulau Dispenser SPBU (z = -31, 22m x 11m)
    tambahUnit('kanopiPom', x, -31.0, 22.0, 11.0, { tembus: true });
    tambahKolisi3D(x, -0.02, -31.0, 23.0, 0.14, 13.0, { kategori: 'lantai' });
    tambahKolisi3D(x, 5.10, -31.0, 22.2, 0.95, 11.2, { kategori: 'bangunan' });
    // 4 Tiang kanopi + Totem Harga BBM depan kiri
    for (const px of [x - 9.2, x + 9.2]) {
      for (const pz of [-35.0, -27.0]) tambahKolisi3D(px, 0.08, pz, 0.65, 5.2, 0.65, { kategori: 'objek' });
    }
    rintangan.push([x - 10.2, -26.2, 1.20, 0.90, meta]);
    tambahKolisi3D(x - 10.2, 0.08, -26.2, 1.20, 4.4, 0.90);

    // 3 Pulau Dispenser BBM + mobil pengisi BBM di jalur sisi depan
    for (const dx of [-6, 0, 6]) {
      tambahUnit('pompa', x + dx, -31.0, 1.6, 1.1);
    }
    tambahKolisi3D(317.5, 0.08, -28.4, 2.15, 1.65, 4.30, { kategori: 'objek' });
  },
  pembuat: {
    kantorPom(g, b, { THREE, kotak, kotakKaca, silinder, tulisan, warna, daftarPintu }) {
      const h = 4.00;
      const merah = 0xdc2626;
      const putih = 0xf8fafc;
      const biru = 0x1d4ed8;
      const kaca = 0x9bd3e6;
      const ox = b.x; // 315
      const oz = b.z; // -43.5
      const rel = (wx, wz) => [wx - ox, wz - oz];

      // Lantai keramik kantor/minimarket & toilet SPBU
      kotak(g, 16.4, 0.12, 6.8, 0xe7e5e4, 0, 0.06, 0);
      kotak(g, 5.2, 0.02, 5.8, 0xdbeafe, 320.2 - ox, 0.13, -43.5 - oz);

      // Dinding belakang, samping, & sekat toilet
      kotak(g, 16.0, h, 0.28, putih, 0, h / 2, -46.61 - oz);
      kotak(g, 0.28, h, 5.90, putih, -7.86, h / 2, 0);
      kotak(g, 0.28, h, 5.90, putih, 7.86, h / 2, 0);
      kotak(g, 0.28, h, 5.90, 0xf1f5f9, 2.50, h / 2, 0);

      // Dinding depan selatan dengan jendela minimarket + 2 pintu fungsional
      kotak(g, 3.68, 1.10, 0.28, putih, 308.84 - ox, 0.55, -40.39 - oz);
      kotak(g, 3.68, 1.15, 0.28, putih, 308.84 - ox, h - 0.575, -40.39 - oz);
      kotak(g, 0.90, 1.75, 0.28, putih, 307.45 - ox, 1.98, -40.39 - oz);
      kotakKaca(g, 2.68, 1.75, 0.08, kaca, 0.30, 309.25 - ox, 1.98, -40.39 - oz);

      kotak(g, 6.16, 1.10, 0.28, putih, 316.40 - ox, 0.55, -40.39 - oz);
      kotak(g, 6.16, 1.15, 0.28, putih, 316.40 - ox, h - 0.575, -40.39 - oz);
      kotak(g, 3.20, 1.75, 0.28, putih, 317.80 - ox, 1.98, -40.39 - oz);
      kotakKaca(g, 2.75, 1.75, 0.08, kaca, 0.30, 314.80 - ox, 1.98, -40.39 - oz);

      kotak(g, 2.08, h, 0.28, putih, 321.96 - ox, h / 2, -40.39 - oz);

      // Pintu Kantor / Minimarket SPBU (geser kaca otomatis)
      kotak(g, 2.60, h - 2.65, 0.28, putih, 312.0 - ox, 2.65 + (h - 2.65) / 2, -40.39 - oz);
      const wrapPintuSPBU = new THREE.Group();
      wrapPintuSPBU.position.set(312.0 - ox, 0, -40.39 - oz);
      g.add(wrapPintuSPBU);
      const buatDaunKaca = (px) => {
        const d = new THREE.Group();
        kotakKaca(d, 1.18, 2.48, 0.06, kaca, 0.42, 0, 1.28, 0);
        kotak(d, 1.28, 0.12, 0.10, merah, 0, 0.08, 0);
        kotak(d, 1.28, 0.12, 0.10, merah, 0, 2.56, 0);
        d.position.set(px, 0, 0);
        wrapPintuSPBU.add(d);
        return d;
      };
      daftarPintu({
        nama: 'Pintu Kantor SPBU',
        jenisGerak: 'geser',
        xDunia: 312.0,
        zDunia: -40.39,
        lebar: 2.60,
        tinggi: 2.65,
        tebal: 0.45,
        daunKiri: buatDaunKaca(-0.65),
        daunKanan: buatDaunKaca(0.65),
        geserMax: 1.15
      });

      // Pintu Toilet SPBU (putar)
      kotak(g, 1.40, h - 2.50, 0.28, putih, 320.2 - ox, 2.50 + (h - 2.50) / 2, -40.39 - oz);
      const engToilet = new THREE.Group();
      engToilet.position.set(320.2 - ox - 0.70, 0, -40.39 - oz);
      kotak(engToilet, 1.34, 2.44, 0.08, 0x94a3b8, 0.67, 1.22, 0);
      g.add(engToilet);
      daftarPintu({
        nama: 'Pintu Toilet SPBU',
        jenisGerak: 'putar',
        xDunia: 320.2,
        zDunia: -40.39,
        lebar: 1.40,
        tinggi: 2.50,
        tebal: 0.45,
        daunKiri: null,
        daunKanan: engToilet
      });
      tulisan(g, 'TOILET', 1.5, '#0284c7', 320.2 - ox, 2.85, -40.20 - oz);

      // Atap lis merah SPBU + interior kasir, showcase minuman, & bilik toilet
      kotak(g, 16.6, 0.62, 7.0, merah, 0, h + 0.24, 0);
      kotak(g, 2.50, 1.00, 0.84, putih, 310.2 - ox, 0.62, -44.6 - oz);
      kotak(g, 2.30, 1.85, 0.74, biru, 315.4 - ox, 1.04, -45.5 - oz);
      kotakKaca(g, 2.10, 1.40, 0.06, kaca, 0.45, 315.4 - ox, 1.15, -45.10 - oz);
      kotak(g, 0.50, 0.44, 0.56, putih, 320.2 - ox, 0.34, -45.4 - oz);
      kotak(g, 0.55, 0.82, 0.48, putih, 321.2 - ox, 0.52, -45.5 - oz);
      silinder(g, 0.14, 0.85, warna.gelap, 321.8 - ox, 1.0, -45.8 - oz, 8);
    },

    kanopiPom(g, b, { THREE, modeEtalase, kotak, kotakKaca, silinder, mobil, tulisan, warna, daftarAktor }) {
      const merah = 0xdc2626;
      const putih = 0xf8fafc;
      kotak(g, 23.0, 0.12, 13.0, 0x64748b, 0, 0.06, 0); // pelataran aspal SPBU
      for (const px of [-9.2, 9.2]) for (const pz of [-4.0, 4.0]) {
        silinder(g, 0.28, 5.1, putih, px, 2.55, pz, 12);
        kotak(g, 0.74, 0.90, 0.74, merah, px, 0.48, pz);
        kotak(g, 0.80, 0.18, 0.80, 0xfacc15, px, 0.12, pz); // pelindung pilar
      }
      // Atap kanopi SPBU bertingkat + lampu LED plafon bawah kanopi
      kotak(g, b.w, 0.85, b.d, putih, 0, 5.45, 0);
      kotak(g, b.w + 0.12, 0.34, b.d + 0.12, merah, 0, 5.20, 0);
      for (const lx of [-6, 0, 6]) kotakKaca(g, 2.2, 0.06, 1.2, 0xfef08a, 0.88, lx, 5.01, 0);
      tulisan(g, 'POM BENSIN', 10.0, '#b91c1c', 0, 6.35, b.d / 2 + 0.05);

      // Totem Papan Harga BBM di depan kiri
      kotak(g, 1.15, 4.20, 0.45, merah, -10.2, 2.10, 4.80);
      tulisan(g, 'PERTALITE / PERTAMAX', 2.4, '#1e293b', -10.2, 3.10, 5.05);

      // Papan antrian servis & kerucut keselamatan di apron SPBU
      if (typeof buatProperti === 'function' && typeof DAFTAR_PROPERTI !== 'undefined') {
        if (DAFTAR_PROPERTI.papanAntrianServis) {
          buatProperti('papanAntrianServis', THREE, g, { x: -9.8, y: 0.12, z: 3.4, judul: 'ANTRIAN SPBU', tanpaLOD: modeEtalase });
        }
        if (DAFTAR_PROPERTI.kerucutParkir) {
          buatProperti('kerucutParkir', THREE, g, { x: -8.6, y: 0.12, z: 5.5, tanpaLOD: modeEtalase });
          buatProperti('kerucutParkir', THREE, g, { x: 8.6, y: 0.12, z: 5.5, tanpaLOD: modeEtalase });
        }
      }

      // Mobil pengisi BBM pajangan (otomatis disembunyikan saat NPC aktif mengantri SPBU)
      const mobilPaj = mobil(g, 2.5, 0.12, 2.6, 0x3b6fb6);

      // Spawn 2 Pegawai Pom Bensin aktif melayani 3 pulau dispenser & daftarkan ke sistem/spbu.js
      if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
        const dt = DAFTAR_TOKOH.find(tk => tk.nama === 'Pegawai Pom Bensin');
        const daftarPetugas = [];
        if (dt) {
          const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
          const posisiPetugas = [
            { nama: 'Pegawai Pom Bensin', lx: -6.0, lz: 1.2, ry: Math.PI * 0.1 },
            { nama: 'Pegawai Pom Bensin 2', lx: 5.2, lz: 1.2, ry: -Math.PI * 0.1 }
          ];
          for (const pp of posisiPetugas) {
            const aktor = buatKarakter(THREE, { ...dt, lambai: false });
            aktor.scale.setScalar(sk);
            aktor.position.set(pp.lx, 0.14, pp.lz);
            aktor.rotation.y = pp.ry;
            aktor.userData.nama = pp.nama;
            aktor.userData.namaTokoh = dt.nama;
            g.add(aktor);
            daftarAktor(aktor);
            daftarPetugas.push(aktor);
          }
        }
        if (typeof daftarkanStasiunSPBU === 'function') {
          daftarkanStasiunSPBU({ THREE, grup: g, x: b.x, y: 0, z: b.z, petugas: daftarPetugas, mobilPajangan: mobilPaj });
        }
      }
    },

    pompa(g, b, { THREE, modeEtalase, kotak, kotakKaca, silinder, warna }) {
      // Pulau pengaman kuning-hitam + mesin dispenser BBM digital + 2 selang nozzle + tabung APAR modular
      kotak(g, 2.20, 0.20, 1.15, 0xfacc15, 0, 0.10, 0);
      kotak(g, 1.10, 2.05, 0.65, 0xdc2626, 0, 1.12, 0);
      kotak(g, 0.96, 0.34, 0.70, 0xf8fafc, 0, 2.02, 0); // kepala dispenser putih
      kotakKaca(g, 0.80, 0.44, 0.68, 0xa7f3d0, 0.85, 0, 1.48, 0); // layar LCD digital
      for (const sx of [-0.64, 0.64]) {
        kotak(g, 0.09, 1.15, 0.10, warna.gelap, sx, 1.10, 0);
        kotak(g, 0.12, 0.24, 0.12, sx < 0 ? 0x1d4ed8 : 0x16a34a, sx, 1.56, 0.08);
      }
      if (typeof buatProperti === 'function') {
        buatProperti('tabungApar', THREE, g, { x: -0.88, y: 0.20, z: 0.28, tanpaLOD: modeEtalase });
      } else {
        silinder(g, 0.12, 0.56, 0xb91c1c, -0.88, 0.48, 0.28, 10);
      }
    }
  }
});
