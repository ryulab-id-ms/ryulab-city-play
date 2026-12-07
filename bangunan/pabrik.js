// Bangunan Pabrik Pengolahan Teh & Gudang Logistik realistis (22m x 14m, tinggi 6.4m):
// - Ruang Produksi Teh (mesinKonveyor), Gudang Logistik (rakPalet & kardusLogistik),
// - Ruang Kantor Kontrol berkaca (komputer & meja), 2 pintu fungsional (gerbang loading + pintu kaca kantor),
// - Atap sawtooth skylight industri, 2 cerobong, 2 siloIndustri, tabungApar, plang nama,
// - Aktor: 2 Pekerja Pabrik (kerja_logistik) + 1 Security (jaga_security).

tambahBangunan({
  nama: 'Pabrik',
  tinggiPapan: 19,
  jenis: 'pabrik',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = -135, z = 145, w = 22, d = 14, h = 6.4;
    const meta = { punya3D: true };
    tambahUnit('pabrik', x, z, w, d, { tembus: true, tinggiDinding: h });

    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Pabrik Pengolahan Teh', x, z, w, d, tinggiPlafon: h - 0.15, tebalDinding: 0.30 });
    }
    tambahKolisi3D(x, -0.02, z + 1.0, 28, 0.14, 20, { kategori: 'lantai' });
    tambahKolisi3D(x, h - 0.1, z, w + 0.6, 0.55, d + 0.6, { kategori: 'bangunan' });

    const struktur = [
      [x, z - 6.85, 22.0, 0.30, h],           // dinding belakang utara
      [x - 10.85, z, 0.30, 13.26, h],         // dinding kiri barat
      [x + 10.85, z, 0.30, 13.26, h],         // dinding kanan timur
      // Dinding depan selatan (+Z): pintu kantor (-8.2..-6.2) & gerbang loading (-2.2..+2.2)
      [x - 9.60, z + 6.85, 2.76, 0.30, h],
      [x - 4.20, z + 6.85, 3.96, 0.30, h],
      [x + 6.60, z + 6.85, 8.76, 0.30, h],
      // Sekat dalam: Ruang Kantor Kontrol (kiri) | Ruang Produksi & Gudang (kanan), celah pintu dz -0.9..+0.9
      [x - 4.20, z - 3.70, 0.28, 5.40, h],
      [x - 4.20, z + 3.70, 0.28, 5.40, h],
      // Perabot dalam (tidak bertumpuk dengan dinding)
      [x - 8.00, z - 4.20, 2.40, 1.00, 1.15], // meja kontrol kantor
      [x + 1.20, z - 1.60, 5.60, 1.20, 1.45], // mesin konveyor teh
      [x + 7.60, z - 4.60, 3.60, 1.20, 3.20], // rak palet utara
      [x + 7.60, z + 2.80, 3.60, 1.20, 3.20]  // rak palet selatan
    ];
    for (const [cx, cz, cw, cd, ch] of struktur) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0.08, cz, cw, ch, cd, { kategori: ch > 4 ? 'bangunan' : 'objek' });
    }
    // Ambang atas pintu kantor & gerbang loading
    tambahKolisi3D(x - 7.20, 2.80, z + 6.85, 2.00, h - 2.80, 0.30, { kategori: 'bangunan' });
    tambahKolisi3D(x, 4.10, z + 6.85, 4.40, h - 4.10, 0.30, { kategori: 'bangunan' });
    tambahKolisi3D(x - 4.20, 2.65, z, 0.28, h - 2.65, 1.80, { kategori: 'bangunan' });

    // 2 Silo industri baja di luar dinding kiri & kanan (bebas tumpuk!)
    for (const sx of [x - 14.3, x + 14.3]) {
      rintangan.push([sx, z - 2.5, 4.8, 4.8, meta]);
      tambahKolisi3D(sx, 0, z - 2.5, 4.8, 11.6, 4.8, { kategori: 'bangunan' });
    }
  },
  buat(g, b, { THREE, modeEtalase, kotak, kotakKaca, tabung, kerucut, tulisan, daftarPintu, daftarAktor, grupInterior }) {
    const h = 6.4;
    const dinding = 0xe7e0cc;
    const plint = 0x475569;
    const atapMerah = 0x9a3412;
    const baja = 0x1e293b;
    const kaca = 0x86c2d6;
    const hijau = 0x15803d;

    // 1. Pelataran beton apron & lantai epoksi ruang produksi + keramik kantor
    kotak(g, 28, 0.12, 20, 0x94a3b8, 0, 0.06, 1.0);
    kotak(g, 21.6, 0.04, 13.6, 0x64748b, 0, 0.13, 0);
    kotak(g, 6.4, 0.05, 13.3, 0xe2e8f0, -7.5, 0.135, 0); // keramik kantor kontrol
    // Marka keselamatan kuning loading bay
    kotak(g, 4.6, 0.02, 0.18, 0xfacc15, 0, 0.155, 6.2);
    kotak(g, 0.18, 0.02, 6.2, 0xfacc15, -2.2, 0.155, 3.1);
    kotak(g, 0.18, 0.02, 6.2, 0xfacc15, 2.2, 0.155, 3.1);

    // 2. Dinding luar ber-plint abu & jendela industri kaca bening
    kotak(g, 22.0, h, 0.30, dinding, 0, h / 2, -6.85);
    kotak(g, 22.1, 1.2, 0.34, plint, 0, 0.60, -6.85);
    kotak(g, 0.30, h, 13.26, dinding, -10.85, h / 2, 0);
    kotak(g, 0.34, 1.2, 13.3, plint, -10.85, 0.60, 0);
    kotak(g, 0.30, h, 13.26, dinding, 10.85, h / 2, 0);
    kotak(g, 0.34, 1.2, 13.3, plint, 10.85, 0.60, 0);
    for (const jz of [-3.6, 0, 3.6]) {
      kotakKaca(g, 0.10, 1.7, 2.6, kaca, 0.38, -10.85, 4.1, jz);
      kotakKaca(g, 0.10, 1.7, 2.6, kaca, 0.38, 10.85, 4.1, jz);
    }

    // Dinding depan selatan (+Z) + jendela kantor & gudang
    kotak(g, 2.76, h, 0.30, dinding, -9.60, h / 2, 6.85);
    kotak(g, 3.96, h, 0.30, dinding, -4.20, h / 2, 6.85);
    kotak(g, 8.76, h, 0.30, dinding, 6.60, h / 2, 6.85);
    for (const [sx, sw] of [[-9.60, 2.78], [-4.20, 3.98], [6.60, 8.78]]) {
      kotak(g, sw, 1.2, 0.34, plint, sx, 0.60, 6.85);
      kotak(g, sw, 0.28, 0.36, hijau, sx, 1.35, 6.85);
    }
    kotakKaca(g, 2.8, 1.6, 0.10, kaca, 0.38, -4.20, 4.1, 6.85);
    kotakKaca(g, 3.0, 1.6, 0.10, kaca, 0.38, 4.90, 4.1, 6.85);
    kotakKaca(g, 2.6, 1.6, 0.10, kaca, 0.38, 8.70, 4.1, 6.85);
    // Ambang atas pintu
    kotak(g, 2.04, h - 2.80, 0.30, dinding, -7.20, 2.80 + (h - 2.80) / 2, 6.85);
    kotak(g, 4.44, h - 4.10, 0.30, dinding, 0, 4.10 + (h - 4.10) / 2, 6.85);
    kotak(g, 4.80, 0.28, 1.65, atapMerah, 0, 4.25, 7.65); // kanopi loading dock
    kotak(g, 2.50, 0.20, 1.15, hijau, -7.20, 2.95, 7.40); // kanopi pintu kantor

    // Pintu kaca kantor fungsional (putar)
    const engKantor = new THREE.Group();
    engKantor.position.set(-8.20, 0, 6.85);
    kotakKaca(engKantor, 1.88, 2.68, 0.08, kaca, 0.42, 1.0, 1.36, 0);
    kotak(engKantor, 1.98, 0.10, 0.10, baja, 1.0, 0.08, 0);
    kotak(engKantor, 1.98, 0.10, 0.10, baja, 1.0, 2.72, 0);
    g.add(engKantor);
    daftarPintu({
      nama: 'Pintu Kantor Pabrik',
      jenisGerak: 'putar',
      xDunia: b.x - 7.20,
      zDunia: b.z + 6.85,
      lebar: 2.00,
      tinggi: 2.80,
      tebal: 0.45,
      daunKiri: engKantor,
      daunKanan: null
    });

    // Gerbang loading dock geser ganda otomatis (bisa dimasuki karakter & troli!)
    const wrapGate = new THREE.Group();
    wrapGate.position.set(0, 0, 6.85);
    g.add(wrapGate);
    const buatDaunGate = (px) => {
      const dg = new THREE.Group();
      kotak(dg, 2.15, 3.96, 0.14, 0x334155, 0, 2.02, 0);
      for (let sy = 0.7; sy <= 3.5; sy += 0.7) kotak(dg, 2.02, 0.06, 0.18, 0x94a3b8, 0, sy, 0);
      kotak(dg, 2.15, 0.24, 0.18, 0xfacc15, 0, 0.20, 0);
      dg.position.set(px, 0, 0);
      wrapGate.add(dg);
      return dg;
    };
    daftarPintu({
      nama: 'Gerbang Loading Pabrik',
      jenisGerak: 'geser',
      xDunia: b.x,
      zDunia: b.z + 6.85,
      lebar: 4.40,
      tinggi: 4.10,
      tebal: 0.50,
      daunKiri: buatDaunGate(-1.10),
      daunKanan: buatDaunGate(1.10),
      geserMax: 1.95
    });

    // Sekat kaca Ruang Kantor Kontrol | Produksi
    kotak(g, 0.28, h, 5.40, 0xf1f5f9, -4.20, h / 2, -3.70);
    kotak(g, 0.28, 1.25, 5.40, 0xf1f5f9, -4.20, 0.625, 3.70);
    kotak(g, 0.28, 2.60, 5.40, 0xf1f5f9, -4.20, h - 1.30, 3.70);
    kotakKaca(g, 0.10, 2.55, 4.90, kaca, 0.30, -4.20, 2.52, 3.70);
    kotak(g, 0.28, h - 2.65, 1.80, 0xf1f5f9, -4.20, 2.65 + (h - 2.65) / 2, 0);

    // 3. Atap industri sawtooth skylight + 2 cerobong asap + plang besar
    kotak(g, 22.8, 0.52, 14.8, atapMerah, 0, h + 0.24, 0);
    for (const sx of [-6.5, 0, 6.5]) {
      const saw = kotak(g, 5.2, 1.5, 12.6, 0xb45309, sx, h + 1.05, 0);
      saw.rotation.z = 0.22;
      kotakKaca(g, 0.14, 1.35, 12.2, kaca, 0.52, sx + 2.35, h + 1.05, 0);
    }
    for (const cx of [-6.0, 6.0]) {
      tabung(g, 0.88, 1.18, 9.6, atapMerah, cx, h + 5.1, -4.2, 10);
      tabung(g, 1.02, 1.02, 0.65, baja, cx, h + 10.0, -4.2, 10);
      tabung(g, 0.96, 0.96, 0.45, 0xf8fafc, cx, h + 8.6, -4.2, 10);
    }
    tulisan(g, 'PABRIK TEH & LOGISTIK', 13.8, '#14532d', 0, h + 1.15, 7.52);
    tulisan(g, 'KANTOR', 2.4, '#1e293b', -7.20, 3.30, 7.05);

    // 4. Properti eksterior Silo Industri & Interior LOD (mesinKonveyor, rakPalet, komputer, tabungApar)
    if (typeof buatProperti === 'function') {
      for (const sx of [-14.3, 14.3]) {
        buatProperti('siloIndustri', THREE, g, { x: sx, y: 0.12, z: -2.5, aksen: hijau, tanpaLOD: modeEtalase });
      }
      const ig = grupInterior ? grupInterior(g, 105) : g;
      // Lampu plafon industri LED
      for (const lx of [-7.2, 1.2, 7.2]) {
        kotakKaca(ig, 2.4, 0.08, 0.35, 0xfef9c3, 0.9, lx, h - 0.18, 0);
      }
      // Kantor kontrol
      kotak(ig, 2.4, 0.85, 0.95, 0x8a5a37, -8.0, 0.56, -4.2);
      buatProperti('komputer', THREE, ig, { x: -8.0, y: 0.99, z: -4.2, tanpaLOD: modeEtalase });
      buatProperti('lokerPetugas', THREE, ig, { x: -9.8, y: 0.14, z: 1.5, putarY: Math.PI / 2, jumlah: 3, tanpaLOD: modeEtalase });
      // Ruang produksi & gudang logistik
      buatProperti('mesinKonveyor', THREE, ig, { x: 1.2, y: 0.14, z: -1.6, panjang: 5.6, tanpaLOD: modeEtalase });
      buatProperti('rakPalet', THREE, ig, { x: 7.6, y: 0.14, z: -4.6, w: 3.6, tanpaLOD: modeEtalase });
      buatProperti('rakPalet', THREE, ig, { x: 7.6, y: 0.14, z: 2.8, w: 3.6, tanpaLOD: modeEtalase });
      buatProperti('kardusLogistik', THREE, ig, { x: 4.5, y: 0.14, z: 3.2, tanpaLOD: modeEtalase });
      buatProperti('tabungApar', THREE, ig, { x: -3.6, y: 0.14, z: 5.8, tanpaLOD: modeEtalase });
      buatProperti('tabungApar', THREE, ig, { x: 10.1, y: 0.14, z: 5.8, tanpaLOD: modeEtalase });
    } else {
      for (const sx of [-14.3, 14.3]) {
        tabung(g, 2.2, 2.2, 9, 0xb9bcbf, sx, 4.5, -2.5, 12);
        kerucut(g, 2.4, 1.8, 0x7d8a8f, sx, 9.9, -2.5, 12);
      }
    }

    // 5. Spawn 2 Pekerja Pabrik + 1 Security di gerbang depan
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const spawn = (nm, label, lx, lz, ry, gerak) => {
        const dt = DAFTAR_TOKOH.find(tk => tk.nama === nm);
        if (!dt) return;
        const ak = buatKarakter(THREE, { ...dt, lambai: false });
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
        ak.scale.setScalar(sk);
        ak.position.set(lx, 0.15, lz);
        ak.rotation.y = ry;
        ak.userData.nama = label;
        ak.userData.namaTokoh = nm;
        ak.userData.gerakTugas = gerak;
        g.add(ak);
        daftarAktor(ak);
      };
      spawn('Pekerja Pabrik', 'Pekerja Pabrik 1 (Konveyor)', 1.2, 0.4, Math.PI, 'kerja_logistik');
      spawn('Pekerja Pabrik', 'Pekerja Pabrik 2 (Gudang)', 5.6, 1.2, Math.PI * 0.5, 'kerja_logistik');
      spawn('Security', 'Security Pabrik', -3.2, 8.6, 0.1, 'jaga_security');
    }
  }
});
