// Bangunan Bengkel Motor realistis (16m x 11m): area servis berkapasitas 3 Bike Lift hidrolik,
// lemari perkakas, kompresor angin, rak oli mesin, Ruang Kasir & Ruang Tunggu ber-AC lengkap pintu kaca fungsional,
// papan nama BENGKEL MOTOR, 3 unit motor servis, serta karakter Montir Motor.

tambahBangunan({
  nama: 'Bengkel motor',
  tinggiPapan: 10,
  jenis: 'bengkelMotor',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = 220, z = -35;
    const h = 4.60;
    const meta = { punya3D: true };
    tambahUnit('bengkelMotor', x, z, 16, 11, { tembus: true, papan: 'BENGKEL MOTOR', c: 0x2f6fb3, tinggiDinding: h });

    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Bengkel motor', x, z, w: 16, d: 11, tinggiPlafon: h - 0.1, tebalDinding: 0.28 });
    }
    tambahKolisi3D(x, -0.02, z, 16.4, 0.14, 11.4, { kategori: 'lantai' });
    tambahKolisi3D(x, h - 0.1, z, 16.6, 0.50, 11.6, { kategori: 'bangunan' });

    const struktur = [
      [x, z - 5.36, 16.0, 0.28, h],         // dinding belakang
      [x - 7.86, z, 0.28, 10.4, h],         // dinding kiri
      [x + 7.86, z, 0.28, 10.4, h],         // dinding kanan
      // Sekat ruang kasir & ruang tunggu kiri (celah pintu di z = -35.5, lebar 1.6m)
      [x - 3.80, z - 3.30, 0.28, 3.70, h],
      [x - 3.80, z + 2.80, 0.28, 4.70, h],
      // Perabot Ruang Kasir/Tunggu & Peralatan Servis Pit
      [x - 6.20, z - 3.80, 2.20, 0.90, 1.25], // Meja kasir & rak oli
      [x - 6.60, z + 0.80, 0.80, 2.40, 0.95], // Kursi tunggu panjang
      [x + 2.00, z - 4.40, 5.20, 0.90, 1.15], // Meja kerja perkakas mekanik
      [x + 6.40, z - 3.60, 1.40, 1.80, 1.60]  // Kompresor angin & rak ban baru
    ];
    for (const [cx, cz, cw, cd, ch] of struktur) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0.08, cz, cw, ch, cd);
    }
    tambahKolisi3D(x - 3.80, 2.55, z - 0.50, 0.28, h - 2.55, 1.60, { kategori: 'bangunan' });

    // 3 Pit Servis Motor (kendaraan objek)
    for (const mx of [x - 1.5, x + 1.5, x + 4.5]) {
      tambahKolisi3D(mx, 0.08, z + 0.2, 0.95, 1.45, 2.0, { kategori: 'objek' });
    }
  },
  buat(g, b, { THREE, modeEtalase, kotak, kotakKaca, silinder, roda, motor, tulisan, daftarPintu, daftarAktor }) {
    const h = 4.60;
    const biru = b.c || 0x2f6fb3;
    const abuLantai = 0x64748b;
    const dinding = 0xf1f5f9;
    const besi = 0x1e293b;
    const merah = 0xdc2626;
    const kaca = 0x9bd3e6;

    // Lantai epoksi bergaris keselamatan kuning & biru
    kotak(g, 16.4, 0.12, 11.4, abuLantai, 0, 0.06, 0);
    kotak(g, 11.4, 0.02, 0.16, 0xfacc15, 2.1, 0.125, 4.9); // garis bay servis depan
    kotak(g, 4.0, 0.02, 10.2, 0xe2e8f0, -5.8, 0.125, 0);   // keramik bersih ruang tunggu

    // Dinding luar belakang, kiri, kanan + jendela samping & belakang
    kotak(g, 16.0, h, 0.28, dinding, 0, h / 2, -5.36);
    kotak(g, 16.0, 1.05, 0.30, biru, 0, 0.525, -5.36);
    kotak(g, 0.28, h, 10.4, dinding, -7.86, h / 2, 0);
    kotak(g, 0.28, h, 10.4, dinding, 7.86, h / 2, 0);
    kotakKaca(g, 0.08, 1.80, 3.20, kaca, 0.32, -7.86, 2.30, 0.5);

    // Partisi berkaca Ruang Kasir / Ruang Tunggu + Pintu Kaca Fungsional
    kotak(g, 0.28, h, 3.70, dinding, -3.80, h / 2, -3.30);
    kotak(g, 0.28, 1.25, 4.70, dinding, -3.80, 0.625, 2.80);
    kotak(g, 0.28, 1.20, 4.70, dinding, -3.80, h - 0.60, 2.80);
    kotakKaca(g, 0.10, 2.15, 4.40, kaca, 0.30, -3.80, 2.32, 2.80);
    kotak(g, 0.28, h - 2.55, 1.60, dinding, -3.80, 2.55 + (h - 2.55) / 2, -0.50);

    const engTunggu = new THREE.Group();
    engTunggu.position.set(-3.80, 0, -1.30);
    kotakKaca(engTunggu, 0.08, 2.40, 1.48, kaca, 0.42, 0, 1.22, 0.80);
    kotak(engTunggu, 0.10, 2.48, 0.08, besi, 0, 1.24, 0.04);
    kotak(engTunggu, 0.10, 2.48, 0.08, besi, 0, 1.24, 1.56);
    kotak(engTunggu, 0.14, 0.42, 0.06, 0xd4d8de, 0, 1.25, 1.40);
    g.add(engTunggu);
    daftarPintu({
      nama: 'Pintu Ruang Tunggu Bengkel Motor',
      jenisGerak: 'putar',
      xDunia: b.x - 3.80,
      zDunia: b.z - 0.50,
      lebar: 1.60,
      tinggi: 2.55,
      tebal: 0.45,
      daunKiri: engTunggu,
      daunKanan: null
    });

    // Atap, kanopi depan, & papan nama besar BENGKEL MOTOR
    kotak(g, 16.6, 0.45, 11.6, biru, 0, h + 0.18, 0);
    kotak(g, 16.2, 0.18, 1.80, biru, 0, h - 0.15, 5.90);
    tulisan(g, b.papan || 'BENGKEL MOTOR', 11.5, '#1d4ed8', 0, h + 0.85, 5.80);

    // Ruang Tunggu & Kasir: meja kasir, monitor POS, rak oli warna-warni, & kursi tunggu
    kotak(g, 2.10, 1.02, 0.84, dinding, -6.20, 0.62, -3.80);
    kotak(g, 0.54, 0.40, 0.08, besi, -6.60, 1.35, -3.80);
    for (let o = 0; o < 5; o++) kotak(g, 0.16, 0.28, 0.16, [merah, biru, 0xfacc15, 0x22c55e, 0xf97316][o], -5.7 + o * 0.22, 1.28, -3.80);
    kotak(g, 0.72, 0.42, 2.30, biru, -6.60, 0.34, 0.80);
    kotak(g, 0.14, 0.48, 2.30, besi, -6.92, 0.72, 0.80);
    kotak(g, 0.95, 0.28, 0.22, 0xf8fafc, -5.8, 3.6, -5.12); // AC ruang tunggu

    // Pit Servis: Meja perkakas, Tool Cabinet merah, Kompresor & 3 Motor di atas Bike Lift
    kotak(g, 5.10, 0.92, 0.84, merah, 2.00, 0.58, -4.40);
    kotak(g, 5.16, 0.08, 0.88, 0xd4d8de, 2.00, 1.06, -4.40);
    if (typeof buatProperti === 'function') {
      buatProperti('kompresorAngin', THREE, g, { x: 6.40, y: 0.12, z: -3.60, tanpaLOD: modeEtalase });
      buatProperti('tabungApar', THREE, g, { x: -3.35, y: 0.12, z: 4.45, tanpaLOD: modeEtalase });
      if (typeof DAFTAR_PROPERTI !== 'undefined') {
        if (DAFTAR_PROPERTI.papanAntrianServis) {
          buatProperti('papanAntrianServis', THREE, g, { x: -4.25, y: 0.12, z: 4.45, judul: 'ANTRIAN MOTOR', tanpaLOD: modeEtalase });
        }
        if (DAFTAR_PROPERTI.corongOli) {
          buatProperti('corongOli', THREE, g, { x: 2.20, y: 1.10, z: -4.40, tanpaLOD: modeEtalase });
        }
        if (DAFTAR_PROPERTI.kerucutParkir) {
          buatProperti('kerucutParkir', THREE, g, { x: -3.2, y: 0.12, z: 5.05, tanpaLOD: modeEtalase });
          buatProperti('kerucutParkir', THREE, g, { x: 7.2, y: 0.12, z: 5.05, tanpaLOD: modeEtalase });
        }
      }
    } else {
      silinder(g, 0.34, 1.20, merah, 6.40, 0.56, -3.60, 10).rotation.z = Math.PI / 2;
    }
    kotakKaca(g, 3.0, 0.07, 0.28, 0xfef9c3, 0.9, 1.5, h - 0.16, 0);
    for (let r = 0; r < 3; r++) roda(g, 0.34, 6.0 + r * 0.45, 1.25, -4.40, false);

    const pitList = [
      [-1.5, 0xc0392b, 'motorParkir'],
      [1.5, 0xf8fafc, 'skuterMatic'],
      [4.5, 0xe8a91f, 'motorParkir']
    ];
    const motorPajangan = [];
    for (const [px, wr, jn] of pitList) {
      kotak(g, 1.10, 0.16, 2.30, biru, px, 0.18, 0.20); // alas hidrolik bike lift
      motorPajangan.push(motor(g, px, 0.20, wr, 0.26, jn));
    }

    // Spawn Resepsionis Bengkel (ruang kasir berkaca) + 2 Montir Motor aktif di samping bike lift
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      let akResep = null;
      const dtRes = DAFTAR_TOKOH.find(tk => tk.nama === 'Resepsionis Bengkel');
      if (dtRes) {
        akResep = buatKarakter(THREE, { ...dtRes, lambai: false });
        const skR = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtRes.tinggi || 0.96) : 0.70;
        akResep.scale.setScalar(skR);
        akResep.position.set(-6.20, 0.14, -4.65);
        akResep.rotation.y = 0;
        akResep.userData.nama = 'Resepsionis Bengkel Motor';
        akResep.userData.namaTokoh = dtRes.nama;
        g.add(akResep);
        daftarAktor(akResep);
      }

      const daftarMontir = [];
      const dt = DAFTAR_TOKOH.find(tk => tk.nama === 'Montir Motor');
      if (dt) {
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
        const posM = [
          { nama: 'Montir Motor', lx: -2.45, lz: 0.30, ry: Math.PI * 0.5 },
          { nama: 'Montir Motor 2', lx: 3.55, lz: 0.30, ry: Math.PI * 0.5 }
        ];
        for (const pm of posM) {
          const aktor = buatKarakter(THREE, { ...dt, lambai: false });
          aktor.scale.setScalar(sk);
          aktor.position.set(pm.lx, 0.14, pm.lz);
          aktor.rotation.y = pm.ry;
          aktor.userData.nama = pm.nama;
          aktor.userData.namaTokoh = dt.nama;
          g.add(aktor);
          daftarAktor(aktor);
          daftarMontir.push(aktor);
        }
      }
      if (typeof daftarkanBengkelMotor === 'function') {
        daftarkanBengkelMotor({
          THREE, grup: g, x: b.x, y: 0, z: b.z,
          resepsionis: akResep,
          montir: daftarMontir,
          motorPajangan
        });
      }
    }
  }
});
