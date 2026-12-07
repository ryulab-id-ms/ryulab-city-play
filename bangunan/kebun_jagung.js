// Area Kebun Jagung ('Kebun jagung') di dekat area Camping Ground
// Dilengkapi pagar kayu ladang, papan kayu KEBUN JAGUNG, deretan barisan tanamanJagung bertongkol kuning,
// gubukPanen dengan keranjang jagung segar, & karakter Petani.
tambahBangunan({
  nama: 'Kebun jagung',
  tinggiPapan: 13,
  jenis: 'kebun_jagung',
  rencana({ tambahUnit, tambahKolisi3D }) {
    const x = 305, z = 165;
    tambahUnit('kebun_jagung', x, z, 44, 42, { tembus: true });
    tambahKolisi3D(x - 14, 0, z - 12, 4.0, 3.0, 3.2, { kategori: 'bangunan' }); // gubuk panen jagung
  },
  buat(g, b, { THREE, modeEtalase, kotak, silinder, tulisan, daftarAktor }) {
    const kayu = 0x7c5333;
    const jalur = 0xa6895b;

    // 1. Tanah ladang & jalan setapak panen di sisi barat (-X menghadap Camping Ground)
    kotak(g, 44, 0.10, 42, 0x628b3b, 0, 0.05, 0);
    kotak(g, 42, 0.13, 3.2, jalur, 0, 0.07, 0);

    // Pagar kayu sederhana di sekeliling kebun (menyisakan pintu masuk barat -X)
    for (const pz of [-21, 21]) {
      kotak(g, 44, 0.16, 0.16, kayu, 0, 1.05, pz);
      kotak(g, 44, 0.16, 0.16, kayu, 0, 0.55, pz);
      for (let px = -22; px <= 22; px += 4.4) kotak(g, 0.22, 1.35, 0.22, kayu, px, 0.68, pz);
    }
    kotak(g, 0.16, 0.16, 42, kayu, 22, 1.05, 0);
    kotak(g, 0.16, 0.16, 42, kayu, 22, 0.55, 0);
    for (let pz = -21; pz <= 21; pz += 4.2) kotak(g, 0.22, 1.35, 0.22, kayu, 22, 0.68, pz);

    // Papan kayu KEBUN JAGUNG di gerbang barat (-X, arah Camping Ground)
    kotak(g, 0.26, 3.3, 0.26, kayu, -21.8, 1.65, -3.4);
    kotak(g, 0.26, 3.3, 0.26, kayu, -21.8, 1.65, 3.4);
    const papanJagung = tulisan(g, 'KEBUN JAGUNG', 7.4, '#854d0e', -21.8, 3.2, 0);
    papanJagung.rotation.y = -Math.PI / 2;

    // 2. Barisan Tanaman Jagung (properti/alam/tanaman_jagung.js) & Gubuk Panen (properti/fasilitas/gubuk_panen.js)
    if (typeof buatProperti === 'function') {
      for (const jx of [-13, -3, 7, 15.5]) {
        for (const jz of [-17, -12.5, -8, 6.5, 11, 15.5]) {
          // Sisakan ruang untuk gubukPanen di sudut (-14, -12)
          if (jx < -8 && jz < -7) continue;
          buatProperti('tanamanJagung', THREE, g, { x: jx, y: 0.10, z: jz, panjang: 7.4, tanpaLOD: modeEtalase });
        }
      }
      buatProperti('gubukPanen', THREE, g, { x: -14, y: 0.12, z: -12, putarY: Math.PI * 0.2, tanpaLOD: modeEtalase });
    }

    // 3. Karakter Petani di dekat gubuk panen jagung
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const dtPetani = DAFTAR_TOKOH.find(tk => tk.nama === 'Petani');
      if (dtPetani) {
        const aktorPetani = buatKarakter(THREE, { ...dtPetani, lambai: false });
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtPetani.tinggi || 1.0) : 0.72;
        aktorPetani.scale.setScalar(sk);
        aktorPetani.position.set(-10.2, 0.13, -7.2);
        aktorPetani.rotation.y = -Math.PI * 0.35;
        aktorPetani.userData.namaTokoh = 'Petani';
        if (aktorPetani.userData && aktorPetani.userData.sendi && aktorPetani.userData.sendi.lenganKanan && typeof buatProperti === 'function') {
          const sikuR = aktorPetani.userData.sendi.lenganKanan.siku;
          const ck = buatProperti('cangkul', THREE, sikuR, { x: 0, y: -0.34, z: 0.04, tanpaLOD: true });
          if (ck && ck.rotation) ck.rotation.set(Math.PI * 0.72, 0, 0);
          aktorPetani.userData.alatTangan = ck;
        }
        g.add(aktorPetani);
        daftarAktor(aktorPetani);
      }
    }
  }
});

