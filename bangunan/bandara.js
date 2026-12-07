// Bangunan Bandara Kota RYULAB ('Bandara', P7) di (270, -240, r=80):
// - Terminal Penumpang (28m x 14m) dengan Lobi Check-In & Ruang Tunggu Gate + 2 pintu kaca geser fungsional,
//   mejaCheckin, xrayBagasi, kursiTunggu, plang merah RYULAB AIRPORT.
// - Menara ATC berkaca 360 derajat (tinggi 19.5m) dengan ruang kontrol dasar berpintu.
// - Landasan pacu (runway) aspal 112m x 16m bermarka lengkap + apron + pesawatTerbang.
// - Menjaga penuh titik tiang penanda Bandara (270, -244) & koridor Jl. Raya Bandara (x <= 189.5).
// - Aktor: Pilot (inspeksi pesawat di apron) & 2 Petugas Bandara (check-in terminal & radio apron).

tambahBangunan({
  nama: 'Bandara',
  tinggiPapan: 24,
  jenis: 'bandara',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const meta = { punya3D: true };

    // 1. Landasan pacu (runway) di sisi utara lahan (z = -278, tembus)
    tambahUnit('runwayBandara', 270, -278, 112, 16, { tembus: true });

    // 2. Gedung Terminal Penumpang (28m x 14m, tinggi 6.2m) di barat daya (236, -220)
    const tx = 236, tz = -220, tw = 28, td = 14, th = 6.2;
    tambahUnit('terminalBandara', tx, tz, tw, td, { tembus: true, tinggiDinding: th });
    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Terminal RYULAB Airport', x: tx, z: tz, w: tw, d: td, tinggiPlafon: th - 0.15, tebalDinding: 0.34 });
    }
    tambahKolisi3D(tx, -0.02, tz, tw + 6, 0.14, td + 6, { kategori: 'lantai' });
    tambahKolisi3D(tx, th - 0.1, tz, tw + 0.8, 0.60, td + 0.8, { kategori: 'bangunan' });

    const dindingTerm = [
      // Dinding samping kiri & kanan
      [tx - 13.83, tz, 0.34, 13.24, th],
      [tx + 13.83, tz, 0.34, 13.24, th],
      // Dinding depan selatan (+Z): Pintu Masuk Utama (-2.4..+2.4, lebar 4.8m)
      [tx - 8.20, tz + 6.83, 11.56, 0.34, th],
      [tx + 8.20, tz + 6.83, 11.56, 0.34, th],
      // Dinding belakang utara (-Z menuju apron): Pintu Gate 1 (-2.2..+2.2, lebar 4.4m)
      [tx - 8.10, tz - 6.83, 11.76, 0.34, th],
      [tx + 8.10, tz - 6.83, 11.76, 0.34, th],
      // Interior check-in, X-ray, & kursi tunggu
      [tx - 8.00, tz - 3.60, 4.80, 1.15, 1.35], // meja check-in
      [tx - 4.20, tz + 2.20, 3.20, 1.15, 1.75], // mesin X-ray bagasi
      [tx + 7.80, tz + 1.40, 4.20, 0.90, 0.95], // kursi tunggu 1
      [tx + 7.80, tz - 2.60, 4.20, 0.90, 0.95]  // kursi tunggu 2
    ];
    for (const [cx, cz, cw, cd, ch] of dindingTerm) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0.08, cz, cw, ch, cd, { kategori: ch > 4 ? 'bangunan' : 'objek' });
    }
    tambahKolisi3D(tx, 3.40, tz + 6.83, 4.80, th - 3.40, 0.34, { kategori: 'bangunan' });
    tambahKolisi3D(tx, 3.40, tz - 6.83, 4.40, th - 3.40, 0.34, { kategori: 'bangunan' });

    // 3. Menara ATC (Air Traffic Control) di (264, -220), tapak 7.2x7.2m (clear dari 270,-244!)
    const ax = 264, az = -220;
    tambahUnit('menaraAtc', ax, az, 7.2, 7.2, { tembus: true });
    rintangan.push([ax, az, 6.8, 6.8, meta]);
    tambahKolisi3D(ax, 0.08, az, 6.8, 19.5, 6.8, { kategori: 'bangunan' });

    // 4. Apron & Pesawat Terbang RYULAB AIR di timur laut (298, -246)
    tambahUnit('apronBandara', 298, -246, 28, 28, { tembus: true });
    tambahKolisi3D(298, 0.08, -246, 22.0, 6.8, 20.0, { kategori: 'objek' });

    // 5. Tiang penanda arah & papan totem RYULAB AIRPORT di (270, -244) beserta kolisi 3D
    tambahUnit('totemBandara', 270, -244, 1.2, 1.2, { tembus: true });
    tambahKolisi3D(270, 0, -244, 0.56, 6.5, 0.56, { kategori: 'objek' });
  },
  pembuat: {
    runwayBandara(g, b, { kotak }) {
      kotak(g, b.w, 0.12, b.d, 0x1e293b, 0, 0.06, 0);
      // Garis tepi putih runway
      for (const sz of [-b.d / 2 + 0.6, b.d / 2 - 0.6]) {
        kotak(g, b.w - 2, 0.03, 0.35, 0xf8fafc, 0, 0.135, sz);
      }
      // Marka zebra threshold di kedua ujung
      for (const sx of [-b.w / 2 + 4.5, b.w / 2 - 4.5]) {
        for (let mz = -5.4; mz <= 5.4; mz += 1.8) {
          kotak(g, 5.2, 0.03, 0.82, 0xf8fafc, sx, 0.138, mz);
        }
      }
      // Garis tengah putus-putus
      for (let mx = -b.w / 2 + 14; mx <= b.w / 2 - 14; mx += 11) {
        kotak(g, 5.6, 0.03, 0.42, 0xfacc15, mx, 0.138, 0);
      }
      // Lampu tepi landasan (emissive halus)
      for (let lx = -b.w / 2 + 6; lx <= b.w / 2 - 6; lx += 14) {
        for (const sz of [-b.d / 2 - 0.5, b.d / 2 + 0.5]) {
          kotak(g, 0.28, 0.32, 0.28, 0xfef08a, lx, 0.22, sz);
        }
      }
    },

    terminalBandara(g, b, { THREE, modeEtalase, kotak, kotakKaca, silinder, tulisan, daftarPintu, daftarAktor, grupInterior }) {
      const h = 6.2;
      const putih = 0xf8fafc;
      const navy = 0x1e3a5f;
      const baja = 0x334155;
      const merah = 0xdc2626;
      const kaca = 0x7dd3fc;

      // Pelataran granit & lantai marmer lobi terminal
      kotak(g, 34, 0.12, 20, 0xcbd5e1, 0, 0.06, 0);
      kotak(g, 27.5, 0.04, 13.5, 0xe2e8f0, 0, 0.13, 0);
      kotak(g, 3.4, 0.02, 12.6, 0x1e3a5f, 0, 0.155, 0); // karpet jalur boarding tengah

      // Dinding samping & dinding depan/belakang kaca panorama
      for (const sx of [-13.83, 13.83]) {
        kotak(g, 0.34, 1.3, 13.24, navy, sx, 0.65, 0);
        kotak(g, 0.34, 1.4, 13.24, putih, sx, h - 0.70, 0);
        kotakKaca(g, 0.10, 3.5, 11.8, kaca, 0.38, sx, 3.05, 0);
      }
      for (const [sz, sw, ox] of [[6.83, 11.56, 8.20], [-6.83, 11.76, 8.10]]) {
        for (const s of [-1, 1]) {
          kotak(g, sw, 1.15, 0.34, navy, s * ox, 0.575, sz);
          kotak(g, sw, 1.35, 0.34, putih, s * ox, h - 0.675, sz);
          kotakKaca(g, sw - 0.8, 3.70, 0.10, kaca, 0.36, s * ox, 3.00, sz);
        }
      }

      // 2 Pintu Kaca Geser Otomatis (Depan Utama + Gate Apron)
      const buatPintuGeser = (nama, dz, lebar) => {
        kotak(g, lebar + 0.4, h - 3.40, 0.34, putih, 0, 3.40 + (h - 3.40) / 2, dz);
        const wrap = new THREE.Group();
        wrap.position.set(0, 0, dz);
        g.add(wrap);
        const half = lebar / 2;
        const buatD = (px) => {
          const d = new THREE.Group();
          kotakKaca(d, half - 0.12, 3.24, 0.07, kaca, 0.44, 0, 1.66, 0);
          kotak(d, half - 0.04, 0.12, 0.10, merah, 0, 0.08, 0);
          kotak(d, half - 0.04, 0.12, 0.10, merah, 0, 3.30, 0);
          d.position.set(px, 0, 0);
          wrap.add(d);
          return d;
        };
        daftarPintu({
          nama,
          jenisGerak: 'geser',
          xDunia: b.x,
          zDunia: b.z + dz,
          lebar,
          tinggi: 3.40,
          tebal: 0.48,
          daunKiri: buatD(-half / 2),
          daunKanan: buatD(half / 2),
          geserMax: half - 0.25
        });
      };
      buatPintuGeser('Pintu Utama Bandara', 6.83, 4.80);
      buatPintuGeser('Pintu Gate 1 Bandara', -6.83, 4.40);

      // Kanopi drop-off penumpang depan & atap sayap lengkung modern
      kotak(g, 14.0, 0.30, 3.2, baja, 0, 4.15, 8.5);
      for (const px of [-6.2, 6.2]) silinder(g, 0.22, 4.0, 0xcbd5e1, px, 2.0, 9.7, 10);
      kotak(g, 30.2, 0.58, 16.4, navy, 0, h + 0.26, 0);
      kotak(g, 30.8, 0.28, 16.8, merah, 0, h + 0.65, 0);
      kotak(g, 16.5, 2.1, 0.35, merah, 0, h + 1.85, 7.2);
      tulisan(g, 'RYULAB AIRPORT', 15.8, '#dc2626', 0, h + 1.85, 7.45);
      tulisan(g, 'GATE 1 • BOARDING', 4.6, '#1e3a5f', 0, 4.05, -7.08);

      // Interior Terminal (Check-in, X-ray, kursi tunggu, APAR)
      if (typeof buatProperti === 'function') {
        const ig = grupInterior ? grupInterior(g, 110) : g;
        for (const lx of [-8.0, 0, 8.0]) {
          kotakKaca(ig, 3.4, 0.08, 0.42, 0xfef9c3, 0.9, lx, h - 0.18, 0);
        }
        buatProperti('mejaCheckin', THREE, ig, { x: -8.6, y: 0.14, z: -3.6, label: 'CHECK-IN • RYULAB AIR', tanpaLOD: modeEtalase });
        buatProperti('xrayBagasi', THREE, ig, { x: -4.2, y: 0.14, z: 2.2, tanpaLOD: modeEtalase });
        buatProperti('bangkuTaman', THREE, ig, { x: 6.6, y: 0.14, z: 1.4, w: 2.0, warnaKayu: 0x334155, tanpaLOD: modeEtalase });
        buatProperti('bangkuTaman', THREE, ig, { x: 9.0, y: 0.14, z: 1.4, w: 2.0, warnaKayu: 0x334155, tanpaLOD: modeEtalase });
        buatProperti('bangkuTaman', THREE, ig, { x: 6.6, y: 0.14, z: -2.6, putarY: Math.PI, w: 2.0, warnaKayu: 0x334155, tanpaLOD: modeEtalase });
        buatProperti('bangkuTaman', THREE, ig, { x: 9.0, y: 0.14, z: -2.6, putarY: Math.PI, w: 2.0, warnaKayu: 0x334155, tanpaLOD: modeEtalase });
        buatProperti('tempatSampah', THREE, ig, { x: 3.4, y: 0.14, z: 5.8, tanpaLOD: modeEtalase });
        buatProperti('tabungApar', THREE, ig, { x: -12.8, y: 0.14, z: 5.8, tanpaLOD: modeEtalase });
      }

      // Petugas Bandara Check-In di dalam terminal
      if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
        const dtPb = DAFTAR_TOKOH.find(tk => tk.nama === 'Petugas Bandara');
        if (dtPb) {
          const ak = buatKarakter(THREE, { ...dtPb, lambai: false });
          const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtPb.tinggi || 1.01) : 0.72;
          ak.scale.setScalar(sk);
          ak.position.set(-8.6, 0.15, -4.8);
          ak.rotation.y = 0;
          ak.userData.nama = 'Petugas Check-In Bandara';
          ak.userData.namaTokoh = 'Petugas Bandara';
          ak.userData.gerakTugas = 'terima_tamu';
          g.add(ak);
          daftarAktor(ak);
        }
      }
    },

    menaraAtc(g, b, { kotak, kotakKaca, silinder, tulisan }) {
      const putih = 0xf8fafc;
      const navy = 0x1e3a5f;
      const merah = 0xdc2626;
      const kaca = 0x38bdf8;
      // Podium dasar + batang menara beton bertingkat
      kotak(g, 6.8, 3.8, 6.8, navy, 0, 1.9, 0);
      kotakKaca(g, 2.2, 2.5, 0.12, kaca, 0.45, 0, 1.35, 3.45);
      kotak(g, 4.4, 11.2, 4.4, putih, 0, 9.4, 0);
      kotak(g, 4.55, 0.45, 4.55, merah, 0, 7.2, 0);
      kotak(g, 4.55, 0.45, 4.55, merah, 0, 11.6, 0);
      // Kabin kontrol kaca 360 derajat di puncak menara
      kotak(g, 6.8, 0.65, 6.8, navy, 0, 15.2, 0);
      kotakKaca(g, 6.6, 2.8, 6.6, kaca, 0.46, 0, 16.9, 0);
      for (const sx of [-3.2, 3.2]) for (const sz of [-3.2, 3.2]) kotak(g, 0.28, 2.9, 0.28, 0x0f172a, sx, 16.9, sz);
      kotak(g, 7.4, 0.55, 7.4, merah, 0, 18.6, 0);
      // Radar & antena ATC
      silinder(g, 0.18, 0.22, 3.6, 0xcbd5e1, 0, 20.6, 0, 8);
      kotak(g, 2.8, 0.45, 0.35, putih, 0, 21.8, 0);
      tulisan(g, 'ATC TOWER', 4.6, '#1e3a5f', 0, 15.2, 3.52);
    },

    apronBandara(g, b, { THREE, modeEtalase, kotak, daftarAktor }) {
      kotak(g, 28, 0.10, 28, 0x475569, 0, 0.05, 0);
      kotak(g, 0.32, 0.02, 20, 0xfacc15, 0, 0.115, 0);
      if (typeof buatProperti === 'function') {
        buatProperti('pesawatTerbang', THREE, g, { x: 0, y: 0.11, z: 0, putarY: Math.PI * 0.25, tanpaLOD: modeEtalase });
      }
      if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
        const spawn = (nm, label, lx, lz, ry, gerak) => {
          const dt = DAFTAR_TOKOH.find(tk => tk.nama === nm);
          if (!dt) return;
          const ak = buatKarakter(THREE, { ...dt, lambai: false });
          const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.02) : 0.72;
          ak.scale.setScalar(sk);
          ak.position.set(lx, 0.12, lz);
          ak.rotation.y = ry;
          ak.userData.nama = label;
          ak.userData.namaTokoh = nm;
          ak.userData.gerakTugas = gerak;
          g.add(ak);
          daftarAktor(ak);
        };
        spawn('Pilot', 'Kapten Pilot RYULAB Air', -7.2, 9.8, 0.35, 'bos_eksekutif');
        spawn('Petugas Bandara', 'Ground Staff Apron', -4.6, 11.4, -0.45, 'lapor_radio_ht');
      }
    },

    totemBandara(g, b, { silinder, kotak, tulisan }) {
      kotak(g, 0.72, 0.35, 0.72, 0x334155, 0, 0.175, 0);
      silinder(g, 0.18, 0.22, 6.2, 0x475569, 0, 3.25, 0, 8);
      kotak(g, 4.4, 1.15, 0.22, 0x1e3a5f, 0, 5.4, 0);
      kotak(g, 4.5, 0.16, 0.26, 0xdc2626, 0, 6.02, 0);
      tulisan(g, 'TERMINAL  •  APRON', 4.1, '#1e3a5f', 0, 5.4, 0.14);
    }
  }
});

