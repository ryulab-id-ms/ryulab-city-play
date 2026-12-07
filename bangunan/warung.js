// Bangunan Warung Kopi realistis: dapur & etalase sajian berkaca, jendela jungkit kayu terbuka,
// rentengan kopi sachet warna-warni, toples kaca kerupuk, kompor 2 tungku + ceret air panas,
// kulkas showcase minuman dingin, papan menu, meja & bangku nongkrong teras, lampu teras hangat,
// pintu dapur fungsional, serta Ibu Warung penjaga kedai.

tambahBangunan({
  nama: 'Warung',
  tinggiPapan: 10,
  jenis: 'warung',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = -50, z = -35;
    const h = 3.40;
    const meta = { punya3D: true };
    tambahUnit('warung', x, z, 10.6, 8.2, { tembus: true, tinggiDinding: h });

    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Warung', x, z: z - 1.5, w: 9.6, d: 4.6, tinggiPlafon: h - 0.1, tebalDinding: 0.28 });
    }
    tambahKolisi3D(x, -0.02, z + 0.3, 11.2, 0.12, 8.8, { kategori: 'lantai' });
    tambahKolisi3D(x, h - 0.05, z - 0.5, 11.2, 0.45, 7.6, { kategori: 'bangunan' });

    const struktur = [
      [x, z - 3.76, 9.60, 0.28, h],          // dinding belakang
      [x - 4.66, z - 1.50, 0.28, 4.20, h],   // dinding kiri
      // Dinding kanan dengan celah pintu samping dapur warung (z = -36.5, lebar 1.4m)
      [x + 4.66, z - 2.90, 0.28, 1.38, h],
      [x + 4.66, z - 0.10, 0.28, 1.38, h],
      // Meja counter bar saji depan warung
      [x, z + 0.75, 8.80, 0.72, 1.05],
      // Dapur saji & showcase minuman di dalam warung
      [x - 1.80, z - 2.80, 3.60, 0.85, 1.05],
      [x + 3.00, z - 2.80, 1.40, 0.85, 1.95],
      // 2 Set meja & bangku kayu teras nongkrong kiri & kanan (koridor tengah z=-31.8 tetap terbuka)
      [x - 2.60, z + 3.20, 2.20, 1.40, 0.80],
      [x + 2.60, z + 3.20, 2.20, 1.40, 0.80]
    ];
    for (const [cx, cz, cw, cd, ch] of struktur) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0.08, cz, cw, ch, cd);
    }
    tambahKolisi3D(x + 4.66, 2.40, z - 1.50, 0.28, h - 2.40, 1.40, { kategori: 'bangunan' });
  },
  buat(g, b, { THREE, modeEtalase, kotak, kotakKaca, silinder, tulisan, warna, daftarPintu, daftarAktor }) {
    const h = 3.40;
    const toska = 0x4f9d87;
    const krem = 0xfef3c7;
    const kayu = warna.kayu || 0x8a5a37;
    const atapMerah = 0xa6452f;
    const kaca = 0x9bd3e6;
    const besi = 0x1e293b;
    const krom = 0xd4d8de;

    // 1. Lantai keramik terakota warung & pelataran paving teras depan
    kotak(g, 11.2, 0.10, 8.8, 0xcbd5e1, 0, 0.05, 0.3);
    kotak(g, 9.6, 0.02, 4.5, 0xf1f5f9, 0, 0.105, -1.5);

    // 2. Dinding kedai belakang, kiri, kanan (+ Pintu Samping Dapur Warung Fungsional)
    kotak(g, 9.60, h, 0.28, toska, 0, h / 2, -3.76);
    kotak(g, 0.28, h, 4.20, toska, -4.66, h / 2, -1.50);
    kotak(g, 0.28, h, 1.38, toska, 4.66, h / 2, -2.90);
    kotak(g, 0.28, h, 1.38, toska, 4.66, h / 2, -0.10);
    kotak(g, 0.28, h - 2.40, 1.40, toska, 4.66, 2.40 + (h - 2.40) / 2, -1.50);

    const engPintu = new THREE.Group();
    engPintu.position.set(4.66, 0, -2.20);
    kotak(engPintu, 0.08, 2.34, 1.34, kayu, 0, 1.17, 0.67);
    kotak(engPintu, 0.14, 0.20, 0.06, 0xe8b923, 0, 1.05, 1.18);
    g.add(engPintu);
    daftarPintu({
      nama: 'Pintu Dapur Warung Kopi',
      jenisGerak: 'putar',
      xDunia: b.x + 4.66,
      zDunia: b.z - 1.50,
      lebar: 1.40,
      tinggi: 2.40,
      tebal: 0.45,
      daunKiri: engPintu,
      daunKanan: null
    });

    // 3. Fasad Terbuka Depan: Meja Bar Kayu, Jendela Jungkit Terbuka, Etalase Gorengan, Toples, & Sachet Kopi
    kotak(g, 8.80, 0.96, 0.72, kayu, 0, 0.56, 0.75);
    kotak(g, 8.86, 0.06, 0.80, 0xd99b52, 0, 1.06, 0.75); // top papan kayu bar halus
    // Pilar kiri & kanan jendela depan + jendela kayu jungkit miring terbuka di atas bar
    for (const sx of [-4.52, 4.52]) kotak(g, 0.48, h, 0.30, toska, sx, h / 2, 0.75);
    kotak(g, 8.60, 0.82, 0.30, toska, 0, h - 0.41, 0.75);
    const daunJendelaAtas = kotak(g, 7.60, 0.08, 1.15, kayu, 0, 2.52, 1.25);
    if (daunJendelaAtas && daunJendelaAtas.rotation) daunJendelaAtas.rotation.x = -0.35;

    // Etalase kaca makanan/gorengan di sisi kiri meja bar
    kotakKaca(g, 1.90, 0.68, 0.58, kaca, 0.36, -2.80, 1.42, 0.75);
    kotak(g, 1.94, 0.05, 0.62, krom, -2.80, 1.76, 0.75);
    for (let gIdx = 0; gIdx < 4; gIdx++) {
      kotak(g, 0.28, 0.14, 0.26, gIdx % 2 === 0 ? 0xf59e0b : 0xb45309, -3.35 + gIdx * 0.36, 1.22, 0.75);
    }

    // 4 Toples Kaca Kerupuk & Cemilan bertutup warna-warni di atas bar
    [0xef4444, 0x3b82f6, 0x22c55e, 0xfacc15].forEach((wt, n) => {
      const tx = -1.10 + n * 0.72;
      kotakKaca(g, 0.36, 0.46, 0.36, 0xe0f2fe, 0.48, tx, 1.32, 0.75);
      kotak(g, 0.30, 0.28, 0.30, 0xfef08a, tx, 1.24, 0.75); // isi kerupuk/biskuit
      kotak(g, 0.38, 0.07, 0.38, wt, tx, 1.56, 0.75);      // tutup toples
    });

    // Rentengan Sachet Kopi & Teh Instan Gantung di bawah kanopi jendela
    const paletSachet = [0x991b1b, 0xfacc15, 0x15803d, 0x1d4ed8, 0x7c2d12, 0xea580c];
    for (let s = 0; s < 10; s++) {
      const sx = -2.0 + s * 0.48;
      for (let baris = 0; baris < 3; baris++) {
        kotak(g, 0.18, 0.20, 0.04, paletSachet[(s + baris) % paletSachet.length], sx, 2.28 - baris * 0.22, 1.05);
      }
    }

    // 4. Dapur Saji Dalam: Kompor 2 Tungku + Ceret Air Panas, Rak Gelas, Showcase Minuman, & Papan Menu
    kotak(g, 3.50, 0.90, 0.80, krem, -1.80, 0.54, -2.80);
    kotak(g, 0.95, 0.08, 0.52, krom, -2.40, 1.02, -2.80); // kompor gas 2 tungku
    silinder(g, 0.16, 0.26, krom, -2.62, 1.20, -2.80, 10);  // ceret/teko air panas kopi
    silinder(g, 0.18, 0.18, besi, -2.18, 1.16, -2.80, 10);  // panci mie rebus
    kotak(g, 0.36, 0.44, 0.36, 0x38bdf8, -0.70, 1.20, -2.80); // galon air bersih
    // Showcase minuman dingin warna biru
    kotak(g, 1.32, 1.85, 0.78, 0x1d4ed8, 3.00, 1.04, -2.80);
    kotakKaca(g, 1.10, 1.32, 0.06, kaca, 0.46, 3.00, 1.15, -2.40);
    tulisan(g, 'KOPI • TEH • MIE • GORENGAN', 4.6, '#1e293b', -1.2, 2.40, -3.56);

    // 5. Atap Miring Teras Kayu, 2 Lampu Gantung Hangat, & Papan Nama WARUNG KOPI
    const atapUtama = kotak(g, 10.4, 0.22, 5.2, atapMerah, 0, h + 0.16, -1.4);
    if (atapUtama && atapUtama.rotation) atapUtama.rotation.x = 0.08;
    const kanopiDepan = kotak(g, 11.0, 0.16, 3.8, atapMerah, 0, 3.05, 2.75);
    if (kanopiDepan && kanopiDepan.rotation) kanopiDepan.rotation.x = 0.16;
    for (const px of [-4.6, 4.6]) silinder(g, 0.11, 2.85, kayu, px, 1.48, 4.30, 8);
    for (const lx of [-2.6, 2.6]) {
      silinder(g, 0.03, 0.42, besi, lx, 2.72, 2.50, 6);
      silinder(g, 0.18, 0.16, 0xfef08a, lx, 2.48, 2.50, 10);
    }
    tulisan(g, 'WARUNG KOPI', 7.2, '#8a2f24', 0, 3.92, 1.35);

    // 6. 2 Set Meja & Bangku Kayu Nongkrong di Teras Depan + Cangkir Kopi di Atas Meja
    for (const mx of [-2.60, 2.60]) {
      kotak(g, 1.95, 0.07, 0.76, kayu, mx, 0.76, 3.20);
      for (const kx of [-0.78, 0.78]) kotak(g, 0.10, 0.72, 0.64, besi, mx + kx, 0.38, 3.20);
      for (const bz of [2.62, 3.78]) {
        kotak(g, 1.80, 0.08, 0.34, 0xd99b52, mx, 0.44, bz);
        for (const kx of [-0.72, 0.72]) kotak(g, 0.10, 0.42, 0.28, besi, mx + kx, 0.22, bz);
      }
      if (typeof buatProperti === 'function') {
        buatProperti('cangkirKopi', THREE, g, { x: mx - 0.35, y: 0.80, z: 3.15 });
        buatProperti('cangkirKopi', THREE, g, { x: mx + 0.35, y: 0.80, z: 3.25 });
      }
    }

    // 7. Spawn Karakter Ibu Warung Penjaga Kedai di balik meja bar sajian
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const dt = DAFTAR_TOKOH.find(tk => tk.nama === 'Ibu Warung');
      if (dt) {
        const aktor = buatKarakter(THREE, { ...dt, lambai: false });
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
        aktor.scale.setScalar(sk);
        aktor.position.set(0.0, 0.12, -0.60);
        aktor.rotation.y = 0;
        aktor.userData.nama = dt.nama;
        aktor.userData.namaTokoh = dt.nama;
        g.add(aktor);
        daftarAktor(aktor);
      }
    }
  }
});
