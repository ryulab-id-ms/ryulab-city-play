// ============================================================================
// BANGUNAN KANTOR TUKANG BANGUNAN & GARASI MOBIL MOLEN (bangunan/kantor_tukang_bangunan.js)
// - Markas resmi CV Karya Konstruksi & Renovasi Kota (20m x 12m, tinggi 5.6m):
//   * Sayap Kiri: Ruang Kantor & Perencanaan Proyek (pintu kaca otomatis,
//     mejaKantor, mejaGambarProyek blueprint, lokerPetugas, papan jadwal proyek,
//     tabungApar, & Mandor Konstruksi siaga).
//   * Sayap Kanan: Gudang Material & Garasi Alat Berat (gerbang geser lebar 5.4m,
//     tumpukanSemenBata, perancahBangunan, kerucutParkir, lampu industri).
//   * Pelataran Depan: Parkir armada `mobilMolen` (bisa dikendarai pemain &
//     dikemudikan kru 3 Tukang Bangunan dengan animasi naik/turun pintu realistis).
// ============================================================================
tambahBangunan({
  nama: 'Kantor tukang bangunan',
  tinggiPapan: 15,
  jenis: 'kantorKonstruksi',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = 148, z = 104, w = 20, d = 12, h = 5.6;
    const meta = { punya3D: true };
    tambahUnit('kantorKonstruksi', x, z, w, d, { tembus: true, tinggiDinding: h });

    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Kantor Tukang Bangunan', x, z, w, d, tinggiPlafon: h - 0.15, tebalDinding: 0.32 });
    }
    tambahKolisi3D(x, -0.02, z + 5.0, 26, 0.14, 24, { kategori: 'lantai' });
    tambahKolisi3D(x, h - 0.1, z, w + 0.6, 0.55, d + 0.6, { kategori: 'bangunan' });

    const struktur = [
      [x, z - 5.84, 20.0, 0.32, h],           // dinding belakang
      [x - 9.84, z, 0.32, 11.30, h],          // dinding kiri
      [x + 9.84, z, 0.32, 11.30, h],          // dinding kanan
      // Dinding depan (+Z): Pintu Kantor (-6.6..-4.2), Gerbang Gudang (+1.0..+6.4)
      [x - 8.20, z + 5.84, 3.16, 0.32, h],
      [x - 1.60, z + 5.84, 5.10, 0.32, h],
      [x + 8.10, z + 5.84, 3.26, 0.32, h],
      // Sekat dalam: Ruang Kantor | Gudang Material (celah pintu dz -0.95..+0.95)
      [x + 0.90, z - 3.35, 0.26, 4.66, h],
      [x + 0.90, z + 3.35, 0.26, 4.66, h],
      // Perabot & tumpukan material (jarak aman tanpa tumpang-tindih)
      [x - 6.60, z - 3.60, 2.20, 1.10, 1.05], // meja mandor
      [x - 2.40, z - 3.60, 1.90, 1.10, 1.10], // meja gambar proyek
      [x - 8.70, z + 1.80, 0.72, 2.05, 2.00], // loker pekerja
      [x + 7.20, z - 3.60, 2.90, 1.15, 0.95]  // palet semen & batu bata
    ];
    for (const [cx, cz, cw, cd, ch] of struktur) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0.08, cz, cw, ch, cd, { kategori: ch > 4 ? 'bangunan' : 'objek' });
    }
    // Ambang atas pintu kantor, gerbang gudang, & pintu dalam
    tambahKolisi3D(x - 5.40, 2.85, z + 5.84, 2.40, h - 2.85, 0.32, { kategori: 'bangunan' });
    tambahKolisi3D(x + 3.70, 4.35, z + 5.84, 5.40, h - 4.35, 0.32, { kategori: 'bangunan' });
    tambahKolisi3D(x + 0.90, 2.70, z, 0.26, h - 2.70, 1.90, { kategori: 'bangunan' });
  },
  buat(g, b, { THREE, modeEtalase, kotak, kotakKaca, tabung, tulisan, warna, daftarPintu, daftarAktor, grupInterior, grupDunia }) {
    const h = 5.6;
    const oranye = 0xd97706;
    const kuning = 0xf59e0b;
    const biruBaja = 0x1e3a5f;
    const abuBeton = 0x94a3b8;
    const krem = 0xf1efe8;
    const gelap = 0x1e293b;
    const kaca = warna.kaca || 0x9bd3e6;

    // 1. Apron pelataran beton Mobil Molen + lantai keramik ruang kantor + epoksi gudang
    kotak(g, 26, 0.12, 24, 0xcbd5e1, 0, 0.06, 5.0);
    kotak(g, 10.6, 0.04, 11.4, 0xf8fafc, -4.45, 0.13, 0);    // lantai keramik kantor
    kotak(g, 8.8, 0.04, 11.4, 0x64748b, 5.35, 0.13, 0);      // lantai beton gudang
    // Marka parkir kuning-hitam untuk Mobil Molen di halaman depan
    kotak(g, 3.6, 0.02, 0.18, kuning, -3.8, 0.145, 16.0);
    kotak(g, 0.16, 0.02, 8.6, kuning, -5.6, 0.145, 12.2);
    kotak(g, 0.16, 0.02, 8.6, kuning, -2.0, 0.145, 12.2);

    // 2. Dinding luar & lis keselamatan kuning-biru industri
    kotak(g, 20.0, h, 0.32, krem, 0, h / 2, -5.84);
    kotak(g, 20.1, 1.10, 0.36, biruBaja, 0, 0.58, -5.84);
    kotak(g, 0.32, h, 11.30, krem, -9.84, h / 2, 0);
    kotak(g, 0.36, 1.10, 11.34, biruBaja, -9.84, 0.58, 0);
    kotak(g, 0.32, h, 11.30, krem, 9.84, h / 2, 0);
    kotak(g, 0.36, 1.10, 11.34, biruBaja, 9.84, 0.58, 0);
    kotakKaca(g, 0.10, 1.75, 3.8, kaca, 0.42, -9.84, 3.1, -1.0);
    kotakKaca(g, 0.10, 1.75, 3.8, kaca, 0.42, 9.84, 3.1, 0);

    // Dinding depan (+Z)
    kotak(g, 3.16, h, 0.32, krem, -8.20, h / 2, 5.84);
    kotak(g, 5.10, h, 0.32, krem, -1.60, h / 2, 5.84);
    kotak(g, 3.26, h, 0.32, krem, 8.10, h / 2, 5.84);
    for (const [sx, sw] of [[-8.20, 3.18], [-1.60, 5.12], [8.10, 3.28]]) {
      kotak(g, sw, 1.10, 0.36, biruBaja, sx, 0.58, 5.84);
      kotak(g, sw, 0.18, 0.38, kuning, sx, 1.22, 5.84);
    }
    kotakKaca(g, 3.60, 1.85, 0.12, kaca, 0.42, -1.60, 2.95, 5.84); // etalase kaca kantor

    // Ambang & pintu kaca geser Kantor Tukang Bangunan (x = -5.40)
    kotak(g, 2.44, h - 2.85, 0.32, krem, -5.40, 2.85 + (h - 2.85) / 2, 5.84);
    kotak(g, 3.40, 0.22, 1.50, oranye, -5.40, 3.00, 6.55); // kanopi pintu kantor
    const wrapKantor = new THREE.Group();
    wrapKantor.position.set(-5.40, 0, 5.84);
    g.add(wrapKantor);
    const buatKaca = (px) => {
      const dk = new THREE.Group();
      kotakKaca(dk, 1.12, 2.70, 0.07, kaca, 0.42, 0, 1.38, 0);
      kotak(dk, 1.18, 0.10, 0.10, biruBaja, 0, 0.08, 0);
      kotak(dk, 1.18, 0.10, 0.10, biruBaja, 0, 2.74, 0);
      dk.position.set(px, 0, 0);
      wrapKantor.add(dk);
      return dk;
    };
    daftarPintu({
      nama: 'Pintu Kantor Tukang Bangunan',
      jenisGerak: 'geser',
      xDunia: b.x - 5.40,
      zDunia: b.z + 5.84,
      lebar: 2.40,
      tinggi: 2.85,
      tebal: 0.45,
      daunKiri: buatKaca(-0.58),
      daunKanan: buatKaca(0.58),
      geserMax: 0.96
    });

    // Ambang & gerbang geser Gudang Material & Alat Berat (x = +3.70)
    kotak(g, 5.44, h - 4.35, 0.32, krem, 3.70, 4.35 + (h - 4.35) / 2, 5.84);
    kotak(g, 5.75, 0.28, 0.55, oranye, 3.70, 4.48, 5.98);
    const wrapGudang = new THREE.Group();
    wrapGudang.position.set(3.70, 0, 5.84);
    g.add(wrapGudang);
    const buatDaunGudang = (px) => {
      const d = new THREE.Group();
      kotak(d, 2.66, 4.20, 0.14, gelap, 0, 2.15, 0);
      for (let ly = 0.65; ly <= 3.75; ly += 0.68) {
        kotak(d, 2.52, 0.06, 0.18, abuBeton, 0, ly, 0);
      }
      kotak(d, 2.62, 0.14, 0.18, kuning, 0, 0.32, 0);
      d.position.set(px, 0, 0);
      wrapGudang.add(d);
      return d;
    };
    daftarPintu({
      nama: 'Gerbang Gudang Konstruksi',
      jenisGerak: 'geser',
      xDunia: b.x + 3.70,
      zDunia: b.z + 5.84,
      lebar: 5.40,
      tinggi: 4.35,
      tebal: 0.48,
      daunKiri: buatDaunGudang(-1.35),
      daunKanan: buatDaunGudang(1.35),
      geserMax: 2.25
    });

    // Sekat berkaca Kantor | Gudang Material
    kotak(g, 0.26, h, 4.66, krem, 0.90, h / 2, -3.35);
    kotak(g, 0.26, 1.20, 4.66, krem, 0.90, 0.60, 3.35);
    kotak(g, 0.26, 1.95, 4.66, krem, 0.90, h - 0.975, 3.35);
    kotakKaca(g, 0.10, 2.45, 4.10, kaca, 0.30, 0.90, 2.42, 3.35);
    kotak(g, 0.26, h - 2.70, 1.90, krem, 0.90, 2.70 + (h - 2.70) / 2, 0);

    // 3. Atap industri, lis oranye-kuning, & papan nama KANTOR TUKANG BANGUNAN
    kotak(g, 20.8, 0.56, 12.8, biruBaja, 0, h + 0.26, 0);
    kotak(g, 21.0, 0.22, 13.0, kuning, 0, h + 0.60, 0);
    tulisan(g, 'KANTOR TUKANG BANGUNAN', 13.6, '#b45309', 0, h + 1.42, 6.22);
    tulisan(g, 'CV KARYA KONSTRUKSI', 5.2, '#1e3a5f', -5.20, 3.35, 6.08);
    tulisan(g, 'GUDANG & ALAT COR', 4.6, '#1e293b', 3.70, 4.92, 6.08);

    // 4. Properti Interior & Armada Mobil Molen
    if (typeof buatProperti === 'function') {
      const ig = grupInterior ? grupInterior(g, 100) : g;
      for (const lx of [-5.2, -1.6, 5.2]) {
        kotakKaca(ig, 2.2, 0.08, 0.35, 0xfef9c3, 0.9, lx, h - 0.18, 0);
      }
      if (typeof DAFTAR_PROPERTI !== 'undefined') {
        if (DAFTAR_PROPERTI.mejaKantor) buatProperti('mejaKantor', THREE, ig, { x: -6.60, y: 0.14, z: -3.60, tanpaLOD: modeEtalase });
        if (DAFTAR_PROPERTI.mejaGambarProyek) buatProperti('mejaGambarProyek', THREE, ig, { x: -2.40, y: 0.14, z: -3.60, tanpaLOD: modeEtalase });
        if (DAFTAR_PROPERTI.lokerPetugas) buatProperti('lokerPetugas', THREE, ig, { x: -8.70, y: 0.14, z: 1.80, putarY: Math.PI / 2, warna: 0x1e3a5f, warnaPintu: 0xd97706, jumlah: 4, tanpaLOD: modeEtalase });
        if (DAFTAR_PROPERTI.tumpukanSemenBata) buatProperti('tumpukanSemenBata', THREE, ig, { x: 7.20, y: 0.14, z: -3.60, tanpaLOD: modeEtalase });
        if (DAFTAR_PROPERTI.perancahBangunan) buatProperti('perancahBangunan', THREE, ig, { x: 4.00, y: 0.14, z: -4.20, tanpaLOD: modeEtalase });
        if (DAFTAR_PROPERTI.tabungApar) buatProperti('tabungApar', THREE, ig, { x: 0.10, y: 0.14, z: 4.80, tanpaLOD: modeEtalase });
        if (DAFTAR_PROPERTI.kerucutParkir) {
          buatProperti('kerucutParkir', THREE, g, { x: -6.2, y: 0.14, z: 14.5, tanpaLOD: modeEtalase });
          buatProperti('kerucutParkir', THREE, g, { x: -1.4, y: 0.14, z: 14.5, tanpaLOD: modeEtalase });
        }
      }
      // Armada Mobil Molen Pengecoran di pelataran depan (dilepas ke entitasDunia & otomatis terdaftar DAFTAR_KENDARAAN!)
      const trukMolen = buatProperti('mobilMolen', THREE, g, { x: -3.8, y: 0.14, z: 12.2, putarY: 0, tanpaLOD: true });
      if (trukMolen && trukMolen.userData) {
        delete trukMolen.userData.jarakLOD;
        trukMolen.userData.nama = 'Mobil Molen Pengecoran';
      }
      g.userData._trukMolenRef = trukMolen;
    }

    // 5. Kru Konstruksi Siaga: 3 Tukang Bangunan lapangan (berangkat naik Mobil Molen) + 1 Mandor Kantor
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const dtTB = DAFTAR_TOKOH.find(tk => tk.nama === 'Tukang Bangunan');
      const trukRef = g.userData._trukMolenRef || null;
      const entitas = [];
      if (trukRef) entitas.push(trukRef);

      const kruLapangan = [];
      if (dtTB) {
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtTB.tinggi || 1.02) : 0.73;
        const posKru = [
          { nama: 'Supir Molen (Tukang Bangunan 1)', lx: -6.2, lz: 13.4, ry: 0.25 },
          { nama: 'Tukang Bangunan 2 (Armada Molen)', lx: -1.2, lz: 13.0, ry: -0.20 },
          { nama: 'Tukang Bangunan 3 (Armada Molen)', lx: 0.8, lz: 12.8, ry: -0.25 }
        ];
        for (const p of posKru) {
          const ak = buatKarakter(THREE, { ...dtTB, lambai: false });
          ak.scale.setScalar(sk);
          ak.position.set(p.lx, 0.15, p.lz);
          ak.rotation.y = p.ry;
          ak.userData.nama = p.nama;
          ak.userData.namaTokoh = dtTB.nama;
          ak.userData.gerakTugas = 'renovasi_bangunan';
          ak.userData.abaikanHangus = true;
          g.add(ak);
          daftarAktor(ak);
          entitas.push(ak);
          kruLapangan.push(ak);
        }

        // Mandor standby di dalam Ruang Kantor (cek blueprint proyek)
        const akMandor = buatKarakter(THREE, { ...dtTB, lambai: false });
        akMandor.scale.setScalar(sk);
        akMandor.position.set(-2.4, 0.15, -2.1);
        akMandor.rotation.y = Math.PI;
        akMandor.userData.nama = 'Mandor Kantor Konstruksi';
        akMandor.userData.namaTokoh = dtTB.nama;
        akMandor.userData.gerakTugas = 'kerja_kantor';
        akMandor.userData.abaikanHangus = true;
        g.add(akMandor);
        daftarAktor(akMandor);
      }

      if (entitas.length > 0) g.userData.entitasDunia = entitas;
      if (typeof daftarkanMarkasKonstruksi === 'function') {
        daftarkanMarkasKonstruksi({
          THREE,
          grupDunia: grupDunia || g,
          trukMolen: trukRef,
          kru: kruLapangan,
          posParkir: { x: b.x - 3.8, y: 0.14, z: b.z + 12.2, rot: 0 },
          posStandby: [
            { x: b.x - 6.2, z: b.z + 13.4, rot: 0.25 },
            { x: b.x - 1.2, z: b.z + 13.0, rot: -0.20 },
            { x: b.x + 0.8, z: b.z + 12.8, rot: -0.25 }
          ]
        });
      }
    }
  }
});

