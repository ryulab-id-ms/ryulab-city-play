// Area Hutan Keramat ('Hutan Keramat') — hutan rimbun di belakang Pemakaman (-245, -35)
// yang membentang ke area hutan lebat hingga lereng Gunung Barat (-265, -265) dekat Curug (-167, -186),
// dihuni oleh 10 karakter hantu Nusantara lengkap dengan animasi khas masing-masing.
tambahBangunan({
  nama: 'Hutan Keramat',
  tinggiPapan: 15,
  jenis: 'hutan_keramat',
  rencana({ tambahUnit }) {
    // Pusat area berada di hutan belakang kuburan & jalur menuju gunung dekat curug (tanpa meratakan lereng gunung alami)
    tambahUnit('hutan_keramat', -295, -110, 128, 220, { tembus: true });
  },
  buat(g, b, { THREE, modeEtalase, kotak, silinder, kerucut, tulisan, daftarAktor }) {
    const wx = b ? b.x : -295;
    const wz = b ? b.z : -110;
    const mukaAir = typeof MUKA_AIR !== 'undefined' ? MUKA_AIR : -1.2;
    const ambilTinggi = (xDunia, zDunia) => {
      if (modeEtalase) return 0;
      if (typeof tinggiPeta === 'function') return Math.max(tinggiPeta(xDunia, zDunia), mukaAir + 0.35);
      return 1.2;
    };

    // 1. Papan penanda gerbang kayu HUTAN KERAMAT di tepi Setapak Hutan Keramat (-288, -108)
    const lxGerbang = modeEtalase ? 0 : (-288 - wx);
    const lzGerbang = modeEtalase ? -8 : (-105 - wz);
    const yG = ambilTinggi(wx + lxGerbang, wz + lzGerbang);
    kotak(g, 0.24, 3.2, 0.24, 0x3b281c, lxGerbang - 2.6, yG + 1.5, lzGerbang);
    kotak(g, 0.24, 3.2, 0.24, 0x3b281c, lxGerbang + 2.6, yG + 1.5, lzGerbang);
    kotak(g, 5.6, 0.24, 0.28, 0x3b281c, lxGerbang, yG + 3.05, lzGerbang);
    tulisan(g, 'HUTAN KERAMAT', 5.2, '#450a0a', lxGerbang, yG + 2.75, lzGerbang + 0.16);

    // 2. Pepohonan hutan lebat realistis (dunia/pohon.js + InstancedMesh: hanya 3 Draw Call menggantikan ~260 Mesh!)
    let benih = 73;
    const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
    const jumlahPohon = modeEtalase ? 16 : 95;
    const daftarCemaraKeramat = [];
    const daftarKeringKeramat = [];
    for (let i = 0; i < jumlahPohon; i++) {
      let txDunia, tzDunia;
      if (modeEtalase) {
        const a = (i / jumlahPohon) * Math.PI * 2;
        txDunia = wx + Math.cos(a) * (10 + (i % 3) * 2.5);
        tzDunia = wz + Math.sin(a) * (10 + (i % 3) * 2.5);
      } else if (i < 42) {
        // Zona A: Hutan belakang kuburan Pemakaman (-345..-275, z: -85..+14)
        txDunia = -345 + acak() * 70;
        tzDunia = -85 + acak() * 99;
      } else {
        // Zona B: Hutan lebat naik hingga lereng Gunung dekat Curug (-335..-220, z: -215..-80)
        txDunia = -335 + acak() * 115;
        tzDunia = -215 + acak() * 135;
      }
      // Sisakan koridor kecil di sekitar jalan setapak
      if (!modeEtalase && Math.abs(txDunia - (-288)) < 4.5 && tzDunia > -115 && tzDunia < -62) continue;
      if (!modeEtalase && Math.abs(tzDunia - (-67)) < 4.5 && txDunia > -294 && txDunia < -208) continue;

      const lx = txDunia - wx;
      const lz = tzDunia - wz;
      const yT = ambilTinggi(txDunia, tzDunia);
      const s = 0.9 + acak() * 0.82;
      const sy = s * (0.92 + acak() * 0.24);
      const rot = acak() * 6.28;
      if (i % 4 === 0) daftarKeringKeramat.push({ x: lx, y: yT, z: lz, sx: s, sy, sz: s, putar: rot });
      else daftarCemaraKeramat.push({ x: lx, y: yT, z: lz, sx: s, sy, sz: s, putar: rot });
    }
    if (typeof buatInstancedPohonRealistis === 'function' && typeof THREE.InstancedMesh === 'function') {
      if (daftarCemaraKeramat.length) {
        buatInstancedPohonRealistis(THREE, g, daftarCemaraKeramat, {
          jenis: 'cemara',
          batang: { warnaGelap: 0x2c1d14, warnaTengah: 0x3e2a1d, warnaTerang: 0x4f3626 },
          daun: { warnaGelap: 0x0d2618, warnaTengah: 0x163d28, warnaUjung: 0x255a3b }
        });
      }
      if (daftarKeringKeramat.length && typeof buatGeometriPohonKering === 'function') {
        const geoK = buatGeometriPohonKering(THREE);
        const matK = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
        const mK = new THREE.InstancedMesh(geoK, matK, daftarKeringKeramat.length);
        const bK = new THREE.Object3D();
        for (let i = 0; i < daftarKeringKeramat.length; i++) {
          const d = daftarKeringKeramat[i];
          bK.position.set(d.x, d.y, d.z);
          bK.scale.set(d.sx, d.sy, d.sz);
          bK.rotation.set(0, d.putar, 0);
          bK.updateMatrix();
          mK.setMatrixAt(i, bK.matrix);
        }
        if (mK.instanceMatrix) mK.instanceMatrix.needsUpdate = true;
        mK.frustumCulled = false;
        g.add(mK);
      }
    } else {
      for (const d of daftarCemaraKeramat) {
        silinder(g, 0.22 * d.sx, 2.6 * d.sy, 0x4a3525, d.x, d.y + 1.2 * d.sy, d.z, 6);
        kerucut(g, 2.0 * d.sx, 4.4 * d.sy, 0x16412b, d.x, d.y + 3.9 * d.sy, d.z, 7);
      }
      for (const d of daftarKeringKeramat) {
        silinder(g, 0.22 * d.sx, 2.6 * d.sy, 0x3b2d26, d.x, d.y + 1.2 * d.sy, d.z, 6);
      }
    }

    // 3. Penempatan 10 Karakter Hantu di Hutan Belakang Kuburan & Hutan Lebat Gunung Dekat Curug
    const daftarPenempatanHantu = [
      // Zona 1: Hutan di belakang kuburan Pemakaman (-245, -35)
      { namaTokoh: 'Pocong',              gerak: 'hantu_pocong',              xDunia: -280, zDunia: -36, zona: 'Hutan Belakang Kuburan', rx: 3.5, rz: 4.5, kec: 0.48, terbang: 0 },
      { namaTokoh: 'Kuntilanak',          gerak: 'hantu_kuntilanak',          xDunia: -294, zDunia: -52, zona: 'Hutan Belakang Kuburan', rx: 6.0, rz: 5.0, kec: 0.36, terbang: 0.12 },
      { namaTokoh: 'Tuyul',               gerak: 'hantu_tuyul',               xDunia: -277, zDunia: -19, zona: 'Hutan Belakang Kuburan', rx: 4.8, rz: 4.0, kec: 0.72, terbang: 0 },
      { namaTokoh: 'Sundel Bolong',       gerak: 'hantu_sundelbolong',        xDunia: -310, zDunia: -34, zona: 'Hutan Belakang Kuburan', rx: 5.5, rz: 5.2, kec: 0.32, terbang: 0.08 },
      { namaTokoh: 'Tengkorak',           gerak: 'hantu_tengkorak',           xDunia: -290, zDunia: -5,  zona: 'Hutan Belakang Kuburan', rx: 5.0, rz: 4.2, kec: 0.44, terbang: 0 },
      // Zona 2: Hutan lebat menanjak hingga ke Gunung dekat Curug (-167, -186 / -265, -265)
      { namaTokoh: 'Hantu Suster Ngesot', gerak: 'hantu_suster_ngesot',       xDunia: -292, zDunia: -96, zona: 'Hutan Lebat Gunung Curug', rx: 4.2, rz: 3.8, kec: 0.30, terbang: 0 },
      { namaTokoh: 'Genderewo',           gerak: 'hantu_genderewo',           xDunia: -308, zDunia: -136, zona: 'Hutan Lebat Gunung Curug', rx: 6.2, rz: 5.5, kec: 0.28, terbang: 0 },
      { namaTokoh: 'Lampor',              gerak: 'hantu_lampor',              xDunia: -268, zDunia: -162, zona: 'Hutan Lebat Gunung Curug', rx: 8.5, rz: 7.0, kec: 0.56, terbang: 0.15 },
      { namaTokoh: 'Banaspati',           gerak: 'hantu_banaspati',           xDunia: -242, zDunia: -176, zona: 'Hutan Lebat Gunung Curug', rx: 7.5, rz: 6.5, kec: 0.62, terbang: 0.35 },
      { namaTokoh: 'Kuyang',              gerak: 'hantu_kuyang',              xDunia: -225, zDunia: -186, zona: 'Hutan Lebat Gunung Curug', rx: 7.0, rz: 6.2, kec: 0.52, terbang: 0.65 }
    ];

    const entitasDunia = [];
    const daftarHantu = [];
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const cariTokoh = (nm) => DAFTAR_TOKOH.find(tk => tk && tk.nama === nm) || null;
      const skalaTokoh = (dt) => (typeof skalaProporsionalPeta === 'function'
        ? skalaProporsionalPeta(dt.tinggi || 1.0)
        : 0.72 * (dt.tinggi || 1.0));

      daftarPenempatanHantu.forEach((cfg, idx) => {
        const dt = cariTokoh(cfg.namaTokoh);
        if (!dt) return;
        const kar = buatKarakter(THREE, { ...dt, lambai: false, ransel: false });
        kar.scale.setScalar(skalaTokoh(dt));
        const lx = cfg.xDunia - wx;
        const lz = cfg.zDunia - wz;
        const yH = ambilTinggi(cfg.xDunia, cfg.zDunia) + (cfg.terbang || 0);
        kar.position.set(lx, yH, lz);
        kar.rotation.y = idx * 0.7;
        kar.userData.nama = dt.nama;
        kar.userData.namaTokoh = dt.nama;
        kar.userData.berkasKarakter = dt.berkas || '';
        kar.userData.kategori = 'hantu';
        kar.userData.gayaHantu = dt.gayaHantu || '';
        kar.userData.gerakHantu = cfg.gerak;
        kar.userData.zonaHantu = cfg.zona;
        kar.userData.lokasi = 'Hutan Keramat';

        g.add(kar);
        daftarAktor(kar);
        entitasDunia.push(kar);
        daftarHantu.push({
          nama: dt.nama,
          berkas: dt.berkas || '',
          gerak: cfg.gerak,
          zona: cfg.zona,
          aktor: kar,
          pusatX: cfg.xDunia,
          pusatZ: cfg.zDunia,
          yDasar: yH,
          tinggiTerbang: cfg.terbang || 0,
          radiusX: cfg.rx,
          radiusZ: cfg.rz,
          kecepatan: cfg.kec,
          fase: idx * 1.25
        });
      });

      if (typeof daftarkanSistemHantu === 'function') {
        daftarkanSistemHantu({ daftarHantu });
      }
    }
    g.userData.entitasDunia = entitasDunia;
  }
});

