// Area Pemancingan & Ekosistem Tepi Danau ('Pemancingan Danau', pusat air -240, 190)
// Menempatkan 10 pemancing bernama (karakter/danau/*.js) duduk bersila di atas tikar berpancang di bawah payung
// sambil memegang joran lentur, dilengkapi wadah jaring KOJA tercelup air di samping masing-masing spot,
// 7 jenis ikan hidup dengan variasi ukuran (kecil, sedang, besar, monster), gelembung air, eceng gondok, teratai,
// rumput pinggir danau, serta VFX riak/percikan renang ikan.
tambahBangunan({
  nama: 'Pemancingan Danau',
  tinggiPapan: 14,
  jenis: 'danau_pemancingan',
  rencana({ tambahUnit }) {
    tambahUnit('danau_pemancingan', -240, 190, 114, 114, { tembus: true });
  },
  buat(g, b, { THREE, modeEtalase, daftarAktor }) {
    const wx = b ? b.x : -240;
    const wz = b ? b.z : 190;
    const mukaAir = typeof MUKA_AIR !== 'undefined' ? MUKA_AIR : -1.2;
    const radiusTepi = 51.8;
    const ambilTinggi = (x, z) => {
      if (modeEtalase) return 0;
      if (typeof tinggiPeta === 'function') return Math.max(tinggiPeta(x, z), mukaAir + 0.42);
      return 0.42;
    };

    const daftarSpot = [
      { namaTokoh: 'Pak Herman (Pemancing)',   sudutDeg: -48,  warnaPayung: 0x16a34a, warnaTikar: 0xd4a359, warnaJoran: 0x1e293b },
      { namaTokoh: 'Mas Arif (Pemancing)',     sudutDeg: -24,  warnaPayung: 0x0284c7, warnaTikar: 0xc2955d, warnaJoran: 0x0f172a },
      { namaTokoh: 'Pak Jono (Pemancing)',     sudutDeg: 18,   warnaPayung: 0xd97706, warnaTikar: 0xd9ad64, warnaJoran: 0x7c2d12 },
      { namaTokoh: 'Kang Ujang (Pemancing)',   sudutDeg: 48,   warnaPayung: 0x15803d, warnaTikar: 0xc79a56, warnaJoran: 0x14532d },
      { namaTokoh: 'Mas Bagas (Pemancing)',    sudutDeg: 78,   warnaPayung: 0x4f46e5, warnaTikar: 0xd4a359, warnaJoran: 0x1e3a8a },
      { namaTokoh: 'Pak Bambang (Pemancing)',  sudutDeg: 108,  warnaPayung: 0x0f766e, warnaTikar: 0xc99c58, warnaJoran: 0x134e4a },
      { namaTokoh: 'Bu Wati (Pemancing)',      sudutDeg: 138,  warnaPayung: 0xdb2777, warnaTikar: 0xdab06a, warnaJoran: 0x831843 },
      { namaTokoh: 'Mas Rizky (Pemancing)',    sudutDeg: 168,  warnaPayung: 0xea580c, warnaTikar: 0xc89855, warnaJoran: 0x7c2d12 },
      { namaTokoh: 'Kakek Maman (Pemancing)',  sudutDeg: -160, warnaPayung: 0x64748b, warnaTikar: 0xd4a359, warnaJoran: 0x44403c },
      { namaTokoh: 'Mbak Nisa (Pemancing)',    sudutDeg: -132, warnaPayung: 0x0891b2, warnaTikar: 0xdcb26c, warnaJoran: 0x164e63 }
    ];

    const entitasDunia = [];
    const daftarPemancing = [];
    const daftarIkan = [];
    const daftarKoja = [];
    const daftarGelembung = [];
    const cariTokoh = (nm) => (typeof DAFTAR_TOKOH !== 'undefined' ? DAFTAR_TOKOH.find(tk => tk && tk.nama === nm) : null);
    const skalaTokoh = (dt) => (typeof skalaProporsionalPeta === 'function'
      ? skalaProporsionalPeta(dt.tinggi || 1.0)
      : 0.72 * (dt.tinggi || 1.0));

    // 1. Tanaman alam Danau: rumput pinggir danau, rumpun daun teratai berbunga, & daun eceng gondok
    if (typeof buatProperti === 'function') {
      const jumlahRumput = modeEtalase ? 8 : 26;
      const rRumput = modeEtalase ? 13.5 : 46.5;
      for (let i = 0; i < jumlahRumput; i++) {
        const ang = (i / jumlahRumput) * Math.PI * 2 + 0.14;
        const lx = Math.cos(ang) * rRumput;
        const lz = Math.sin(ang) * rRumput;
        const yR = ambilTinggi(wx + lx, wz + lz) - 0.08;
        buatProperti('rumputPinggirDanau', THREE, g, {
          x: lx, y: yR, z: lz,
          putarY: ang * 1.7,
          skala: 0.9 + (i % 3) * 0.18,
          tanpaLOD: modeEtalase
        });
      }

      const jumlahTanamanAir = modeEtalase ? 4 : 14;
      const rAirTepi = modeEtalase ? 8.2 : 35.5;
      for (let i = 0; i < jumlahTanamanAir; i++) {
        const ang = (i / jumlahTanamanAir) * Math.PI * 2 + 0.25;
        const rVar = rAirTepi - (i % 3) * (modeEtalase ? 0.6 : 2.6);
        const lx = Math.cos(ang) * rVar;
        const lz = Math.sin(ang) * rVar;
        if (i % 2 === 0) {
          buatProperti('daunTeratai', THREE, g, {
            x: lx, y: mukaAir + 0.02, z: lz,
            skala: 1.05 + (i % 2) * 0.2,
            warnaBunga: i % 4 === 0 ? 0xf472b6 : 0xfdf2f8,
            putarY: ang,
            tanpaLOD: modeEtalase
          });
        } else {
          buatProperti('daunEcengGondok', THREE, g, {
            x: lx, y: mukaAir + 0.02, z: lz,
            skala: 1.05 + (i % 2) * 0.18,
            putarY: ang,
            tanpaLOD: modeEtalase
          });
        }
      }

      // Gelembung udara naik dari dasar air di beberapa titik danau
      const jumlahGelembungTepi = modeEtalase ? 3 : 8;
      for (let i = 0; i < jumlahGelembungTepi; i++) {
        const ang = (i / jumlahGelembungTepi) * Math.PI * 2 + 0.5;
        const rG = modeEtalase ? 5.5 : (18 + (i % 3) * 7.5);
        const gb = buatProperti('gelembungAir', THREE, g, {
          x: Math.cos(ang) * rG,
          y: mukaAir - 1.15,
          z: Math.sin(ang) * rG,
          tinggiNaik: 1.15,
          tanpaLOD: modeEtalase
        });
        if (gb) daftarGelembung.push(gb);
      }
    }

    // 2. 10 Spot Memancing (tikar + payung + pemancing bernama + joran lentur + koja tercelup air)
    daftarSpot.forEach((spot, idx) => {
      const rad = (spot.sudutDeg * Math.PI) / 180;
      const rPakai = modeEtalase ? 12 : radiusTepi;
      const lx = Math.cos(rad) * rPakai;
      const lz = Math.sin(rad) * rPakai;
      const yTanah = ambilTinggi(wx + lx, wz + lz) + 0.04;
      const hadapDanau = Math.atan2(-lx, -lz);

      // Posisi koja tercelup air tepat di tepi perairan sebelah kiri/depan tiap pemancing
      const radKoja = ((spot.sudutDeg + 4.2) * Math.PI) / 180;
      const rKoja = modeEtalase ? 9.2 : 41.2;
      const kx = Math.cos(radKoja) * rKoja;
      const kz = Math.sin(radKoja) * rKoja;
      let kojaObj = null;
      let kojaState = null;

      if (typeof buatProperti === 'function') {
        buatProperti('tikarPayungMancing', THREE, g, {
          x: lx, y: yTanah, z: lz,
          putarY: hadapDanau,
          warna: spot.warnaPayung,
          warnaTikar: spot.warnaTikar,
          tanpaLOD: modeEtalase
        });

        kojaObj = buatProperti('koja', THREE, g, {
          x: kx, y: mukaAir + 0.02, z: kz,
          putarY: Math.atan2(-kx, -kz),
          tanpaLOD: modeEtalase
        });
        // Isi awal beberapa koja (#0 & #2) dengan ikan tangkapan agar langsung terlihat gerak & percikannya
        if (kojaObj && idx % 3 === 0 && typeof masukkanIkanKeKoja === 'function') {
          masukkanIkanKeKoja(kojaObj, { jenis: idx === 0 ? 'ikanNila' : 'ikanMasOrange', ukuran: 'kecil', beratSkala: 0.78 }, THREE);
        }
        if (kojaObj && !modeEtalase && typeof buatStateFisikaKoja === 'function') {
          kojaState = buatStateFisikaKoja(kojaObj, {
            id: `koja_pemancing_${idx + 1}`,
            x: wx + kx,
            yDasar: mukaAir + 0.02,
            z: wz + kz,
            fase: idx * 0.9
          });
          daftarKoja.push(kojaState);
        }
      }

      if (!modeEtalase && typeof buatKarakter === 'function') {
        const dt = cariTokoh(spot.namaTokoh);
        if (!dt) return;
        const kar = buatKarakter(THREE, { ...dt, lambai: false, ransel: false });
        kar.scale.setScalar(skalaTokoh(dt));
        kar.position.set(lx, yTanah + 0.06, lz);
        kar.rotation.y = hadapDanau;
        kar.userData.nama = dt.nama;
        kar.userData.namaTokoh = dt.nama;
        kar.userData.berkasKarakter = dt.berkas || '';
        kar.userData.aktivitasDanau = 'Memancing';
        kar.userData.kategoriUsia = dt.kategoriUsia || 'Dewasa';
        kar.userData.lokasi = 'Danau';

        let joran = null;
        if (typeof buatProperti === 'function' && kar.userData.sendi && kar.userData.sendi.lenganKanan && kar.userData.sendi.lenganKanan.siku) {
          joran = buatProperti('joranPancing', THREE, kar.userData.sendi.lenganKanan.siku, {
            x: 0.02, y: -0.35, z: 0.05,
            warna: spot.warnaJoran,
            sudutSenar: -0.96,
            panjangSenar: 2.1,
            tanpaLOD: true
          });
          if (joran && joran.rotation) {
            joran.rotation.x = 2.20;
            joran.rotation.y = 0;
            joran.rotation.z = 0;
          }
          if (joran && joran.scale && typeof joran.scale.setScalar === 'function') {
            joran.scale.setScalar(1.36);
          }
          kar.userData.joranPancing = joran;
        }

        const dirX = Math.sin(hadapDanau);
        const dirZ = Math.cos(hadapDanau);
        g.add(kar);
        daftarAktor(kar);
        entitasDunia.push(kar);
        daftarPemancing.push({
          nama: dt.nama,
          berkas: dt.berkas,
          aktor: kar,
          joran,
          koja: kojaObj,
          kojaState,
          titikKail: { x: wx + lx + dirX * 5.2, z: wz + lz + dirZ * 5.2 },
          titikTepi: { x: wx + lx + dirX * 2.2, z: wz + lz + dirZ * 2.2 },
          fase: idx * 1.45,
          strike: null
        });
      }
    });

    // 3. Kawanan 7 jenis Ikan Danau dengan variasi 4 ukuran (kecil, sedang, besar, monster)
    const jenisIkanDanau = ['ikanNila', 'ikanBawal', 'ikanPatin', 'ikanLele', 'ikanNilem', 'ikanMasOrange', 'ikanMasBiasa'];
    const polaUkuran = ['kecil', 'sedang', 'besar', 'kecil', 'sedang', 'monster', 'sedang', 'kecil', 'besar', 'sedang', 'kecil', 'besar', 'sedang', 'monster'];
    if (typeof buatIkan === 'function') {
      const totalIkan = modeEtalase ? 7 : 14;
      for (let i = 0; i < totalIkan; i++) {
        const idIkan = jenisIkanDanau[i % jenisIkanDanau.length];
        const idUk = polaUkuran[i % polaUkuran.length];
        const aturanUk = typeof ambilAturanUkuranIkan === 'function'
          ? ambilAturanUkuranIkan(idUk)
          : { id: idUk, skalaMesh: 1.0, kekuatanTarik: 1.0 };

        const ang = (i / totalIkan) * Math.PI * 2;
        const rIkan = modeEtalase ? 4.2 : (10 + (i % 4) * 6.5);
        const ix = Math.cos(ang) * rIkan;
        const iz = Math.sin(ang) * rIkan;
        const kedalaman = 0.38 + (i % 3) * 0.34;
        const meshIkan = buatIkan(idIkan, THREE, g, {
          x: ix,
          y: mukaAir - kedalaman,
          z: iz,
          skala: aturanUk.skalaMesh,
          putarY: ang + Math.PI * 0.5
        });
        if (!meshIkan) continue;
        entitasDunia.push(meshIkan);

        let gelembungIkan = null;
        if (typeof buatProperti === 'function' && i % 2 === 0) {
          gelembungIkan = buatProperti('gelembungAir', THREE, g, {
            x: ix,
            y: mukaAir - kedalaman + 0.08,
            z: iz,
            jumlah: 5,
            tinggiNaik: 0.75,
            tanpaLOD: true
          });
          if (gelembungIkan) entitasDunia.push(gelembungIkan);
        }

        const konfIkan = typeof DAFTAR_IKAN !== 'undefined' ? DAFTAR_IKAN[idIkan] : null;
        if (!modeEtalase && typeof buatStateFisikaIkan === 'function') {
          daftarIkan.push(buatStateFisikaIkan({
            id: `${idIkan}_${i + 1}`,
            jenis: idIkan,
            nama: (konfIkan && konfIkan.nama) || idIkan,
            ukuran: aturanUk.id,
            skalaDasar: aturanUk.skalaMesh,
            kekuatanTarik: aturanUk.kekuatanTarik,
            mesh: meshIkan,
            gelembung: gelembungIkan,
            pusat: { x: wx, z: wz },
            mukaAir,
            x: wx + ix,
            y: mukaAir - kedalaman,
            z: wz + iz,
            kedalaman,
            sudutAwal: ang + Math.PI * 0.5,
            kecepatanDasar: (konfIkan && konfIkan.kecepatanDasar) || 1.2,
            fase: i * 0.85
          }));
        }
      }
    }

    let vfxIkan = null;
    if (!modeEtalase && typeof buatSistemVfxIkanBerenang === 'function') {
      const wadahVfx = new THREE.Group();
      wadahVfx.position.set(-wx, 0, -wz);
      g.add(wadahVfx);
      vfxIkan = buatSistemVfxIkanBerenang(THREE, wadahVfx, { mukaAir });
    }

    if (!modeEtalase && typeof daftarkanSistemDanau === 'function') {
      daftarkanSistemDanau({
        THREE,
        pusat: { x: wx, z: wz },
        mukaAir,
        daftarPemancing,
        daftarIkan,
        daftarKoja,
        daftarGelembung,
        vfxIkan
      });
    }
    g.userData.entitasDunia = entitasDunia;
  }
});
