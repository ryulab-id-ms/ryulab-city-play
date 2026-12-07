// Properti Kendaraan Perahu Karet Penyelamatan Tim SAR ('perahuSar')
// Perahu karet RIB oranye-hitam BASARNAS di atas trailer roda siap luncur + mesin tempel & dayung.
tambahProperti('perahuSar', (g, opsi, { THREE, kotak, tabung, cincin, kanvas }) => {
  const oranye = opsi.warna || 0xf97316;
  const oranyeTua = 0xc2410c;
  const hitam = 0x181c22;
  const abu = 0x475569;
  const perak = 0xd8dee4;
  const kuning = 0xfacc15;

  // Trailer baja & 2 roda penarik
  kotak(g, 1.75, 0.08, 3.60, abu, 0, 0.36, 0);
  kotak(g, 0.12, 0.09, 1.10, abu, 0, 0.36, 2.25); // batang penarik trailer depan
  for (const sx of [-0.94, 0.94]) {
    tabung(g, 0.30, 0.30, 0.18, 16, hitam, sx, 0.30, -0.25).rotation.z = Math.PI / 2;
    tabung(g, 0.17, 0.17, 0.20, 12, perak, sx, 0.30, -0.25).rotation.z = Math.PI / 2;
  }

  // Lambung perahu karet (tabung pelampung oranye kiri-kanan + haluan melengkung)
  kotak(g, 1.24, 0.14, 2.95, abu, 0, 0.56, 0.05); // dek lantai kayu/aluminium anti-selip
  for (const sx of [-0.66, 0.66]) {
    const pel = tabung(g, 0.26, 0.26, 2.85, 14, oranye, sx, 0.72, -0.05);
    pel.rotation.x = Math.PI / 2;
    // Strip hitam pengaman benturan + tali pegangan
    const strip = tabung(g, 0.06, 0.06, 2.75, 8, hitam, sx * 1.32, 0.72, -0.05);
    strip.rotation.x = Math.PI / 2;
    // Ujung kerucut belakang
    const ekor = tabung(g, 0.08, 0.25, 0.38, 10, hitam, sx, 0.72, -1.64);
    ekor.rotation.x = Math.PI / 2;
  }
  // Haluan depan melengkung (torus setengah)
  const haluan = cincin(g, 0.66, 0.25, 10, 18, oranye, 0, 0.72, 1.34, Math.PI);
  haluan.rotation.x = Math.PI / 2;
  // Bangku duduk kru & pelampung cincin penyelamat
  kotak(g, 1.28, 0.06, 0.34, kuning, 0, 0.80, 0.45);
  kotak(g, 1.28, 0.06, 0.34, kuning, 0, 0.80, -0.45);
  cincin(g, 0.24, 0.06, 8, 16, 0xef4444, 0, 0.90, 0.95).rotation.x = Math.PI / 2;

  // Papan papan tulisan TIM SAR di kedua sisi
  for (const sx of [-1, 1]) {
    const plat = kanvas(g, 1.4, 0.24, '#c2410c', (ctx, cw, ch) => {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('RESCUE SAR', cw / 2, ch / 2);
    }, sx * 0.93, 0.74, 0.0, [192, 40]);
    plat.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
  }

  // Mesin tempel (outboard motor) di buritan belakang
  kotak(g, 0.32, 0.42, 0.40, hitam, 0, 1.02, -1.58);
  kotak(g, 0.28, 0.14, 0.36, oranyeTua, 0, 1.24, -1.58);
  kotak(g, 0.10, 0.54, 0.16, abu, 0, 0.62, -1.62);
}, { tipe: 'kendaraan' });

