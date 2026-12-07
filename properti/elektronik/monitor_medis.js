// Properti Monitor Tanda Vital (EKG) & Tiang Infus Rumah Sakit: layar grafik detak jantung hijau,
// troli beroda, serta tiang gantung stainless lengkap dengan botol cairan & selang infus.

tambahProperti('monitorMedis', (g, opsi, { THREE, kotak, tabung, cincin, kanvas }) => {
  const rangka = 0xdbe2e8;
  const gelap = 0x1e293b;
  const medis = opsi.warna || 0x0f766e;

  // 1. Kaki dasar beroda & tiang penyangga utama monitor + tiang infus tinggi
  tabung(g, 0.24, 0.28, 0.05, 16, 0x334155, 0, 0.07, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.78;
    cincin(g, 0.04, 0.014, 6, 10, gelap, Math.cos(a) * 0.22, 0.04, Math.sin(a) * 0.22).rotation.y = a;
  }
  tabung(g, 0.024, 0.028, 1.12, 12, rangka, 0, 0.65, 0);
  kotak(g, 0.38, 0.04, 0.32, 0xe2e8f0, 0, 1.12, 0);

  // 2. Unit Monitor EKG digital dengan gelombang sinus detak jantung
  kotak(g, 0.36, 0.30, 0.18, 0xf8fafc, 0, 1.29, -0.02);
  kanvas(g, 0.30, 0.22, '#071917', (ctx, cw, ch) => {
    ctx.fillStyle = '#0f2925';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('HR 76  SpO2 99%', 14, 28);
    // Grafik garis detak EKG lewat fillRect agar kompatibel mock kanvas headless
    for (let px = 12; px < cw - 12; px += 4) {
      const f = ((px - 12) % 64) / 64;
      const py = f > 0.35 && f < 0.44 ? ch * 0.32 : (f >= 0.44 && f < 0.52 ? ch * 0.74 : ch * 0.56);
      ctx.fillRect(px, py, 3, 4);
    }
  }, 0, 1.29, 0.072, [220, 160]);
  kotak(g, 0.06, 0.04, 0.02, medis, -0.11, 1.16, 0.075);

  // 3. Tiang Infus Stainless & Botol Infus Transparan tergantung di sisi kanan
  tabung(g, 0.012, 0.014, 1.98, 10, rangka, 0.26, 1.05, -0.04);
  tabung(g, 0.012, 0.012, 0.14, 8, rangka, 0.26, 2.04, -0.04).rotation.z = Math.PI / 2;
  tabung(g, 0.055, 0.055, 0.18, 14, 0xbae6fd, 0.32, 1.88, -0.04, { opacity: 0.55, depthWrite: false });
  tabung(g, 0.048, 0.048, 0.11, 12, 0x38bdf8, 0.32, 1.85, -0.04, { opacity: 0.72, depthWrite: false });
  tabung(g, 0.018, 0.018, 0.04, 10, medis, 0.32, 1.78, -0.04);
  tabung(g, 0.006, 0.006, 0.46, 6, 0xe0f2fe, 0.32, 1.54, -0.04);

  g.userData.monitorMedis = { tiangInfusX: 0.26 };
});

