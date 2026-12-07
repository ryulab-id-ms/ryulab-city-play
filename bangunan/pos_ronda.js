// Bangunan Pos Ronda (Gardu Siskamling) realistis: umpak batu, tangga & geladak papan kayu,
// pagar langkan, bangku panjang interaktif (bisa diduduki dengan tombol Z), meja kopi,
// papan jadwal ronda, kentongan bambu gantung, atap genteng terakota bersusun, & lentera malam.
tambahBangunan({
  nama: 'Pos ronda',
  tinggiPapan: 8,
  jenis: 'posRonda',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = 54, z = 111;
    const w = 5.4, d = 4.2;
    const meta = { punya3D: true };
    tambahUnit('posRonda', x, z, w, d, { tembus: true });

    // Tangga masuk 2 tingkat + lantai geladak papan kayu (kategori: 'lantai' agar mulus dinaiki, kenaikan <= 0.18m)
    tambahKolisi3D(x, 0.0, z + 2.35, 2.4, 0.26, 0.55, { kategori: 'lantai' });
    tambahKolisi3D(x, 0.0, z + 1.90, 2.4, 0.44, 0.55, { kategori: 'lantai' });
    tambahKolisi3D(x, 0.0, z, 5.0, 0.61, 3.6, { kategori: 'lantai' });

    // Dinding setengah belakang & kiri-kanan + pagar depan kiri/kanan + tiang & atap
    rintangan.push([x, z - 1.75, w, 0.35, meta]);
    tambahKolisi3D(x, 0.0, z - 1.75, w, 3.1, 0.35, { kategori: 'bangunan' });
    for (const s of [-1, 1]) {
      rintangan.push([x + s * 2.45, z + 0.15, 0.35, d - 1.05, meta]);
      tambahKolisi3D(x + s * 2.45, 0.0, z + 0.15, 0.35, 3.1, d - 1.05, { kategori: 'bangunan' });
      tambahKolisi3D(x + s * 1.85, 0.61, z + 1.65, 1.35, 0.92, 0.24, { kategori: 'bangunan' }); // pagar depan
    }
    tambahKolisi3D(x, 3.28, z, w + 0.9, 0.55, d + 1.1, { kategori: 'bangunan' }); // atap terakota

    // Bangku panjang belakang (z_lokal = -1.18) & meja kopi kecil samping (x_lokal = -1.75)
    tambahKolisi3D(x, 0.61, z - 1.18, 4.1, 0.42, 0.64, { kategori: 'objek' });
    tambahKolisi3D(x - 1.75, 0.61, z + 0.15, 0.85, 0.48, 1.05, { kategori: 'objek' });

    // Daftarkan 3 slot duduk di bangku Pos Ronda (menghadap depan +Z)
    if (typeof tambahTempatDuduk === 'function') {
      tambahTempatDuduk({
        id: 'pos_ronda_utama',
        nama: 'Pos Ronda',
        pose: 'duduk_pos',
        x,
        y: 0.61,
        yDasar: 0.61,
        z: z - 0.88,
        rotY: 0,
        radius: 4.5,
        kursi: [
          { x: x, y: 0.61, z: z - 0.88, rotY: 0 },
          { x: x - 1.15, y: 0.61, z: z - 0.88, rotY: 0 },
          { x: x + 1.15, y: 0.61, z: z - 0.88, rotY: 0 }
        ]
      });
    }
  },
  buat(g, b, { THREE, modeEtalase, kotak, silinder, kerucut, tulisan, warna, daftarAktor }) {
    const kayuTua = 0x5c3a21;
    const kayuSedang = 0x8a5a37;
    const kayuTerang = 0xb58352;
    const batu = 0x6b7280;
    const genteng = 0x9e472a;
    const gentengGelap = 0x7d351d;
    const w = 5.4, d = 4.2;

    // 1. Umpak batu kali penopang 6 tiang & balok kolong bawah geladak
    for (const px of [-2.42, 2.42]) {
      for (const pz of [-1.72, 0.0, 1.68]) {
        kotak(g, 0.34, 0.24, 0.34, batu, px, 0.12, pz);
        kotak(g, 0.24, 0.36, 0.24, kayuTua, px, 0.36, pz);
      }
    }
    for (const bz of [-1.5, -0.5, 0.5, 1.5]) {
      kotak(g, 5.05, 0.14, 0.16, kayuTua, 0, 0.47, bz);
    }

    // 2. Geladak papan kayu beralur + lis pinggir + tangga kayu 2 anak di depan
    kotak(g, 5.1, 0.08, 3.65, kayuSedang, 0, 0.58, 0);
    for (let pz = -1.55; pz <= 1.55; pz += 0.31) {
      kotak(g, 4.96, 0.015, 0.24, kayuTerang, 0, 0.62, pz);
    }
    kotak(g, 2.45, 0.18, 0.52, kayuSedang, 0, 0.15, 2.35);
    kotak(g, 2.45, 0.04, 0.54, kayuTerang, 0, 0.24, 2.35);
    kotak(g, 2.45, 0.18, 0.52, kayuSedang, 0, 0.34, 1.90);
    kotak(g, 2.45, 0.04, 0.54, kayuTerang, 0, 0.43, 1.90);

    // 3. Tiang utama berkaki siku penopang atap (6 tiang + belandar keliling)
    for (const px of [-2.42, 2.42]) {
      for (const pz of [-1.72, 1.68]) {
        kotak(g, 0.19, 2.72, 0.19, kayuTua, px, 1.96, pz);
        // Siku miring penyangga atap
        const sk = kotak(g, 0.10, 0.56, 0.10, kayuSedang, px * 0.88, 2.98, pz);
        sk.rotation.z = px > 0 ? 0.68 : -0.68;
      }
      kotak(g, 0.16, 2.72, 0.16, kayuTua, px, 1.96, 0.0);
      kotak(g, 0.16, 0.18, d - 0.4, kayuTua, px, 3.22, 0);
    }
    for (const pz of [-1.72, 1.68]) {
      kotak(g, w - 0.3, 0.18, 0.16, kayuTua, 0, 3.22, pz);
    }

    // 4. Dinding belakang & kiri-kanan berbilah vertikal rapi + pagar langkan teras depan
    kotak(g, w - 0.35, 0.92, 0.14, kayuSedang, 0, 1.08, -1.72);
    kotak(g, w - 0.25, 0.10, 0.20, kayuTua, 0, 1.56, -1.72); // lis sandaran atas belakang
    for (let bx = -2.1; bx <= 2.1; bx += 0.35) {
      kotak(g, 0.06, 0.92, 0.17, kayuTua, bx, 1.08, -1.72);
    }
    for (const sx of [-1, 1]) {
      kotak(g, 0.14, 0.90, d - 0.7, kayuSedang, sx * 2.42, 1.07, 0);
      kotak(g, 0.20, 0.10, d - 0.6, kayuTua, sx * 2.42, 1.54, 0);
      for (let bz = -1.4; bz <= 1.4; bz += 0.35) {
        kotak(g, 0.17, 0.90, 0.06, kayuTua, sx * 2.42, 1.07, bz);
      }
      // Pagar langkan depan kiri & kanan celah pintu masuk
      kotak(g, 1.32, 0.09, 0.14, kayuTua, sx * 1.78, 1.48, 1.68);
      kotak(g, 1.32, 0.08, 0.12, kayuTua, sx * 1.78, 0.76, 1.68);
      for (let rx = 1.24; rx <= 2.28; rx += 0.26) {
        kotak(g, 0.08, 0.66, 0.08, kayuSedang, sx * rx, 1.12, 1.68);
      }
    }

    // 5. Bangku panjang nyaman dengan sandaran + meja kopi, cangkir, termos, & papan jadwal ronda
    kotak(g, 4.2, 0.09, 0.66, kayuTerang, 0, 1.01, -1.18);   // papan duduk utama
    for (const kx of [-1.85, 0, 1.85]) {
      kotak(g, 0.12, 0.38, 0.56, kayuTua, kx, 0.81, -1.18);  // kaki bangku
    }
    kotak(g, 4.15, 0.42, 0.08, kayuTerang, 0, 1.34, -1.50);  // sandaran punggung bangku

    // Meja kopi kecil + termos biru + 2 cangkir hangat di sisi kiri
    kotak(g, 0.82, 0.07, 1.02, kayuTerang, -1.75, 1.07, 0.18);
    for (const mx of [-2.05, -1.45]) for (const mz of [-0.22, 0.58]) {
      kotak(g, 0.08, 0.44, 0.08, kayuTua, mx, 0.84, mz);
    }
    silinder(g, 0.08, 0.30, 0x2563eb, -1.88, 1.25, 0.08, 10);
    silinder(g, 0.06, 0.05, 0xe2e8f0, -1.88, 1.42, 0.08, 10);
    silinder(g, 0.05, 0.09, 0xf8fafc, -1.62, 1.15, 0.34, 8);
    silinder(g, 0.05, 0.09, 0xd97706, -1.66, 1.15, 0.12, 8);

    // Papan jadwal piket siskamling di dinding belakang
    kotak(g, 1.35, 0.78, 0.05, 0x1e3a2f, -0.5, 2.15, -1.63);
    kotak(g, 1.45, 0.06, 0.07, kayuTua, -0.5, 2.55, -1.63);
    kotak(g, 1.45, 0.06, 0.07, kayuTua, -0.5, 1.75, -1.63);
    for (let gy = 1.92; gy <= 2.36; gy += 0.14) {
      kotak(g, 1.05, 0.03, 0.02, 0xe2e8f0, -0.5, gy, -1.60);
    }

    // 6. Kentongan bambu berlubang gantung + tali + pemukul di tiang kanan depan
    silinder(g, 0.015, 0.44, kayuTua, 1.95, 2.86, 1.72, 6);
    silinder(g, 0.15, 0.92, 0x7c532d, 1.95, 2.26, 1.72, 12);
    kotak(g, 0.05, 0.44, 0.08, 0x1f1712, 1.95, 2.26, 1.85);   // celah rongga kentongan
    for (const ry of [1.86, 2.26, 2.66]) {
      silinder(g, 0.16, 0.04, 0x56391e, 1.95, ry, 1.72, 12); // ruas bambu
    }
    const pemukul = silinder(g, 0.025, 0.36, kayuTerang, 2.20, 2.18, 1.72, 8);
    pemukul.rotation.z = -0.35;

    // 7. Atap genteng terakota dua tingkat, kaso kayu, nok puncak, & papan nama POS RONDA jelas di atas atap depan
    for (const s of [-1, 1]) {
      const miring = kotak(g, w + 1.0, 0.14, d * 0.72, genteng, 0, 3.68, s * 1.15);
      miring.rotation.x = s * 0.44;
      kotak(g, w + 1.04, 0.08, 0.18, gentengGelap, 0, 3.16, s * 2.40).rotation.x = s * 0.44;
    }
    kotak(g, w + 1.08, 0.18, 0.28, gentengGelap, 0, 4.24, 0); // nok puncak atap
    kotak(g, w - 0.1, 0.34, 0.24, warna.putih, 0, 3.55, 0);   // sopi-sopi plafon atas
    // Bingkai papan nama dipasang langsung di muka atap depan (z = +2.28, y = 3.62) agar tidak tertutup overhang atap
    kotak(g, 3.72, 0.76, 0.12, kayuTua, 0, 3.64, 2.22);
    tulisan(g, 'POS RONDA', 3.5, '#244a32', 0, 3.64, 2.30);

    // 8. Lentera teras gantung yang otomatis menyala hangat di malam/sore/hujan
    silinder(g, 0.015, 0.34, 0x1e242b, 0, 3.05, 0.45, 6);
    kotak(g, 0.28, 0.06, 0.28, 0x1e242b, 0, 2.86, 0.45);
    const matLentera = new THREE.MeshLambertMaterial({ color: 0xfff3c4, emissive: 0x3b3220 });
    const kacaLentera = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.24, 0.20), matLentera);
    kacaLentera.position.set(0, 2.71, 0.45);
    g.add(kacaLentera);
    kotak(g, 0.24, 0.05, 0.24, 0x1e242b, 0, 2.57, 0.45);

    const berkasPos = [];
    const pendarPos = [];
    if (typeof buatBerkasVolumetrik === 'function') {
      berkasPos.push(buatBerkasVolumetrik(THREE, g, {
        x: 0, y: 2.56, z: 0.45, radiusDekat: 0.25, radiusJauh: 2.8, panjang: 2.2,
        warna: 0xffe4ad, opacity: 0.10, kemiringan: Math.PI / 2
      }));
    }
    if (typeof buatPendarTanahOtonom === 'function') {
      pendarPos.push(buatPendarTanahOtonom(THREE, g, {
        x: 0, y: 0.635, z: 0.2, lebar: 4.4, panjang: 3.6, warna: 0xffdfa0, opacity: 0.12
      }));
    }
      if (typeof daftarkanLampuOtonom === 'function') {
      daftarkanLampuOtonom({
        tipe: 'jalan',
        grup: g,
        posisiLokal: [{ x: 0, y: 2.48, z: 0.45 }],
        panelMaterial: [matLentera],
        berkas: berkasPos,
        pendar: pendarPos,
        warnaNyala: 0xffdf94,
        warnaSore: 0xffc668,
        warnaMati: 0x3b3220,
        warnaCahaya: 0xffd996,
        jarak: 16,
        intensitasMalam: 1.15,
        intensitasSore: 0.55
      });
    }

    // 9. Dua petugas Hansip jaga Pos Ronda (1 membantu Polisi/curanmor, 1 siaga Pos Ronda + Motor Patroli Hansip untuk menjemput di jalan)
    const entitasDunia = [];
    let hansip = null;
    let hansipPendamping = null;
    let motorHansip = null;
    const pasangCangkirHansip = (karH) => {
      if (typeof buatProperti === 'function' && karH.userData.sendi?.lenganKanan?.siku) {
        const cangkir = buatProperti('cangkirKopi', THREE);
        if (cangkir) {
          cangkir.position.set(0.04, -0.365, 0.06);
          cangkir.rotation.set(1.45, 0, 0);
          cangkir.scale.setScalar(1.22);
          cangkir.visible = true;
          karH.userData.sendi.lenganKanan.siku.add(cangkir);
          karH.userData.cangkirKopi = cangkir;
        }
      }
    };
    if (typeof buatProperti === 'function') {
      motorHansip = buatProperti('motorHansip', THREE, g, { x: 4.4, y: 0.1, z: 2.8, putarY: Math.PI, tanpaLOD: true });
      if (motorHansip) entitasDunia.push(motorHansip);
    }
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const dtHansip = DAFTAR_TOKOH.find(tk => tk.nama === 'Hansip');
      if (dtHansip) {
        hansip = buatKarakter(THREE, { ...dtHansip, lambai: false });
        const skH = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtHansip.tinggi || 1.0) : 0.72;
        hansip.scale.setScalar(skH);
        // Mulai duduk santai di bangku kanan dalam Pos Ronda sambil ngopi
        hansip.position.set(1.15, 0.61, -0.88);
        hansip.rotation.y = 0;
        hansip.userData.peranHansip = true;
        hansip.userData.peranPosHansip = 'utama';
        pasangCangkirHansip(hansip);
        g.add(hansip);
        if (typeof daftarAktor === 'function') daftarAktor(hansip);
        entitasDunia.push(hansip);

        // Hansip ke-2: selalu siaga menjaga Pos Ronda & mengendarai Motor Hansip untuk menjemput rekannya saat pulang jalan kaki
        hansipPendamping = buatKarakter(THREE, { ...dtHansip, lambai: false });
        hansipPendamping.scale.setScalar(skH);
        hansipPendamping.position.set(-1.15, 0.61, -0.88);
        hansipPendamping.rotation.y = 0;
        hansipPendamping.userData.peranHansip = true;
        hansipPendamping.userData.peranPosHansip = 'pendamping';
        pasangCangkirHansip(hansipPendamping);
        g.add(hansipPendamping);
        if (typeof daftarAktor === 'function') daftarAktor(hansipPendamping);
        entitasDunia.push(hansipPendamping);
      }
    }
    g.userData.entitasDunia = entitasDunia;
    if (!modeEtalase && hansip && typeof daftarkanHansipAI === 'function') {
      const wx = b ? b.x : 54, wz = b ? b.z : 111;
      daftarkanHansipAI({
        id: 'hansip_pos_ronda',
        peranPos: 'utama',
        hansip,
        posStandby: { x: wx + 1.15, y: 0.61, z: wz - 0.88, rotY: 0 },
        posStandbyLuar: { x: wx + 1.15, y: 0.1, z: wz + 3.2, rotY: 0 },
        posTanggaDepan: { x: wx, y: 0.1, z: wz + 2.8 }
      });
      if (hansipPendamping) {
        daftarkanHansipAI({
          id: 'hansip_pendamping_pos_ronda',
          peranPos: 'pendamping',
          hansip: hansipPendamping,
          motorHansip,
          posMotorAwal: { x: wx + 4.4, y: 0.1, z: wz + 2.8, rotY: Math.PI },
          targetDijemputId: 'hansip_pos_ronda',
          posStandby: { x: wx - 1.15, y: 0.61, z: wz - 0.88, rotY: 0 },
          posStandbyLuar: { x: wx - 1.15, y: 0.1, z: wz + 3.2, rotY: 0 },
          posTanggaDepan: { x: wx, y: 0.1, z: wz + 2.8 }
        });
      }
    }
  }
});
