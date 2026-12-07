// Properti rak gondola supermarket dua sisi: rangka metal, papan berlubang, rel penanda harga, dan beragam isi produk snack & minuman
tambahProperti('rakGondola', (g, opsi, { THREE, kotak }) => {
  const panjang = opsi.panjang || 5.2;
  const jumlahTingkat = opsi.tingkat || 3;
  const gelap = 0x3a4048;
  const abu = 0xe5e8eb;
  const merah = 0xc0392b;
  const kuningHarga = 0xf2c14e;

  // Alas bawah & papan tengah + mahkota promosi atas
  kotak(g, 1.9, 0.18, panjang + 0.1, gelap, 0, 0.09, 0);
  kotak(g, 0.14, 2.35, panjang, 0xcfd5da, 0, 1.25, 0);
  for (const sz of [-panjang / 2 + 0.08, 0, panjang / 2 - 0.08]) {
    kotak(g, 0.22, 2.42, 0.14, gelap, 0, 1.25, sz); // tiang penyangga vertikal
  }
  kotak(g, 1.85, 0.22, panjang + 0.12, merah, 0, 2.48, 0);

  const katalogItem = [
    { jenis: 'snack', nama: 'KRIPIK', harga: 'Rp 9.000', warna: 0xd9473f, pita: 0xf2c14e },
    { jenis: 'wafer', nama: 'WAFER', harga: 'Rp 6.500', warna: 0x2f6fb3, aksen: 0xe8a91f },
    { jenis: 'snackTabung', nama: 'TABUNG', harga: 'Rp 18.500', promo: true, warna: 0xc0392b, aksen: 0xf2c14e, label: 0xf7f9fa },
    { jenis: 'cokelat', nama: 'COKELAT', harga: 'Rp 14.000', warna: 0x7b3fe4, foil: 0xe8b931 },
    { jenis: 'snack', nama: 'BALADO', harga: 'Rp 9.500', promo: true, warna: 0xe67e22, pita: 0xfff6d6 },
    { jenis: 'kotakSusu', nama: 'SUSU UHT', harga: 'Rp 7.500', warna: 0xf6f7f9, aksen: 0x2f6fb3 },
    { jenis: 'wafer', nama: 'KEJU', harga: 'Rp 6.500', warna: 0xd99b26, aksen: 0xffffff }
  ];

  for (let t = 0; t < jumlahTingkat; t++) {
    const yr = 0.45 + t * 0.65;
    kotak(g, 1.82, 0.06, panjang, abu, 0, yr, 0);
    for (const s of [-1, 1]) {
      kotak(g, 0.025, 0.055, panjang, kuningHarga, s * 0.92, yr, 0);
    }

    if (typeof buatProperti === 'function') {
      const nItem = 7;
      for (const s of [-1, 1]) {
        for (let k = 0; k < nItem; k++) {
          const pz = -panjang / 2 + 0.42 + k * ((panjang - 0.84) / (nItem - 1));
          const cfg = katalogItem[(t * 3 + k + (s > 0 ? 1 : 0)) % katalogItem.length];
          buatProperti(cfg.jenis, THREE, g, {
            x: s * 0.52,
            y: yr + 0.03,
            z: pz,
            putarY: s * Math.PI / 2,
            skala: 1.35,
            nama: cfg.nama,
            warna: cfg.warna,
            aksen: cfg.aksen,
            label: cfg.label,
            pita: cfg.pita,
            foil: cfg.foil
          });
          if (k % 2 === 0) {
            buatProperti('penandaHarga', THREE, g, {
              x: s * 0.935,
              y: yr - 0.04,
              z: pz,
              putarY: s * Math.PI / 2,
              lebar: 0.52,
              tinggi: 0.13,
              nama: cfg.nama,
              harga: cfg.harga,
              promo: cfg.promo,
              sudut: -0.22
            });
          }
        }
      }
    }
  }
});
