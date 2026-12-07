// Properti penanda harga rak/showcase supermarket: klip rel plastik + kartu label harga miring + barcode
tambahProperti('penandaHarga', (g, opsi, { THREE, kotak, kanvas }) => {
  const lebar = opsi.lebar || 0.34;
  const tinggi = opsi.tinggi || 0.13;
  const namaBarang = opsi.nama || 'MINUMAN';
  const harga = opsi.harga || 'Rp 6.500';
  const promo = opsi.promo === true;
  const warnaAksen = opsi.warnaAksen || (promo ? '#d9473f' : '#235a99');
  const sudut = opsi.sudut !== undefined ? opsi.sudut : -0.32;

  // Klip rel penjepit rak belakang & penyangga kartu miring
  const wadahMiring = new THREE.Group();
  wadahMiring.position.set(0, tinggi * 0.5, 0.015);
  wadahMiring.rotation.x = sudut;
  g.add(wadahMiring);

  // Dudukan plastik putih/abu tipis di bagian belakang kartu
  kotak(wadahMiring, lebar + 0.02, tinggi + 0.018, 0.014, 0xd8dee3, 0, 0, -0.008);
  // Lis rel atas-bawah warna bening/gelap
  kotak(wadahMiring, lebar + 0.022, 0.012, 0.018, promo ? 0xe0483e : 0x2f6fb3, 0, tinggi * 0.5 + 0.005, -0.002);
  kotak(wadahMiring, lebar + 0.022, 0.010, 0.018, 0x3b444c, 0, -tinggi * 0.5 - 0.004, -0.002);

  // Kaki klip pengait ke bibir rak
  kotak(g, Math.min(lebar * 0.65, 0.22), 0.024, 0.036, 0x454f57, 0, tinggi * 0.48, -0.01);

  // Permukaan kartu label dengan kanvas nama produk, harga tebal, dan barcode
  kanvas(
    wadahMiring,
    lebar,
    tinggi,
    promo ? '#fff6d6' : '#ffffff',
    (ctx, cw, ch) => {
      // Strip header nama produk
      const stripH = Math.round(ch * 0.34);
      ctx.fillStyle = warnaAksen;
      ctx.fillRect(0, 0, cw, stripH);

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(ch * 0.21)}px sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(namaBarang.slice(0, 14), 10, stripH * 0.52);

      if (promo) {
        ctx.fillStyle = '#ffe14d';
        ctx.font = `bold ${Math.round(ch * 0.16)}px sans-serif`;
        ctx.textAlign = 'right';
        ctx.fillText('HEMAT', cw - 10, stripH * 0.52);
      }

      // Nominal harga besar
      ctx.fillStyle = promo ? '#b8231d' : '#18242c';
      ctx.font = `bold ${Math.round(ch * 0.38)}px sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(harga, 10, stripH + (ch - stripH) * 0.52);

      // Mini barcode di kanan bawah
      const bx0 = cw - 52;
      const by0 = stripH + 10;
      const bh = ch - by0 - 8;
      ctx.fillStyle = '#222b32';
      for (let i = 0; i < 12; i++) {
        const bw = (i % 3 === 0) ? 3 : 1.5;
        ctx.fillRect(bx0 + i * 3.6, by0, bw, bh);
      }
    },
    0, 0, 0.002,
    [256, 112]
  );
});

