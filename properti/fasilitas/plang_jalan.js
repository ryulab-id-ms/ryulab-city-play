// Properti plang nama jalan dua sisi berbingkai kokoh (tiang berhenti di bawah papan, bebas menembus teks)
tambahProperti('plangJalan', (g, opsi, { kotak, tabung, kanvas }) => {
  const jenis = opsi.jenis || 'raya';
  const namaJalan = opsi.nama || opsi.teks || 'Jl. Raya Utama';
  const namaBerkas = opsi.berkas || opsi.sub || 'dunia/jalan/raya_utama.js';

  const warnaJenis = {
    tol: { hex: 0x154d9c, css: '#154d9c', label: 'JALAN TOL', strip: '#0d3269', aksen: '#fbbf24' },
    raya: { hex: 0x0e6b43, css: '#0e6b43', label: 'JALAN RAYA', strip: '#094b2f', aksen: '#bbf7d0' },
    setapak: { hex: 0x8a5a2b, css: '#8a5a2b', label: 'JALAN SETAPAK', strip: '#5c3a19', aksen: '#fde68a' }
  }[jenis] || { hex: 0x0e6b43, css: '#0e6b43', label: 'JALAN RAYA', strip: '#094b2f', aksen: '#bbf7d0' };

  const warnaTiang = 0x3b4248;
  const warnaBingkai = 0x242a2f;

  // 1. Umpak pondasi beton + flens pengunci bawah
  kotak(g, 0.38, 0.22, 0.38, 0x8b929a, 0, 0.11, 0);
  kotak(g, 0.24, 0.06, 0.24, 0x5c646c, 0, 0.25, 0);

  // 2. Tiang pipa baja berhenti presisi di y = 2.30 (di bawah bingkai papan, tidak menembus teks)
  tabung(g, 0.045, 0.056, 2.02, 12, warnaTiang, 0, 1.29, 0);

  // 3. Klem U-channel dudukan bawah & bingkai pelindung papan (y = 2.30..3.28)
  kotak(g, 0.26, 0.12, 0.14, warnaBingkai, 0, 2.34, 0);
  kotak(g, 2.54, 0.05, 0.10, warnaBingkai, 0, 2.40, 0); // rel bawah
  kotak(g, 2.54, 0.05, 0.10, warnaBingkai, 0, 3.22, 0); // rel atas
  kotak(g, 0.05, 0.87, 0.10, warnaBingkai, -1.245, 2.81, 0); // rel kiri
  kotak(g, 0.05, 0.87, 0.10, warnaBingkai, 1.245, 2.81, 0);  // rel kanan
  kotak(g, 0.16, 0.07, 0.12, warnaTiang, 0, 3.275, 0);   // mahkota penutup atas

  // 4. Inti badan papan dua sisi (y = 2.42..3.20) + kanvas depan & belakang bebas halangan tiang
  kotak(g, 2.44, 0.77, 0.052, warnaJenis.hex, 0, 2.81, 0);

  const gambarPlang = (ctx, cw, ch) => {
    ctx.fillStyle = warnaJenis.css;
    ctx.fillRect(0, 0, cw, ch);
    // Bingkai garis putih dalam yang rapi
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(10, 10, cw - 20, 5);
    ctx.fillRect(10, ch - 15, cw - 20, 5);
    ctx.fillRect(10, 10, 5, ch - 20);
    ctx.fillRect(cw - 15, 10, 5, ch - 20);
    // Pita label kategori di atas & strip nama berkas di bawah
    ctx.fillStyle = warnaJenis.strip;
    ctx.fillRect(15, 15, cw - 30, 34);
    ctx.fillRect(15, ch - 52, cw - 30, 37);

    ctx.fillStyle = warnaJenis.aksen;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(warnaJenis.label, cw / 2, 32);

    ctx.fillStyle = '#ffffff';
    let fontJalan = 46;
    ctx.font = `bold ${fontJalan}px system-ui, sans-serif`;
    const maksJalan = cw - 48;
    const wJalan = typeof ctx.measureText === 'function' ? ctx.measureText(namaJalan).width : namaJalan.length * fontJalan * 0.60;
    if (wJalan > maksJalan && wJalan > 0) {
      fontJalan = Math.max(20, Math.floor(fontJalan * (maksJalan / wJalan)));
      ctx.font = `bold ${fontJalan}px system-ui, sans-serif`;
    }
    ctx.fillText(namaJalan, cw / 2, 84, maksJalan);

    ctx.fillStyle = '#d9f2e4';
    let fontBerkas = 21;
    ctx.font = `bold ${fontBerkas}px monospace`;
    const wBerkas = typeof ctx.measureText === 'function' ? ctx.measureText(namaBerkas).width : namaBerkas.length * fontBerkas * 0.60;
    if (wBerkas > maksJalan && wBerkas > 0) {
      fontBerkas = Math.max(12, Math.floor(fontBerkas * (maksJalan / wBerkas)));
      ctx.font = `bold ${fontBerkas}px monospace`;
    }
    ctx.fillText(namaBerkas, cw / 2, ch - 33, maksJalan);
  };

  kanvas(g, 2.40, 0.75, warnaJenis.css, gambarPlang, 0, 2.81, 0.029, [512, 160]);
  const sisiBelakang = kanvas(g, 2.40, 0.75, warnaJenis.css, gambarPlang, 0, 2.81, -0.029, [512, 160]);
  if (sisiBelakang && sisiBelakang.rotation) sisiBelakang.rotation.y = Math.PI;
});

