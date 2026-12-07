// Pasar Tradisional tertata lega dengan 2 sayap (6 los komoditas spesifik) & koridor tengah lebar bebas macet.
// Semua kebutuhan barang dagangan diambil dari file properti masing-masing (properti/pasar/*.js & properti/buah/*.js)
// dan dijaga oleh 6 role pedagang pasar spesialis (karakter/pedagang_*.js).
tambahBangunan({
  nama: 'Pasar',
  tinggiPapan: 11,
  rencana({ tambahUnit, tambahKolisi3D }) {
    // 1. Gapura & kanopi gerbang utama di koridor tengah selatan (x = 40, z = -14.8; tembus di poros jalan tengah selebar 14m)
    tambahUnit('gerbangPasar', 40, -14.8, 15.6, 2.2, { tembus: true });
    for (const sx of [-1, 1]) {
      tambahKolisi3D(40 + sx * 7.2, 0, -14.8, 0.72, 4.8, 0.72, { kategori: 'bangunan' });
    }

    // 2. 6 Kios/Los komoditas spesialis di Sayap Kiri (x = 27.5) & Sayap Kanan (x = 52.5)
    // Jarak koridor tengah X = 19.6m (x: 30.2..49.8), jarak antar baris Z = 9.6m -> bebas berputar-putar & bebas macet
    const daftarKios = [
      { x: 27.5, z: -44.0, spesialis: 'ikan', judul: 'LAPAK IKAN', sub: 'Ikan Laut & Air Tawar', c: 0x2563eb, papan: '#1e40af', pedagang: 'Pedagang Ikan' },
      { x: 52.5, z: -44.0, spesialis: 'ayam', judul: 'AYAM POTONG', sub: 'Daging Ayam Segar', c: 0xb91c1c, papan: '#991b1b', pedagang: 'Pedagang Ayam Potong' },
      { x: 27.5, z: -32.0, spesialis: 'sayur_buah', judul: 'SAYUR & BUAH', sub: 'Sayuran & Buah Segar', c: 0x2f855a, papan: '#166534', pedagang: 'Pedagang Sayur & Buah' },
      { x: 52.5, z: -32.0, spesialis: 'tahu_tempe', judul: 'TAHU & TEMPE', sub: 'Tahu Segar & Tempe Daun', c: 0xd97706, papan: '#b45309', pedagang: 'Pedagang Tahu & Tempe' },
      { x: 27.5, z: -20.0, spesialis: 'kelapa', judul: 'KELAPA SEGAR', sub: 'Kelapa Muda & Kelapa Tua', c: 0x4d7c0f, papan: '#3f6212', pedagang: 'Pedagang Kelapa' },
      { x: 52.5, z: -20.0, spesialis: 'beras_telur', judul: 'BERAS & TELUR', sub: 'Beras Karung & Telur Tray', c: 0xc26d27, papan: '#9a3412', pedagang: 'Pedagang Beras & Telur' }
    ];
    for (const k of daftarKios) {
      tambahUnit('lapak', k.x, k.z, 5.4, 2.4, {
        t: 3.1,
        c: k.c,
        papan: k.papan,
        spesialis: k.spesialis,
        judul: k.judul,
        sub: k.sub,
        pedagang: k.pedagang
      });
    }
  },
  pembuat: {
    gerbangPasar(g, b, { kotak, silinder, tulisan }) {
      const batu = 0xd6d3d1;
      const toska = 0x1f6e5c;
      const atapHijau = 0x2f8f6b;
      const krem = 0xf5efe6;

      // Dua tiang pilar kiri & kanan berjarak sangat lebar (14.4m bebas dilalui di tengah)
      for (const sx of [-1, 1]) {
        const px = sx * 7.2;
        kotak(g, 0.70, 0.45, 0.70, 0x78716c, px, 0.225, 0);
        kotak(g, 0.54, 4.35, 0.54, krem, px, 2.40, 0);
        kotak(g, 0.66, 0.25, 0.66, toska, px, 4.60, 0);
        silinder(g, 0.14, 0.55, toska, px, 4.95, 0);
      }

      // Balok lintang gerbang tinggi di atas kepala (y = 4.65..6.15 -> aman tanpa benturan)
      kotak(g, 15.2, 0.42, 0.68, toska, 0, 4.82, 0);
      kotak(g, 15.6, 0.22, 2.15, atapHijau, 0, 5.20, 0);
      kotak(g, 8.6, 1.05, 0.48, batu, 0, 5.65, 0);
      kotak(g, 8.8, 0.18, 0.60, atapHijau, 0, 6.24, 0);
      tulisan(g, 'PASAR TRADISIONAL', 8.2, '#14532d', 0, 5.65, 0.26);
    },

    lapak(g, b, alat) {
      const { THREE, kotak, silinder, tulisan, modeEtalase, daftarAktor } = alat;
      const kayuGelap = 0x5c3a21;
      const kayuTerang = 0x8f5d38;
      const keramik = 0xf1f5f9;
      const trimBesi = 0x334155;

      // 1. Lantai keramik los pasar + pagar rendah samping & belakang
      kotak(g, 5.36, 0.08, 2.36, 0xe2e8f0, 0, 0.04, 0);
      kotak(g, 5.28, 0.72, 0.14, keramik, 0, 0.38, -1.08);
      for (const sx of [-1, 1]) {
        kotak(g, 0.14, 0.72, 2.18, keramik, sx * 2.55, 0.38, 0);
      }

      // 2. Empat tiang kanopi kokoh & palang atap bergaris pasar
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          silinder(g, 0.085, 2.95, trimBesi, sx * 2.48, 1.50, sz * 1.02);
        }
      }
      // Atap kanopi miring depan-belakang & lis depan berwarna khas komoditas
      const atap = kotak(g, 5.75, 0.16, 2.85, b.c || 0x2f8f6b, 0, 3.04, 0);
      atap.rotation.x = 0.10;
      kotak(g, 5.78, 0.22, 0.10, 0xf8fafc, 0, 2.86, 1.38);
      // Papan nama spesifik tiap los pedagang di fasad atas
      tulisan(g, b.judul || 'LAPAK PASAR', 3.4, b.papan || '#1f2937', 0, 2.66, 1.36);

      // Lampu gantung warm di bawah atap kanopi lapak
      kotak(g, 1.8, 0.06, 0.14, 0xfef3c7, 0, 2.82, 0.35);

      // 3. Meja display dagangan di sisi depan (+Z) menghadap pembeli di koridor
      kotak(g, 4.55, 0.78, 1.02, kayuGelap, 0, 0.43, 0.48);
      kotak(g, 4.65, 0.08, 1.12, kayuTerang, 0, 0.85, 0.48);
      kotak(g, 4.68, 0.04, 0.06, b.c || 0x2f8f6b, 0, 0.86, 1.05);

      // 4. Penempatan item dagangan 3D spesifik dari masing-masing file properti/pasar/*.js & properti/buah/*.js
      if (typeof buatProperti === 'function') {
        const taruh = (namaProp, x, y, z, opsiProp = {}) => {
          return buatProperti(namaProp, THREE, g, { x, y, z, ...opsiProp });
        };
        if (b.spesialis === 'ikan') {
          taruh('ikanSegar', -1.20, 0.89, 0.48, { tanpaLOD: modeEtalase });
          taruh('ikanSegar', 0.35, 0.89, 0.48, { putarY: Math.PI, tanpaLOD: modeEtalase });
          taruh('timbanganPasar', 1.72, 0.89, 0.50, { warna: 0x1d4ed8, tanpaLOD: modeEtalase });
        } else if (b.spesialis === 'ayam') {
          taruh('ayamPotong', -1.20, 0.89, 0.48, { tanpaLOD: modeEtalase });
          taruh('ayamPotong', 0.35, 0.89, 0.48, { putarY: 0.08, tanpaLOD: modeEtalase });
          taruh('timbanganPasar', 1.72, 0.89, 0.50, { warna: 0xb91c1c, tanpaLOD: modeEtalase });
        } else if (b.spesialis === 'sayur_buah') {
          taruh('sayuranSegar', -1.25, 0.89, 0.48, { tanpaLOD: modeEtalase });
          taruh('sayuranSegar', 0.25, 0.89, 0.48, { putarY: Math.PI, tanpaLOD: modeEtalase });
          taruh('semangka', 1.15, 0.89, 0.34, { skala: 0.85, tanpaLOD: modeEtalase });
          taruh('melon', 1.15, 0.89, 0.72, { skala: 0.9, tanpaLOD: modeEtalase });
          taruh('pisang', 1.55, 0.89, 0.32, { skala: 1.05, tanpaLOD: modeEtalase });
          taruh('jeruk', 1.55, 0.89, 0.70, { skala: 1.1, tanpaLOD: modeEtalase });
          taruh('apel', 1.85, 0.89, 0.30, { skala: 1.15, tanpaLOD: modeEtalase });
          taruh('timbanganPasar', 1.92, 0.89, 0.72, { warna: 0x166534, tanpaLOD: modeEtalase });
        } else if (b.spesialis === 'tahu_tempe') {
          taruh('tahuTempe', -1.20, 0.89, 0.48, { tanpaLOD: modeEtalase });
          taruh('tahuTempe', 0.35, 0.89, 0.48, { putarY: Math.PI, tanpaLOD: modeEtalase });
          taruh('timbanganPasar', 1.72, 0.89, 0.50, { warna: 0xd97706, tanpaLOD: modeEtalase });
        } else if (b.spesialis === 'kelapa') {
          taruh('kelapaSegar', -1.18, 0.89, 0.48, { tanpaLOD: modeEtalase });
          taruh('kelapaSegar', 0.36, 0.89, 0.48, { putarY: Math.PI, tanpaLOD: modeEtalase });
          taruh('timbanganPasar', 1.72, 0.89, 0.50, { warna: 0x4d7c0f, tanpaLOD: modeEtalase });
        } else if (b.spesialis === 'beras_telur') {
          taruh('berasKarung', -1.25, 0.08, 0.46, { tanpaLOD: modeEtalase });
          taruh('telurTray', 0.30, 0.89, 0.48, { tanpaLOD: modeEtalase });
          taruh('timbanganPasar', 1.72, 0.89, 0.50, { warna: 0xc26d27, tanpaLOD: modeEtalase });
        }
      }

      // 5. Bangun karakter Pedagang Pasar spesialis di balik meja dagang masing-masing
      if (!modeEtalase && b.pedagang && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
        const dt = DAFTAR_TOKOH.find(tk => tk.nama === b.pedagang);
        if (dt) {
          const kar = buatKarakter(THREE, { ...dt, lambai: false });
          const skDef = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 0.96) : 0.72;
          kar.scale.setScalar(skDef);
          kar.position.set(0, 0.08, -0.52);
          kar.rotation.y = 0; // Menghadap +Z ke arah pembeli & koridor Pasar
          kar.userData.nama = dt.nama;
          kar.userData.peranPedagangPasar = true;
          kar.userData.spesialisPasar = b.spesialis || '';
          g.add(kar);
          if (typeof daftarAktor === 'function') daftarAktor(kar);
          if (!g.userData.entitasDunia) g.userData.entitasDunia = [];
          g.userData.entitasDunia.push(kar);
        }
      }
    }
  }
});
