// Properti showcase khusus supermarket: lemari pendingin minuman berongga transparan + isi minuman & penanda harga
tambahProperti('showcasePendingin', (g, opsi, { THREE, kotak, tabung, kanvas }) => {
  const putih = 0xf2efe6;
  const dalam = 0xe9f5fb;
  const biru = 0x2665a8;
  const gelap = 0x232930;
  const logam = 0xc5cdd4;

  // 1. Kabinet berongga (dinding belakang, samping kiri/kanan, alas mesin bawah, dan atap lightbox atas)
  kotak(g, 4.4, 3.12, 0.16, putih, 0, 1.60, -0.62);                   // panel belakang luar
  kotak(g, 4.08, 2.74, 0.04, dalam, 0, 1.72, -0.52);                  // dinding enamel dalam
  for (let vx = -1.6; vx <= 1.6; vx += 0.8) {
    kotak(g, 0.28, 2.35, 0.02, 0xcde3ee, vx, 1.72, -0.49);            // kisi sirkulasi udara dingin belakang
  }
  for (const s of [-1, 1]) {
    kotak(g, 0.16, 3.12, 1.40, putih, s * 2.12, 1.60, 0);             // dinding samping luar
    kotak(g, 0.03, 2.72, 1.18, dalam, s * 2.025, 1.72, 0.06);         // lapisan dinding dalam
    kotak(g, 0.05, 2.55, 0.06, 0xfffdf2, s * 1.98, 1.72, 0.56, { emissive: 0xbfe8ff }); // lampu LED vertikal kiri/kanan
  }

  // Bawah kabinet + kisi ventilasi kompresor + layar suhu 4Â°C
  kotak(g, 4.4, 0.42, 1.40, putih, 0, 0.21, 0);
  kotak(g, 4.44, 0.08, 1.44, gelap, 0, 0.04, 0);
  kotak(g, 3.2, 0.22, 0.04, gelap, -0.35, 0.23, 0.69);
  for (let gx = -1.75; gx <= 1.05; gx += 0.28) {
    kotak(g, 0.06, 0.16, 0.05, 0x454f57, gx, 0.23, 0.70);             // kisi ventilasi kompresor
  }
  kotak(g, 0.52, 0.18, 0.05, 0x161d22, 1.62, 0.24, 0.69);
  kanvas(g, 0.44, 0.12, '#0c1c16', (ctx, cw, ch) => {
    ctx.fillStyle = '#4ef29c';
    ctx.font = 'bold 44px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('4.0Â°C', cw / 2, ch / 2);
  }, 1.62, 0.24, 0.72, [160, 64]);

  // Kanopi atas & papan nama lightbox "MINUMAN DINGIN"
  kotak(g, 4.48, 0.46, 1.48, biru, 0, 3.35, 0);
  kotak(g, 4.08, 0.08, 1.24, dalam, 0, 3.10, 0.04);
  kotak(g, 3.85, 0.06, 0.22, 0xffffff, 0, 3.04, 0.30, { emissive: 0xcff0ff }); // LED plafon atas
  kanvas(g, 4.0, 0.30, '#1e5796', (ctx, cw, ch) => {
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MINUMAN DINGIN', cw / 2, ch / 2);
  }, 0, 3.35, 0.75, [512, 64]);

  // 2. Katalog produk teratur per rak + isi minuman dari file terpisah + penanda harga
  const katalogRak = [
    {
      y: 0.52,
      skala: 1.48,
      slot: [
        { jenis: 'botol', nama: 'JUS MANGGA', harga: 'Rp 9.500', promo: true, warna: 0xf08a24, label: 0xfff8e6, aksen: 0x2f8f6b, tutup: 0xd9473f },
        { jenis: 'kotakSusu', nama: 'SUSU 1L', harga: 'Rp 16.000', warna: 0xf7f9fa, aksen: 0x2f6fb3, pita: 0x5dade2 },
        { jenis: 'botol', nama: 'TEH MELATI', harga: 'Rp 6.500', warna: 0x7c4a21, label: 0xf5e6c4, aksen: 0x3a8f5a, tutup: 0x3a8f5a },
        { jenis: 'kaleng', nama: 'KOPI LATTE', harga: 'Rp 8.500', warna: 0x5c3a21, label: 0xf4ece1, aksen: 0xc9964c }
      ]
    },
    {
      y: 1.15,
      skala: 1.38,
      slot: [
        { jenis: 'botol', nama: 'TEH HIJAU', harga: 'Rp 5.500', warna: 0x2f8f6b, label: 0xf4f6f7, aksen: 0x9be7c4, tutup: 0x236b50 },
        { jenis: 'botol', nama: 'JUS JERUK', harga: 'Rp 8.500', promo: true, warna: 0xe88b1e, label: 0xfff6d6, aksen: 0x3a8f5a, tutup: 0xe67e22 },
        { jenis: 'botol', nama: 'AIR MINERAL', harga: 'Rp 4.000', warna: 0x99d9f2, label: 0x2563a6, aksen: 0xffffff, tutup: 0x2f6fb3 },
        { jenis: 'botol', nama: 'ISOTONIK', harga: 'Rp 7.000', warna: 0x3b6fb6, label: 0xffffff, aksen: 0x5dade2, tutup: 0xf4f6f7 }
      ]
    },
    {
      y: 1.78,
      skala: 1.40,
      slot: [
        { jenis: 'kotakSusu', nama: 'SUSU PUTIH', harga: 'Rp 7.500', warna: 0xf6f7f9, aksen: 0x2f6fb3, pita: 0x99d9f2 },
        { jenis: 'kotakSusu', nama: 'SUSU COKLAT', harga: 'Rp 7.500', promo: true, warna: 0xf4ece4, aksen: 0x6f4325, pita: 0xd99b26 },
        { jenis: 'kotakSusu', nama: 'STROBERI', harga: 'Rp 8.000', warna: 0xfff2f4, aksen: 0xd94b6b, pita: 0xf6b9c8 },
        { jenis: 'kotakSusu', nama: 'JUS APEL', harga: 'Rp 9.000', warna: 0xf5f9ee, aksen: 0x4ca64c, pita: 0xe8a91f }
      ]
    },
    {
      y: 2.38,
      skala: 1.44,
      slot: [
        { jenis: 'kaleng', nama: 'COLA DINGIN', harga: 'Rp 6.500', promo: true, warna: 0xc9322c, label: 0xffffff, aksen: 0x222930 },
        { jenis: 'kaleng', nama: 'LEMON SODA', harga: 'Rp 6.000', warna: 0x2f8f5c, label: 0xf9e547, aksen: 0xffffff },
        { jenis: 'kaleng', nama: 'JERUK SODA', harga: 'Rp 6.000', warna: 0xe67e22, label: 0xfff6d6, aksen: 0xd9473f },
        { jenis: 'kaleng', nama: 'TEH TARIK', harga: 'Rp 7.500', warna: 0xc68a46, label: 0xf6efe4, aksen: 0x5c3a21 }
      ]
    }
  ];

  katalogRak.forEach(rak => {
    // Pelat rak kawat + rel depan tempat klip penanda harga + pagar penahan tipis
    kotak(g, 3.96, 0.04, 1.02, logam, 0, rak.y, 0.06);
    kotak(g, 3.96, 0.055, 0.03, 0xe8edf1, 0, rak.y + 0.005, 0.56);
    kotak(g, 3.96, 0.015, 0.015, 0xd8dee3, 0, rak.y + 0.095, 0.56);

    rak.slot.forEach((item, idx) => {
      const pusatX = -1.42 + idx * 0.95;
      if (typeof buatProperti === 'function') {
        // 2 buah berjajar ke samping x 2 baris depan-belakang per slot
        for (const dx of [-0.18, 0.18]) {
          for (const bz of [-0.16, 0.22]) {
            buatProperti(item.jenis, THREE, g, {
              x: pusatX + dx,
              y: rak.y + 0.02,
              z: bz,
              skala: rak.skala,
              warna: item.warna,
              label: item.label,
              aksen: item.aksen,
              pita: item.pita,
              tutup: item.tutup
            });
          }
        }
        // Penanda harga di rel depan setiap grup minuman
        buatProperti('penandaHarga', THREE, g, {
          x: pusatX,
          y: rak.y - 0.055,
          z: 0.575,
          lebar: 0.62,
          tinggi: 0.15,
          nama: item.nama,
          harga: item.harga,
          promo: item.promo,
          sudut: -0.22
        });
      }
    });
  });

  // 3. Pintu kaca ganda bening (depthWrite: false) + rangka aluminium gelap + pegangan panjang
  for (const s of [-1, 1]) {
    kotak(g, 1.94, 2.58, 0.025, 0xa8e4f7, s * 1.01, 1.72, 0.69, { opacity: 0.16, depthWrite: false });
    kotak(g, 0.06, 2.66, 0.06, gelap, s * 1.99, 1.72, 0.69);         // kusen samping luar
    kotak(g, 0.05, 2.66, 0.06, gelap, s * 0.04, 1.72, 0.69);         // pertemuan daun tengah
    kotak(g, 2.0, 0.06, 0.06, gelap, s * 1.01, 0.42, 0.69);          // lis bawah pintu
    kotak(g, 2.0, 0.06, 0.06, gelap, s * 1.01, 3.02, 0.69);          // lis atas pintu
    // Handle vertikal & braket atas-bawah
    tabung(g, 0.022, 0.022, 1.05, 10, logam, s * 0.14, 1.65, 0.77);
    for (const py of [1.18, 2.12]) {
      kotak(g, 0.035, 0.035, 0.08, logam, s * 0.14, py, 0.73);
    }
  }
});
