// Bangunan Tambal Ban realistis: kios dinding biru-oranye, atap kanopi seng bertiang, pelataran beton,
// mesin kompresor angin beroda + selang spiral, bak air uji kebocoran ban, tungku press ban, rak bensin eceran,
// tumpukan ban luar-dalam, bangku tunggu, motor servis, & karakter Tukang Tambal Ban.

tambahBangunan({
  nama: 'Tambal ban',
  tinggiPapan: 7,
  jenis: 'tambalBan',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = 182, z = -33;
    const meta = { punya3D: true };
    tambahUnit('tambalBan', x, z, 9.2, 7.2, { tembus: true });
    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Tambal ban', x, z: z - 0.5, w: 9.0, d: 6.2, tinggiPlafon: 2.95, tebalDinding: 0.28 });
    }

    // Pelataran lantai beton kios tambal ban
    tambahKolisi3D(x, -0.02, z + 0.3, 9.6, 0.12, 7.8, { kategori: 'lantai' });
    tambahKolisi3D(x, 3.05, z - 0.5, 9.8, 0.35, 6.2, { kategori: 'bangunan' });

    const struktur = [
      [x, z - 3.50, 9.0, 0.28, 3.1],         // dinding belakang
      [x - 4.36, z - 1.20, 0.28, 4.20, 3.1], // dinding samping kiri
      [x + 4.36, z - 1.20, 0.28, 4.20, 3.1], // dinding samping kanan
      [x + 2.40, z + 0.20, 1.50, 0.90, 1.25],// mesin kompresor angin besar
      [x - 2.60, z + 0.20, 1.30, 1.10, 0.80],// bak air uji kebocoran ban & rak ban
      [x - 2.60, z - 2.10, 1.40, 0.90, 1.15],// meja alat press & bensin eceran
      [x + 2.40, z - 2.20, 1.60, 0.90, 1.40] // rak stok ban luar-dalam
    ];
    for (const [cx, cz, cw, cd, ch] of struktur) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0.08, cz, cw, ch, cd);
    }
    // Motor sedang tambal ban di apron depan
    tambahKolisi3D(x + 0.2, 0.08, z + 3.0, 0.95, 1.45, 2.0, { kategori: 'objek' });
  },
  buat(g, b, { THREE, modeEtalase, kotak, kotakKaca, silinder, roda, motor, tulisan, warna, daftarAktor, grupDunia }) {
    const abu = 0x7c868e;
    const biru = 0x1d4ed8;
    const oranye = 0xea580c;
    const besi = 0x26292e;
    const seng = 0x94a3b8;

    // Lantai beton & dinding kios terbuka depan
    kotak(g, 9.6, 0.10, 7.8, 0x9ca3af, 0, 0.05, 0.3);
    kotak(g, 9.0, 3.0, 0.26, abu, 0, 1.50, -3.50);
    kotak(g, 9.04, 0.72, 0.28, biru, 0, 0.38, -3.50);
    kotak(g, 0.26, 3.0, 4.20, abu, -4.36, 1.50, -1.20);
    kotak(g, 0.26, 3.0, 4.20, abu, 4.36, 1.50, -1.20);

    // Atap kanopi seng miring & tiang baja depan
    const atap = kotak(g, 9.8, 0.16, 6.2, seng, 0, 3.12, -0.5);
    if (atap && atap.rotation) atap.rotation.x = 0.09;
    kotak(g, 9.84, 0.28, 0.18, oranye, 0, 2.86, 2.55); // lisplank depan
    // Hanya 2 tiang tepi (-4.36, +4.36) + balok bentang baja agar akses tengah bebas tanpa pilar penghalang!
    for (const tx of [-4.36, 4.36]) kotak(g, 0.18, 2.85, 0.18, besi, tx, 1.42, 2.45);
    kotak(g, 8.90, 0.16, 0.18, besi, 0, 2.78, 2.45);

    // Mesin Kompresor Angin modular (properti/fasilitas/kompresor_angin.js) & tabung APAR
    if (typeof buatProperti === 'function') {
      buatProperti('kompresorAngin', THREE, g, { x: 2.40, y: 0.10, z: 0.20, tanpaLOD: modeEtalase });
      buatProperti('tabungApar', THREE, g, { x: 3.92, y: 0.10, z: -2.95, tanpaLOD: modeEtalase });
    } else {
      const komp = new THREE.Group();
      komp.position.set(2.40, 0.10, 0.20);
      silinder(komp, 0.34, 1.15, warna.merah, 0, 0.48, 0, 12).rotation.z = Math.PI / 2;
      g.add(komp);
    }
    // Lampu neon kanopi malam
    kotakKaca(g, 2.2, 0.07, 0.18, 0xfef9c3, 0.9, 0, 2.86, 0.2);

    // Bak air uji kebocoran ban + banDalamBocor modular direndam + tumpukan ban bekas
    const bak = new THREE.Group();
    bak.position.set(-2.60, 0.10, 0.20);
    kotak(bak, 1.15, 0.50, 0.92, 0x1e40af, 0, 0.25, 0);
    kotakKaca(bak, 1.04, 0.14, 0.82, 0x38bdf8, 0.68, 0, 0.44, 0);
    if (typeof buatProperti === 'function' && typeof DAFTAR_PROPERTI !== 'undefined' && DAFTAR_PROPERTI.banDalamBocor) {
      const bdb = buatProperti('banDalamBocor', THREE, bak, { x: 0, y: 0.46, z: 0, skala: 0.9, tanpaLOD: modeEtalase });
      if (bdb && bdb.rotation) bdb.rotation.x = 0.35;
    } else {
      roda(bak, 0.24, 0, 0.46, 0, true).rotation.x = 0.4;
    }
    g.add(bak);
    for (let n = 0; n < 4; n++) roda(g, 0.44, -2.6, 0.22 + n * 0.24, -1.2, true).rotation.x = Math.PI / 2;

    // Meja alat tambal press panas modular, botol bensin eceran, & rak ban baru
    kotak(g, 1.32, 0.85, 0.82, warna.kayu, -2.60, 0.52, -2.10);
    if (typeof buatProperti === 'function' && typeof DAFTAR_PROPERTI !== 'undefined' && DAFTAR_PROPERTI.alatPressTambal) {
      buatProperti('alatPressTambal', THREE, g, { x: -2.86, y: 0.95, z: -2.10, tanpaLOD: modeEtalase });
    } else {
      kotak(g, 0.42, 0.26, 0.32, oranye, -2.90, 1.08, -2.10);
    }
    if (typeof buatProperti === 'function' && typeof DAFTAR_PROPERTI !== 'undefined' && DAFTAR_PROPERTI.kerucutParkir) {
      buatProperti('kerucutParkir', THREE, g, { x: -4.1, y: 0.10, z: 3.4, tanpaLOD: modeEtalase });
      buatProperti('kerucutParkir', THREE, g, { x: 4.1, y: 0.10, z: 3.4, tanpaLOD: modeEtalase });
    }
    for (let i = 0; i < 3; i++) silinder(g, 0.08, 0.34, i % 2 === 0 ? 0xfacc15 : 0x22c55e, -2.35 + i * 0.18, 1.12, -2.10, 8);
    kotak(g, 1.52, 1.35, 0.82, besi, 2.40, 0.78, -2.20);
    for (let n = 0; n < 3; n++) roda(g, 0.36, 1.95 + n * 0.45, 1.05, -2.20, false);

    // Bangku tunggu kecil & motor pasien tambal ban pajangan (tersembunyi otomatis saat ada kendaraan bocor aktif)
    kotak(g, 1.80, 0.38, 0.45, warna.kayu, 0.0, 0.28, -2.85);
    const motorPaj = motor(g, 0.20, 3.00, 0x2f8f6b, 0.10, 'skuterMatic');
    tulisan(g, 'TAMBAL BAN & ISI ANGIN', 7.4, '#1e293b', 0, 3.55, 2.52);

    // Spawn karakter Tukang Tambal Ban aktif & daftarkan ke sistem/tambal_ban.js
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const dt = DAFTAR_TOKOH.find(tk => tk.nama === 'Tukang Tambal Ban');
      if (dt) {
        const aktor = buatKarakter(THREE, { ...dt, lambai: false });
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
        aktor.scale.setScalar(sk);
        aktor.position.set(0.0, 0.12, 1.8);
        aktor.rotation.y = 0;
        aktor.userData.nama = dt.nama;
        aktor.userData.namaTokoh = dt.nama;
        g.add(aktor);
        daftarAktor(aktor);
        if (typeof daftarkanStasiunTambalBan === 'function') {
          daftarkanStasiunTambalBan({
            THREE,
            grup: g,
            grupDunia: grupDunia || g,
            x: b.x,
            y: 0,
            z: b.z,
            tukang: aktor,
            motorPajangan: motorPaj
          });
        }
      }
    }
  }
});
