// Bangunan Kantor Polisi realistis beruangan interior (Lobi Jaga, Meja Kerja Polisi, & Sel Penjara berjeruji)
// lengkap dengan pintu geser kaca otomatis, Mobil Patroli Polisi di halaman depan, Polisi, & Penjahat gendut.

tambahBangunan({
  nama: 'Kantor polisi',
  tinggiPapan: 16,
  jenis: 'polisi',
  rencana({ tambahRuangan, rintangan, tambahKolisi3D }) {
    const x = 145, z = -183;
    const w = 22, d = 14, tinggi = 7.2, lp = 4.6, tp = 4.6;
    const meta = { punya3D: true };

    tambahRuangan('polisi', x, z, w, d, {
      namaRuangan: 'Kantor polisi',
      tebalDinding: 0.4,
      lebarPintu: lp,
      tinggiDinding: tinggi,
      tinggiPintu: tp
    });

    // Kanopi pintu depan
    tambahKolisi3D(x, 4.90, z + d / 2 + 1.2, 7.6, 0.35, 2.4, { kategori: 'bangunan' });

    // Objek interior ruangan bebas tumpang-tindih (meja kerja polisi masing-masing & dinding/terali sel tahanan kanan)
    const objekPolisi = [
      [x - 6.2, z - 2.0, 2.2, 1.15, 1.1], // meja kerja Polisi Patroli
      [x - 2.2, z - 2.0, 2.2, 1.15, 1.1], // meja kerja Polisi Lalu Lintas
      [x + 6.9, z - 4.0, 3.9, 0.24, 2.9], // dinding belakang sel
      [x + 4.8, z - 2.1, 0.24, 3.4, 2.9], // dinding samping kiri sel
      [x + 6.05, z - 0.2, 2.1, 0.24, 2.9] // barisan terali depan sel (menyisakan pintu sel sebelah kanan)
    ];
    for (const [ox, oz, ow, od, oh] of objekPolisi) {
      rintangan.push([ox, oz, ow, od, meta]);
      tambahKolisi3D(ox, 0.1, oz, ow, oh, od);
    }
  },
  buat(g, b, { THREE, modeEtalase, kotak, kotakKaca, tabung, silinder, tulisan, warna, daftarPintu, daftarAktor }) {
    const t = b.tebalDinding || 0.4;
    const lp = b.lebarPintu || 4.6;
    const tp = b.tinggiPintu || 4.6;
    const tinggi = b.tinggiDinding || 7.2;
    const segDepan = (b.w - lp) / 2;
    const krem = 0xe6e1d3;
    const biruPol = 0x1e3a8a;
    const lisPol = 0x2563eb;

    // 1. Lantai keramik lobi & zona sel penjara
    kotak(g, b.w - 0.2, 0.1, b.d - 0.2, 0xcbd5e1, 0, 0.05, 0);
    kotak(g, 5.2, 0.02, 4.8, 0x94a3b8, 6.8, 0.11, -2.0); // lantai sel tahanan

    // 2. Dinding belakang, kiri, & kanan + panel lis biru kepolisian
    kotak(g, b.w, tinggi, t, krem, 0, tinggi / 2, -b.d / 2 + t / 2);
    kotak(g, b.w - 0.6, 1.0, 0.06, biruPol, 0, 0.56, -b.d / 2 + t + 0.03);
    for (const s of [-1, 1]) {
      const xd = s * (b.w / 2 - t / 2);
      kotak(g, t, tinggi, b.d, krem, xd, tinggi / 2, 0);
      kotak(g, 0.06, 1.0, b.d - 0.6, biruPol, xd - s * (t * 0.5 + 0.03), 0.56, 0);
    }

    // 3. Fasad depan berkaca, palang biru-merah atap, kanopi, papan KANTOR POLISI, & pintu otomatis
    for (const s of [-1, 1]) {
      const xc = s * (lp / 2 + segDepan / 2);
      const zd = b.d / 2 - t / 2;
      kotak(g, segDepan, 1.15, t, krem, xc, 0.58, zd);
      kotak(g, segDepan, tinggi - tp, t, krem, xc, (tinggi + tp) / 2, zd);
      kotak(g, 1.0, tinggi, t, krem, s * (b.w / 2 - 0.5), tinggi / 2, zd);
      kotak(g, 0.5, tinggi, t, krem, s * (lp / 2 + 0.25), tinggi / 2, zd);
      const lebarJen = segDepan - 1.6;
      const xJen = s * (lp / 2 + 0.5 + lebarJen / 2);
      kotakKaca(g, lebarJen, tp - 1.2, 0.12, warna.kaca, 0.34, xJen, (tp + 1.2) / 2, zd);
      kotak(g, lebarJen + 0.1, 0.12, t + 0.05, biruPol, xJen, 1.15, zd);
      kotak(g, lebarJen + 0.1, 0.12, t + 0.05, biruPol, xJen, tp, zd);
    }

    const zPintu = b.d / 2 - t / 2;
    const tinggiAmbang = tinggi - tp;
    kotak(g, lp + 0.2, tinggiAmbang, t, krem, 0, tp + tinggiAmbang / 2, zPintu);
    kotak(g, lp + 0.3, 0.18, t + 0.10, biruPol, 0, tp, zPintu);
    const lampuSensor = kotak(g, 0.42, 0.12, 0.20, 0x38c96b, 0, tp + 0.20, zPintu + 0.14);

    const buatDaun = () => {
      const daun = new THREE.Group();
      const ld = lp / 2, td = tp - 0.1;
      kotakKaca(daun, ld - 0.20, td - 0.2, 0.08, warna.kaca, 0.42, 0, td / 2 + 0.08, 0);
      kotak(daun, ld, 0.14, 0.13, biruPol, 0, 0.12, 0);
      kotak(daun, ld, 0.14, 0.13, biruPol, 0, td, 0);
      for (const s of [-1, 1]) kotak(daun, 0.11, td, 0.13, biruPol, s * (ld / 2 - 0.06), td / 2 + 0.05, 0);
      kotak(daun, 0.07, 0.72, 0.16, 0xd8dee4, 0, 1.62, 0.07);
      g.add(daun);
      return daun;
    };
    const daunKiri = buatDaun();
    const daunKanan = buatDaun();
    daunKiri.position.set(-lp / 4, 0, zPintu);
    daunKanan.position.set(lp / 4, 0, zPintu);
    daftarPintu({
      nama: 'Pintu Kantor Polisi',
      jenisGerak: 'geser',
      xDunia: b.x,
      zDunia: b.z + zPintu,
      lebar: lp,
      tinggi: tp,
      tebal: 0.6,
      daunKiri,
      daunKanan,
      geserMax: 2.05,
      lampu: lampuSensor
    });

    // Atap, kanopi, lampu sirine hias atap, & papan KANTOR POLISI
    kotak(g, b.w + 0.4, 0.95, b.d + 0.4, 0x475569, 0, tinggi + 0.40, 0);
    kotak(g, 7.6, 0.28, 2.4, lisPol, 0, 4.90, b.d / 2 + 1.2);
    for (const px of [-3.4, 3.4]) silinder(g, 0.16, 4.80, warna.putih, px, 2.40, b.d / 2 + 2.2);
    tulisan(g, 'KANTOR POLISI', 12, '#1e3a8a', 0, tinggi + 0.44, b.d / 2 + 0.24);
    silinder(g, 0.45, 0.45, warna.merah, -2.2, tinggi + 1.15, 0);
    silinder(g, 0.45, 0.45, warna.biru, 2.2, tinggi + 1.15, 0);
    tulisan(g, 'SEL TAHANAN', 3.4, '#1e293b', 6.8, 3.35, -0.1);

    // 4. Penempatan properti meja kerja, komputer, Sel Penjara, Mobil Polisi, & karakter Polisi / Penjahat
    const entitasDunia = [];
    let mobilPolisi = null;
    let mobilPolisiLaluLintas = null;
    let selPenjara = null;
    let polisi = null;
    let polisiLaluLintas = null;
    let penjahat = null;

    if (typeof buatProperti === 'function') {
      // Masing-masing Polisi memiliki meja kerja kepolisian tersendiri (bukan meja kasir supermarket)
      buatProperti('mejaPolisi', THREE, g, { x: -6.2, y: 0.1, z: -2.0, judulMeja: 'MEJA PIKET POLISI', subJudul: 'PATROLI & TAHANAN' });
      buatProperti('mejaPolisi', THREE, g, { x: -2.2, y: 0.1, z: -2.0, judulMeja: 'POLISI LALU LINTAS', subJudul: 'SATLANTAS & LAKA 110', warnaAksen: '#1d4ed8' });
      buatProperti('kursiTunggu', THREE, g, { x: -7.5, y: 0.1, z: 4.2, putarY: Math.PI });
      buatProperti('lampuRuangan', THREE, g, { x: -4.5, y: 6.0, z: 0.5, tinggiTangkai: 1.0 });
      buatProperti('lampuRuangan', THREE, g, { x: 4.5, y: 6.0, z: 0.5, tinggiTangkai: 1.0 });

      selPenjara = buatProperti('selPenjara', THREE, g, { x: 6.8, y: 0.1, z: -2.0, tanpaLOD: true });
      entitasDunia.push(selPenjara);
      mobilPolisi = buatProperti('mobilPolisi', THREE, g, { x: 6.5, y: 0.1, z: 16.5, putarY: 0, tanpaLOD: true });
      mobilPolisiLaluLintas = buatProperti('mobilPolisiLaluLintas', THREE, g, { x: -5.5, y: 0.1, z: 16.5, putarY: 0, tanpaLOD: true });
    }

    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const dtPol = DAFTAR_TOKOH.find(tk => tk.nama === 'Polisi');
      if (dtPol) {
        polisi = buatKarakter(THREE, { ...dtPol, lambai: false });
        const skP = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtPol.tinggi || 1.02) : 0.72;
        polisi.scale.setScalar(skP);
        polisi.position.set(-6.2, 0.1, -2.92);
        polisi.rotation.y = 0;
        polisi.userData.nama = 'Polisi';
        polisi.userData.peranPolisi = true;
        g.add(polisi);
        daftarAktor(polisi);
        entitasDunia.push(polisi);
      }

      const dtPolantas = DAFTAR_TOKOH.find(tk => tk.nama === 'Polisi Lalu Lintas');
      if (dtPolantas) {
        polisiLaluLintas = buatKarakter(THREE, { ...dtPolantas, lambai: false });
        const skPL = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtPolantas.tinggi || 1.02) : 0.72;
        polisiLaluLintas.scale.setScalar(skPL);
        polisiLaluLintas.position.set(-2.2, 0.1, -2.92);
        polisiLaluLintas.rotation.y = 0;
        polisiLaluLintas.userData.nama = 'Polisi Lalu Lintas';
        polisiLaluLintas.userData.peranPolisiLaluLintas = true;
        g.add(polisiLaluLintas);
        daftarAktor(polisiLaluLintas);
        entitasDunia.push(polisiLaluLintas);
      }

      const dtJah = DAFTAR_TOKOH.find(tk => tk.nama === 'Penjahat');
      if (dtJah) {
        penjahat = buatKarakter(THREE, { ...dtJah, lambai: false });
        const skJ = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtJah.tinggi || 1.02) : 0.72;
        penjahat.scale.setScalar(skJ);
        penjahat.position.set(6.6, 0.18, -2.0); // world ~ (151.6, 0.18, -185.0) spawn awal di dalam Sel Penjara seakan baru bebas
        penjahat.rotation.y = 0;
        penjahat.userData.peranPenjahat = true;
        g.add(penjahat);
        daftarAktor(penjahat);
        entitasDunia.push(penjahat);

        // Pasang properti borgol pada pergelangan penjahat (tersembunyi sampai tertangkap polisi)
        const sArm = penjahat.userData && penjahat.userData.sendi && penjahat.userData.sendi.lenganKanan && penjahat.userData.sendi.lenganKanan.siku;
        if (sArm && typeof buatProperti === 'function') {
          const borgolProp = buatProperti('borgol', THREE, sArm, { x: 0.14, y: -0.34, z: 0.05, skala: 1.05, tanpaLOD: true });
          borgolProp.visible = false;
          penjahat.userData.alatBorgol = borgolProp;
        }
      }
    }

    g.userData.entitasDunia = entitasDunia;
    if (!modeEtalase && typeof daftarkanUnitPolisiAI === 'function') {
      const wx = b ? b.x : 145, wz = b ? b.z : -183;
      daftarkanUnitPolisiAI({
        id: 'unit_polisi_utama',
        polisi,
        penjahat,
        mobilPolisi,
        selPenjara,
        posKantorStandby: { x: wx - 6.2, y: 0.1, z: wz - 2.92, rotY: 0 },
        posPintuPolisi: { x: wx, z: wz + 6.8 },
        posMobilAwal: { x: wx + 6.5, y: 0.1, z: wz + 16.5, rotY: 0 },
        posDepanSel: { x: wx + 7.9, y: 0.1, z: wz + 0.6, rotY: Math.PI },
        posSelTahanan: { x: wx + 6.6, y: 0.18, z: wz - 2.0, rotY: 0 },
        posPatroliPenjahatAwal: { x: 64.0, y: 0.1, z: -48.0 }
      });
    }
    if (!modeEtalase && polisiLaluLintas && mobilPolisiLaluLintas && typeof daftarkanPolisiLaluLintas === 'function') {
      const wx = b ? b.x : 145, wz = b ? b.z : -183;
      daftarkanPolisiLaluLintas({
        id: 'polantas_utama',
        polisi: polisiLaluLintas,
        mobilCarrier: mobilPolisiLaluLintas,
        posKantorStandby: { x: wx - 2.2, y: 0.1, z: wz - 2.92, rotY: 0 },
        posPintuPolisi: { x: wx, z: wz + 6.8 },
        posMobilAwal: { x: wx - 5.5, y: 0.1, z: wz + 16.5, rotY: 0 }
      });
    }
  }
});
