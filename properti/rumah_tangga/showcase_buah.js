// Etalase buah & bakery bertingkat realistis: kabinet panel kayu, 2 dek miring bertingkat, peti kayu slatted crate,
// isi dari file buah terpisah, penanda harga per komoditas, pelindung akrilik, & kanopi ber-lampu
tambahProperti('showcaseBuah', (g, opsi, { THREE, kotak, tabung, kanvas }) => {
  const kayuGelap = 0x5c3a22;
  const kayuTerang = 0xa97647;
  const kayuPapan = 0xc9965b;
  const hijauSegar = 0x2f7d47;
  const besi = 0x232930;
  const logam = 0xcfd6dc;

  // 1. Alas kaki plinth hitam & bodi utama kabinet dengan kisi kayu vertikal depan-belakang
  kotak(g, 2.56, 0.10, 6.18, besi, 0, 0.05, 0);
  kotak(g, 2.48, 0.72, 6.08, kayuGelap, 0, 0.46, 0);
  kotak(g, 2.56, 0.07, 6.16, hijauSegar, 0, 0.84, 0);                 // lis bibir meja atas
  for (let kz = -2.85; kz <= 2.85; kz += 0.38) {
    for (const sx of [-1, 1]) {
      kotak(g, 0.03, 0.66, 0.22, kayuTerang, sx * 1.25, 0.46, kz);     // panel bilah kayu vertikal
    }
  }

  // Peninggi belakang untuk dek tingkat ke-2 agar bertingkat rapi
  kotak(g, 1.05, 0.34, 6.02, kayuGelap, 0.58, 1.04, 0);

  // Fungsi pembuat satu peti kayu terbuka (slatted crate) beserta bingkai dan alas kertas kraft
  function buatPetiKayu(induk, pw, pd, xP, yP, zP) {
    const peti = new THREE.Group();
    peti.position.set(xP, yP, zP);
    induk.add(peti);
    const pt = 0.13;
    kotak(peti, pw, 0.025, pd, kayuPapan, 0, 0.012, 0);               // alas peti
    kotak(peti, pw - 0.06, 0.008, pd - 0.06, 0xf2e6cc, 0, 0.026, 0);   // alas kertas kraft bersih
    for (const sx of [-1, 1]) {
      kotak(peti, 0.03, pt, pd, kayuTerang, sx * (pw / 2 - 0.015), pt / 2, 0);
    }
    for (const sz of [-1, 1]) {
      kotak(peti, pw, pt, 0.03, kayuTerang, 0, pt / 2, sz * (pd / 2 - 0.015));
    }
    return peti;
  }

  // 2. Dek Tingkat Bawah (depan miring menghadap lorong -X)
  const dekBawah = new THREE.Group();
  dekBawah.position.set(-0.56, 0.90, 0);
  dekBawah.rotation.z = 0.16;
  g.add(dekBawah);
  kotak(dekBawah, 1.18, 0.04, 5.96, hijauSegar, 0, 0, 0);

  const katalogBawah = [
    { jenis: 'apel', nama: 'APEL FUJI', harga: 'Rp 32.000', promo: true, skala: 1.15, kolom: [-0.24, 0, 0.24], baris: [-0.22, 0.22], warna: 0xd63229 },
    { jenis: 'jeruk', nama: 'JERUK MANIS', harga: 'Rp 24.000', skala: 1.18, kolom: [-0.24, 0, 0.24], baris: [-0.22, 0.22] },
    { jenis: 'pisang', nama: 'PISANG CAV', harga: 'Rp 22.000', promo: true, skala: 1.25, kolom: [-0.22, 0.20], baris: [-0.18, 0.18], putarY: -Math.PI / 2 },
    { jenis: 'anggur', nama: 'ANGGUR', harga: 'Rp 45.000', skala: 1.28, kolom: [-0.22, 0.20], baris: [-0.18, 0.18] },
    { jenis: 'roti', nama: 'ROTI TAWAR', harga: 'Rp 18.000', skala: 1.18, kolom: [-0.20, 0.20], baris: [-0.20, 0.20], putarY: Math.PI / 2 }
  ];

  katalogBawah.forEach((cfg, idx) => {
    const bz = -2.28 + idx * 1.14;
    const peti = buatPetiKayu(dekBawah, 1.06, 0.98, 0, 0.02, bz);
    if (typeof buatProperti === 'function') {
      for (const ix of cfg.kolom) {
        for (const iz of cfg.baris) {
          buatProperti(cfg.jenis, THREE, peti, {
            x: ix,
            y: 0.03,
            z: iz,
            skala: cfg.skala,
            putarY: cfg.putarY || (ix * 0.6 + iz),
            warna: cfg.warna
          });
        }
      }
      // Penanda harga di bibir peti bagian depan (-X)
      buatProperti('penandaHarga', THREE, peti, {
        x: -0.55,
        y: 0.02,
        z: 0,
        putarY: -Math.PI / 2,
        lebar: 0.58,
        tinggi: 0.14,
        nama: cfg.nama,
        harga: cfg.harga,
        promo: cfg.promo,
        warnaAksen: '#236b40',
        sudut: -0.25
      });
    }
  });

  // 3. Dek Tingkat Atas (belakang lebih tinggi, miring ke arah lorong -X)
  const dekAtas = new THREE.Group();
  dekAtas.position.set(0.56, 1.24, 0);
  dekAtas.rotation.z = 0.14;
  g.add(dekAtas);
  kotak(dekAtas, 1.08, 0.04, 5.96, hijauSegar, 0, 0, 0);

  const katalogAtas = [
    { jenis: 'semangka', nama: 'SEMANGKA', harga: 'Rp 18.500', promo: true, skala: 1.08, kolom: [-0.16, 0.22], baris: [-0.20, 0.20] },
    { jenis: 'melon', nama: 'MELON MADU', harga: 'Rp 28.000', skala: 1.10, kolom: [-0.16, 0.22], baris: [-0.20, 0.20] },
    { jenis: 'apel', nama: 'APEL HIJAU', harga: 'Rp 34.000', skala: 1.15, kolom: [-0.22, 0.02, 0.24], baris: [-0.22, 0.22], warna: 0x62b03b },
    { jenis: 'jeruk', nama: 'JERUK SUNKIST', harga: 'Rp 29.000', promo: true, skala: 1.18, kolom: [-0.22, 0.02, 0.24], baris: [-0.22, 0.22], warna: 0xff981a },
    { jenis: 'pisang', nama: 'PISANG RAJA', harga: 'Rp 25.000', skala: 1.25, kolom: [-0.20, 0.20], baris: [-0.18, 0.18], putarY: -Math.PI / 2, warna: 0xe6b822 }
  ];

  katalogAtas.forEach((cfg, idx) => {
    const bz = -2.28 + idx * 1.14;
    const peti = buatPetiKayu(dekAtas, 0.98, 0.98, 0, 0.02, bz);
    if (typeof buatProperti === 'function') {
      for (const ix of cfg.kolom) {
        for (const iz of cfg.baris) {
          buatProperti(cfg.jenis, THREE, peti, {
            x: ix,
            y: 0.03,
            z: iz,
            skala: cfg.skala,
            putarY: cfg.putarY || (ix * 0.4 + iz),
            warna: cfg.warna
          });
        }
      }
      buatProperti('penandaHarga', THREE, peti, {
        x: -0.51,
        y: 0.02,
        z: 0,
        putarY: -Math.PI / 2,
        lebar: 0.56,
        tinggi: 0.13,
        nama: cfg.nama,
        harga: cfg.harga,
        promo: cfg.promo,
        warnaAksen: '#236b40',
        sudut: -0.25
      });
    }
  });

  // 4. Pelindung kaca akrilik depan dengan tiang klem stainless + kanopi pasar segar & lampu sorot
  kotak(g, 0.03, 0.28, 5.96, 0xa8e4f7, -1.16, 0.96, 0, { opacity: 0.24, depthWrite: false });
  for (let kz = -2.6; kz <= 2.6; kz += 1.3) {
    tabung(g, 0.018, 0.018, 0.34, 8, logam, -1.16, 0.95, kz);
  }

  // Tiang kanopi belakang kiri/kanan + rangka atap & papan nama BUAH SEGAR + 3 lampu sorot hangat
  for (const sz of [-2.92, 2.92]) {
    kotak(g, 0.10, 1.80, 0.10, besi, 0.98, 1.75, sz);
    kotak(g, 1.75, 0.08, 0.08, besi, 0.16, 2.62, sz);
  }
  const atapKanopi = kotak(g, 1.95, 0.07, 6.12, hijauSegar, 0.12, 2.66, 0);
  atapKanopi.rotation.z = 0.08;
  kotak(g, 0.14, 0.28, 6.08, kayuGelap, -0.80, 2.55, 0);
  const papanNama = kanvas(g, 4.2, 0.24, '#1b4f2b', (ctx, cw, ch) => {
    ctx.fillStyle = '#ffe999';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BUAH & ROTI SEGAR', cw / 2, ch / 2);
  }, -0.88, 2.55, 0, [512, 64]);
  papanNama.rotation.y = -Math.PI / 2;

  for (const lz of [-1.8, 0, 1.8]) {
    tabung(g, 0.04, 0.11, 0.14, 10, besi, -0.32, 2.48, lz);
    tabung(g, 0.08, 0.08, 0.03, 10, 0xfff3c4, -0.32, 2.40, lz, { emissive: 0xffe49e });
  }
});

