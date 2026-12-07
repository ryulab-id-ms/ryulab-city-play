// Area Pemakaman realistis (-245, -35, 44m x 40m):
// - Gapura masuk timur (+X), pagar batu keliling, lorong konblok salib,
// - Barisan batuNisan & pohonKamboja (aktif LOD di Peta Besar!),
// - gazeboTaman beratap limas genteng, Pos Penjaga & Gudang Makam berpintu fungsional,
// - Aktor: Penjaga Makam (sapuLidi, menyapu_makam) & Jamaah peziarah siang hari (ziarah_doa, pulang malam!).

tambahBangunan({
  nama: 'Pemakaman',
  tinggiPapan: 13,
  jenis: 'pemakaman',
  rencana({ tambahUnit, rintangan, tambahKolisi3D }) {
    const x = -245, z = -35;
    const meta = { punya3D: true };
    tambahUnit('pemakaman', x, z, 44, 40, { tembus: true });
    // Pagar belakang, utara, selatan & depan kanan-kiri gerbang timur (+X)
    tambahKolisi3D(x - 22, 0, z, 0.5, 2.2, 40, { kategori: 'bangunan' });
    tambahKolisi3D(x, 0, z - 20, 44, 2.2, 0.5, { kategori: 'bangunan' });
    tambahKolisi3D(x, 0, z + 20, 44, 2.2, 0.5, { kategori: 'bangunan' });
    tambahKolisi3D(x + 22, 0, z - 12.5, 0.6, 2.2, 15, { kategori: 'bangunan' });
    tambahKolisi3D(x + 22, 0, z + 12.5, 0.6, 2.2, 15, { kategori: 'bangunan' });

    // Pos Penjaga & Gudang Makam (4.8m x 4.2m, tinggi 3.3m) dekat gerbang tenggara (dx=+15.8, dz=+12.5)
    const px = x + 15.8, pz = z + 12.5, ph = 3.3;
    if (typeof tambahAreaRuangan === 'function') {
      tambahAreaRuangan({ nama: 'Pos Penjaga Pemakaman', x: px, z: pz, w: 4.8, d: 4.2, tinggiPlafon: ph - 0.1, tebalDinding: 0.24 });
    }
    tambahKolisi3D(px, ph - 0.1, pz, 5.2, 0.35, 4.6, { kategori: 'bangunan' });
    const posD = [
      [px, pz + 1.98, 4.8, 0.24, ph],          // belakang selatan
      [px - 2.28, pz, 0.24, 3.64, ph],         // kiri barat
      [px + 2.28, pz, 0.24, 3.64, ph],         // kanan timur
      // depan utara (-Z menghadap koridor utama), celah pintu 1.4m
      [px - 1.55, pz - 1.98, 1.66, 0.24, ph],
      [px + 1.55, pz - 1.98, 1.66, 0.24, ph]
    ];
    for (const [cx, cz, cw, cd, ch] of posD) {
      rintangan.push([cx, cz, cw, cd, meta]);
      tambahKolisi3D(cx, 0.08, cz, cw, ch, cd, { kategori: 'bangunan' });
    }
    tambahKolisi3D(px, 2.40, pz - 1.98, 1.40, ph - 2.40, 0.24, { kategori: 'bangunan' });
    // Gazebo peziarah barat
    tambahKolisi3D(x - 16, 0, z, 4.2, 4.2, 4.2, { kategori: 'objek' });
  },
  buat(g, b, { THREE, modeEtalase, kotak, kotakKaca, kerucut, tulisan, daftarPintu, daftarAktor, grupDunia }) {
    const tembok = 0xd6d3d1;
    const pilar = 0x78716c;
    const jalur = 0xa8a29e;
    const rumput = 0x5c8b43;

    // 1. Hamparan rumput tenang & jalur setapak salib konblok
    kotak(g, 44, 0.12, 40, rumput, 0, 0.06, 0);
    kotak(g, 43, 0.14, 3.2, jalur, 0, 0.08, 0);
    kotak(g, 2.8, 0.14, 36, jalur, 0, 0.08, 0);

    // 2. Pagar tembok keliling & Gapura Masuk timur (+X)
    kotak(g, 0.45, 1.8, 40, tembok, -22, 0.9, 0);
    kotak(g, 44, 1.8, 0.45, tembok, 0, 0.9, -20);
    kotak(g, 44, 1.8, 0.45, tembok, 0, 0.9, 20);
    kotak(g, 0.45, 1.8, 15, tembok, 22, 0.9, -12.5);
    kotak(g, 0.45, 1.8, 15, tembok, 22, 0.9, 12.5);

    for (const gz of [-4.6, 4.6]) {
      kotak(g, 1.1, 4.6, 1.1, pilar, 22, 2.3, gz);
      kotak(g, 1.35, 0.35, 1.35, tembok, 22, 4.75, gz);
      kotak(g, 0.34, 0.42, 0.34, 0xfef3c7, 22, 5.15, gz); // lentera gapura
    }
    kotak(g, 1.0, 0.55, 10.6, pilar, 22, 4.95, 0);
    const papanGapura = tulisan(g, 'AREA PEMAKAMAN', 8.2, '#292524', 22.6, 5.15, 0);
    papanGapura.rotation.y = Math.PI / 2;

    // 3. Pos Penjaga & Gudang Peralatan Makam berpintu fungsional (dx=+15.8, dz=+12.5)
    const px = 15.8, pz = 12.5, ph = 3.3;
    kotak(g, 5.2, 0.12, 4.6, 0xe7e5e4, px, 0.12, pz);
    kotak(g, 4.8, ph, 0.24, 0xf5f5f4, px, ph / 2 + 0.1, pz + 1.98);
    kotak(g, 0.24, ph, 3.64, 0xf5f5f4, px - 2.28, ph / 2 + 0.1, pz);
    kotak(g, 0.24, ph, 3.64, 0xf5f5f4, px + 2.28, ph / 2 + 0.1, pz);
    kotak(g, 1.66, ph, 0.24, 0xf5f5f4, px - 1.55, ph / 2 + 0.1, pz - 1.98);
    kotak(g, 1.66, ph, 0.24, 0xf5f5f4, px + 1.55, ph / 2 + 0.1, pz - 1.98);
    kotak(g, 1.44, ph - 2.40, 0.24, 0xf5f5f4, px, 2.50 + (ph - 2.40) / 2, pz - 1.98);
    kotakKaca(g, 1.0, 1.0, 0.10, 0x9bd3e6, 0.42, px - 1.55, 1.95, pz - 1.98);
    kotakKaca(g, 1.0, 1.0, 0.10, 0x9bd3e6, 0.42, px + 1.55, 1.95, pz - 1.98);
    const atapPos = kerucut(g, 4.1, 1.55, 4, 0x57534e, px, ph + 0.85, pz);
    atapPos.rotation.y = Math.PI / 4;
    const plPos = tulisan(g, 'POS PENJAGA', 3.4, '#292524', px, ph + 0.08, pz - 2.18);
    plPos.rotation.y = Math.PI;
    // Meja buku catatan peziarah di dalam pos
    kotak(g, 1.6, 0.78, 0.72, 0x6b4226, px, 0.52, pz + 1.15);

    const engPos = new THREE.Group();
    engPos.position.set(px - 0.70, 0.1, pz - 1.98);
    kotak(engPos, 1.34, 2.34, 0.08, 0x5c3a21, 0.67, 1.18, 0);
    g.add(engPos);
    daftarPintu({
      nama: 'Pintu Pos Penjaga Pemakaman',
      jenisGerak: 'putar',
      xDunia: b.x + px,
      zDunia: b.z + pz - 1.98,
      lebar: 1.40,
      tinggi: 2.40,
      tebal: 0.45,
      daunKiri: engPos,
      daunKanan: null
    });

    // 4. Barisan Batu Nisan & Pohon Kamboja (aktif LOD saat di Peta Besar!)
    if (typeof buatProperti === 'function') {
      for (const bx of [-16, -11, -6, 6, 11, 16]) {
        for (const bz of [-15, -10.5, -6, 6, 10.5, 15]) {
          if (bx >= 11 && bz >= 10) continue; // sisakan ruang bersih untuk Pos Penjaga
          // Sisakan 6 plot kosong di sektor timur laut (dx: 6,11,16; dz: -6,-10.5) untuk makam baru hasil galian!
          if (bx >= 6 && (bz === -6 || bz === -10.5)) continue;
          buatProperti('batuNisan', THREE, g, { x: bx, y: 0.12, z: bz, tanpaLOD: modeEtalase });
        }
      }
      const posisiKamboja = [
        [-19, -17, 1.15], [19, -17, 1.1], [-19, 17, 1.2], [19, 17, 1.1],
        [-3.2, -16.5, 0.95], [3.2, 16.5, 1.0], [-18.5, 0, 1.05]
      ];
      for (const [kx, kz, sk] of posisiKamboja) {
        buatProperti('pohonKamboja', THREE, g, { x: kx, y: 0.12, z: kz, skala: sk, tanpaLOD: modeEtalase });
      }
      buatProperti('gazeboTaman', THREE, g, { x: -16, y: 0.12, z: 0, w: 4.2, warnaAtap: 0x44403c, putarY: Math.PI / 2, tanpaLOD: modeEtalase });
      buatProperti('tempatSampah', THREE, g, { x: 19.6, y: 0.12, z: 4.2, putarY: -Math.PI / 2, tanpaLOD: modeEtalase });
      buatProperti('bangkuTaman', THREE, g, { x: 9.0, y: 0.12, z: -2.2, tanpaLOD: modeEtalase });
    }

    // 5. Aktor: Penjaga Makam (sapu lidi) & Jamaah Peziarah siang hari (pulang saat malam!)
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const spawn = (nm, label, lx, lz, ry, gerak, hanyaSiang) => {
        const dt = DAFTAR_TOKOH.find(tk => tk.nama === nm);
        if (!dt) return;
        const ak = buatKarakter(THREE, { ...dt, lambai: false });
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
        ak.scale.setScalar(sk);
        ak.position.set(lx, 0.16, lz);
        ak.rotation.y = ry;
        ak.userData.nama = label;
        ak.userData.namaTokoh = nm;
        ak.userData.gerakTugas = gerak;
        if (hanyaSiang) ak.userData.hanyaSiang = true;
        g.add(ak);
        daftarAktor(ak);
      };
      spawn('Penjaga Makam', 'Penjaga Makam', 12.2, 1.2, -Math.PI * 0.3, 'menyapu_makam', false);
      spawn('Jamaah', 'Peziarah Siang (Pemakaman)', -6.0, -4.4, Math.PI, 'ziarah_doa', true);

      // 2 Tukang Gali Kubur & 1 Tukang Ukir Nisan siaga di dekat Pos Penjaga Pemakaman
      const spawnRet = (nm, label, lx, lz, ry, gerak) => {
        const dt = DAFTAR_TOKOH.find(tk => tk.nama === nm);
        if (!dt) return null;
        const ak = buatKarakter(THREE, { ...dt, lambai: false });
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
        ak.scale.setScalar(sk);
        ak.position.set(lx, 0.14, lz);
        ak.rotation.y = ry;
        ak.userData.nama = label;
        ak.userData.namaTokoh = nm;
        ak.userData.gerakTugas = gerak;
        g.add(ak);
        daftarAktor(ak);
        return ak;
      };
      const gali1 = spawnRet('Tukang Gali Kubur', 'Tukang Gali Kubur', 12.2, 8.6, Math.PI, 'diam');
      const gali2 = spawnRet('Tukang Gali Kubur', 'Tukang Gali Kubur 2', 14.0, 8.6, Math.PI, 'diam');
      const ukir1 = spawnRet('Tukang Ukir Nisan', 'Tukang Ukir Nisan', 11.2, 12.4, Math.PI * 0.5, 'ukir_nisan');
      if (typeof daftarkanAreaPemakaman === 'function') {
        daftarkanAreaPemakaman({
          THREE,
          grup: g,
          grupDunia: grupDunia || g,
          x: b.x,
          z: b.z,
          penggali: [gali1, gali2].filter(Boolean),
          pengukir: ukir1
        });
      }
    }
  }
});
