// Barbershop realistis berukuran luas (18m x 12m, tinggi 6.8m) dengan ruangan interior lengkap:
// pintu geser kaca otomatis, 2 tiang Barber Pole berputar, 2 stasiun cermin + kursi cukur hidrolik,
// meja rias + alat cukur listrik, tumpukan rambut di lantai, area tunggu + majalah + terminal colokan 4 lubang berkabel,
// lampu gantung ruangan otonom, poster model rambut (Botak), hiasan dinding, NPC Tukang Cukur, serta area parkir mobil & motor.

tambahBangunan({
  nama: 'Barbershop',
  tinggiPapan: 15,
  jenis: 'barbershop',
  rencana({ tambahRuangan, rintangan, tambahKolisi3D }) {
    const x = 84, z = -35;
    const w = 18, d = 12, tinggi = 6.8, lp = 4.2, tp = 4.6;
    const meta = { punya3D: true };

    tambahRuangan('barbershop', x, z, w, d, {
      namaRuangan: 'Barbershop',
      tebalDinding: 0.4,
      lebarPintu: lp,
      tinggiDinding: tinggi,
      tinggiPintu: tp
    });

    // Kanopi kaca & papan nama di atas pintu masuk
    tambahKolisi3D(x, 4.95, z + d / 2 + 0.9, 6.2, 0.35, 1.8, { kategori: 'bangunan' });

    // Objek interior ruangan: meja rias kiri, kolisi bertingkat 2 kursi cukur (dudukan & sandaran belakang terpisah),
    // meja pajangan belakang, wadah bank rambut, sapu & pengki, kursi tunggu 3 dudukan (dudukan, sandaran, & ujung lengan terpisah), meja majalah
    const objekInterior = [
      [x - 8.05, z - 0.5, 0.82, 6.4, 1.05],   // meja rias & cermin sisi kiri
      [x - 6.24, z - 2.4, 0.54, 0.54, 0.58],  // dasar & jok kursi cukur utama (karakter duduk di atas y=0.69)
      [x - 5.88, z - 2.4, 0.14, 0.54, 1.24],  // sandaran belakang kursi cukur utama
      [x - 6.24, z + 1.4, 0.54, 0.54, 0.58],  // dasar & jok kursi cukur 2
      [x - 5.88, z + 1.4, 0.14, 0.54, 1.24],  // sandaran belakang kursi cukur 2
      [x + 0.0, z - 5.05, 4.6, 0.80, 1.05],   // meja pajangan handuk & perlengkapan belakang
      [x - 3.4, z - 4.95, 0.58, 0.58, 1.22],  // wadah Bank Rambut sisi kiri belakang
      [x + 7.34, z - 0.8, 0.52, 2.20, 0.47],  // jok bantalan kursi tunggu (karakter duduk di atas y=0.58)
      [x + 7.69, z - 0.8, 0.14, 2.20, 1.05],  // sandaran belakang kursi tunggu
      [x + 7.34, z - 1.98, 0.52, 0.14, 0.66], // sandaran tangan ujung utara kursi tunggu
      [x + 7.34, z + 0.38, 0.52, 0.14, 0.66], // sandaran tangan ujung selatan kursi tunggu
      [x + 7.4, z + 1.6, 0.85, 0.85, 0.72]    // meja tunggu & majalah
    ];
    for (const [ox, oz, ow, od, oh] of objekInterior) {
      rintangan.push([ox, oz, ow, od, meta]);
      tambahKolisi3D(ox, 0.1, oz, ow, oh, od);
    }

    // 2 Barber Pole klasik berputar kiri & kanan pintu
    for (const sx of [-3.6, 3.6]) {
      rintangan.push([x + sx, z + d / 2 + 0.35, 0.48, 0.48, meta]);
      tambahKolisi3D(x + sx, 0.1, z + d / 2 + 0.35, 0.48, 2.75, 0.48);
    }

    // Pendaftaran tempat duduk interaktif: Kursi Cukur (untuk proses cukur rambut) & Kursi Tunggu
    if (typeof tambahTempatDuduk === 'function') {
      tambahTempatDuduk({
        id: 'barbershop_kursi_cukur',
        nama: 'Kursi Cukur Barbershop',
        pose: 'duduk_cukur',
        x: x - 6.26,
        y: 0.41,
        yDasar: 0.1,
        z: z - 2.4,
        rotY: -Math.PI / 2,
        radius: 2.8,
        kursi: [
          {
            x: x - 6.26, y: 0.41, z: z - 2.4, rotY: -Math.PI / 2,
            asal: { x: x - 5.15, y: 0.1, z: z - 2.4, rotY: -Math.PI / 2 }
          },
          {
            x: x - 6.26, y: 0.41, z: z + 1.4, rotY: -Math.PI / 2,
            asal: { x: x - 5.15, y: 0.1, z: z + 1.4, rotY: -Math.PI / 2 }
          }
        ]
      });
      tambahTempatDuduk({
        id: 'barbershop_kursi_tunggu',
        nama: 'Kursi Tunggu Barbershop',
        pose: 'duduk_tunggu',
        x: x + 7.28,
        y: 0.34,
        yDasar: 0.1,
        z: z - 0.8,
        rotY: -Math.PI / 2,
        radius: 2.9,
        kursi: [-1.50, -0.8, -0.10].map(kz => ({
          x: x + 7.28, y: 0.34, z: z + kz, rotY: -Math.PI / 2,
          asal: { x: x + 6.1, y: 0.1, z: z + kz, rotY: -Math.PI / 2 }
        }))
      });
    }

    // Kolisi 3D area parkir Barbershop di depan bangunan (zp = z + 12.8 = -22.2)
    const zp = z + 12.8;
    const objekParkir = [
      [x + 9.0, zp + 2.1, 1.98, 4.3, 1.58],  // mobil terparkir sisi kanan
      [x - 6.0, zp + 5.5, 0.55, 0.55, 2.75], // rambu parkir motor
      [x + 6.9, zp + 5.5, 0.55, 0.55, 2.75], // rambu parkir mobil
      [x - 3.2, zp - 5.2, 0.9, 0.9, 1.7],    // pot tanaman kiri pintu
      [x + 3.2, zp - 5.2, 0.9, 0.9, 1.7],    // pot tanaman kanan pintu
      [x - 10.8, zp - 5.0, 0.65, 0.65, 5.2], // tiang lampu parkir kiri
      [x + 10.8, zp - 5.0, 0.65, 0.65, 5.2]  // tiang lampu parkir kanan
    ];
    for (const [px, pz, pw, pd, ph] of objekParkir) {
      rintangan.push([px, pz, pw, pd, meta]);
      tambahKolisi3D(px, 0.05, pz, pw, ph, pd);
    }
    // Atap & 4 tiang kanopi parkir motor barbershop
    tambahKolisi3D(x - 6.0, 2.66, zp + 1.6, 4.7, 0.22, 4.3, { kategori: 'bangunan' });
    for (const tx of [x - 8.0, x - 4.0]) {
      for (const tz of [zp - 0.2, zp + 3.4]) {
        tambahKolisi3D(tx, 0.05, tz, 0.24, 2.7, 0.24, { kategori: 'objek' });
      }
    }
    // Lantai aspal (0.18m = 0.11 + 0.07) & trotoar parkir barbershop (0.23m = 0.11 + 0.12) agar kaki & tubuh tidak tembus aspal
    tambahKolisi3D(x, 0.02, zp, 24.0, 0.16, 12.6, { kategori: 'lantai' });
    tambahKolisi3D(x, 0.03, zp - 5.2, 24.0, 0.20, 2.2, { kategori: 'lantai' });
  },
  buat(g, b, { THREE, modeEtalase, kotak, kotakKaca, tabung, tulisan, warna, daftarPintu, daftarAktor }) {
    const t = b.tebalDinding || 0.4;
    const lp = b.lebarPintu || 4.2;
    const tp = b.tinggiPintu || 4.6;
    const tinggi = b.tinggiDinding || 6.8;
    const segDepan = (b.w - lp) / 2;
    const dindingGelap = 0x263445;
    const dindingDalam = 0xf1ede4;
    const kayuHangat = 0x6b442a;
    const marmer = 0xf4f4f6;

    // 1. Lantai keramik papan catur slate & abu hangat interior
    kotak(g, b.w - 0.2, 0.1, b.d - 0.2, 0x333b48, 0, 0.05, 0);
    for (let ix = -7.5; ix <= 7.5; ix += 1.5) {
      for (let iz = -4.5; iz <= 4.5; iz += 1.5) {
        if ((Math.round(ix) + Math.round(iz)) % 2 === 0) {
          kotak(g, 1.46, 0.014, 1.46, 0xdad5ca, ix, 0.105, iz);
        }
      }
    }
    kotak(g, lp - 0.4, 0.025, 1.2, 0x1e293b, 0, 0.112, b.d / 2 - 1.0); // keset pintu masuk

    // 2. Dinding belakang, kiri, & kanan dengan panel kayu bawah & cat terang di dalam
    kotak(g, b.w, tinggi, t, dindingGelap, 0, tinggi / 2, -b.d / 2 + t / 2);
    kotak(g, b.w - 0.6, tinggi - 0.5, 0.05, dindingDalam, 0, tinggi / 2, -b.d / 2 + t + 0.02);
    kotak(g, b.w - 0.6, 1.15, 0.07, kayuHangat, 0, 0.62, -b.d / 2 + t + 0.04);

    for (const s of [-1, 1]) {
      const xd = s * (b.w / 2 - t / 2);
      kotak(g, t, tinggi, b.d, dindingGelap, xd, tinggi / 2, 0);
      kotak(g, 0.05, tinggi - 0.5, b.d - 0.6, dindingDalam, xd - s * (t * 0.5 + 0.02), tinggi / 2, 0);
      kotak(g, 0.07, 1.15, b.d - 0.6, kayuHangat, xd - s * (t * 0.5 + 0.04), 0.62, 0);
    }

    // 3. Fasad depan kaca etalase lebar + kusen pintu kaca tengah + papan nama BARBERSHOP
    for (const s of [-1, 1]) {
      const xc = s * (lp / 2 + segDepan / 2);
      const zd = b.d / 2 - t / 2;
      kotak(g, segDepan, 1.15, t, dindingGelap, xc, 0.58, zd);
      kotak(g, segDepan, tinggi - tp, t, dindingGelap, xc, (tinggi + tp) / 2, zd);
      kotak(g, 0.9, tinggi, t, dindingGelap, s * (b.w / 2 - 0.45), tinggi / 2, zd);
      kotak(g, 0.45, tinggi, t, dindingGelap, s * (lp / 2 + 0.22), tinggi / 2, zd);
      const lebarJen = segDepan - 1.35;
      const xJen = s * (lp / 2 + 0.45 + lebarJen / 2);
      kotakKaca(g, lebarJen, tp - 1.15, 0.12, warna.kaca, 0.34, xJen, (tp + 1.15) / 2, zd);
      kotak(g, lebarJen + 0.08, 0.12, t + 0.05, warna.gelap, xJen, 1.15, zd);
      kotak(g, lebarJen + 0.08, 0.12, t + 0.05, warna.gelap, xJen, tp, zd);
    }

    const zPintu = b.d / 2 - t / 2;
    const tinggiAmbang = tinggi - tp;
    kotak(g, lp + 0.2, tinggiAmbang, t, dindingGelap, 0, tp + tinggiAmbang / 2, zPintu);
    kotak(g, lp + 0.3, 0.18, t + 0.10, warna.gelap, 0, tp, zPintu);
    const lampuSensor = kotak(g, 0.42, 0.12, 0.20, 0xe0483e, 0, tp + 0.20, zPintu + 0.14);

    // Pintu geser kaca fungsional kiri & kanan
    const buatDaun = () => {
      const daun = new THREE.Group();
      const ld = lp / 2;
      const td = tp - 0.1;
      kotakKaca(daun, ld - 0.20, td - 0.2, 0.08, warna.kaca, 0.44, 0, td / 2 + 0.08, 0);
      kotak(daun, ld, 0.14, 0.13, warna.gelap, 0, 0.12, 0);
      kotak(daun, ld, 0.14, 0.13, warna.gelap, 0, td, 0);
      for (const s of [-1, 1]) kotak(daun, 0.11, td, 0.13, warna.gelap, s * (ld / 2 - 0.06), td / 2 + 0.05, 0);
      kotak(daun, 0.07, 0.72, 0.16, 0xd8dee4, 0, 1.62, 0.07);
      g.add(daun);
      return daun;
    };
    const daunKiri = buatDaun();
    const daunKanan = buatDaun();
    daunKiri.position.set(-lp / 4, 0, zPintu);
    daunKanan.position.set(lp / 4, 0, zPintu);
    daftarPintu({
      nama: 'Pintu Barbershop',
      jenisGerak: 'geser',
      xDunia: b.x,
      zDunia: b.z + zPintu,
      lebar: lp,
      tinggi: tp,
      tebal: 0.6,
      daunKiri,
      daunKanan,
      geserMax: 1.95,
      lampu: lampuSensor
    });

    // Atap, kanopi pintu, & papan nama BARBERSHOP
    kotak(g, b.w + 0.4, 1.15, b.d + 0.4, 0x1b2636, 0, tinggi + 0.38, 0);
    kotak(g, b.w + 0.2, 0.22, b.d + 0.2, kayuHangat, 0, tinggi - 0.10, 0);
    kotak(g, 6.2, 0.22, 1.8, 0x1b2636, 0, 5.05, b.d / 2 + 0.85);
    tulisan(g, 'BARBERSHOP', 10.5, '#131d29', 0, tinggi + 0.42, b.d / 2 + 0.24);

    // 4. Dua Barber Pole klasik silinder kaca spiral merah-putih-biru dari file properti barber_pole.js
    const tiangBarberList = [];
    if (typeof buatProperti === 'function') {
      for (const sx of [-3.6, 3.6]) {
        const pole = buatProperti('barberPole', THREE, g, { x: sx, y: 0.1, z: b.d / 2 + 0.35 });
        if (pole && pole.userData && pole.userData.barberPole && pole.userData.barberPole.putar) {
          tiangBarberList.push(pole.userData.barberPole.putar);
        }
      }
    }

    // 5. Stasiun Cermin Cukur (sisi kiri), Meja Pajangan Belakang, & Meja Majalah Tunggu (sisi kanan)
    kotak(g, 0.80, 0.92, 6.4, kayuHangat, -8.05, 0.56, -0.5);
    kotak(g, 0.86, 0.08, 6.5, marmer, -8.05, 1.04, -0.5);
    for (const cz of [-2.4, 1.4]) {
      kotak(g, 0.08, 2.15, 2.15, kayuHangat, -8.52, 2.25, cz);
      kotakKaca(g, 0.04, 1.95, 1.95, 0xdbeafe, 0.72, -8.47, 2.25, cz);
    }
    kotak(g, 4.4, 0.92, 0.76, kayuHangat, 0.0, 0.56, -5.12);
    kotak(g, 4.5, 0.08, 0.82, marmer, 0.0, 1.04, -5.12);
    for (let h = 0; h < 4; h++) kotak(g, 0.42, 0.14, 0.34, 0xf8fafc, -1.2 + h * 0.56, 1.15, -5.10); // lipatan handuk bersih

    kotak(g, 0.82, 0.48, 0.82, kayuHangat, 7.4, 0.34, 1.6); // meja sudut area tunggu
    kotak(g, 0.88, 0.06, 0.88, marmer, 7.4, 0.59, 1.6);

    // 6. Penempatan semua properti Barbershop dari file masing-masing
    let alatMejaUtama = null;
    let tumpukanRambutUtama = null;
    let bankRambutUtama = null;
    let sapuStand = null;
    const panelLampuRuangan = [];

    if (typeof buatProperti === 'function') {
      // 2 Kursi Cukur menghadap ke cermin sisi kiri (-X => rotY = -Math.PI/2)
      buatProperti('kursiCukur', THREE, g, { x: -6.2, y: 0.1, z: -2.4, putarY: -Math.PI / 2 });
      buatProperti('kursiCukur', THREE, g, { x: -6.2, y: 0.1, z: 1.4, putarY: -Math.PI / 2 });

      // Alat cukur listrik di meja cermin utama & stasiun kedua
      alatMejaUtama = buatProperti('alatCukur', THREE, g, { x: -7.9, y: 1.08, z: -2.15, putarY: Math.PI / 2 });
      buatProperti('alatCukur', THREE, g, { x: -7.9, y: 1.08, z: 1.65, putarY: Math.PI / 2 });

      // Tumpukan rambut hasil cukuran di lantai, Wadah Bank Rambut, & Sapu Pengki Barbershop
      tumpukanRambutUtama = buatProperti('tumpukanRambut', THREE, g, { x: -6.2, y: 0.11, z: -2.4 });
      bankRambutUtama = buatProperti('bankRambut', THREE, g, { x: -3.4, y: 0.1, z: -4.95, levelAwal: 0.12 });
      sapuStand = buatProperti('sapuBarbershop', THREE, g, { x: -2.75, y: 0.1, z: -5.10, putarY: 0.15 });

      // Kursi tunggu 3 dudukan, majalah di atas meja tunggu, & terminal 4 colokan listrik dengan kabel
      buatProperti('kursiTunggu', THREE, g, { x: 7.4, y: 0.1, z: -0.8, putarY: -Math.PI / 2 });
      buatProperti('majalah', THREE, g, { x: 7.4, y: 0.62, z: 1.6, putarY: -Math.PI / 2 });
      buatProperti('colokanListrik', THREE, g, { x: 7.85, y: 0.10, z: -2.6, putarY: -Math.PI / 2 });

      // Poster Model Rambut (Botak) & Hiasan Dinding Barbershop
      buatProperti('posterRambut', THREE, g, { x: -3.2, y: 2.55, z: -5.54, model: '1. BOTAK KLASIK' });
      buatProperti('posterRambut', THREE, g, { x: 8.54, y: 2.55, z: -0.8, putarY: -Math.PI / 2, model: 'MODEL: BOTAK' });
      buatProperti('hiasanDinding', THREE, g, { x: 0.0, y: 2.45, z: -5.54 });
      buatProperti('hiasanDinding', THREE, g, { x: 3.4, y: 2.45, z: -5.54 });

      // 4 Lampu gantung ruangan Barbershop
      for (const lx of [-4.2, 4.2]) {
        for (const lz of [-2.2, 2.0]) {
          const lm = buatProperti('lampuRuangan', THREE, g, { x: lx, y: 5.55, z: lz, tinggiTangkai: 1.05 });
          if (lm && lm.userData && lm.userData.lampuMaterial) panelLampuRuangan.push(lm.userData.lampuMaterial);
        }
      }

      // Area Parkir Mobil & Motor Barbershop di halaman depan
      buatProperti('parkiranBarbershop', THREE, g, { x: 0, y: 0.11, z: 12.8 });
    }

    // Daftarkan penerangan ruangan otonom ke sistem lighting (hanya di Peta besar, bukan thumbnail etalase)
    if (!modeEtalase && typeof daftarkanLampuOtonom === 'function') {
      daftarkanLampuOtonom({
        tipe: 'interior',
        grup: g,
        posisiLokal: [{ x: -4.2, y: 5.4, z: 0 }, { x: 4.2, y: 5.4, z: 0 }],
        panelMaterial: panelLampuRuangan,
        berkas: [],
        pendar: [],
        warnaNyala: 0xfff1c9,
        warnaSore: 0xffdfb0,
        warnaMati: 0x6b6149,
        warnaCahaya: 0xfff4dc,
        jarak: 20,
        intensitasMalam: 0.95,
        intensitasSore: 0.48
      });
    }

    // 7. Karakter NPC Tukang Cukur berdiri siap melayani di dekat kursi cukur utama + clipper & sapu di tangan
    let tukangCukur = null;
    let alatTangan = null;
    let sapuTangan = null;
    if (typeof buatKarakter === 'function') {
      const dataBarber = (typeof DAFTAR_TOKOH !== 'undefined' && DAFTAR_TOKOH.find(tk => tk.nama === 'Tukang Cukur')) || {
        nama: 'Tukang Cukur', rambut: 'pendek', mulut: 'senyum', kumis: true, ransel: false, tinggi: 0.98, lambai: false,
        aksesori: ['celemek', 'lencana'], warna: { jaket: 0x1e293b, celana: 0x1f2937, aksen: 0x2a1e17 }
      };
      tukangCukur = buatKarakter(THREE, { ...dataBarber, lambai: false });
      const skBarber = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dataBarber.tinggi || 0.98) : 0.72;
      tukangCukur.scale.setScalar(skBarber);
      tukangCukur.position.set(-4.9, 0.1, -3.5);
      tukangCukur.rotation.y = Math.PI * 0.25;
      tukangCukur.userData.nama = 'Tukang Cukur';
      tukangCukur.userData.peranTukangCukur = true;
      g.add(tukangCukur);
      daftarAktor(tukangCukur);

      // Pasang alat cukur listrik & sapu pembersih di tangan kanan Tukang Cukur (tersembunyi hingga fase masing-masing)
      const sikuKanan = tukangCukur.userData && tukangCukur.userData.sendi && tukangCukur.userData.sendi.lenganKanan && tukangCukur.userData.sendi.lenganKanan.siku;
      if (sikuKanan && typeof buatProperti === 'function') {
        alatTangan = buatProperti('alatCukur', THREE, sikuKanan, {
          x: 0.02, y: -0.36, z: 0.08, tanpaTatakan: true, tanpaLOD: true
        });
        if (alatTangan && alatTangan.rotation) alatTangan.rotation.x = Math.PI * 0.5;
        alatTangan.visible = false;

        sapuTangan = buatProperti('sapuBarbershop', THREE, sikuKanan, {
          x: 0.02, y: -0.34, z: 0.12, tanpaPengki: true, tanpaLOD: true
        });
        if (sapuTangan && sapuTangan.rotation) sapuTangan.rotation.x = Math.PI * 0.42;
        sapuTangan.visible = false;
      }

      // Warga pengunjung awal di jalur masuk depan Barbershop lalu beraktifitas dinamis ke Supermarket, Perumahan, Pasar, & Warung lewat AI
      if (!modeEtalase && typeof DAFTAR_TOKOH !== 'undefined') {
        const dtWarga = DAFTAR_TOKOH.find(tk => tk.nama === 'Pemudi') || DAFTAR_TOKOH[0];
        if (dtWarga) {
          const warga = buatKarakter(THREE, { ...dtWarga, lambai: false });
          const skWarga = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtWarga.tinggi || 0.96) : 0.72;
          warga.scale.setScalar(skWarga);
          warga.position.set(0.0, 0.1, 8.6);
          warga.rotation.y = Math.PI;
          g.add(warga);
          daftarAktor(warga);
          g.userData.entitasDunia = g.userData.entitasDunia || [];
          g.userData.entitasDunia.push(warga);
          if (typeof daftarkanNPCAI === 'function') {
            daftarkanNPCAI(warga, {
              id: 'warga_barbershop',
              nama: dtWarga.nama || 'Pemudi',
              jadwal: ['barbershop', 'supermarket', 'perumahan', 'pasar', 'warung'],
              indeksAwal: 0,
              timerAwal: 0.4
            });
          }
        }
      }
    }

    // Daftarkan stasiun ke sistem Barbershop untuk mekanisme duduk, cukur, pembersihan, & setoran Bank Rambut
    if (!modeEtalase && typeof daftarkanStasiunBarbershop === 'function') {
      const bx = b.x || 0, bz = b.z || 0;
      daftarkanStasiunBarbershop({
        id: 'barbershop_utama',
        nama: 'Barbershop',
        tukangCukur,
        posisiAsalTukang: { x: -4.9, y: 0.1, z: -3.5, rotY: Math.PI * 0.25 },
        posisiMencukur: { x: -5.25, y: 0.1, z: -2.4, rotY: -Math.PI / 2 },
        posisiSapu: { x: -5.55, y: 0.1, z: -2.4, rotY: -Math.PI / 2 },
        posisiBankRambut: { x: -3.4, y: 0.1, z: -4.20, rotY: Math.PI },
        kursiPos: { x: bx - 6.26, y: 0.41, z: bz - 2.4, rotY: -Math.PI / 2 },
        tinggiLantai: 0.1,
        alatMeja: alatMejaUtama,
        alatTangan,
        sapuStand,
        sapuTangan,
        tumpukanRambut: tumpukanRambutUtama,
        bankRambut: bankRambutUtama,
        tiangBarber: tiangBarberList
      });
    }
  }
});
