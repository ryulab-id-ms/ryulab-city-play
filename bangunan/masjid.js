// Bangunan Masjid ('Masjid') tepat di belakang Pos Ronda (-112, -94)
// Dilengkapi ruang sholat interior berkarpet shaf hijau, mihrab, kubah zamrud utama + 4 kubah sudut
// berbulan sabit emas, menara adzan bertingkat, papan MASJID AL-IKHLAS, properti bedugMasjid,
// mimbarMasjid, & tempatWudhu, serta 5 karakter: Ustadz, Haji, Muadzin, Marbot, dan Jamaah.
tambahBangunan({
  nama: 'Masjid',
  tinggiPapan: 20,
  jenis: 'masjid',
  rencana({ tambahRuangan, tambahKolisi3D }) {
    const x = -112, z = -94;
    tambahRuangan('masjid', x, z, 20, 16, {
      namaRuangan: 'Masjid',
      tebalDinding: 0.4,
      lebarPintu: 4.8,
      tinggiDinding: 7.4,
      tinggiPintu: 4.6
    });
    // Menara adzan masjid di sudut timur laut & tempat wudhu di pelataran barat
    tambahKolisi3D(x + 12.2, 0, z - 6.2, 3.6, 17.5, 3.6, { kategori: 'bangunan' });
    tambahKolisi3D(x - 13.0, 0, z + 3.5, 4.5, 2.8, 2.4, { kategori: 'objek' });
  },
  buat(g, b, { THREE, modeEtalase, benda, bahan, kotak, kotakKaca, tabung, silinder, kerucut, tulisan, warna, daftarPintu, daftarAktor, grupInterior }) {
    const t = b.tebalDinding || 0.4;
    const lp = b.lebarPintu || 4.8;
    const tp = b.tinggiPintu || 4.6;
    const tinggi = b.tinggiDinding || 7.4;
    const segDepan = (b.w - lp) / 2;

    const putih = 0xf8fafc;
    const krem = 0xf1ece1;
    const hijau = 0x15803d;
    const hijauTua = 0x14532d;
    const emas = 0xd9a62e;
    const marmer = 0xe2e8f0;

    // 1. Pelataran marmer serambi luas & lantai ruang sholat berkarpet shaf hijau
    kotak(g, 32, 0.12, 26, marmer, 0, 0.06, 2.0);
    kotak(g, b.w - 0.3, 0.14, b.d - 0.3, 0x166534, 0, 0.09, 0);
    // Garis shaf emas rapi melintang ruang sholat
    for (const sz of [-4.2, -1.8, 0.6, 3.0, 5.2]) {
      kotak(g, b.w - 2.6, 0.02, 0.12, emas, 0, 0.17, sz);
    }

    // 2. Dinding belakang (-Z dengan relung Mihrab), dinding samping berkaca lengkung, & fasad depan (+Z terbuka)
    kotak(g, b.w, tinggi, t, krem, 0, tinggi / 2, -b.d / 2 + t / 2);
    // Ornamen Mihrab Imam di dinding belakang tengah
    kotak(g, 4.6, 4.8, 0.55, hijau, 0, 2.45, -b.d / 2 + 0.52);
    kotak(g, 3.6, 4.1, 0.62, krem, 0, 2.15, -b.d / 2 + 0.56);
    kotak(g, 4.8, 0.26, 0.68, emas, 0, 4.92, -b.d / 2 + 0.54);

    for (const s of [-1, 1]) {
      const xd = s * (b.w / 2 - t / 2);
      kotak(g, t, tinggi, b.d, krem, xd, tinggi / 2, 0);
      kotak(g, t + 0.08, 0.9, b.d + 0.08, hijau, xd, 0.52, 0);
      for (const jz of [-4.2, 0, 4.2]) {
        kotakKaca(g, 0.16, 3.2, 2.6, warna.kaca, 0.42, xd, 3.6, jz);
        kotak(g, 0.24, 0.18, 2.8, emas, xd, 5.25, jz);
      }
      // Segmen fasad depan kiri & kanan pintu utama
      const xc = s * (lp / 2 + segDepan / 2);
      const zd = b.d / 2 - t / 2;
      kotak(g, segDepan, tinggi, t, krem, xc, tinggi / 2, zd);
      kotak(g, segDepan + 0.06, 0.9, t + 0.06, hijau, xc, 0.52, zd);
      kotakKaca(g, Math.max(2.2, segDepan - 2.6), 3.0, 0.16, warna.kaca, 0.42, xc, 3.6, zd);
    }

    // Ambang atas pintu gerbang utama, pintu kayu ukir ganda fungsional, & serambi depan berpilar
    const zDepan = b.d / 2 - t / 2;
    kotak(g, lp + 0.4, tinggi - tp, t, krem, 0, tp + (tinggi - tp) / 2, zDepan);
    kotak(g, lp + 0.6, 0.24, t + 0.18, emas, 0, tp, zDepan);
    if (typeof daftarPintu === 'function') {
      const wrapPintuM = new THREE.Group();
      wrapPintuM.position.set(0, 0, zDepan);
      g.add(wrapPintuM);
      const buatDaunM = (px) => {
        const dm = new THREE.Group();
        kotak(dm, lp / 2 - 0.10, tp - 0.14, 0.12, 0x5c3a21, 0, tp / 2, 0);
        kotak(dm, lp / 2 - 0.42, tp - 0.72, 0.14, 0x7c4a2d, 0, tp / 2, 0);
        kotak(dm, lp / 2 - 0.64, 0.12, 0.16, emas, 0, tp - 0.70, 0);
        kotak(dm, 0.08, 0.55, 0.20, emas, px < 0 ? (lp / 4 - 0.28) : -(lp / 4 - 0.28), 1.45, 0);
        dm.position.set(px, 0, 0);
        wrapPintuM.add(dm);
        return dm;
      };
      daftarPintu({
        nama: 'Pintu Utama Masjid',
        jenisGerak: 'geser',
        xDunia: b.x,
        zDunia: b.z + zDepan,
        lebar: lp,
        tinggi: tp,
        tebal: 0.55,
        daunKiri: buatDaunM(-lp / 4),
        daunKanan: buatDaunM(lp / 4),
        geserMax: lp / 2 - 0.22
      });
    }
    // Serambi depan (kanopi + 4 tiang marmer)
    kotak(g, b.w + 1.2, 0.48, 4.2, hijauTua, 0, 5.2, zDepan + 2.2);
    kotak(g, b.w + 1.4, 0.18, 4.4, emas, 0, 5.5, zDepan + 2.2);
    for (const px of [-8.2, -3.2, 3.2, 8.2]) {
      silinder(g, 0.24, 5.0, putih, px, 2.55, zDepan + 3.8, 12);
      kotak(g, 0.68, 0.35, 0.68, emas, px, 0.24, zDepan + 3.8);
    }
    tulisan(g, 'MASJID AL-IKHLAS', 11.2, '#14532d', 0, 6.45, zDepan + 4.35);

    // 3. Atap datar + Kubah Utama Zamrud besar + 4 Kubah Sudut + Bulan Sabit Emas
    kotak(g, b.w + 0.8, 0.6, b.d + 0.8, putih, 0, tinggi + 0.3, 0);
    kotak(g, b.w + 1.0, 0.32, b.d + 1.0, hijau, 0, tinggi + 0.72, 0);
    // Leher kubah & kubah utama setengah bola
    silinder(g, 4.4, 1.3, krem, 0, tinggi + 1.4, 0, 20);
    benda(g, new THREE.SphereGeometry(4.6, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), bahan(hijau), 0, tinggi + 2.0, 0);
    tabung(g, 0.08, 0.14, 1.8, emas, 0, tinggi + 7.3, 0, 8);
    benda(g, new THREE.TorusGeometry(0.45, 0.09, 8, 16, Math.PI * 1.45), bahan(emas), 0, tinggi + 8.3, 0);
    // 4 kubah sudut kecil
    for (const kx of [-7.2, 7.2]) {
      for (const kz of [-5.2, 5.2]) {
        silinder(g, 1.45, 0.6, krem, kx, tinggi + 1.0, kz, 12);
        benda(g, new THREE.SphereGeometry(1.52, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), bahan(hijauTua), kx, tinggi + 1.25, kz);
        tabung(g, 0.04, 0.06, 0.8, emas, kx, tinggi + 3.1, kz, 6);
      }
    }

    // 4. Menara Adzan bertingkat di sudut timur laut (+12.2, -6.2) lengkap balkon & toa pengeras suara
    const mx = 12.2, mz = -6.2;
    kotak(g, 3.2, 11.5, 3.2, krem, mx, 5.75, mz);
    kotak(g, 3.3, 1.2, 3.3, hijau, mx, 0.65, mz);
    kotak(g, 4.1, 0.45, 4.1, hijauTua, mx, 11.6, mz);
    kotak(g, 4.1, 0.75, 4.1, emas, mx, 12.1, mz); // pagar balkon menara
    silinder(g, 1.35, 3.4, putih, mx, 13.7, mz, 12);
    benda(g, new THREE.SphereGeometry(1.48, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), bahan(hijau), mx, 15.35, mz);
    tabung(g, 0.05, 0.08, 1.4, emas, mx, 17.4, mz, 6);
    // 4 Corong TOA pengeras suara adzan di balkon menara
    for (const [tx, tz, rotY] of [[1.9, 0, Math.PI / 2], [-1.9, 0, -Math.PI / 2], [0, 1.9, 0], [0, -1.9, Math.PI]]) {
      const toa = kerucut(g, 0.24, 0.46, 0xd8dee4, mx + tx, 12.6, mz + tz, 10);
      toa.rotation.x = Math.PI / 2;
      toa.rotation.z = rotY;
    }

    // 5. Properti Masjid (mimbarMasjid, bedugMasjid, tempatWudhu, rakSepatuMasjid, lampuRuangan, & Sajadah)
    if (typeof buatProperti === 'function') {
      const ig = grupInterior ? grupInterior(g, 115) : g;
      buatProperti('mimbarMasjid', THREE, ig, { x: 2.2, y: 0.16, z: -5.6, putarY: 0, tanpaLOD: modeEtalase });
      buatProperti('bedugMasjid', THREE, g, { x: -6.2, y: 0.12, z: zDepan + 2.2, putarY: 0, tanpaLOD: modeEtalase });
      buatProperti('tempatWudhu', THREE, g, { x: -13.0, y: 0.12, z: 3.5, putarY: Math.PI / 2, tanpaLOD: modeEtalase });
      buatProperti('rakSepatuMasjid', THREE, g, { x: 5.2, y: 0.12, z: zDepan + 0.78, tanpaLOD: modeEtalase });
      buatProperti('rakSepatuMasjid', THREE, g, { x: 7.8, y: 0.12, z: zDepan + 0.78, tanpaLOD: modeEtalase });
      buatProperti('lampuRuangan', THREE, ig, { x: 0, y: 6.4, z: 0, tinggiTangkai: 1.1 });

      // Gelar Sajadah Imam di depan Mihrab & 5 Sajadah Makmum berjajar rapi di shaf utama
      buatProperti('sajadah', THREE, ig, { x: 0.0, y: 0.165, z: -5.2, warna: 0x14532d, warnaKubah: 0x0f766e, tanpaLOD: modeEtalase });
      const warnaSajadah = [0x7f1d1d, 0x1e3a8a, 0x14532d, 0x78350f, 0x1e3a5f];
      [-3.2, -1.6, 0.0, 1.6, 3.2].forEach((sx, idx) => {
        buatProperti('sajadah', THREE, ig, { x: sx, y: 0.165, z: -1.8, warna: warnaSajadah[idx % warnaSajadah.length], tanpaLOD: modeEtalase });
      });
    }

    // 6. Karakter Masjid: Ustadz (Imam shalat), Haji & 2 Jamaah (Makmum shalat beralas sajadah),
    //    Muadzin (bedug serambi), serta Marbot (bersih-bersih di dalam ruang sholat memakai kemoceng & tanpa alas kaki)
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const buatAktorMasjid = (namaTokoh, lx, ly, lz, rotY, tanpaSepatu = true) => {
        const dt = DAFTAR_TOKOH.find(tk => tk.nama === namaTokoh);
        if (!dt) return null;
        const aktor = buatKarakter(THREE, { ...dt, lambai: false });
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
        aktor.scale.setScalar(sk);
        aktor.position.set(lx, ly, lz);
        aktor.rotation.y = rotY;
        aktor.userData.nama = namaTokoh;
        aktor.userData.namaTokoh = namaTokoh;
        if (tanpaSepatu) {
          aktor.userData.diDalamMasjidPermanen = true;
          if (typeof aturAlasKakiKarakter === 'function') aturAlasKakiKarakter(aktor, true);
        }
        g.add(aktor);
        daftarAktor(aktor);
        return aktor;
      };

      // Imam & Makmum Shalat Berjamaah menghadap Kiblat (-Z => rotY = Math.PI), tepat di atas sajadah masing-masing
      const akUstadz = buatAktorMasjid('Ustadz', 0.0, 0.18, -5.0, Math.PI, true);
      const akHaji = buatAktorMasjid('Haji', -1.6, 0.18, -1.6, Math.PI, true);
      const akJamaah1 = buatAktorMasjid('Jamaah', 0.0, 0.18, -1.6, Math.PI, true);
      const akJamaah2 = buatAktorMasjid('Jamaah', 1.6, 0.18, -1.6, Math.PI, true);
      if (akJamaah2) akJamaah2.userData.nama = 'Jamaah 2';

      // Muadzin di serambi depan dekat bedug masjid
      const akMuadzin = buatAktorMasjid('Muadzin', -4.8, 0.14, zDepan + 2.2, -Math.PI / 2, false);

      // Marbot dipindahkan aman ke dalam ruang sholat (x = -5.6, z = 2.6, tidak lagi menembus dinding barat -9.8!)
      // dan dibekali properti kemoceng pada tangan kanan serta tanpa alas kaki
      const akMarbot = buatAktorMasjid('Marbot', -5.6, 0.17, 2.6, Math.PI * 0.25, true);
      if (akMarbot && akMarbot.userData && akMarbot.userData.sendi && akMarbot.userData.sendi.lenganKanan) {
        const sikuR = akMarbot.userData.sendi.lenganKanan.siku;
        if (typeof buatProperti === 'function') {
          const km = buatProperti('kemoceng', THREE, sikuR, { x: 0.0, y: -0.34, z: 0.04, tanpaLOD: true });
          if (km && km.rotation) km.rotation.set(Math.PI * 0.78, 0, 0);
          akMarbot.userData.alatKemoceng = km;
        }
      }

      if (typeof daftarkanSistemMasjid === 'function') {
        daftarkanSistemMasjid({
          marbot: akMarbot ? { aktor: akMarbot, pusatX: -5.6, pusatZ: 2.6, radiusX: 1.6, radiusZ: 1.1, yDasar: 0.17 } : null,
          muadzin: akMuadzin ? { aktor: akMuadzin } : null,
          jamaahShalat: [
            akUstadz ? { aktor: akUstadz, imam: true } : null,
            akHaji ? { aktor: akHaji, imam: false } : null,
            akJamaah1 ? { aktor: akJamaah1, imam: false } : null,
            akJamaah2 ? { aktor: akJamaah2, imam: false } : null
          ].filter(Boolean)
        });
      }
    }
  }
});

