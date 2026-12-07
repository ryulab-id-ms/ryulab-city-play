// Bangunan Rumah Sakit realistis berukuran luas (30m x 16m, tinggi 7.6m) dengan 3 ruangan interior lengkap:
// 1. Lobi Utama & Meja Resepsionis (dengan Resepsionis & kursi tunggu),
// 2. Kamar Pemeriksaan & Perawatan Pasien (Ranjang Pasien, Monitor EKG & Tiang Infus, Lemari Medis, Dokter, & Perawat),
// 3. Ruangan Khusus Tim Medis bekerja & menunggu (Meja Kerja + Komputer, Lemari Medis, Kursi Tunggu, 3 Tim Medis, Tandu Medis),
// 4. Halaman Depan dengan Mobil Ambulan besar & Kursi Standby luar tempat Supir Ambulan berjaga.

tambahBangunan({
  nama: 'Rumah sakit',
  tinggiPapan: 19,
  jenis: 'rumahSakit',
  rencana({ tambahRuangan, rintangan, tambahKolisi3D }) {
    const x = 150, z = -102;
    const w = 30, d = 16, tinggi = 7.6, lp = 4.8, tp = 4.8;
    const meta = { punya3D: true };

    tambahRuangan('rumahSakit', x, z, w, d, {
      namaRuangan: 'Rumah sakit',
      tebalDinding: 0.4,
      lebarPintu: lp,
      tinggiDinding: tinggi,
      tinggiPintu: tp
    });

    // Sekat pemisah Kamar Periksa (x = 144.6) & Ruang Tim Medis (x = 155.4) dengan pintu akses lebar 4.8m
    for (const sx of [-5.4, 5.4]) {
      rintangan.push([x + sx, z - 4.18, 0.35, 6.72, meta]);
      tambahKolisi3D(x + sx, 0.1, z - 4.18, 0.35, tinggi - 0.1, 6.72, { kategori: 'bangunan' });
      rintangan.push([x + sx, z + 5.78, 0.35, 3.52, meta]);
      tambahKolisi3D(x + sx, 0.1, z + 5.78, 0.35, tinggi - 0.1, 3.52, { kategori: 'bangunan' });
      tambahKolisi3D(x + sx, tp, z + 1.6, 0.35, tinggi - tp, 4.8, { kategori: 'bangunan' });
    }

    // Kanopi pintu masuk depan & kolom kanopi
    tambahKolisi3D(x, 4.85, z + d / 2 + 1.9, 10.6, 0.35, 3.8, { kategori: 'bangunan' });

    // Objek interior ruangan & halaman luar (bebas tumpang-tindih 2D maupun 3D)
    const objekRS = [
      // Lobi & Resepsionis
      [x + 0.0, z - 3.6, 3.50, 0.90, 1.45],   // meja resepsionis
      [x - 3.2, z - 3.2, 0.84, 2.04, 1.05],   // blankar standby lobi
      [x + 3.6, z + 5.4, 2.30, 0.60, 0.95],   // kursi tunggu lobi (jauh dari pintu)
      // Kamar Pemeriksaan & Perawatan Pasien (kiri, sisi kanan ranjang lega untuk blankar)
      [x - 11.0, z - 2.8, 1.04, 2.10, 0.72],  // ranjang pasien (kasur y = 0.68)
      [x - 11.0, z - 4.6, 0.65, 0.65, 1.95],  // monitor EKG & tiang infus
      [x - 12.6, z - 6.8, 1.38, 0.56, 2.05],  // lemari medis kamar periksa
      // Ruang Khusus Tim Medis (kanan)
      [x + 11.2, z - 6.4, 1.65, 0.85, 1.25],  // meja kerja & komputer tim medis
      [x + 7.8, z - 6.8, 1.38, 0.56, 2.05],   // lemari medis ruang tim medis
      [x + 13.14, z + 1.0, 0.52, 2.20, 0.47], // jok kursi tunggu ruang tim medis
      [x + 13.49, z + 1.0, 0.14, 2.20, 1.05], // sandaran kursi tunggu ruang tim medis
      // Halaman luar: kursi standby supir ambulan & mobil ambulan besar
      [x - 5.8, z + 12.0, 0.68, 0.56, 0.50],  // jok kursi standby supir ambulan
      [x - 5.8, z + 11.66, 0.64, 0.12, 0.96], // sandaran kursi standby supir
      [139, -82, 5.95, 2.46, 2.86],           // Mobil Ambulan (diputar 90 deg)
      // Sayap Ruang Jenazah / Kamar Mayat (timur RS: x=165.30..173.70, z=-108.0..-96.0, bebas overlap RINTANGAN!)
      [169.5, -107.86, 8.40, 0.28, 4.6],      // dinding belakang Ruang Jenazah
      [165.44, -102.0, 0.28, 11.40, 4.6],     // dinding barat Ruang Jenazah
      [173.56, -102.0, 0.28, 11.40, 4.6],     // dinding timur Ruang Jenazah
      [166.80, -96.14, 3.00, 0.28, 4.6],      // dinding depan kiri (celah pintu 168.3..170.7)
      [172.20, -96.14, 3.00, 0.28, 4.6],      // dinding depan kanan
      [169.5, -106.20, 3.10, 2.10, 2.25],     // lemariPendinginJenazah 6 pintu
      [169.5, -102.0, 1.04, 2.24, 1.00]       // mejaJenazah stainless steel
    ];
    for (const [ox, oz, ow, od, oh] of objekRS) {
      rintangan.push([ox, oz, ow, od, meta]);
      tambahKolisi3D(ox, 0.1, oz, ow, oh, od);
    }
    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Ruang Jenazah RS', x: 169.5, z: -102.0, w: 8.4, d: 12.0, tinggiPlafon: 4.5, tebalDinding: 0.28 });
    }
    tambahKolisi3D(169.5, 0.0, -102.0, 8.6, 0.12, 12.2, { kategori: 'lantai' });
    tambahKolisi3D(169.5, 4.55, -102.0, 8.8, 0.35, 12.4, { kategori: 'bangunan' });
    tambahKolisi3D(169.5, 2.75, -96.14, 2.40, 1.85, 0.28, { kategori: 'bangunan' });

    // Daftarkan kursi standby luar RS agar juga interaktif
    if (typeof tambahTempatDuduk === 'function') {
      tambahTempatDuduk({
        id: 'rs_kursi_standby',
        nama: 'Kursi Standby Supir Ambulan',
        pose: 'duduk_tunggu',
        khususSupir: true,
        x: x - 5.8,
        y: 0.34,
        yDasar: 0.1,
        z: z + 12.05,
        rotY: 0,
        radius: 2.6,
        kursi: [{
          x: x - 5.8, y: 0.34, z: z + 12.05, rotY: 0,
          asal: { x: x - 5.8, y: 0.1, z: z + 13.2, rotY: 0 }
        }]
      });
    }
  },
  buat(g, b, { THREE, modeEtalase, kotak, kotakKaca, tabung, silinder, jendela, tulisan, warna, daftarPintu, daftarAktor, grupDunia }) {
    const t = b.tebalDinding || 0.4;
    const lp = b.lebarPintu || 4.8;
    const tp = b.tinggiPintu || 4.8;
    const tinggi = b.tinggiDinding || 7.6;
    const segDepan = (b.w - lp) / 2;
    const toskaRS = 0x0f766e;
    const toskaMuda = 0x3aa39a;
    const dindingLuar = 0xf1f5f9;
    const dindingDalam = 0xf8fafc;
    const trimLis = 0x0d9488;

    // 1. Lantai keramik medis bersih (ubin porselen putih & garis zona toska lembut)
    kotak(g, b.w - 0.2, 0.1, b.d - 0.2, 0xdbe7e5, 0, 0.05, 0);
    kotak(g, b.w - 0.4, 0.015, b.d - 0.4, 0xf1f5f9, 0, 0.105, 0);
    kotak(g, 9.4, 0.018, 14.8, 0xe0f2fe, -10.0, 0.11, 0);   // zona Kamar Periksa
    kotak(g, 9.4, 0.018, 14.8, 0xecfdf5, 10.0, 0.11, 0);    // zona Ruang Tim Medis
    kotak(g, lp - 0.4, 0.024, 1.4, toskaRS, 0, 0.115, b.d / 2 - 1.1); // keset IGD pintu masuk

    // 2. Dinding luar belakang, kiri, & kanan + panel lis medis toska bagian bawah
    kotak(g, b.w, tinggi, t, dindingLuar, 0, tinggi / 2, -b.d / 2 + t / 2);
    kotak(g, b.w - 0.6, tinggi - 0.5, 0.05, dindingDalam, 0, tinggi / 2, -b.d / 2 + t + 0.02);
    kotak(g, b.w - 0.6, 1.1, 0.07, trimLis, 0, 0.62, -b.d / 2 + t + 0.04);

    for (const s of [-1, 1]) {
      const xd = s * (b.w / 2 - t / 2);
      kotak(g, t, tinggi, b.d, dindingLuar, xd, tinggi / 2, 0);
      kotak(g, 0.05, tinggi - 0.5, b.d - 0.6, dindingDalam, xd - s * (t * 0.5 + 0.02), tinggi / 2, 0);
      kotak(g, 0.07, 1.1, b.d - 0.6, trimLis, xd - s * (t * 0.5 + 0.04), 0.62, 0);
    }

    // 3. Fasad depan berkaca lebar lantai dasar, lantai 2 berjendela, papan RUMAH SAKIT & palang merah
    for (const s of [-1, 1]) {
      const xc = s * (lp / 2 + segDepan / 2);
      const zd = b.d / 2 - t / 2;
      kotak(g, segDepan, 1.15, t, dindingLuar, xc, 0.58, zd);
      kotak(g, segDepan, tinggi - tp, t, dindingLuar, xc, (tinggi + tp) / 2, zd);
      kotak(g, 1.2, tinggi, t, dindingLuar, s * (b.w / 2 - 0.6), tinggi / 2, zd);
      kotak(g, 0.6, tinggi, t, dindingLuar, s * (lp / 2 + 0.3), tinggi / 2, zd);
      const lebarJen = segDepan - 1.9;
      const xJen = s * (lp / 2 + 0.6 + lebarJen / 2);
      kotakKaca(g, lebarJen, tp - 1.2, 0.12, warna.kaca, 0.34, xJen, (tp + 1.2) / 2, zd);
      kotak(g, lebarJen + 0.1, 0.12, t + 0.05, toskaRS, xJen, 1.15, zd);
      kotak(g, lebarJen + 0.1, 0.12, t + 0.05, toskaRS, xJen, tp, zd);

      // Tanda Palang Merah besar pada dinding fasad kiri & kanan
      kotak(g, 1.8, 0.56, 0.14, warna.merah, s * 11.4, 3.0, b.d / 2 + 0.08);
      kotak(g, 0.56, 1.8, 0.14, warna.merah, s * 11.4, 3.0, b.d / 2 + 0.08);
      // Jendela lantai atas estetis
      for (const jx of [s * 5.2, s * 9.8, s * 13.0]) {
        kotak(g, 1.8, 1.3, 0.14, warna.kaca, jx, 6.2, b.d / 2 + 0.06);
      }
    }

    const zPintu = b.d / 2 - t / 2;
    const tinggiAmbang = tinggi - tp;
    kotak(g, lp + 0.2, tinggiAmbang, t, dindingLuar, 0, tp + tinggiAmbang / 2, zPintu);
    kotak(g, lp + 0.3, 0.18, t + 0.10, toskaRS, 0, tp, zPintu);
    const lampuSensor = kotak(g, 0.42, 0.12, 0.20, 0x38c96b, 0, tp + 0.20, zPintu + 0.14);

    // Pintu geser kaca otomatis Rumah Sakit
    const buatDaun = () => {
      const daun = new THREE.Group();
      const ld = lp / 2;
      const td = tp - 0.1;
      kotakKaca(daun, ld - 0.20, td - 0.2, 0.08, warna.kaca, 0.42, 0, td / 2 + 0.08, 0);
      kotak(daun, ld, 0.14, 0.13, toskaRS, 0, 0.12, 0);
      kotak(daun, ld, 0.14, 0.13, toskaRS, 0, td, 0);
      for (const s of [-1, 1]) kotak(daun, 0.11, td, 0.13, toskaRS, s * (ld / 2 - 0.06), td / 2 + 0.05, 0);
      kotak(daun, 0.07, 0.72, 0.16, 0xd8dee4, 0, 1.62, 0.07);
      g.add(daun);
      return daun;
    };
    const daunKiri = buatDaun();
    const daunKanan = buatDaun();
    daunKiri.position.set(-lp / 4, 0, zPintu);
    daunKanan.position.set(lp / 4, 0, zPintu);
    daftarPintu({
      nama: 'Pintu Rumah Sakit',
      jenisGerak: 'geser',
      xDunia: b.x,
      zDunia: b.z + zPintu,
      lebar: lp,
      tinggi: tp,
      tebal: 0.6,
      daunKiri,
      daunKanan,
      geserMax: 2.15,
      lampu: lampuSensor
    });

    // 4. Atap bertingkat, kanopi IGD depan, & papan RUMAH SAKIT
    kotak(g, b.w + 0.4, 0.95, b.d + 0.4, toskaMuda, 0, tinggi + 0.40, 0);
    kotak(g, 10.6, 0.30, 3.8, toskaMuda, 0, 4.95, b.d / 2 + 1.9);
    for (const px of [-4.7, 4.7]) silinder(g, 0.18, 4.85, warna.putih, px, 2.42, b.d / 2 + 3.5);
    tulisan(g, 'RUMAH SAKIT', 13, '#0f766e', 0, tinggi + 0.44, b.d / 2 + 0.24);

    // 5. Sekat partisi interior pemisah Lobi Resepsionis, Kamar Periksa, & Ruang Tim Medis
    for (const [sx, labelRuang] of [[-5.4, 'KAMAR PERIKSA'], [5.4, 'RUANG TIM MEDIS']]) {
      kotak(g, 0.32, tinggi - 0.2, 6.8, dindingDalam, sx, tinggi / 2, -4.2);
      kotak(g, 0.34, 1.05, 6.82, trimLis, sx, 0.60, -4.2);
      kotak(g, 0.32, tinggi - 0.2, 3.6, dindingDalam, sx, tinggi / 2, 5.8);
      kotak(g, 0.34, 1.05, 3.62, trimLis, sx, 0.60, 5.8);
      kotak(g, 0.32, tinggi - tp, 4.8, dindingDalam, sx, (tinggi + tp) / 2, 1.6);
      kotak(g, 0.36, 0.18, 4.84, toskaRS, sx, tp, 1.6);
      const pn = tulisan(g, labelRuang, 3.2, '#0f766e', sx + (sx < 0 ? 0.22 : -0.22), tp + 0.45, 1.6);
      if (pn && pn.rotation) pn.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    }

    // Halaman parkir khusus Mobil Ambulan Rumah Sakit (posisi dunia 139, -82 => lokal -11, +20)
    kotak(g, 7.6, 0.06, 4.4, 0x334155, -11, 0.03, 20);
    kotak(g, 7.2, 0.07, 0.14, 0xfacc15, -11, 0.04, 17.9);
    kotak(g, 7.2, 0.07, 0.14, 0xfacc15, -11, 0.04, 22.1);

    // 6. Penempatan seluruh properti interior & halaman luar Rumah Sakit
    const panelLampuRS = [];
    const entitasDunia = [];
    let ambulan = null;
    let tandu = null;
    let blankar = null;
    let supir = null;
    let perawat = null;
    let dokter = null;
    let resepsionis = null;
    let ranjang = null;
    const timMedis = [];

    if (typeof buatProperti === 'function') {
      // Lobi & Resepsionis (termasuk blankar roda untuk menjemput pasien dari tandu)
      buatProperti('mejaResepsionis', THREE, g, { x: 0.0, y: 0.1, z: -3.6 });
      blankar = buatProperti('blankar', THREE, g, { x: -3.2, y: 0.1, z: -3.2, tanpaLOD: true });
      entitasDunia.push(blankar);
      buatProperti('kursiTunggu', THREE, g, { x: 3.6, y: 0.1, z: 5.4, putarY: Math.PI });
      buatProperti('potTanaman', THREE, g, { x: -4.1, y: 0.1, z: 6.4 });
      buatProperti('potTanaman', THREE, g, { x: 4.1, y: 0.1, z: 6.4 });

      // Kamar Pemeriksaan & Perawatan Pasien (sayap kiri, sisi kanan ranjang terbuka untuk blankar)
      ranjang = buatProperti('ranjangPasien', THREE, g, { x: -11.0, y: 0.1, z: -2.8 });
      buatProperti('monitorMedis', THREE, g, { x: -11.0, y: 0.1, z: -4.6, putarY: -0.20 });
      buatProperti('lemariMedis', THREE, g, { x: -12.6, y: 0.1, z: -6.8 });

      // Ruang Khusus Tim Medis (sayap kanan: meja kerja komputer, lemari, kursi tunggu/istirahat)
      buatProperti('mejaKasir', THREE, g, { x: 11.2, y: 0.1, z: -6.4 });
      buatProperti('komputer', THREE, g, { x: 11.2, y: 0.85, z: -6.4, putarY: Math.PI });
      buatProperti('lemariMedis', THREE, g, { x: 7.8, y: 0.1, z: -6.8 });
      buatProperti('kursiTunggu', THREE, g, { x: 13.2, y: 0.1, z: 1.0, putarY: -Math.PI / 2 });

      // Lampu ruangan gantung untuk ketiga ruangan interior
      for (const lx of [-10.0, 0.0, 10.0]) {
        for (const lz of [-2.8, 3.2]) {
          const lm = buatProperti('lampuRuangan', THREE, g, { x: lx, y: 6.2, z: lz, tinggiTangkai: 1.2 });
          if (lm && lm.userData && lm.userData.lampuMaterial) panelLampuRS.push(lm.userData.lampuMaterial);
        }
      }

      // Halaman Luar & Peralatan Gawat Darurat
      buatProperti('kursiStandby', THREE, g, { x: -5.8, y: 0.1, z: 12.0 });
      ambulan = buatProperti('mobilAmbulan', THREE, g, { x: -11, y: 0.1, z: 20, putarY: Math.PI / 2, tanpaLOD: true });
      tandu = buatProperti('tanduMedis', THREE, g, { x: 4.2, y: 0.1, z: -1.6, putarY: 0, tanpaLOD: true });
      entitasDunia.push(tandu);
    }

    if (!modeEtalase && typeof daftarkanLampuOtonom === 'function') {
      daftarkanLampuOtonom({
        tipe: 'interior',
        grup: g,
        posisiLokal: [{ x: -10, y: 5.8, z: 0 }, { x: 0, y: 5.8, z: 0 }, { x: 10, y: 5.8, z: 0 }],
        panelMaterial: panelLampuRS,
        berkas: [],
        pendar: [],
        warnaNyala: 0xf8fafc,
        warnaSore: 0xe2e8f0,
        warnaMati: 0x64748b,
        warnaCahaya: 0xf8fafc,
        jarak: 24,
        intensitasMalam: 0.95,
        intensitasSore: 0.50
      });
    }

    // 7. Aktor Rumah Sakit: Resepsionis, Dokter (+ stetoskop), Perawat/Suster (+ infus), 3 Tim Medis, & Supir Ambulan
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const skDef = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(0.98) : 0.72;
      const buatPeran = (namaTokoh, lx, ly, lz, rotY = 0, entitasGlobal = false) => {
        const dt = DAFTAR_TOKOH.find(tk => tk.nama === namaTokoh) || { nama: namaTokoh, rambut: 'pendek', ransel: false };
        const kar = buatKarakter(THREE, { ...dt, lambai: false });
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 0.98) : skDef;
        kar.scale.setScalar(sk);
        kar.position.set(lx, ly, lz);
        kar.rotation.y = rotY;
        kar.userData.peranMedis = true;
        g.add(kar);
        daftarAktor(kar);
        if (entitasGlobal) entitasDunia.push(kar);
        return kar;
      };

      resepsionis = buatPeran('Resepsionis', 0.0, 0.1, -4.6, 0, true);
      dokter = buatPeran('Dokter', -12.2, 0.1, -2.8, Math.PI / 2, true);
      perawat = buatPeran('Perawat', -9.8, 0.1, -3.9, -0.45, true);
      supir = buatPeran('Supir Ambulan', -5.8, 0.34, 12.05, 0, true);
      if (typeof aturPenghuniTempatDuduk === 'function') aturPenghuniTempatDuduk('rs_kursi_standby', supir, 0);
      timMedis.push(buatPeran('Tim Medis', 13.06, 0.34, 0.3, -Math.PI / 2, true));
      timMedis.push(buatPeran('Tim Medis', 13.06, 0.34, 1.0, -Math.PI / 2, true));
      timMedis.push(buatPeran('Tim Medis', 11.2, 0.1, -5.2, Math.PI, true));

      // Pasang alat periksa di tangan Dokter (stetoskop) & Suster/Perawat (set infus)
      if (typeof buatProperti === 'function') {
        const sikuDokter = dokter.userData && dokter.userData.sendi && dokter.userData.sendi.lenganKanan && dokter.userData.sendi.lenganKanan.siku;
        if (sikuDokter) {
          const stetoTangan = buatProperti('alatPeriksa', THREE, sikuDokter, { x: 0.02, y: -0.35, z: 0.06, mode: 'stetoskop', tanpaLOD: true });
          stetoTangan.visible = false;
          dokter.userData.alatStetoskop = stetoTangan;
        }
        const sikuSuster = perawat.userData && perawat.userData.sendi && perawat.userData.sendi.lenganKanan && perawat.userData.sendi.lenganKanan.siku;
        if (sikuSuster) {
          const infusTangan = buatProperti('alatPeriksa', THREE, sikuSuster, { x: 0.02, y: -0.35, z: 0.06, mode: 'infus', tanpaLOD: true });
          infusTangan.visible = false;
          perawat.userData.alatInfus = infusTangan;
        }
      }
    }

    // 8. Sayap Ruang Jenazah / Kamar Mayat (lokal dx = +19.5, dz = 0 -> dunia 169.5, -102.0) + Mobil Jenazah khusus
    const jx = 19.5, jh = 4.6;
    kotak(g, 8.6, 0.12, 12.2, 0xcbd5e1, jx, 0.06, 0);
    kotak(g, 8.2, 0.02, 11.6, 0xe2e8f0, jx, 0.125, 0);
    kotak(g, 8.4, jh, 0.28, 0xe2e8f0, jx, jh / 2, -5.86);
    kotak(g, 0.28, jh, 11.4, 0xe2e8f0, jx - 4.06, jh / 2, 0);
    kotak(g, 0.28, jh, 11.4, 0xe2e8f0, jx + 4.06, jh / 2, 0);
    kotak(g, 3.00, jh, 0.28, 0xe2e8f0, jx - 2.70, jh / 2, 5.86);
    kotak(g, 3.00, jh, 0.28, 0xe2e8f0, jx + 2.70, jh / 2, 5.86);
    kotak(g, 2.40, jh - 2.75, 0.28, 0xe2e8f0, jx, 2.75 + (jh - 2.75) / 2, 5.86);
    kotak(g, 8.8, 0.36, 12.4, 0x334155, jx, jh + 0.16, 0);
    kotak(g, 8.84, 0.18, 12.44, 0x15803d, jx, jh - 0.02, 0);
    kotakKaca(g, 2.6, 0.08, 0.28, 0xe0f2fe, 0.92, jx, jh - 0.16, 0);
    tulisan(g, 'RUANG JENAZAH', 5.6, '#14532d', jx, jh + 0.72, 6.26);

    const wrapPintuJen = new THREE.Group();
    wrapPintuJen.position.set(jx, 0, 5.86);
    g.add(wrapPintuJen);
    const buatDaunJen = (px) => {
      const dj = new THREE.Group();
      kotakKaca(dj, 1.12, 2.62, 0.07, 0x94a3b8, 0.50, 0, 1.34, 0);
      kotak(dj, 1.18, 0.12, 0.10, 0x14532d, 0, 0.08, 0);
      kotak(dj, 1.18, 0.12, 0.10, 0x14532d, 0, 2.66, 0);
      dj.position.set(px, 0, 0);
      wrapPintuJen.add(dj);
      return dj;
    };
    daftarPintu({
      nama: 'Pintu Ruang Jenazah RS',
      jenisGerak: 'geser',
      xDunia: (b ? b.x : 150) + jx,
      zDunia: (b ? b.z : -102) + 5.86,
      lebar: 2.40,
      tinggi: 2.75,
      tebal: 0.45,
      daunKiri: buatDaunJen(-0.60),
      daunKanan: buatDaunJen(0.60),
      geserMax: 1.05
    });

    let mobilJenazahRef = null;
    let supirJenazahRef = null;
    if (typeof buatProperti === 'function' && typeof DAFTAR_PROPERTI !== 'undefined') {
      if (DAFTAR_PROPERTI.lemariPendinginJenazah) {
        buatProperti('lemariPendinginJenazah', THREE, g, { x: jx, y: 0.12, z: -4.20, tanpaLOD: modeEtalase });
      }
      if (DAFTAR_PROPERTI.mejaJenazah) {
        buatProperti('mejaJenazah', THREE, g, { x: jx, y: 0.12, z: 0, denganPenutup: false, tanpaLOD: modeEtalase });
      }
      if (DAFTAR_PROPERTI.mobilJenazah) {
        mobilJenazahRef = buatProperti('mobilJenazah', THREE, g, { x: jx, y: 0.12, z: 16.5, putarY: 0, tanpaLOD: true });
        if (mobilJenazahRef && mobilJenazahRef.userData) {
          delete mobilJenazahRef.userData.jarakLOD;
          mobilJenazahRef.userData.nama = 'Mobil Jenazah RS';
        }
        if (!modeEtalase && mobilJenazahRef) entitasDunia.push(mobilJenazahRef);
      }
    }
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const dtSj = DAFTAR_TOKOH.find(tk => tk.nama === 'Supir Mobil Jenazah');
      if (dtSj) {
        supirJenazahRef = buatKarakter(THREE, { ...dtSj, lambai: false });
        const skSj = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtSj.tinggi || 1.01) : 0.72;
        supirJenazahRef.scale.setScalar(skSj);
        supirJenazahRef.position.set(jx - 2.1, 0.14, 17.0);
        supirJenazahRef.userData.nama = 'Supir Mobil Jenazah';
        supirJenazahRef.userData.namaTokoh = 'Supir Mobil Jenazah';
        g.add(supirJenazahRef);
        daftarAktor(supirJenazahRef);
        entitasDunia.push(supirJenazahRef);
      }
      if (typeof daftarkanFasilitasPemakamanRS === 'function') {
        const wx0 = b ? b.x : 150, wz0 = b ? b.z : -102;
        daftarkanFasilitasPemakamanRS({
          THREE,
          grupDunia: grupDunia || g,
          mobilJenazah: mobilJenazahRef,
          supirJenazah: supirJenazahRef,
          posParkir: { x: wx0 + jx, y: 0.12, z: wz0 + 16.5, rot: 0 }
        });
      }
    }

    g.userData.entitasDunia = entitasDunia;
    if (!modeEtalase && typeof daftarkanUnitMedis === 'function') {
      const wx = b ? b.x : 150, wz = b ? b.z : -102;
      daftarkanUnitMedis({
        id: 'unit_medis_rs',
        ambulan,
        supir,
        dokter,
        perawat,
        resepsionis,
        timMedis,
        tandu,
        blankar,
        ranjang,
        posRumahSakit: { x: 139, y: 0.1, z: -82, rotY: Math.PI / 2 },
        posKursiStandbySupir: { x: wx - 5.8, y: 0.34, z: wz + 12.05, rotY: 0 },
        posResepsionis: { x: wx, y: 0.1, z: wz - 4.6, rotY: 0 },
        posDokterAwal: { x: wx - 12.2, y: 0.1, z: wz - 2.8, rotY: Math.PI / 2 },
        posPerawatAwal: { x: wx - 9.8, y: 0.1, z: wz - 3.9, rotY: -0.45 },
        posTanduAwal: { x: wx + 4.2, y: 0.1, z: wz - 1.6, rotY: 0 },
        posBlankarAwal: { x: wx - 3.2, y: 0.1, z: wz - 3.2, rotY: 0 },
        posRanjangRS: { x: wx - 11.0, y: 0.1, z: wz - 2.8, rotY: 0 },
        posRuangTimMedis: [
          { x: wx + 13.06, y: 0.34, z: wz + 0.3, rotY: -Math.PI / 2, duduk: true },
          { x: wx + 13.06, y: 0.34, z: wz + 1.0, rotY: -Math.PI / 2, duduk: true },
          { x: wx + 11.2, y: 0.1, z: wz - 5.2, rotY: Math.PI, duduk: false }
        ]
      });
    }
  }
});
