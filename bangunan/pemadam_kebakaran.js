// Bangunan Markas Pemadam Kebakaran 113 realistis (22m x 14m, tinggi 6.4m):
// - Garasi 2 Bay Truk Damkar dapat dimasuki (2 pintu rolling geser fungsional),
// - Ruang Komando Dispatch 113 (mejaKomando, peta operasi) & Ruang Loker/Istirahat (lokerPetugas, rakSelangDamkar, tiang luncur),
// - Menara pantau & pengering selang merah-putih, mobilPemadam, hidranAir, tabungApar,
// - 2 personel Pemadam siaga (1 pelataran armada, 1 ruang komando 113).

tambahBangunan({
  nama: 'Pemadam kebakaran',
  tinggiPapan: 17,
  jenis: 'pemadam',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = -80, z = 94, w = 22, d = 14, h = 6.4;
    const meta = { punya3D: true };
    tambahUnit('pemadam', x, z, w, d, { tembus: true, tinggiDinding: h });

    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Markas Pemadam Kebakaran 113', x, z, w, d, tinggiPlafon: h - 0.15, tebalDinding: 0.32 });
    }
    tambahKolisi3D(x, -0.02, z + 4.0, 28, 0.14, 24, { kategori: 'lantai' });
    tambahKolisi3D(x, h - 0.1, z, w + 0.6, 0.55, d + 0.6, { kategori: 'bangunan' });

    const struktur = [
      [x, z - 6.84, 22.0, 0.32, h],           // dinding belakang
      [x - 10.84, z, 0.32, 13.26, h],         // dinding kiri
      [x + 10.84, z, 0.32, 13.26, h],         // dinding kanan
      // Dinding depan (+Z): Bay1 (-8.3..-3.7), Bay2 (-1.8..+2.8), Pintu Komando (+5.6..+8.0)
      [x - 9.65, z + 6.84, 2.66, 0.32, h],
      [x - 2.75, z + 6.84, 1.86, 0.32, h],
      [x + 4.20, z + 6.84, 2.76, 0.32, h],
      [x + 9.50, z + 6.84, 2.96, 0.32, h],
      // Sekat dalam: Garasi | Ruang Komando 113 (celah pintu dz -0.9..+0.9)
      [x + 4.00, z - 3.70, 0.28, 5.40, h],
      [x + 4.00, z + 3.70, 0.28, 5.40, h],
      // Interior tidak bertumpuk
      [x - 6.00, z - 5.60, 2.50, 0.90, 2.15], // rak selang bay 1
      [x + 0.40, z - 5.60, 2.50, 0.90, 2.15], // rak selang bay 2
      [x + 7.40, z - 3.90, 2.95, 1.50, 1.45], // meja komando 113
      [x + 9.70, z + 2.60, 0.70, 2.10, 2.00]  // loker petugas
    ];
    for (const [cx, cz, cw, cd, ch] of struktur) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0.08, cz, cw, ch, cd, { kategori: ch > 4 ? 'bangunan' : 'objek' });
    }
    tambahKolisi3D(x - 6.00, 4.45, z + 6.84, 4.60, h - 4.45, 0.32, { kategori: 'bangunan' });
    tambahKolisi3D(x + 0.50, 4.45, z + 6.84, 4.60, h - 4.45, 0.32, { kategori: 'bangunan' });
    tambahKolisi3D(x + 6.80, 2.85, z + 6.84, 2.40, h - 2.85, 0.32, { kategori: 'bangunan' });
    tambahKolisi3D(x + 4.00, 2.70, z, 0.28, h - 2.70, 1.80, { kategori: 'bangunan' });

    // Menara pantau & pengering selang di belakang kanan (clear dari dinding belakang z=87.0)
    rintangan.push([x + 9.0, z - 9.4, 4.0, 4.0, meta]);
    tambahKolisi3D(x + 9.0, 0, z - 9.4, 4.0, 13.5, 4.0, { kategori: 'bangunan' });
  },
  buat(g, b, { THREE, modeEtalase, kotak, kotakKaca, tabung, tulisan, warna, daftarPintu, daftarAktor, grupInterior, grupDunia }) {
    const h = 6.4;
    const merah = 0xdc2626;
    const merahTua = 0x991b1b;
    const putih = 0xf8fafc;
    const abu = 0x334155;
    const kuning = 0xfacc15;
    const kaca = warna.kaca || 0x9bd3e6;

    // 1. Apron beton & lantai garasi epoksi + keramik ruang komando
    kotak(g, 28, 0.12, 24, 0xcbd5e1, 0, 0.06, 4.0);
    kotak(g, 21.6, 0.04, 13.6, 0x64748b, 0, 0.13, 0);
    kotak(g, 6.7, 0.05, 13.3, 0xf1f5f9, 7.35, 0.135, 0);
    for (const gx of [-6.0, 0.5]) {
      kotak(g, 4.4, 0.02, 0.18, kuning, gx, 0.155, 6.1);
      kotak(g, 0.16, 0.02, 9.6, kuning, gx - 2.1, 0.155, 1.2);
      kotak(g, 0.16, 0.02, 9.6, kuning, gx + 2.1, 0.155, 1.2);
    }

    // 2. Dinding luar & jendela atas
    kotak(g, 22.0, h, 0.32, putih, 0, h / 2, -6.84);
    kotak(g, 22.1, 1.25, 0.36, merah, 0, 0.65, -6.84);
    kotak(g, 0.32, h, 13.26, putih, -10.84, h / 2, 0);
    kotak(g, 0.36, 1.25, 13.3, merah, -10.84, 0.65, 0);
    kotak(g, 0.32, h, 13.26, putih, 10.84, h / 2, 0);
    kotak(g, 0.36, 1.25, 13.3, merah, 10.84, 0.65, 0);
    kotakKaca(g, 0.10, 1.8, 3.6, kaca, 0.42, 10.84, 3.4, -1.5);
    kotakKaca(g, 0.10, 1.8, 3.6, kaca, 0.42, -10.84, 3.4, 0);

    // Dinding depan selatan (+Z) dengan 2 pintu garasi truk + pintu kaca Ruang Komando
    kotak(g, 2.66, h, 0.32, putih, -9.65, h / 2, 6.84);
    kotak(g, 1.86, h, 0.32, putih, -2.75, h / 2, 6.84);
    kotak(g, 2.76, h, 0.32, putih, 4.20, h / 2, 6.84);
    kotak(g, 2.96, h, 0.32, putih, 9.50, h / 2, 6.84);
    for (const [sx, sw] of [[-9.65, 2.68], [-2.75, 1.88], [4.20, 2.78], [9.50, 2.98]]) {
      kotak(g, sw, 1.25, 0.36, merah, sx, 0.65, 6.84);
      kotak(g, sw, 0.18, 0.38, kuning, sx, 1.36, 6.84);
    }
    // Ambang atas & sirine merah di atas setiap bay garasi
    for (const gx of [-6.0, 0.5]) {
      kotak(g, 4.64, h - 4.45, 0.32, putih, gx, 4.45 + (h - 4.45) / 2, 6.84);
      kotak(g, 4.95, 0.32, 0.48, merah, gx, 4.55, 6.94);
      kotak(g, 0.40, 0.24, 0.24, 0xef4444, gx, 4.92, 7.05);
      // Pintu garasi geser fungsional otomatis
      const wg = new THREE.Group();
      wg.position.set(gx, 0, 6.84);
      g.add(wg);
      const buatD = (px) => {
        const d = new THREE.Group();
        kotak(d, 2.25, 4.30, 0.14, abu, 0, 2.20, 0);
        for (let ly = 0.7; ly <= 3.8; ly += 0.68) kotak(d, 2.12, 0.06, 0.18, 0x94a3b8, 0, ly, 0);
        d.position.set(px, 0, 0);
        wg.add(d);
        return d;
      };
      daftarPintu({
        nama: gx < 0 ? 'Garasi Damkar 1' : 'Garasi Damkar 2',
        jenisGerak: 'geser',
        xDunia: b.x + gx,
        zDunia: b.z + 6.84,
        lebar: 4.60,
        tinggi: 4.45,
        tebal: 0.48,
        daunKiri: buatD(-1.14),
        daunKanan: buatD(1.14),
        geserMax: 1.95
      });
    }

    // Pintu kaca geser Ruang Komando 113
    kotak(g, 2.44, h - 2.85, 0.32, putih, 6.80, 2.85 + (h - 2.85) / 2, 6.84);
    kotak(g, 3.20, 0.22, 1.40, merah, 6.80, 3.00, 7.50);
    kotakKaca(g, 2.80, 1.65, 0.12, kaca, 0.45, 6.80, 4.95, 6.84);
    const wrapKom = new THREE.Group();
    wrapKom.position.set(6.80, 0, 6.84);
    g.add(wrapKom);
    const buatKaca = (px) => {
      const dk = new THREE.Group();
      kotakKaca(dk, 1.12, 2.70, 0.07, kaca, 0.42, 0, 1.38, 0);
      kotak(dk, 1.18, 0.10, 0.10, merah, 0, 0.08, 0);
      kotak(dk, 1.18, 0.10, 0.10, merah, 0, 2.74, 0);
      dk.position.set(px, 0, 0);
      wrapKom.add(dk);
      return dk;
    };
    daftarPintu({
      nama: 'Pintu Komando Damkar 113',
      jenisGerak: 'geser',
      xDunia: b.x + 6.80,
      zDunia: b.z + 6.84,
      lebar: 2.40,
      tinggi: 2.85,
      tebal: 0.45,
      daunKiri: buatKaca(-0.60),
      daunKanan: buatKaca(0.60),
      geserMax: 1.05
    });

    // Sekat berkaca Garasi | Ruang Komando
    kotak(g, 0.28, h, 5.40, putih, 4.00, h / 2, -3.70);
    kotak(g, 0.28, 1.25, 5.40, putih, 4.00, 0.625, 3.70);
    kotak(g, 0.28, 2.55, 5.40, putih, 4.00, h - 1.275, 3.70);
    kotakKaca(g, 0.10, 2.60, 4.90, kaca, 0.30, 4.00, 2.55, 3.70);
    kotak(g, 0.28, h - 2.70, 1.80, putih, 4.00, 2.70 + (h - 2.70) / 2, 0);

    // 3. Atap bertingkat merah & parapet + papan nama
    kotak(g, 22.8, 0.65, 14.8, merahTua, 0, h + 0.30, 0);
    kotak(g, 23.0, 0.22, 15.0, kuning, 0, h + 0.66, 0);
    tulisan(g, 'PEMADAM KEBAKARAN 113', 13.8, '#b91c1c', 0, h + 1.48, 7.25);
    tulisan(g, 'KOMANDO 113', 2.8, '#991b1b', 6.80, 3.35, 7.05);

    // 4. Menara pantau & pengering selang merah-putih di belakang kanan (dz = -9.4)
    kotak(g, 3.9, 13.2, 3.9, putih, 9.0, 6.6, -9.4);
    kotak(g, 4.05, 1.5, 4.05, merah, 9.0, 11.4, -9.4);
    kotak(g, 4.35, 0.42, 4.35, merahTua, 9.0, 13.3, -9.4);
    kotakKaca(g, 3.2, 1.6, 4.02, kaca, 0.44, 9.0, 9.9, -9.4);
    tabung(g, 0.11, 0.11, 2.4, 0xd8dee4, 9.0, 14.6, -9.4, 8);

    // 5. Interior LOD & properti eksterior (tanpaLOD hanya di modeEtalase!)
    if (typeof buatProperti === 'function') {
      const ig = grupInterior ? grupInterior(g, 100) : g;
      for (const lx of [-6.0, 0.5, 7.4]) {
        kotakKaca(ig, 2.2, 0.08, 0.35, 0xfef9c3, 0.9, lx, h - 0.18, 0);
      }
      // Tiang luncur kuningan ikonik pemadam
      tabung(ig, 0.08, 0.08, h - 0.3, 0xd9a62e, 5.2, h / 2, 2.8, 10);
      buatProperti('rakSelangDamkar', THREE, ig, { x: -6.0, y: 0.14, z: -5.6, tanpaLOD: modeEtalase });
      buatProperti('rakSelangDamkar', THREE, ig, { x: 0.4, y: 0.14, z: -5.6, tanpaLOD: modeEtalase });
      buatProperti('mejaKomando', THREE, ig, { x: 7.4, y: 0.14, z: -3.9, warna: 0x991b1b, judul: 'DISPATCH 113', tanpaLOD: modeEtalase });
      buatProperti('lokerPetugas', THREE, ig, { x: 9.7, y: 0.14, z: 2.6, putarY: -Math.PI / 2, warna: 0x991b1b, warnaPintu: 0xdc2626, jumlah: 4, tanpaLOD: modeEtalase });
      buatProperti('tabungApar', THREE, ig, { x: 3.4, y: 0.14, z: 5.8, tanpaLOD: modeEtalase });
      buatProperti('tabungApar', THREE, ig, { x: -10.1, y: 0.14, z: 5.8, tanpaLOD: modeEtalase });
      // Eksterior armada & hidran (truk Damkar dilepas ke entitasDunia agar bisa melaju isi air sungai & padamkan api!)
      const trukDamkar = buatProperti('mobilPemadam', THREE, g, { x: -5.8, y: 0.14, z: 12.2, putarY: 0, tanpaLOD: true });
      if (trukDamkar && trukDamkar.userData) {
        delete trukDamkar.userData.jarakLOD;
        trukDamkar.userData.nama = 'Mobil Pemadam 113';
      }
      g.userData._trukDamkarRef = trukDamkar;
      buatProperti('hidranAir', THREE, g, { x: 9.8, y: 0.14, z: 11.0, tanpaLOD: modeEtalase });
      buatProperti('hidranAir', THREE, g, { x: -10.5, y: 0.14, z: 11.0, tanpaLOD: modeEtalase });
    }

    // 6. Awak Armada Damkar 113 (1 Supir Damkar + 2 Pemadam lapangan dapat berangkat bersama truk) + 1 petugas Komando 113
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const dtSupir = DAFTAR_TOKOH.find(tk => tk.nama === 'Supir Damkar');
      const dtDamkar = DAFTAR_TOKOH.find(tk => tk.nama === 'Pemadam');
      const trukRef = g.userData._trukDamkarRef || null;
      const entitas = [];
      if (trukRef) entitas.push(trukRef);

      let akSupir = null;
      if (dtSupir) {
        const skS = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtSupir.tinggi || 1.02) : 0.72;
        akSupir = buatKarakter(THREE, { ...dtSupir, lambai: false });
        akSupir.scale.setScalar(skS);
        akSupir.position.set(-8.2, 0.15, 13.4);
        akSupir.rotation.y = 0.2;
        akSupir.userData.nama = 'Supir Damkar 113';
        akSupir.userData.namaTokoh = 'Supir Damkar';
        g.add(akSupir);
        daftarAktor(akSupir);
        entitas.push(akSupir);
      }

      const awakPemadam = [];
      if (dtDamkar) {
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtDamkar.tinggi || 1.02) : 0.72;
        const daftarLapangan = [
          { label: 'Pemadam 1 (Armada)', lx: -3.2, lz: 12.8, ry: -0.15 },
          { label: 'Pemadam 2 (Armada)', lx: -1.3, lz: 12.8, ry: -0.15 }
        ];
        for (const p of daftarLapangan) {
          const ak = buatKarakter(THREE, { ...dtDamkar, lambai: false });
          ak.scale.setScalar(sk);
          ak.position.set(p.lx, 0.15, p.lz);
          ak.rotation.y = p.ry;
          ak.userData.nama = p.label;
          ak.userData.namaTokoh = 'Pemadam';
          ak.userData.gerakTugas = 'siaga_damkar';
          g.add(ak);
          daftarAktor(ak);
          entitas.push(ak);
          awakPemadam.push(ak);
        }

        // Petugas standby tetap di Ruang Komando Dispatch 113
        const akKom = buatKarakter(THREE, { ...dtDamkar, lambai: false });
        akKom.scale.setScalar(sk);
        akKom.position.set(7.4, 0.15, -2.2);
        akKom.rotation.y = Math.PI;
        akKom.userData.nama = 'Pemadam 3 (Komando 113)';
        akKom.userData.namaTokoh = 'Pemadam';
        akKom.userData.gerakTugas = 'lapor_radio_ht';
        g.add(akKom);
        daftarAktor(akKom);
      }

      if (entitas.length > 0) g.userData.entitasDunia = entitas;
      if (typeof daftarkanMarkasDamkar === 'function') {
        daftarkanMarkasDamkar({
          THREE,
          grupDunia: grupDunia || g,
          truk: trukRef,
          supir: akSupir,
          pemadam: awakPemadam,
          posParkir: { x: b.x - 5.8, y: 0.14, z: b.z + 12.2, rot: 0 }
        });
      }
    }
  }
});
