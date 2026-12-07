// Area Pantai Pasir Putih ('Pantai') di belakang Danau dekat kaki Gunung Teh (-255, 295)
// Menampilkan hamparan pasir putih, mekanisme ombak kecil + buih ombak laut, pohon kelapa, payung & kursi berjemur,
// menara penjaga pantai, papan selancar, serta 25 karakter pantai dari file masing-masing di karakter/pantai/*.js
// (tanpa penanda HUD melayang di atas kepala karakter).
tambahBangunan({
  nama: 'Pantai',
  tinggiPapan: 15,
  jenis: 'pantai',
  rencana({ tambahUnit, tambahKolisi3D }) {
    const x = -255, z = 295;
    tambahUnit('pantai', x, z, 124, 108, { tembus: true });
    // Kolisi 2 Menara Penjaga Pantai di sisi pasir kering
    tambahKolisi3D(x - 30, 0, z - 11, 3.4, 5.2, 3.4, { kategori: 'bangunan' });
    tambahKolisi3D(x + 30, 0, z - 11, 3.4, 5.2, 3.4, { kategori: 'bangunan' });
  },
  buat(g, b, { THREE, modeEtalase, kotak, silinder, tulisan, daftarAktor }) {
    const wx = b ? b.x : -255;
    const wz = b ? b.z : 295;
    const mukaAir = typeof MUKA_AIR !== 'undefined' ? MUKA_AIR : -1.2;
    const zBibirLokal = 8; // z dunia = 303 (perbatasan pasir putih & air laut)

    // 1. Hamparan Pasir Putih lembut yang melandai dari area kering (-Z) ke bibir laut (+Z)
    const pasirPutih = 0xf7f0de;
    const pasirBasah = 0xe7d9b8;
    const pelatPasirKering = kotak(g, 128, 0.36, 48, pasirPutih, 0, 0.28, -21);
    pelatPasirKering.rotation.x = 0.014;
    const pelatPasirBasah = kotak(g, 130, 0.30, 15, pasirBasah, 0, -0.58, 7.2);
    pelatPasirBasah.rotation.x = 0.125;

    // 2. Permukaan air laut pantai dengan mekanisme ombak kecil (subdivided PlaneGeometry)
    const geoOmbak = new THREE.PlaneGeometry(136, 74, 34, 20);
    if (typeof geoOmbak.rotateX === 'function') geoOmbak.rotateX(-Math.PI / 2);
    const matOmbak = new THREE.MeshLambertMaterial({
      color: 0x22a6c9,
      transparent: true,
      opacity: 0.84,
      side: THREE.DoubleSide
    });
    const ombakMesh = new THREE.Mesh(geoOmbak, matOmbak);
    ombakMesh.position.set(0, mukaAir + 0.08, 42);
    ombakMesh.userData.ombakPantai = true;
    g.add(ombakMesh);

    // 4 garis buih putih tipis yang bergulung menyapu bibir pasir putih secara bergantian
    const buihList = [];
    for (let i = 0; i < 4; i++) {
      const matBuih = new THREE.MeshBasicMaterial({
        color: 0xf0f9ff,
        transparent: true,
        opacity: 0.62,
        side: THREE.DoubleSide
      });
      const lebarB = 114 - i * 4;
      const meshBuih = new THREE.Mesh(new THREE.BoxGeometry(lebarB, 0.05, 1.35), matBuih);
      const zAwal = zBibirLokal + 5.5 + i * 2.4;
      const yDasar = mukaAir + 0.16;
      meshBuih.position.set((i % 2 === 0 ? -1 : 1) * 2.5, yDasar, zAwal);
      g.add(meshBuih);
      buihList.push({
        mesh: meshBuih,
        zAwal,
        yDasar,
        jarakSapu: 6.2 + i * 0.9,
        fase: i * 0.25
      });
    }

    // 3. Gapura kayu gerbang masuk Pantai di sisi selatan-barat (-Z, menghadap Setapak Pantai)
    const kayu = 0x8a5a37;
    for (const sx of [-3.6, 3.6]) {
      kotak(g, 0.34, 4.1, 0.34, kayu, sx, 2.35, -43);
    }
    kotak(g, 7.8, 0.28, 0.42, kayu, 0, 4.35, -43);
    tulisan(g, 'PANTAI PASIR PUTIH', 7.2, '#0284c7', 0, 3.92, -43.24).rotation.y = Math.PI;
    tulisan(g, 'PANTAI PASIR PUTIH', 7.2, '#0284c7', 0, 3.92, -42.76);

    // 4. Properti Pantai: Pohon Kelapa, Menara Penjaga Pantai, Payung & Kursi Berjemur, Papan Selancar
    const posisiPayung = [
      { x: -46, z: -18, warna: 0xef4444, handuk: 0x38bdf8 },
      { x: -35, z: -22, warna: 0xf59e0b, handuk: 0xf472b6 },
      { x: -24, z: -16, warna: 0x10b981, handuk: 0xfacc15 },
      { x: -13, z: -21, warna: 0x3b82f6, handuk: 0xfb923c },
      { x: -2,  z: -16, warna: 0xec4899, handuk: 0x22d3ee },
      { x: 9,   z: -21, warna: 0x8b5cf6, handuk: 0x4ade80 },
      { x: 20,  z: -16, warna: 0xf97316, handuk: 0x60a5fa },
      { x: 31,  z: -22, warna: 0x06b6d4, handuk: 0xfbbf24 },
      { x: 42,  z: -17, warna: 0xe11d48, handuk: 0xa78bfa },
      { x: 52,  z: -21, warna: 0x14b8a6, handuk: 0xfde047 }
    ];

    if (typeof buatProperti === 'function') {
      const posKelapa = [
        [-56, -34, 1.15, 0.2], [-44, -36, 1.0, -0.3], [-30, -37, 1.2, 0.15],
        [-16, -38, 0.95, -0.2], [14, -38, 1.1, 0.3], [28, -36, 1.05, -0.25],
        [42, -35, 1.22, 0.1], [54, -32, 1.1, -0.4], [58, -12, 1.0, -0.8],
        [-58, -14, 1.05, 0.7], [56, -24, 0.92, -0.5], [-52, -26, 0.98, 0.45]
      ];
      for (const [kx, kz, ks, kr] of posKelapa) {
        buatProperti('pohonKelapa', THREE, g, { x: kx, y: 0.48, z: kz, skala: ks, putarY: kr, tanpaLOD: modeEtalase });
      }

      buatProperti('menaraPenjagaPantai', THREE, g, { x: -30, y: 0.34, z: -11, putarY: 0, tanpaLOD: modeEtalase });
      buatProperti('menaraPenjagaPantai', THREE, g, { x: 30, y: 0.34, z: -11, putarY: 0, tanpaLOD: modeEtalase });

      for (const p of posisiPayung) {
        buatProperti('payungPantai', THREE, g, {
          x: p.x, y: 0.42, z: p.z,
          warna: p.warna,
          warnaHanduk: p.handuk,
          tanpaLOD: true
        });
      }

      buatProperti('papanSelancar', THREE, g, { x: -34, y: 0.34, z: -10, warna: 0x06b6d4, warnaStrip: 0xfacc15, berdiri: true, tanpaLOD: modeEtalase });
      buatProperti('papanSelancar', THREE, g, { x: -35.2, y: 0.34, z: -10.4, warna: 0xf97316, warnaStrip: 0xffffff, berdiri: true, tanpaLOD: modeEtalase });
      buatProperti('papanSelancar', THREE, g, { x: 34.4, y: 0.34, z: -10.2, warna: 0xec4899, warnaStrip: 0x38bdf8, berdiri: true, tanpaLOD: modeEtalase });
    }

    // Deretan pelampung pembatas zona berenang di air
    for (let bx = -45; bx <= 45; bx += 15) {
      silinder(g, 0.28, 0.38, bx % 30 === 0 ? 0xf97316 : 0xfacc15, bx, mukaAir + 0.16, 36, 8);
    }

    // 5. Muat 25 Karakter Pantai langsung dari file .js masing-masing di karakter/pantai/*.js
    const entitasDunia = [];
    const daftarNpcPantai = [];
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const cariTokoh = (nm) => DAFTAR_TOKOH.find(tk => tk && tk.nama === nm) || null;
      const skalaTokoh = (dt) => (typeof skalaProporsionalPeta === 'function'
        ? skalaProporsionalPeta(dt.tinggi || 1.0)
        : 0.72 * (dt.tinggi || 1.0));

      const buatNpcDariBerkas = (namaTokoh, x, y, z, rotY = 0) => {
        const dt = cariTokoh(namaTokoh);
        if (!dt) return null;
        const kar = buatKarakter(THREE, { ...dt, lambai: false, ransel: false });
        kar.scale.setScalar(skalaTokoh(dt));
        kar.position.set(x, y, z);
        kar.rotation.y = rotY;
        kar.userData.nama = dt.nama;
        kar.userData.namaTokoh = dt.nama;
        kar.userData.berkasKarakter = dt.berkas || '';
        kar.userData.aktivitasPantai = dt.aktivitasPantai || '';
        kar.userData.kategoriUsia = dt.kategoriUsia || 'Dewasa';
        kar.userData.peranPantai = dt.peranPantai || '';
        kar.userData.lokasi = 'Pantai';

        g.add(kar);
        daftarAktor(kar);
        entitasDunia.push(kar);
        return { kar, dt };
      };

      // A. 10 Pengunjung Berjemur (karakter/pantai/pengunjung_pantai_berjemur_*.js)
      const daftarBerjemur = [
        { namaTokoh: 'Budi (Berjemur)', idxP: 0 },
        { namaTokoh: 'Sinta (Berjemur)', idxP: 1 },
        { namaTokoh: 'Dika (Anak Berjemur)', idxP: 2 },
        { namaTokoh: 'Kakek Darma (Lansia Berjemur)', idxP: 3 },
        { namaTokoh: 'Rina (Berjemur)', idxP: 4 },
        { namaTokoh: 'Lala (Anak Berjemur)', idxP: 5 },
        { namaTokoh: 'Nenek Sari (Lansia Berjemur)', idxP: 6 },
        { namaTokoh: 'Andi (Berjemur)', idxP: 7 },
        { namaTokoh: 'Fajar (Anak Berjemur)', idxP: 8 },
        { namaTokoh: 'Kakek Slamet (Lansia Berjemur)', idxP: 9 }
      ];
      daftarBerjemur.forEach((d, idx) => {
        const pay = posisiPayung[d.idxP];
        const h = buatNpcDariBerkas(d.namaTokoh, pay.x + 0.20, 0.72, pay.z - 0.10, 0);
        if (!h) return;
        daftarNpcPantai.push({
          nama: h.dt.nama,
          berkas: h.dt.berkas,
          usia: h.dt.kategoriUsia,
          aktivitas: h.dt.aktivitasPantai,
          peranPantai: 'berjemur',
          aktor: h.kar,
          fase: idx * 0.7
        });
      });

      // B. 9 Pengunjung Berenang (karakter/pantai/pengunjung_pantai_berenang_*.js)
      const daftarBerenang = [
        { namaTokoh: 'Agus (Berenang)', lx: -40, lz: 20, rx: 4.6, rz: 2.6, kec: 0.46 },
        { namaTokoh: 'Dewi (Berenang)', lx: -26, lz: 24, rx: 4.2, rz: 2.8, kec: 0.42 },
        { namaTokoh: 'Bimo (Anak Berenang)', lx: -14, lz: 17, rx: 3.4, rz: 2.0, kec: 0.56 },
        { namaTokoh: 'Kakek Hasan (Lansia Berenang)', lx: -2, lz: 21, rx: 3.2, rz: 2.1, kec: 0.30 },
        { namaTokoh: 'Caca (Anak Berenang)', lx: 10, lz: 16, rx: 3.5, rz: 2.0, kec: 0.54 },
        { namaTokoh: 'Tono (Berenang)', lx: 22, lz: 25, rx: 4.8, rz: 2.9, kec: 0.48 },
        { namaTokoh: 'Nenek Murni (Lansia Berenang)', lx: 34, lz: 18, rx: 3.0, rz: 1.9, kec: 0.28 },
        { namaTokoh: 'Maya (Berenang)', lx: 45, lz: 23, rx: 4.4, rz: 2.5, kec: 0.40 },
        { namaTokoh: 'Rafi (Anak Berenang)', lx: -32, lz: 15, rx: 3.2, rz: 1.8, kec: 0.58 }
      ];
      daftarBerenang.forEach((d, idx) => {
        const dtCek = cariTokoh(d.namaTokoh);
        const benamY = dtCek && dtCek.kategoriUsia === 'Anak' ? 0.38 : 0.54;
        const h = buatNpcDariBerkas(d.namaTokoh, d.lx, mukaAir - benamY, d.lz, 0);
        if (!h) return;
        daftarNpcPantai.push({
          nama: h.dt.nama,
          berkas: h.dt.berkas,
          usia: h.dt.kategoriUsia,
          aktivitas: h.dt.aktivitasPantai,
          peranPantai: 'berenang',
          aktor: h.kar,
          pusatX: wx + d.lx,
          pusatZ: wz + d.lz,
          radiusX: d.rx,
          radiusZ: d.rz,
          kecepatan: d.kec,
          benamY,
          fase: idx * 1.15
        });
      });

      // C. 4 Peselancar (karakter/pantai/peselancar_*.js) di atas papan selancar
      const daftarPeselancar = [
        { namaTokoh: 'Raka (Peselancar)', lx: -34, lz: 46, rx: 12.0, rz: 4.5, kec: 0.56, warnaPapan: 0x06b6d4, strip: 0xfacc15 },
        { namaTokoh: 'Gita (Peselancar)', lx: -10, lz: 52, rx: 13.0, rz: 5.0, kec: 0.52, warnaPapan: 0xec4899, strip: 0xffffff },
        { namaTokoh: 'Bintang (Peselancar)', lx: 16, lz: 48, rx: 12.5, rz: 4.4, kec: 0.58, warnaPapan: 0xf59e0b, strip: 0x0f172a },
        { namaTokoh: 'Vina (Peselancar)', lx: 38, lz: 54, rx: 11.5, rz: 4.6, kec: 0.50, warnaPapan: 0x22c55e, strip: 0xfef08a }
      ];
      daftarPeselancar.forEach((d, idx) => {
        let papan = null;
        if (typeof buatProperti === 'function') {
          papan = buatProperti('papanSelancar', THREE, g, {
            x: d.lx, y: mukaAir + 0.06, z: d.lz,
            warna: d.warnaPapan, warnaStrip: d.strip, tanpaLOD: true
          });
          if (papan) entitasDunia.push(papan);
        }
        const h = buatNpcDariBerkas(d.namaTokoh, d.lx, mukaAir + 0.14, d.lz, 0);
        if (!h) return;
        daftarNpcPantai.push({
          nama: h.dt.nama,
          berkas: h.dt.berkas,
          usia: h.dt.kategoriUsia,
          aktivitas: h.dt.aktivitasPantai,
          peranPantai: 'peselancar',
          aktor: h.kar,
          papan,
          pusatX: wx + d.lx,
          pusatZ: wz + d.lz,
          radiusX: d.rx,
          radiusZ: d.rz,
          kecepatan: d.kec,
          fase: idx * 1.6
        });
      });

      // D. 2 Penjaga Pantai (karakter/pantai/penjaga_pantai_*.js)
      const hTeguh = buatNpcDariBerkas('Pak Teguh (Penjaga Pantai)', -30, 3.12, -10.8, 0);
      if (hTeguh) {
        daftarNpcPantai.push({
          nama: hTeguh.dt.nama,
          berkas: hTeguh.dt.berkas,
          usia: hTeguh.dt.kategoriUsia,
          aktivitas: hTeguh.dt.aktivitasPantai,
          peranPantai: 'penjaga_menara',
          aktor: hTeguh.kar,
          fase: 0
        });
      }

      const hDimas = buatNpcDariBerkas('Bang Dimas (Penjaga Pantai)', 6, 0.25, -2.2, 0);
      if (hDimas) {
        daftarNpcPantai.push({
          nama: hDimas.dt.nama,
          berkas: hDimas.dt.berkas,
          usia: hDimas.dt.kategoriUsia,
          aktivitas: hDimas.dt.aktivitasPantai,
          peranPantai: 'penjaga_patroli',
          aktor: hDimas.kar,
          xMin: wx - 32,
          xMax: wx + 32,
          fase: 3.5
        });
      }

      if (typeof daftarkanSistemPantai === 'function') {
        daftarkanSistemPantai({
          pusat: { x: wx, z: wz },
          mukaAir,
          zBibirPantai: wz + zBibirLokal,
          ombakMesh,
          buihList,
          daftarNpc: daftarNpcPantai
        });
      }
    }
    g.userData.entitasDunia = entitasDunia;
  }
});
