// Properti Meja Resepsionis Rumah Sakit: konter pelayanan berlapis marmer & aksen toska medis,
// papan label 'RESEPSIONIS', sekat kaca higienis, komputer pendaftaran, & berkas pasien.

tambahProperti('mejaResepsionis', (g, opsi, { kotak, kotakKaca, tabung, kanvas }) => {
  const bodi = 0xf1f5f9;
  const toska = opsi.warna || 0x0f766e;
  const marmer = 0xe2e8f0;
  const gelap = 0x1e293b;

  // 1. Badan konter resepsionis lebar & meja tulis atas
  kotak(g, 3.40, 0.94, 0.78, bodi, 0, 0.47, 0);
  kotak(g, 3.48, 0.08, 0.86, marmer, 0, 0.98, 0);
  kotak(g, 3.20, 0.12, 0.80, gelap, 0, 0.06, 0);

  // Panel depan menyala & papan nama RESEPSIONIS
  kotak(g, 3.16, 0.54, 0.05, toska, 0, 0.52, 0.39);
  kanvas(g, 1.68, 0.34, '#0f766e', (ctx, cw, ch) => {
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RESEPSIONIS RS', cw / 2, ch * 0.44);
    ctx.fillStyle = '#a7f3d0';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('PENDAFTARAN & IGD 24 JAM', cw / 2, ch * 0.78);
  }, 0, 0.52, 0.42, [280, 76]);

  // 2. Pembatas kaca bening atas meja & bingkai aluminium
  kotak(g, 2.80, 0.46, 0.03, 0xbae6fd, 0, 1.25, 0.28, { opacity: 0.36, depthWrite: false });
  for (const sx of [-1.42, 0, 1.42]) {
    tabung(g, 0.02, 0.02, 0.48, 8, 0xcbd5e1, sx, 1.25, 0.28);
  }

  // 3. Komputer administrasi mini & tumpukan rekam medis di atas konter
  kotak(g, 0.46, 0.30, 0.04, gelap, -0.75, 1.22, -0.05);
  kotak(g, 0.42, 0.24, 0.02, 0x38bdf8, -0.75, 1.22, -0.028);
  kotak(g, 0.12, 0.12, 0.08, 0x94a3b8, -0.75, 1.07, -0.06);
  kotak(g, 0.34, 0.04, 0.24, 0x334155, -0.75, 1.04, 0.12);
  kotak(g, 0.28, 0.05, 0.34, 0xffffff, 0.65, 1.04, 0.02);
  kotak(g, 0.24, 0.02, 0.30, 0x0d9488, 0.68, 1.07, 0.04);
});

