// Properti Meja Kerja Khusus Polisi ('mejaPolisi'):
// Meja tugas Kepolisian berlapis kayu gelap & baja biru-navy lengkap papan nama piket,
// komputer radar kota, radio komunikasi HT, map laporan berkas kasus, & kursi putar piket.

tambahProperti('mejaPolisi', (g, opsi, { kotak, tabung, kanvas }) => {
  const kayu = opsi.warna || 0x4b3222;
  const bajaNavy = 0x1e3a8a;
  const bajaGelap = 0x1e293b;
  const emas = 0xfacc15;
  const perak = 0xcbd5e1;
  const judulMeja = opsi.judulMeja || 'MEJA PIKET POLISI';
  const subJudul = opsi.subJudul || 'PELAYANAN & PATROLI 24 JAM';
  const warnaAksen = opsi.warnaAksen || '#1e3a8a';

  // 1. Meja tulis utama & dua lemari laci kiri-kanan
  kotak(g, 2.15, 0.08, 1.02, kayu, 0, 0.80, 0);
  kotak(g, 2.02, 0.72, 0.08, bajaNavy, 0, 0.40, 0.44);
  for (const sx of [-0.82, 0.82]) {
    kotak(g, 0.42, 0.74, 0.88, bajaGelap, sx, 0.37, -0.02);
    for (const ly of [0.22, 0.46]) {
      kotak(g, 0.36, 0.16, 0.04, 0x334155, sx, ly, -0.46);
      kotak(g, 0.12, 0.025, 0.03, perak, sx, ly, -0.485);
    }
  }

  // Panel depan & papan identitas Polisi menghadap pintu lobi (+Z)
  kotak(g, 1.88, 0.44, 0.03, bajaNavy, 0, 0.44, 0.49);
  kotak(g, 1.88, 0.04, 0.035, emas, 0, 0.67, 0.495);
  kanvas(g, 1.38, 0.32, warnaAksen, (ctx, cw, ch) => {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    if (typeof ctx.strokeRect === 'function') ctx.strokeRect(4, 4, cw - 8, ch - 8);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(judulMeja, cw / 2, ch * 0.40);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(subJudul, cw / 2, ch * 0.75);
  }, 0, 0.44, 0.515, [280, 76]);

  // 2. Komputer piket Polisi (layar menghadap petugas di sisi belakang meja -Z)
  kotak(g, 0.50, 0.32, 0.04, bajaGelap, -0.45, 1.04, 0.10);
  kotak(g, 0.45, 0.25, 0.02, 0x0ea5e9, -0.45, 1.04, 0.075, { emissive: 0x0369a1 });
  kotak(g, 0.12, 0.12, 0.08, perak, -0.45, 0.88, 0.12);
  kotak(g, 0.42, 0.028, 0.16, 0x334155, -0.45, 0.855, -0.10);

  // 3. Radio HT Komunikasi Kepolisian, map laporan kasus, & gelas kopi dinas
  kotak(g, 0.12, 0.18, 0.08, bajaGelap, 0.28, 0.93, 0.14);
  tabung(g, 0.008, 0.012, 0.20, 6, 0x0f172a, 0.31, 1.08, 0.14);
  kotak(g, 0.08, 0.025, 0.04, 0x22c55e, 0.28, 0.98, 0.10, { emissive: 0x16a34a });

  kotak(g, 0.30, 0.035, 0.38, bajaNavy, 0.66, 0.86, 0.0);
  kotak(g, 0.26, 0.022, 0.34, 0xf8fafc, 0.65, 0.885, 0.01);
  tabung(g, 0.045, 0.040, 0.10, 10, 0xf8fafc, 0.12, 0.89, -0.22);

  // 4. Kursi piket polisi di belakang meja (-Z)
  kotak(g, 0.48, 0.08, 0.46, bajaGelap, 0, 0.46, -0.92);
  kotak(g, 0.48, 0.56, 0.08, bajaGelap, 0, 0.76, -1.12);
  kotak(g, 0.42, 0.10, 0.09, bajaNavy, 0, 0.96, -1.12);
  tabung(g, 0.035, 0.04, 0.38, 8, perak, 0, 0.24, -0.92);
  kotak(g, 0.52, 0.04, 0.06, bajaGelap, 0, 0.05, -0.92);
  kotak(g, 0.06, 0.04, 0.52, bajaGelap, 0, 0.05, -0.92);
});

