// Area Khusus Sawah dan Kebun Sayuran ('Sawah & kebun sayur') tepat di belakang Sekolah
// Terbagi dua zona produktif: petak persawahan irigasi (padiSawah) di sayap barat,
// bedengan sayuran segar (bedenganSayur) di sayap timur, saungSawah di tengah, & karakter Petani.
tambahBangunan({
  nama: 'Sawah & kebun sayur',
  tinggiPapan: 13,
  jenis: 'sawah_sayur',
  rencana({ tambahUnit, tambahKolisi3D }) {
    const x = 60, z = -268;
    tambahUnit('sawah_sayur', x, z, 66, 56, { tembus: true });
    tambahKolisi3D(x, 0, z, 3.6, 3.4, 3.2, { kategori: 'bangunan' }); // saung petani di tengah area
  },
  buat(g, b, { THREE, modeEtalase, kotak, silinder, tulisan, daftarAktor }) {
    const tanah = 0x6b5335;
    const pematang = 0x8b6b43;
    const airIrigasi = 0x4ba3c7;

    // 1. Hamparan dasar lahan pertanian + saluran irigasi tengah + jalan pematang pemisah
    kotak(g, 66, 0.10, 56, 0x5c8c3d, 0, 0.05, 0);
    kotak(g, 3.2, 0.14, 54, pematang, 0, 0.08, 0);   // jalan pematang tengah utara-selatan
    kotak(g, 62, 0.14, 2.8, pematang, 0, 0.08, 0);    // jalan pematang silang timur-barat
    kotak(g, 1.1, 0.08, 52, airIrigasi, -2.4, 0.11, 0); // parit irigasi pengairan sawah

    // Papan penanda gerbang utara (+Z menghadap belakang Sekolah)
    kotak(g, 0.25, 3.4, 0.25, tanah, -4.2, 1.7, 26.5);
    kotak(g, 0.25, 3.4, 0.25, tanah, 4.2, 1.7, 26.5);
    tulisan(g, 'SAWAH & KEBUN SAYUR', 8.8, '#2f6b2f', 0, 3.3, 26.5);

    // 2. Properti Petak Sawah Padi (sayap barat x < 0), Bedengan Sayur (sayap timur x > 0), & Saung Sawah
    if (typeof buatProperti === 'function') {
      // 12 Petak Sawah Padi (3 kolom x 4 baris)
      for (const sx of [-24.5, -15.8, -7.2]) {
        for (const sz of [-20.5, -10.2, 10.2, 20.5]) {
          buatProperti('padiSawah', THREE, g, { x: sx, y: 0.10, z: sz, lebar: 7.8, panjang: 7.4, tanpaLOD: modeEtalase });
        }
      }
      // 16 Bedengan Kebun Sayuran (kol, tomat, sawi/wortel)
      const jenisList = ['kol', 'tomat', 'campuran', 'sawi'];
      let ji = 0;
      for (const kx of [9.5, 21.5]) {
        for (const kz of [-21, -15.5, -10, -4.5, 4.5, 10, 15.5, 21]) {
          buatProperti('bedenganSayur', THREE, g, {
            x: kx, y: 0.10, z: kz, panjang: 9.2, lebar: 2.6,
            jenisSayur: jenisList[ji++ % jenisList.length], tanpaLOD: modeEtalase
          });
        }
      }
      // Saung Sawah + Orang-orangan sawah di persimpangan tengah
      buatProperti('saungSawah', THREE, g, { x: 0, y: 0.14, z: 0, tanpaLOD: modeEtalase });
    }

    // 3. Karakter Petani merawat sawah & kebun sayuran
    if (!modeEtalase && typeof buatKarakter === 'function' && typeof DAFTAR_TOKOH !== 'undefined') {
      const dtPetani = DAFTAR_TOKOH.find(tk => tk.nama === 'Petani');
      if (dtPetani) {
        const aktorPetani = buatKarakter(THREE, { ...dtPetani, lambai: false });
        const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dtPetani.tinggi || 1.0) : 0.72;
        aktorPetani.scale.setScalar(sk);
        aktorPetani.position.set(2.4, 0.14, 4.2);
        aktorPetani.rotation.y = Math.PI * 0.25;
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

