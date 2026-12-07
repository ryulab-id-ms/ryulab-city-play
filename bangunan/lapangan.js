// Kompleks Lapangan Olahraga realistis (-30, -190):
// - Lapangan sepak bola bermarka lengkap + kotak penalti + lintasan jogging terakota keliling,
// - 2 gawangBola berjaring, tribunPenonton beratap, papanSkor digital, 4 lampuStadion,
// - Ruang Ganti & Loker Atlet berpintu fungsional (daftarPintu + tambahAreaRuangan + lokerPetugas),
// - Bangku cadangan (bangkuTaman), tempatSampah, & 2 aktor berolahraga (Pemuda jogging & Pemudi senam).

tambahBangunan({
  nama: 'Lapangan',
  tinggiPapan: 13,
  jenis: 'lapangan',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = -30, z = -190;
    const meta = { punya3D: true };
    tambahUnit('lapangan', x, z, 40, 28, { tembus: true });

    // Tiang & mistar kedua gawang
    for (const s of [-1, 1]) {
      const xg = x + s * (20 - 0.6);
      for (const zg of [z - 3.6, z + 3.6]) tambahKolisi3D(xg, 0, zg, 0.35, 2.7, 0.35, { kategori: 'objek' });
      tambahKolisi3D(xg, 2.5, z, 0.35, 0.35, 7.3, { kategori: 'objek' });
    }
    // Tribun penonton sisi utara (x - 8 = -38, z - 19.6 = -209.6)
    rintangan.push([x - 8.0, z - 19.6, 16.0, 4.2, meta]);
    tambahKolisi3D(x - 8.0, 0, z - 19.6, 16.0, 4.8, 4.2, { kategori: 'bangunan' });

    // Papan skor di tengah utara (x + 4.0 = -26, z - 19.6 = -209.6)
    rintangan.push([x + 4.0, z - 19.6, 4.2, 0.9, meta]);
    tambahKolisi3D(x + 4.0, 0, z - 19.6, 4.2, 4.5, 0.9, { kategori: 'objek' });

    // Ruang Ganti & Loker Atlet berpintu fungsional (x + 13.0 = -17, z - 19.6 = -209.6, w=8.0, d=5.0, h=3.6)
    const rx = x + 13.0, rz = z - 19.6, rh = 3.6;
    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Ruang Ganti Lapangan', x: rx, z: rz, w: 8.0, d: 5.0, tinggiPlafon: rh - 0.1, tebalDinding: 0.26 });
    }
    tambahKolisi3D(rx, rh - 0.1, rz, 8.4, 0.35, 5.4, { kategori: 'bangunan' });
    const rg = [
      [rx, rz - 2.37, 8.0, 0.26, rh],        // belakang
      [rx - 3.87, rz, 0.26, 4.44, rh],       // kiri
      [rx + 3.87, rz, 0.26, 4.44, rh],       // kanan
      // depan selatan (+Z) dengan celah pintu lebar 1.8m (-0.9..+0.9)
      [rx - 2.45, rz + 2.37, 3.06, 0.26, rh],
      [rx + 2.45, rz + 2.37, 3.06, 0.26, rh],
      // loker atlet di dinding belakang dalam
      [rx - 1.8, rz - 1.72, 2.1, 0.65, 2.0]
    ];
    for (const [cx, cz, cw, cd, ch] of rg) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0.08, cz, cw, ch, cd, { kategori: ch > 2.5 ? 'bangunan' : 'objek' });
    }
    tambahKolisi3D(rx, 2.55, rz + 2.37, 1.80, rh - 2.55, 0.26, { kategori: 'bangunan' });

    // 4 Tiang lampu sorot stadion di luar sudut lintasan
    for (const sx of [-22.6, 22.6]) {
      for (const sz of [-16.6, 16.6]) {
        tambahKolisi3D(x + sx, 0, z + sz, 0.8, 11.2, 0.8, { kategori: 'objek' });
      }
    }
  },
  buat(g, b, { THREE, modeEtalase, kotak, kotakKaca, silinder, tulisan, warna, daftarPintu, daftarAktor, grupInterior }) {
    // 1. Lintasan jogging terakota keliling & rumput lapangan bergaris dua warna
    kotak(g, b.w + 6.4, 0.05, b.d + 6.4, 0xb45309, 0, 0.09, 0);
    kotak(g, b.w + 4.4, 0.02, b.d + 4.4, 0xfef3c7, 0, 0.118, 0);
    kotak(g, b.w + 3.8, 0.025, b.d + 3.8, 0xc2410c, 0, 0.120, 0);
    kotak(g, b.w, 0.06, b.d, 0x3b9442, 0, 0.13, 0);
    for (let sx = -16; sx <= 16; sx += 8) {
      kotak(g, 4.0, 0.015, b.d - 0.6, 0x45a34c, sx, 0.162, 0);
    }

    // 2. Marka garis lapangan sepak bola + kotak penalti + lingkaran tengah
    const garis = (w, d, x, z) => kotak(g, w, 0.025, d, warna.putih, x, 0.175, z);
    for (const s of [-1, 1]) {
      garis(b.w - 1, 0.24, 0, s * (b.d / 2 - 0.5));
      garis(0.24, b.d - 1, s * (b.w / 2 - 0.5), 0);
      // Kotak penalti kiri & kanan
      garis(0.20, 13.0, s * (b.w / 2 - 6.0), 0);
      garis(5.5, 0.20, s * (b.w / 2 - 3.25), -6.5);
      garis(5.5, 0.20, s * (b.w / 2 - 3.25), 6.5);
      // Gawang bola berjaring modular
      if (typeof buatProperti === 'function') {
        buatProperti('gawangBola', THREE, g, {
          x: s * (b.w / 2 - 0.6), y: 0.16, z: 0,
          putarY: s < 0 ? 0 : Math.PI, tanpaLOD: modeEtalase
        });
      } else {
        const gx = s * (b.w / 2 - 0.6);
        for (const z of [-3.5, 3.5]) silinder(g, 0.12, 2.6, warna.putih, gx, 1.3, z);
        kotak(g, 0.24, 0.24, 7.2, warna.putih, gx, 2.6, 0);
      }
    }
    garis(0.24, b.d - 1, 0, 0);
    const bulat = new THREE.Mesh(
      new THREE.RingGeometry(3.6, 3.85, 36),
      new THREE.MeshBasicMaterial({ color: warna.putih, side: THREE.DoubleSide })
    );
    bulat.rotation.x = -Math.PI / 2;
    bulat.position.y = 0.19;
    g.add(bulat);

    // 3. Ruang Ganti & Loker Atlet (dx=+13.0, dz=-19.6) dengan pintu fungsional
    const rx = 13.0, rz = -19.6, rh = 3.6;
    kotak(g, 8.4, 0.12, 5.4, 0xe2e8f0, rx, 0.06, rz);
    kotak(g, 8.0, rh, 0.26, 0xf8fafc, rx, rh / 2, rz - 2.37);
    kotak(g, 0.26, rh, 4.44, 0xf8fafc, rx - 3.87, rh / 2, rz);
    kotak(g, 0.26, rh, 4.44, 0xf8fafc, rx + 3.87, rh / 2, rz);
    kotak(g, 3.06, rh, 0.26, 0xf8fafc, rx - 2.45, rh / 2, rz + 2.37);
    kotak(g, 3.06, rh, 0.26, 0xf8fafc, rx + 2.45, rh / 2, rz + 2.37);
    kotak(g, 1.84, rh - 2.55, 0.26, 0xf8fafc, rx, 2.55 + (rh - 2.55) / 2, rz + 2.37);
    kotakKaca(g, 1.6, 1.1, 0.10, 0x9bd3e6, 0.42, rx - 2.45, 2.1, rz + 2.37);
    kotakKaca(g, 1.6, 1.1, 0.10, 0x9bd3e6, 0.42, rx + 2.45, 2.1, rz + 2.37);
    kotak(g, 8.6, 0.34, 5.6, 0x1d4ed8, rx, rh + 0.16, rz);
    tulisan(g, 'RUANG GANTI', 4.6, '#1e3a8a', rx, rh + 0.65, rz + 2.65);

    const engRg = new THREE.Group();
    engRg.position.set(rx - 0.90, 0, rz + 2.37);
    kotak(engRg, 1.74, 2.48, 0.08, 0x1e3a5f, 0.87, 1.25, 0);
    kotak(engRg, 0.08, 0.32, 0.14, 0xfacc15, 1.56, 1.20, 0);
    g.add(engRg);
    daftarPintu({
      nama: 'Pintu Ruang Ganti Lapangan',
      jenisGerak: 'putar',
      xDunia: b.x + rx,
      zDunia: b.z + rz + 2.37,
      lebar: 1.80,
      tinggi: 2.55,
      tebal: 0.45,
      daunKiri: engRg,
      daunKanan: null
    });

    // 4. Properti Tribun, Papan Skor, 4 Lampu Stadion, Bangku Cadangan, Loker, & Tempat Sampah
    if (typeof buatProperti === 'function') {
      buatProperti('tribunPenonton', THREE, g, { x: -8.0, y: 0.10, z: -19.6, w: 16.0, tanpaLOD: modeEtalase });
      buatProperti('papanSkor', THREE, g, { x: 4.0, y: 0.10, z: -19.6, tanpaLOD: modeEtalase });
      for (const [lx, lz, ry] of [
        [-22.6, -16.6, Math.PI * 0.25],
        [22.6, -16.6, -Math.PI * 0.25],
        [-22.6, 16.6, Math.PI * 0.75],
        [22.6, 16.6, -Math.PI * 0.75]
      ]) {
        buatProperti('lampuStadion', THREE, g, { x: lx, y: 0.08, z: lz, putarY: ry, tanpaLOD: modeEtalase });
      }
      // Bangku cadangan & tempat sampah di tepi utara
      buatProperti('bangkuTaman', THREE, g, { x: -12.0, y: 0.10, z: -15.6, tanpaLOD: modeEtalase });
      buatProperti('bangkuTaman', THREE, g, { x: -4.0, y: 0.10, z: -15.6, tanpaLOD: modeEtalase });
      buatProperti('tempatSampah', THREE, g, { x: 1.2, y: 0.10, z: -16.2, tanpaLOD: modeEtalase });
      const ig = grupInterior ? grupInterior(g, 85) : g;
      buatProperti('lokerPetugas', THREE, ig, { x: rx - 1.8, y: 0.12, z: rz - 1.72, jumlah: 4, warna: 0x1d4ed8, warnaPintu: 0x3b82f6, tanpaLOD: modeEtalase });
      buatProperti('bangkuTaman', THREE, ig, { x: rx + 1.8, y: 0.12, z: rz - 1.2, w: 2.2, tanpaLOD: modeEtalase });
    }
    tulisan(g, 'LAPANGAN OLAHRAGA', 10.6, '#14532d', -8.0, 5.45, -17.3);

    // 5. Aktor Warga Berolahraga (Pemuda jogging & Pemudi senam peregangan)
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const spawn = (nm, label, lx, lz, ry, gerak) => {
        const dt = DAFTAR_TOKOH.find(tk => tk.nama === nm);
        if (!dt) return;
        const ak = buatKarakter(THREE, { ...dt, lambai: false });
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
        ak.scale.setScalar(sk);
        ak.position.set(lx, 0.18, lz);
        ak.rotation.y = ry;
        ak.userData.nama = label;
        ak.userData.namaTokoh = nm;
        ak.userData.gerakTugas = gerak;
        g.add(ak);
        daftarAktor(ak);
      };
      spawn('Pemuda', 'Pemuda Jogging (Lapangan)', -6.5, 4.0, Math.PI * 0.5, 'olahraga_jogging');
      spawn('Pemudi', 'Pemudi Senam (Lapangan)', 5.5, -3.5, 0, 'senam_peregangan');
    }
  }
});
