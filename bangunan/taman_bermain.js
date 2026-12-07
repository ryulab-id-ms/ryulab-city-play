// Area Taman Bermain Keluarga realistis (-108, -140, 28m x 24m):
// - Gapura masuk & plang TAMAN BERMAIN, pagar keliling rapi berlubang masuk lega (selatan +Z),
// - Jalur setapak paving, gazeboTaman beratap limas genteng, bangkuTaman, tempatSampah, potTanaman, tiangLampu,
// - Wahana modular .js: ayunanTaman, perosotanTaman, jungkatJungkit, komidiPutar, & bak pasir rapi,
// - Aktor: 2 Anak (bermain_taman) & 1 Nenek ramah mengawasi (ngobrol_santai).

tambahBangunan({
  nama: 'Taman bermain',
  tinggiPapan: 10,
  jenis: 'taman',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = -108, z = -140;
    const meta = { punya3D: true };
    tambahUnit('taman', x, z, 28, 24, { tembus: true });

    // Pagar keliling non-overlapping (pintu masuk selatan terbuka lebar x: -112..-104)
    const pagar = [
      [x, z - 12.0, 28.0, 0.35, 1.2],         // belakang utara
      [x - 13.82, z, 0.35, 23.2, 1.2],        // samping kiri barat
      [x + 13.82, z, 0.35, 23.2, 1.2],        // samping kanan timur
      [x - 9.0, z + 12.0, 9.6, 0.35, 1.2],    // depan kiri
      [x + 9.0, z + 12.0, 9.6, 0.35, 1.2]     // depan kanan
    ];
    for (const [cx, cz, cw, cd, ch] of pagar) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0, cz, cw, ch, cd, { kategori: 'bangunan' });
    }
    // Pilar gapura masuk
    for (const s of [-1, 1]) {
      tambahKolisi3D(x + s * 4.1, 0, z + 12.0, 0.55, 3.8, 0.55, { kategori: 'bangunan' });
    }
    // Kolisi 3D wahana permainan & gazebo
    tambahKolisi3D(x - 7.5, 0, z - 5.5, 6.4, 3.8, 2.0, { kategori: 'objek' });  // ayunanTaman
    tambahKolisi3D(x + 5.8, 0, z - 5.5, 6.6, 4.4, 2.4, { kategori: 'objek' });  // perosotanTaman
    tambahKolisi3D(x - 6.8, 0, z + 4.8, 5.4, 1.2, 0.8, { kategori: 'objek' });  // jungkatJungkit
    tambahKolisi3D(x + 7.2, 0, z + 5.2, 5.2, 0.45, 5.2, { kategori: 'objek' }); // bak pasir (bisa dinaiki)
    tambahKolisi3D(x - 0.2, 0, z - 1.2, 3.0, 1.3, 3.0, { kategori: 'objek' });  // komidiPutar
    tambahKolisi3D(x - 10.6, 0, z + 8.6, 4.0, 4.2, 4.0, { kategori: 'bangunan' }); // gazeboTaman
  },
  buat(g, b, { THREE, modeEtalase, kotak, silinder, tulisan, warna, daftarAktor }) {
    // 1. Alas rumput hijau & area bermain pasir lembut + jalur paving salib
    kotak(g, b.w, 0.08, b.d, 0x65a34d, 0, 0.04, 0);
    kotak(g, b.w - 2.6, 0.03, b.d - 2.6, 0xe2cc98, 0, 0.095, 0);
    kotak(g, 3.4, 0.04, b.d - 0.6, 0xcbd5e1, 0, 0.11, 0);
    kotak(g, b.w - 1.4, 0.04, 2.4, 0xcbd5e1, 0, 0.11, 1.8);

    // 2. Pagar kayu putih keliling + Gapura Masuk & Plang TAMAN BERMAIN
    const buatPagarX = (xMulai, xAkhir, pz) => {
      for (let px = xMulai; px <= xAkhir; px += 2.0) kotak(g, 0.16, 1.05, 0.16, warna.putih, px, 0.55, pz);
      kotak(g, Math.abs(xAkhir - xMulai) + 0.16, 0.12, 0.10, warna.putih, (xMulai + xAkhir) / 2, 0.90, pz);
      kotak(g, Math.abs(xAkhir - xMulai) + 0.16, 0.10, 0.10, warna.putih, (xMulai + xAkhir) / 2, 0.45, pz);
    };
    const buatPagarZ = (px) => {
      for (let pz = -11.4; pz <= 11.4; pz += 2.2) kotak(g, 0.16, 1.05, 0.16, warna.putih, px, 0.55, pz);
      kotak(g, 0.10, 0.12, 23.0, warna.putih, px, 0.90, 0);
      kotak(g, 0.10, 0.10, 23.0, warna.putih, px, 0.45, 0);
    };
    buatPagarX(-13.6, 13.6, -12.0);
    buatPagarZ(-13.82);
    buatPagarZ(13.82);
    buatPagarX(-13.6, -4.4, 12.0);
    buatPagarX(4.4, 13.6, 12.0);

    // Gapura warna-warni gerbang depan (+Z)
    for (const s of [-1, 1]) {
      kotak(g, 0.46, 3.6, 0.46, s < 0 ? 0x2563eb : 0x16a34a, s * 4.1, 1.8, 12.0);
      kotak(g, 0.62, 0.28, 0.62, 0xfacc15, s * 4.1, 3.65, 12.0);
    }
    kotak(g, 9.0, 0.34, 0.46, 0xf59e0b, 0, 3.72, 12.0);
    tulisan(g, 'TAMAN BERMAIN', 7.4, '#15803d', 0, 4.25, 12.08);

    // 3. Bak pasir berbingkai kayu + ember mainan
    kotak(g, 5.2, 0.38, 5.2, warna.kayu, 7.2, 0.24, 5.2);
    kotak(g, 4.6, 0.42, 4.6, 0xf5e2a8, 7.2, 0.26, 5.2);
    silinder(g, 0.18, 0.28, 0xdc2626, 6.4, 0.58, 4.8, 8);
    silinder(g, 0.16, 0.24, 0x2563eb, 7.9, 0.56, 5.6, 8);

    // 4. Wahana & fasilitas taman modular dari properti/fasilitas/*.js
    if (typeof buatProperti === 'function') {
      buatProperti('ayunanTaman', THREE, g, { x: -7.5, y: 0.10, z: -5.5, tanpaLOD: modeEtalase });
      buatProperti('perosotanTaman', THREE, g, { x: 5.8, y: 0.10, z: -5.5, tanpaLOD: modeEtalase });
      buatProperti('jungkatJungkit', THREE, g, { x: -6.8, y: 0.10, z: 4.8, tanpaLOD: modeEtalase });
      buatProperti('komidiPutar', THREE, g, { x: -0.2, y: 0.10, z: -1.2, tanpaLOD: modeEtalase });
      buatProperti('gazeboTaman', THREE, g, { x: -10.6, y: 0.10, z: 8.6, w: 3.8, putarY: Math.PI * 0.25, tanpaLOD: modeEtalase });
      buatProperti('bangkuTaman', THREE, g, { x: -3.2, y: 0.10, z: 9.8, putarY: Math.PI, tanpaLOD: modeEtalase });
      buatProperti('bangkuTaman', THREE, g, { x: 3.4, y: 0.10, z: 9.8, putarY: Math.PI, tanpaLOD: modeEtalase });
      buatProperti('bangkuTaman', THREE, g, { x: 11.4, y: 0.10, z: -0.5, putarY: -Math.PI / 2, tanpaLOD: modeEtalase });
      buatProperti('tempatSampah', THREE, g, { x: 5.6, y: 0.10, z: 10.6, tanpaLOD: modeEtalase });
      buatProperti('potTanaman', THREE, g, { x: -5.2, y: 0.10, z: 12.8, tanpaLOD: modeEtalase });
      buatProperti('potTanaman', THREE, g, { x: 5.2, y: 0.10, z: 12.8, tanpaLOD: modeEtalase });
      buatProperti('tiangLampu', THREE, g, { x: -12.6, y: 0.10, z: -10.6, tanpaLOD: modeEtalase });
      buatProperti('tiangLampu', THREE, g, { x: 12.6, y: 0.10, z: -10.6, tanpaLOD: modeEtalase });
    }

    // 5. Aktor: 2 Anak bermain ceria & 1 Nenek ramah mengawasi
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const spawn = (nm, label, lx, lz, ry, gerak) => {
        const dt = DAFTAR_TOKOH.find(tk => tk.nama === nm);
        if (!dt) return;
        const ak = buatKarakter(THREE, { ...dt, lambai: false });
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
        ak.scale.setScalar(sk);
        ak.position.set(lx, 0.13, lz);
        ak.rotation.y = ry;
        ak.userData.nama = label;
        ak.userData.namaTokoh = nm;
        ak.userData.gerakTugas = gerak;
        g.add(ak);
        daftarAktor(ak);
      };
      spawn('Anak', 'Anak Bermain 1 (Taman)', -4.8, -2.5, 0.4, 'bermain_taman');
      spawn('Anak', 'Anak Bermain 2 (Taman)', 3.6, 4.2, -0.5, 'bermain_taman');
      spawn('Nenek', 'Nenek Pengawas (Taman)', -3.2, 8.2, Math.PI, 'ngobrol_santai');
    }
  }
});
