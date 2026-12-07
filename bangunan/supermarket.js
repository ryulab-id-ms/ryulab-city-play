tambahBangunan({
  nama: 'Supermarket',
  tinggiPapan: 16,
  jenis: 'supermarket',
  rencana({ tambahRuangan, rintangan, tambahKolisi3D }) {
    const x = 130, z = -33;
    const meta = { punya3D: true };
    tambahRuangan('supermarket', x, z, 24, 14, {
      tebalDinding: 0.4,
      lebarPintu: 4.8,
      tinggiDinding: 7.4,
      tinggiPintu: 4.9
    });

    // Kanopi depan pintu masuk (kolisi 3D di atas kepala)
    tambahKolisi3D(x, 5.32, z + 7.9, 7.6, 0.4, 2.2);

    // Tata letak rintangan interior (2D untuk path/rute + 3D untuk tinggi tiap objek)
    const objekInterior = [
      [x - 1.5, z - 5.6, 14, 1.6, 3.6],  // showcase pendingin belakang
      [x + 8.8, z - 2.2, 2.8, 6.4, 1.45], // showcase buah & roti
      [x - 2.4, z + 0.2, 2.0, 5.4, 2.65], // rak gondola 1
      [x + 2.4, z + 0.2, 2.0, 5.4, 2.65], // rak gondola 2
      [x - 6.8, z + 2.4, 2.2, 2.5, 1.05], // meja kasir (bisa dinaiki saat lompat)
      [x + 9.4, z + 4.8, 1.0, 0.8, 0.7]   // keranjang belanja
    ];
    for (const [ox, oz, ow, od, oh] of objekInterior) {
      rintangan.push([ox, oz, ow, od, meta]);
      tambahKolisi3D(ox, 0.1, oz, ow, oh, od);
    }
    // Posisi karakter Kasir memakai kolisi humanoid penuh dari AKTOR_BANGUNAN (13 bagian tubuh)
    rintangan.push([x - 9.5, z + 2.4, 0.9, 0.9, meta]);
    // Komputer POS di atas meja kasir
    tambahKolisi3D(x - 7.25, 1.15, z + 2.15, 0.65, 0.65, 0.75);

    // Kolisi 3D untuk properti halaman parkir di depan Supermarket (z pusat halaman = z + 13.9 = -19.1)
    // Catatan: 4 unit motor/skuter di bawah kanopi kiri otomatis mendapat kotak kolisi dinamis per unit oleh daftarkanKendaraanPeta
    const zp = z + 13.9;
    rintangan.push([x - 8.2, zp + 2.5, 5.2, 2.2, meta]);
    const objekParkir = [
      [x - 4.0, zp + 3.4, 1.98, 4.3, 1.58],  // mobil parkir biru
      [x + 3.6, zp + 3.4, 1.98, 4.3, 1.58],  // mobil parkir putih
      [x + 10.8, zp + 3.4, 1.98, 4.3, 1.58], // mobil parkir merah
      [x + 6.8, zp - 5.4, 2.9, 1.7, 1.85],   // shelter troli
      [x - 16.1, zp + 5.9, 0.75, 0.75, 1.45], // pos palang masuk
      [x + 16.1, zp + 5.9, 0.75, 0.75, 1.45], // pos palang keluar
      [x - 9.6, zp + 6.5, 0.55, 0.55, 2.75], // rambu parkir motor di tepi kanstin pembatas
      [x + 9.4, zp + 6.5, 0.55, 0.55, 2.75], // rambu parkir mobil di tepi kanstin pembatas (jalur keluar lebar)
      [x - 11.4, zp - 4.4, 0.65, 0.65, 5.4], // tiang lampu parkir kiri
      [x + 12.2, zp - 4.4, 0.65, 0.65, 5.4], // tiang lampu parkir kanan
      [x - 15.2, zp - 5.4, 0.9, 0.9, 1.7],   // pot tanaman 1
      [x - 5.2, zp - 5.4, 0.9, 0.9, 1.7],    // pot tanaman 2
      [x + 10.6, zp - 5.4, 0.9, 0.9, 1.7],   // pot tanaman 3
      [x + 15.2, zp - 5.4, 0.9, 0.9, 1.7]    // pot tanaman 4
    ];
    for (const [px, pz, pw, pd, ph] of objekParkir) {
      rintangan.push([px, pz, pw, pd, meta]);
      tambahKolisi3D(px, 0.05, pz, pw, ph, pd);
    }
    // Tiang & atap kanopi parkir motor (bisa berjalan di bawah kanopi, terbentur bila lompat ke atapnya)
    tambahKolisi3D(x - 8.2, 2.80, zp + 2.55, 6.0, 0.25, 4.6, { kategori: 'bangunan' });
    for (const tx of [x - 10.8, x - 5.6]) {
      for (const tz of [zp + 0.6, zp + 4.5]) {
        tambahKolisi3D(tx, 0.05, tz, 0.25, 2.8, 0.25, { kategori: 'objek' });
      }
    }
    // Lantai pijakan halaman parkir (aspal 0.17m & trotoar paving 0.25m agar sepatu tidak tenggelam)
    tambahKolisi3D(x, 0.02, zp, 34.0, 0.15, 13.6, { kategori: 'lantai' });
    tambahKolisi3D(x, 0.05, zp - 5.55, 34.0, 0.20, 2.5, { kategori: 'lantai' });
  },
  buat(g, b, { THREE, kotak, kotakKaca, tulisan, warna, daftarPintu, daftarAktor }) {
    const t = b.tebalDinding || 0.4;
    const lp = b.lebarPintu || 4.8;
    const tp = b.tinggiPintu || 4.9;
    const tinggi = b.tinggiDinding || 7.4;
    const segDepan = (b.w - lp) / 2;

    // 1. Lantai keramik interior & keset masuk
    kotak(g, b.w - 0.2, 0.1, b.d - 0.2, 0xf2eee3, 0, 0.05, 0);
    kotak(g, lp - 0.4, 0.03, 1.4, warna.biru, 0, 0.11, b.d / 2 - 1.0);
    kotak(g, lp - 0.8, 0.04, 1.0, warna.merah, 0, 0.115, b.d / 2 - 1.0);

    // 2. Dinding belakang & dinding samping berjendela
    kotak(g, b.w, tinggi, t, warna.putih, 0, tinggi / 2, -b.d / 2 + t / 2);
    kotak(g, b.w, 0.45, t + 0.04, warna.biru, 0, 0.3, -b.d / 2 + t / 2);
    for (const s of [-1, 1]) {
      const xd = s * (b.w / 2 - t / 2);
      kotak(g, t, 1.2, b.d, warna.putih, xd, 0.6, 0);
      kotak(g, t, tinggi - tp, b.d, warna.putih, xd, (tinggi + tp) / 2, 0);
      for (const zTiang of [-b.d / 2 + 0.6, 0, b.d / 2 - 0.6]) {
        kotak(g, t, tinggi, 1.1, warna.putih, xd, tinggi / 2, zTiang);
      }
      for (const zJen of [-3.3, 3.3]) {
        kotakKaca(g, 0.12, tp - 1.2, 4.8, warna.kaca, 0.35, xd, (tp + 1.2) / 2, zJen);
        kotak(g, t + 0.06, 0.12, 4.9, warna.gelap, xd, 1.2, zJen);
        kotak(g, t + 0.06, 0.12, 4.9, warna.gelap, xd, tp, zJen);
      }
    }

    // 3. Dinding depan berjendela etalase lebar + kusen pintu tengah tinggi
    for (const s of [-1, 1]) {
      const xc = s * (lp / 2 + segDepan / 2);
      const zd = b.d / 2 - t / 2;
      kotak(g, segDepan, 1.2, t, warna.putih, xc, 0.6, zd);
      kotak(g, segDepan, tinggi - tp, t, warna.putih, xc, (tinggi + tp) / 2, zd);
      kotak(g, 1.1, tinggi, t, warna.putih, s * (b.w / 2 - 0.55), tinggi / 2, zd);
      kotak(g, 0.5, tinggi, t, warna.putih, s * (lp / 2 + 0.25), tinggi / 2, zd);
      const lebarJen = segDepan - 1.6;
      const xJen = s * (lp / 2 + 0.5 + lebarJen / 2);
      kotakKaca(g, lebarJen, tp - 1.2, 0.12, warna.kaca, 0.32, xJen, (tp + 1.2) / 2, zd);
      kotak(g, lebarJen + 0.1, 0.12, t + 0.06, warna.gelap, xJen, 1.2, zd);
      kotak(g, lebarJen + 0.1, 0.12, t + 0.06, warna.gelap, xJen, tp, zd);
    }

    // Ambang atas pintu masuk & lampu sensor
    const zPintu = b.d / 2 - t / 2;
    const tinggiAmbang = tinggi - tp;
    kotak(g, lp + 0.2, tinggiAmbang, t, warna.putih, 0, tp + tinggiAmbang / 2, zPintu);
    kotak(g, lp + 0.3, 0.18, t + 0.12, warna.gelap, 0, tp, zPintu);
    const lampuSensor = kotak(g, 0.45, 0.14, 0.22, 0xe0483e, 0, tp + 0.22, zPintu + 0.15);

    // 4. Pintu geser kaca fungsional (daun kiri & kanan tinggi 4.5m)
    const buatDaunPintu = () => {
      const daun = new THREE.Group();
      const ld = lp / 2;
      const td = tp - 0.1;
      kotakKaca(daun, ld - 0.22, td - 0.2, 0.08, warna.kaca, 0.45, 0, td / 2 + 0.08, 0);
      kotak(daun, ld, 0.14, 0.14, warna.gelap, 0, 0.12, 0);
      kotak(daun, ld, 0.14, 0.14, warna.gelap, 0, td, 0);
      for (const s of [-1, 1]) kotak(daun, 0.12, td, 0.14, warna.gelap, s * (ld / 2 - 0.06), td / 2 + 0.05, 0);
      kotak(daun, 0.08, 0.75, 0.18, 0xd8dce0, 0, 1.65, 0.08);
      g.add(daun);
      return daun;
    };
    const daunKiri = buatDaunPintu();
    const daunKanan = buatDaunPintu();
    daunKiri.position.set(-lp / 4, 0, zPintu);
    daunKanan.position.set(lp / 4, 0, zPintu);
    daftarPintu({
      nama: 'Pintu Supermarket',
      jenisGerak: 'geser',
      xDunia: b.x,
      zDunia: b.z + zPintu,
      lebar: lp,
      tinggi: tp,
      tebal: 0.6,
      daunKiri,
      daunKanan,
      geserMax: 2.2,
      lampu: lampuSensor
    });

    // 5. Atap tinggi, fasad merek, kanopi pintu di atas kepala, dan lampu plafon interior
    kotak(g, b.w + 0.4, 1.35, b.d + 0.4, warna.biru, 0, tinggi + 0.45, 0);
    kotak(g, b.w + 0.2, 0.25, b.d + 0.2, warna.putih, 0, tinggi - 0.1, 0);
    kotak(g, 7.6, 0.25, 2.2, warna.biru, 0, 5.45, b.d / 2 + 1.0);
    kotak(g, 7.7, 0.12, 2.25, warna.merah, 0, 5.58, b.d / 2 + 1.0);
    tulisan(g, 'SUPERMARKET', 12, '#c0392b', 0, tinggi + 0.45, b.d / 2 + 0.24);
    const matPlafon = new THREE.MeshLambertMaterial({ color: 0xfffdf5, emissive: 0x6b6149 });
    const geoPlafon = new THREE.BoxGeometry(2.8, 0.08, 0.45);
    for (const lx of [-6, 0, 6]) {
      for (const lz of [-2.5, 2.5]) {
        const lm = new THREE.Mesh(geoPlafon, matPlafon);
        lm.position.set(lx, tinggi - 0.26, lz);
        g.add(lm);
      }
    }
    const berkasInterior = [];
    const pendarInterior = [];
    if (typeof buatPendarTanahOtonom === 'function') {
      // Pendar lembut tipis di teras pintu masuk saja agar lantai keramik dalam toko tetap alami dan tidak silau putih
      pendarInterior.push(buatPendarTanahOtonom(THREE, g, {
        x: 0, y: 0.145, z: b.d / 2 + 1.25, lebar: 7.4, panjang: 4.4, warna: 0xffeac0, opacity: 0.11
      }));
    }
    if (typeof daftarkanLampuOtonom === 'function') {
      daftarkanLampuOtonom({
        tipe: 'interior',
        grup: g,
        posisiLokal: [{ x: -4.8, y: 6.2, z: 0 }, { x: 4.8, y: 6.2, z: 0 }],
        panelMaterial: [matPlafon],
        berkas: berkasInterior,
        pendar: pendarInterior,
        warnaNyala: 0xffeec8,
        warnaSore: 0xffdfb0,
        warnaMati: 0x5c5340,
        warnaCahaya: 0xfff3db,
        jarak: 22,
        intensitasMalam: 0.92,
        intensitasSore: 0.45
      });
    }

    // 6-10. Properti interior realistis (folder properti/)
    if (typeof buatProperti === 'function') {
      for (let idx = 0; idx < 3; idx++) {
        buatProperti('showcasePendingin', THREE, g, { x: -6.2 + idx * 4.7, y: 0.1, z: -5.6 });
      }
      buatProperti('showcaseBuah', THREE, g, { x: 8.8, y: 0.1, z: -2.2 });
      for (const gx of [-2.4, 2.4]) {
        buatProperti('rakGondola', THREE, g, { x: gx, y: 0.1, z: 0.2, panjang: 5.2, tingkat: 3 });
      }
      for (let t = 0; t < 3; t++) {
        buatProperti('keranjang', THREE, g, {
          x: 9.4, y: 0.12 + t * 0.14, z: 4.8,
          warna: t % 2 ? warna.merah : warna.biru
        });
      }
      buatProperti('mejaKasir', THREE, g, { x: -6.8, y: 0.1, z: 2.4 });
      buatProperti('halamanParkir', THREE, g, { x: 0, y: 0.11, z: b.d / 2 + 6.9 });
    }

    // Karakter Kasir berdiri di balik meja kasir
    if (typeof buatKarakter === 'function') {
      const dataKasir = (typeof DAFTAR_TOKOH !== 'undefined' && DAFTAR_TOKOH.find(tk => tk.nama === 'Kasir')) || {
        nama: 'Kasir', rambut: 'kuncir', mulut: 'senyum', ransel: false, tinggi: 0.96, lambai: false,
        aksesori: ['celemek', 'lencana'], warna: { jaket: 0x2f6fb3, celana: 0x2a3340, aksen: 0xf4f6f7 }
      };
      const kasir = buatKarakter(THREE, { ...dataKasir, lambai: false });
      const skKasir = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dataKasir.tinggi || 0.96) : 0.72;
      kasir.scale.setScalar(skKasir);
      kasir.position.set(-9.5, 0.1, 2.4);
      kasir.rotation.y = Math.PI / 2;
      kasir.userData.nama = 'Kasir Supermarket';
      kasir.userData.peranKasir = true;
      g.add(kasir);
      daftarAktor(kasir);
    }
  }
});
