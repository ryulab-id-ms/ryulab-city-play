// Bangunan Markas / Posko Tim SAR realistis (20m x 14m, tinggi 6.2m):
// - Ruang Komando Operasi SAR (mejaKomando peta topografi, lokerPetugas),
// - Ruang Gudang & Logistik Evakuasi (rakPeralatanSar, tanduMedis, tabungApar),
// - 2 pintu fungsional (pintu kaca geser komando + gerbang garasi peralatan evakuasi),
// - Landasan Helipad H, perahuSar, menaraPantauSar, & 2 personel Tim SAR siaga.

tambahBangunan({
  nama: 'Posko Tim SAR',
  tinggiPapan: 17,
  jenis: 'pos_sar',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = 263, z = -108, w = 20, d = 14, h = 6.2;
    const meta = { punya3D: true };
    tambahUnit('pos_sar', x, z, w, d, { tembus: true, tinggiDinding: h });

    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Posko Komando Tim SAR', x, z, w, d, tinggiPlafon: h - 0.15, tebalDinding: 0.32 });
    }
    tambahKolisi3D(x - 5, -0.02, z + 6, 44, 0.14, 42, { kategori: 'lantai' });
    tambahKolisi3D(x, h - 0.1, z, w + 0.6, 0.55, d + 0.6, { kategori: 'bangunan' });

    const struktur = [
      [x, z - 6.84, 20.0, 0.32, h],           // dinding belakang
      [x - 9.84, z, 0.32, 13.26, h],          // dinding kiri
      [x + 9.84, z, 0.32, 13.26, h],          // dinding kanan
      // Dinding depan (+Z): Pintu Komando (-6.2..-3.0) & Gerbang Gudang (+2.2..+6.6)
      [x - 8.10, z + 6.84, 3.76, 0.32, h],
      [x - 0.40, z + 6.84, 5.16, 0.32, h],
      [x + 8.30, z + 6.84, 3.36, 0.32, h],
      // Sekat tengah Komando | Gudang SAR (celah pintu dz -0.9..+0.9)
      [x, z - 3.70, 0.28, 5.40, h],
      [x, z + 3.70, 0.28, 5.40, h],
      // Interior tidak bertumpuk
      [x - 5.00, z - 3.80, 2.95, 1.50, 1.45], // meja komando operasi SAR
      [x - 8.70, z + 2.20, 0.70, 2.10, 2.00], // loker petugas SAR
      [x + 4.40, z - 5.60, 2.40, 0.90, 2.10], // rak peralatan SAR belakang
      [x + 8.60, z + 1.50, 0.90, 2.40, 2.10]  // rak peralatan SAR kanan
    ];
    for (const [cx, cz, cw, cd, ch] of struktur) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0.08, cz, cw, ch, cd, { kategori: ch > 4 ? 'bangunan' : 'objek' });
    }
    tambahKolisi3D(x - 4.60, 3.00, z + 6.84, 3.20, h - 3.00, 0.32, { kategori: 'bangunan' });
    tambahKolisi3D(x + 4.40, 4.20, z + 6.84, 4.40, h - 4.20, 0.32, { kategori: 'bangunan' });
    tambahKolisi3D(x, 2.70, z, 0.28, h - 2.70, 1.80, { kategori: 'bangunan' });

    // Menara pantau radio SAR di tenggara pelataran
    tambahKolisi3D(x + 12, 0, z + 18, 3.8, 11.5, 3.8, { kategori: 'bangunan' });
  },
  buat(g, b, { THREE, modeEtalase, benda, bahan, kotak, kotakKaca, tulisan, warna, daftarPintu, daftarAktor, grupInterior }) {
    const h = 6.2;
    const oranye = 0xf97316;
    const oranyeTua = 0xc2410c;
    const navy = 0x1e3a5f;
    const putih = 0xf8fafc;
    const aspal = 0x334155;
    const kuning = 0xfacc15;
    const kaca = warna.kaca || 0x9bd3e6;

    // 1. Pelataran aspal luas & lantai interior
    kotak(g, 44, 0.12, 42, 0x94a3b8, -5, 0.06, 6);
    kotak(g, 19.6, 0.04, 13.6, 0x64748b, 0, 0.13, 0);
    kotak(g, 9.6, 0.05, 13.3, 0xf1f5f9, -4.9, 0.135, 0); // keramik ruang komando

    // 2. Dinding luar berstrip oranye-navy BASARNAS
    kotak(g, 20.0, h, 0.32, putih, 0, h / 2, -6.84);
    kotak(g, 20.1, 1.2, 0.36, oranye, 0, 0.62, -6.84);
    kotak(g, 0.32, h, 13.26, putih, -9.84, h / 2, 0);
    kotak(g, 0.36, 1.2, 13.3, oranye, -9.84, 0.62, 0);
    kotak(g, 0.32, h, 13.26, putih, 9.84, h / 2, 0);
    kotak(g, 0.36, 1.2, 13.3, oranye, 9.84, 0.62, 0);
    kotakKaca(g, 0.10, 1.85, 4.2, kaca, 0.42, -9.84, 3.4, -1.0);
    kotakKaca(g, 0.10, 1.85, 3.8, kaca, 0.42, 9.84, 3.4, -1.0);

    // Dinding depan selatan (+Z) + 2 pintu fungsional
    kotak(g, 3.76, h, 0.32, putih, -8.10, h / 2, 6.84);
    kotak(g, 5.16, h, 0.32, putih, -0.40, h / 2, 6.84);
    kotak(g, 3.36, h, 0.32, putih, 8.30, h / 2, 6.84);
    for (const [sx, sw] of [[-8.10, 3.78], [-0.40, 5.18], [8.30, 3.38]]) {
      kotak(g, sw, 1.2, 0.36, oranye, sx, 0.62, 6.84);
      kotak(g, sw, 0.24, 0.38, navy, sx, 1.36, 6.84);
    }
    kotakKaca(g, 3.4, 1.55, 0.12, kaca, 0.44, -0.40, 4.45, 6.84);
    kotakKaca(g, 2.4, 1.55, 0.12, kaca, 0.44, -8.10, 4.45, 6.84);

    // Pintu kaca geser Ruang Komando SAR
    kotak(g, 3.24, h - 3.00, 0.32, putih, -4.60, 3.00 + (h - 3.00) / 2, 6.84);
    kotak(g, 4.0, 0.24, 1.65, navy, -4.60, 3.15, 7.62);
    const wrapKom = new THREE.Group();
    wrapKom.position.set(-4.60, 0, 6.84);
    g.add(wrapKom);
    const buatKaca = (px) => {
      const d = new THREE.Group();
      kotakKaca(d, 1.50, 2.86, 0.07, kaca, 0.42, 0, 1.46, 0);
      kotak(d, 1.58, 0.11, 0.10, oranye, 0, 0.08, 0);
      kotak(d, 1.58, 0.11, 0.10, oranye, 0, 2.90, 0);
      d.position.set(px, 0, 0);
      wrapKom.add(d);
      return d;
    };
    daftarPintu({
      nama: 'Pintu Komando Posko SAR',
      jenisGerak: 'geser',
      xDunia: b.x - 4.60,
      zDunia: b.z + 6.84,
      lebar: 3.20,
      tinggi: 3.00,
      tebal: 0.45,
      daunKiri: buatKaca(-0.80),
      daunKanan: buatKaca(0.80),
      geserMax: 1.42
    });

    // Gerbang garasi logistik/evakuasi SAR fungsional
    kotak(g, 4.44, h - 4.20, 0.32, putih, 4.40, 4.20 + (h - 4.20) / 2, 6.84);
    kotak(g, 4.70, 0.28, 0.46, oranye, 4.40, 4.32, 6.94);
    const wrapGar = new THREE.Group();
    wrapGar.position.set(4.40, 0, 6.84);
    g.add(wrapGar);
    const buatGate = (px) => {
      const d = new THREE.Group();
      kotak(d, 2.15, 4.06, 0.14, aspal, 0, 2.08, 0);
      for (let ly = 0.7; ly <= 3.6; ly += 0.7) kotak(d, 2.02, 0.06, 0.18, 0x94a3b8, 0, ly, 0);
      d.position.set(px, 0, 0);
      wrapGar.add(d);
      return d;
    };
    daftarPintu({
      nama: 'Garasi Logistik Tim SAR',
      jenisGerak: 'geser',
      xDunia: b.x + 4.40,
      zDunia: b.z + 6.84,
      lebar: 4.40,
      tinggi: 4.20,
      tebal: 0.48,
      daunKiri: buatGate(-1.10),
      daunKanan: buatGate(1.10),
      geserMax: 1.92
    });

    // Sekat kaca Komando | Gudang SAR
    kotak(g, 0.28, h, 5.40, putih, 0, h / 2, -3.70);
    kotak(g, 0.28, 1.25, 5.40, putih, 0, 0.625, 3.70);
    kotak(g, 0.28, 2.40, 5.40, putih, 0, h - 1.20, 3.70);
    kotakKaca(g, 0.10, 2.55, 4.90, kaca, 0.30, 0, 2.52, 3.70);
    kotak(g, 0.28, h - 2.70, 1.80, putih, 0, 2.70 + (h - 2.70) / 2, 0);

    // 3. Atap bertingkat & plang POSKO TIM SAR
    kotak(g, 20.8, 0.65, 14.8, oranyeTua, 0, h + 0.30, 0);
    kotak(g, 21.0, 0.24, 15.0, navy, 0, h + 0.68, 0);
    tulisan(g, 'POSKO TIM SAR', 11.8, '#ea580c', 0, h + 1.48, 7.25);
    tulisan(g, 'RUANG KOMANDO', 3.0, '#1e3a5f', -4.60, 3.45, 7.05);

    // 4. Landasan Helipad SAR lingkaran H
    kotak(g, 13.5, 0.16, 13.5, aspal, -16, 0.14, 12);
    const ringH = benda(g, new THREE.TorusGeometry(5.2, 0.28, 6, 28), bahan(kuning), -16, 0.24, 12);
    ringH.rotation.x = Math.PI / 2;
    kotak(g, 0.65, 0.06, 4.2, putih, -17.3, 0.24, 12);
    kotak(g, 0.65, 0.06, 4.2, putih, -14.7, 0.24, 12);
    kotak(g, 2.6, 0.06, 0.65, putih, -16.0, 0.24, 12);

    // 5. Interior LOD & properti eksterior
    if (typeof buatProperti === 'function') {
      const ig = grupInterior ? grupInterior(g, 100) : g;
      for (const lx of [-5.0, 4.8]) {
        kotakKaca(ig, 2.4, 0.08, 0.35, 0xfef9c3, 0.9, lx, h - 0.18, 0);
      }
      buatProperti('mejaKomando', THREE, ig, { x: -5.0, y: 0.14, z: -3.8, warna: navy, judul: 'SAR BASARNAS', tanpaLOD: modeEtalase });
      buatProperti('lokerPetugas', THREE, ig, { x: -8.7, y: 0.14, z: 2.2, putarY: Math.PI / 2, warna: navy, warnaPintu: oranye, jumlah: 4, tanpaLOD: modeEtalase });
      buatProperti('rakPeralatanSar', THREE, ig, { x: 4.4, y: 0.14, z: -5.6, tanpaLOD: modeEtalase });
      buatProperti('rakPeralatanSar', THREE, ig, { x: 8.6, y: 0.14, z: 1.5, putarY: -Math.PI / 2, tanpaLOD: modeEtalase });
      buatProperti('tanduMedis', THREE, ig, { x: 4.4, y: 0.14, z: -1.6, tanpaLOD: modeEtalase });
      buatProperti('tabungApar', THREE, ig, { x: -0.6, y: 0.14, z: 5.8, tanpaLOD: modeEtalase });
      // Eksterior (pakai LOD di peta besar)
      buatProperti('perahuSar', THREE, g, { x: 4.4, y: 0.14, z: 12.6, putarY: 0, tanpaLOD: modeEtalase });
      buatProperti('menaraPantauSar', THREE, g, { x: 12.0, y: 0.14, z: 18.0, tanpaLOD: modeEtalase });
    }

    // 6. Dua personel Tim SAR siaga (pantau horizon + ruang komando)
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const dtSar = DAFTAR_TOKOH.find(tk => tk.nama === 'Tim SAR');
      if (dtSar) {
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtSar.tinggi || 1.02) : 0.72;
        const daftar = [
          { label: 'Tim SAR 1 (Pantau)', lx: -4.6, lz: 11.2, ry: 0, gerak: 'pantau_sar' },
          { label: 'Tim SAR 2 (Komando)', lx: -5.0, lz: -2.0, ry: Math.PI, gerak: 'lapor_radio_ht' }
        ];
        for (const p of daftar) {
          const ak = buatKarakter(THREE, { ...dtSar, lambai: false });
          ak.scale.setScalar(sk);
          ak.position.set(p.lx, 0.15, p.lz);
          ak.rotation.y = p.ry;
          ak.userData.nama = p.label;
          ak.userData.namaTokoh = 'Tim SAR';
          ak.userData.gerakTugas = p.gerak;
          g.add(ak);
          daftarAktor(ak);
        }
      }
    }
  }
});
