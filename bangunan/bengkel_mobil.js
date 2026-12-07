// Bangunan Bengkel Mobil realistis (20m x 12m): Ruang Kantor & Tunggu Pelanggan berkaca (pintu fungsional),
// 2 bay servis luas (koridor tengah bebas dimasuki hingga ke dalam garasi sesuai kolisi atap 3D),
// lift hidrolik 2 tiang mengangkat mobil servis, mobil kedua di bay kiri, rak perkakas, drum oli, & Montir Mobil.

tambahBangunan({
  nama: 'Bengkel mobil',
  tinggiPapan: 11,
  jenis: 'bengkelMobil',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = 262, z = -35;
    const h = 5.20;
    const meta = { punya3D: true };
    tambahUnit('bengkelMobil', x, z, 20, 12, { tembus: true, papan: 'BENGKEL MOBIL', c: 0xc0392b, tinggiDinding: h });

    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Bengkel mobil', x, z, w: 20, d: 12, tinggiPlafon: h - 0.1, tebalDinding: 0.28 });
    }
    tambahKolisi3D(x, -0.02, z, 20.4, 0.14, 12.4, { kategori: 'lantai' });
    tambahKolisi3D(x, h - 0.15, z, 20.6, 0.50, 12.6, { kategori: 'bangunan' });

    // Jalur tengah x=262, z=-31..-34 terbuka agar aman dimasuki karakter ke dalam bay servis
    const struktur = [
      [x, z - 5.86, 20.0, 0.28, h],          // dinding belakang
      [x - 9.86, z, 0.28, 11.4, h],          // dinding kiri
      [x + 9.86, z, 0.28, 11.4, h],          // dinding kanan
      // Sekat Ruang Kantor & Tunggu Kiri (x = 256, pintu kaca fungsional z = -35.8, lebar 1.6m)
      [x - 6.00, z - 3.70, 0.28, 3.80, h],
      [x - 6.00, z + 2.80, 0.28, 5.40, h],
      // Perabot Kantor & Perkakas Bengkel
      [x - 8.00, z - 4.20, 2.20, 0.90, 1.15], // Meja resepsionis servis
      [x - 8.60, z + 1.80, 0.90, 2.60, 1.00], // Sofa tunggu + rak velg alloy
      [x - 0.80, z - 4.80, 5.60, 0.90, 1.15]  // Meja perkakas, tool chest & drum oli
    ];
    for (const [cx, cz, cw, cd, ch] of struktur) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0.08, cz, cw, ch, cd);
    }
    tambahKolisi3D(x - 6.00, 2.55, z - 0.80, 0.28, h - 2.55, 1.60, { kategori: 'bangunan' });

    // Bay Kiri: mobil kuning servis; Bay Kanan: lift hidrolik 2 tiang mengangkat mobil abu-abu
    tambahKolisi3D(x - 3.50, 0.08, z - 0.50, 2.15, 1.65, 4.30, { kategori: 'objek' });
    for (const sx of [x + 3.20, x + 6.80]) tambahKolisi3D(sx, 0.08, z - 0.50, 0.45, 3.40, 0.45, { kategori: 'objek' });
    tambahKolisi3D(x + 5.00, 1.35, z - 0.50, 2.20, 1.80, 4.30, { kategori: 'objek' });
  },
  buat(g, b, { THREE, modeEtalase, kotak, kotakKaca, silinder, roda, mobil, tulisan, daftarPintu, daftarAktor }) {
    const h = 5.20;
    const merah = b.c || 0xc0392b;
    const biruLift = 0x2f6fb3;
    const dinding = 0xe2e8f0;
    const lantai = 0x64748b;
    const besi = 0x1e293b;
    const kaca = 0x9bd3e6;

    // Lantai epoksi + penanda garis kuning area bay servis & lift
    kotak(g, 20.4, 0.12, 12.4, lantai, 0, 0.06, 0);
    kotak(g, 15.6, 0.02, 0.16, 0xfacc15, 2.0, 0.125, 5.4);
    kotak(g, 3.8, 0.02, 11.2, 0xf1f5f9, -7.9, 0.125, 0); // keramik ruang tunggu

    // Dinding luar belakang, kiri, kanan
    kotak(g, 20.0, h, 0.28, dinding, 0, h / 2, -5.86);
    kotak(g, 20.0, 1.15, 0.30, merah, 0, 0.575, -5.86);
    kotak(g, 0.28, h, 11.4, dinding, -9.86, h / 2, 0);
    kotak(g, 0.28, h, 11.4, dinding, 9.86, h / 2, 0);
    kotakKaca(g, 0.08, 1.90, 3.60, kaca, 0.32, -9.86, 2.50, 1.0);

    // Sekat berkaca Ruang Kantor Bengkel + Pintu Kaca Fungsional
    kotak(g, 0.28, h, 3.80, dinding, -6.00, h / 2, -3.70);
    kotak(g, 0.28, 1.25, 5.40, dinding, -6.00, 0.625, 2.80);
    kotak(g, 0.28, 1.45, 5.40, dinding, -6.00, h - 0.725, 2.80);
    kotakKaca(g, 0.10, 2.50, 5.10, kaca, 0.30, -6.00, 2.50, 2.80);
    kotak(g, 0.28, h - 2.55, 1.60, dinding, -6.00, 2.55 + (h - 2.55) / 2, -0.80);

    const engKantor = new THREE.Group();
    engKantor.position.set(-6.00, 0, -1.60);
    kotakKaca(engKantor, 0.08, 2.40, 1.48, kaca, 0.42, 0, 1.22, 0.80);
    kotak(engKantor, 0.10, 2.48, 0.08, besi, 0, 1.24, 0.04);
    kotak(engKantor, 0.10, 2.48, 0.08, besi, 0, 1.24, 1.56);
    g.add(engKantor);
    daftarPintu({
      nama: 'Pintu Kantor Bengkel Mobil',
      jenisGerak: 'putar',
      xDunia: b.x - 6.00,
      zDunia: b.z - 0.80,
      lebar: 1.60,
      tinggi: 2.55,
      tebal: 0.45,
      daunKiri: engKantor,
      daunKanan: null
    });

    // Atap baja + kanopi + papan nama BENGKEL MOBIL
    kotak(g, 20.6, 0.48, 12.6, merah, 0, h + 0.14, 0);
    tulisan(g, b.papan || 'BENGKEL MOBIL', 13.0, '#991b1b', 0, h + 0.90, 6.20);

    // Ruang Kantor/Tunggu: meja resepsionis, sofa tunggu, rak ban & velg pajangan
    kotak(g, 2.10, 1.00, 0.84, dinding, -8.00, 0.62, -4.20);
    kotak(g, 0.56, 0.40, 0.08, besi, -8.30, 1.32, -4.20);
    kotak(g, 0.84, 0.46, 2.45, 0x334155, -8.60, 0.35, 1.80);
    for (let v = 0; v < 3; v++) roda(g, 0.34, -8.60, 1.20, 1.1 + v * 0.70, false);

    // Peralatan Bengkel Belakang: Tool chest merah beroda, meja perkakas, & 2 drum oli
    kotak(g, 3.60, 0.96, 0.84, merah, -1.60, 0.60, -4.80);
    kotak(g, 3.68, 0.08, 0.88, 0xd4d8de, -1.60, 1.10, -4.80);
    for (const dx of [0.8, 1.6]) silinder(g, 0.32, 0.96, dx < 1.2 ? biruLift : merah, dx, 0.60, -4.80, 10);
    if (typeof buatProperti === 'function') {
      buatProperti('tabungApar', THREE, g, { x: -5.45, y: 0.12, z: 4.80, tanpaLOD: modeEtalase });
      buatProperti('kompresorAngin', THREE, g, { x: 8.60, y: 0.12, z: -4.60, warna: biruLift, tanpaLOD: modeEtalase });
      if (typeof DAFTAR_PROPERTI !== 'undefined') {
        if (DAFTAR_PROPERTI.papanAntrianServis) {
          buatProperti('papanAntrianServis', THREE, g, { x: -6.45, y: 0.12, z: 4.65, judul: 'ANTRIAN MOBIL', tanpaLOD: modeEtalase });
        }
        if (DAFTAR_PROPERTI.dongkrakMobil) {
          buatProperti('dongkrakMobil', THREE, g, { x: -1.85, y: 0.12, z: -2.40, tanpaLOD: modeEtalase });
        }
        if (DAFTAR_PROPERTI.corongOli) {
          buatProperti('corongOli', THREE, g, { x: 0.80, y: 1.08, z: -4.80, tanpaLOD: modeEtalase });
        }
        if (DAFTAR_PROPERTI.kerucutParkir) {
          buatProperti('kerucutParkir', THREE, g, { x: -5.2, y: 0.12, z: 5.55, tanpaLOD: modeEtalase });
          buatProperti('kerucutParkir', THREE, g, { x: 9.2, y: 0.12, z: 5.55, tanpaLOD: modeEtalase });
        }
      }
    }
    kotakKaca(g, 4.2, 0.07, 0.32, 0xfef9c3, 0.9, 1.8, h - 0.18, 0);

    // Bay Kiri: mobil servis; Bay Kanan: 2-Post Hydraulic Car Lift dinamis mengangkat mobil
    const mobilKiri = mobil(g, -3.50, 0.12, -0.50, 0xe8a91f);
    const lenganLift = [];
    for (const sx of [3.20, 6.80]) {
      kotak(g, 0.36, 3.40, 0.36, biruLift, sx, 1.80, -0.50);
      const lg = kotak(g, 1.40, 0.16, 0.24, besi, sx + (sx < 5 ? 0.6 : -0.6), 1.34, -0.50); // lengan penopang lift dinamis
      lenganLift.push(lg);
    }
    kotak(g, 3.60, 0.14, 0.24, biruLift, 5.00, 3.45, -0.50); // palang atas lift
    const mobilLift = mobil(g, 5.00, 1.42, -0.50, 0x9aa3ad);

    // Spawn Resepsionis Bengkel (ruang kantor berkaca) + 2 Montir Mobil aktif
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      let akResep = null;
      const dtRes = DAFTAR_TOKOH.find(tk => tk.nama === 'Resepsionis Bengkel');
      if (dtRes) {
        akResep = buatKarakter(THREE, { ...dtRes, lambai: false });
        const skR = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtRes.tinggi || 0.96) : 0.70;
        akResep.scale.setScalar(skR);
        akResep.position.set(-8.00, 0.14, -5.05);
        akResep.rotation.y = 0; // menghadap pelanggan di depan meja resepsionis
        akResep.userData.nama = 'Resepsionis Bengkel Mobil';
        akResep.userData.namaTokoh = dtRes.nama;
        g.add(akResep);
        daftarAktor(akResep);
      }

      const daftarMontir = [];
      const dt = DAFTAR_TOKOH.find(tk => tk.nama === 'Montir Mobil');
      if (dt) {
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
        const posM = [
          { nama: 'Montir Mobil', lx: -3.50, lz: -3.10, ry: 0 },
          { nama: 'Montir Mobil 2 (Lift)', lx: 4.80, lz: -0.60, ry: Math.PI * 0.25 }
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
      if (typeof daftarkanBengkelMobil === 'function') {
        daftarkanBengkelMobil({
          THREE, grup: g, x: b.x, y: 0, z: b.z,
          resepsionis: akResep,
          montir: daftarMontir,
          mobilKiri,
          mobilLift,
          lenganLift
        });
      }
    }
  }
});
