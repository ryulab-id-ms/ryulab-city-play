// Properti Keranda Jenazah Stainless Steel 4 Gagang Gotong
// Mendukung opsi { denganKainHijau: true, denganBunga: true, denganKafan: true }
tambahProperti('kerandaJenazah', (g, opsi, { THREE, kotak, tabung, cincin }) => {
  const baja = 0xdbe2ea;
  const bajaTua = 0x64748b;
  const karet = 0x1e293b;
  // Alas datar stainless steel + 4 kaki pendek
  kotak(g, 0.84, 0.08, 2.02, baja, 0, 0.24, 0);
  for (const sx of [-0.36, 0.36]) {
    for (const sz of [-0.84, 0.84]) {
      tabung(g, 0.025, 0.025, 0.24, 7, bajaTua, sx, 0.12, sz);
    }
    // 2 batang pipa panjang + 4 gagang gotong bahu depan & belakang!
    const pipa = tabung(g, 0.028, 0.028, 2.92, 8, baja, sx * 1.24, 0.26, 0);
    if (pipa.rotation) pipa.rotation.x = Math.PI / 2;
    for (const gz of [-1.32, 1.32]) {
      const grp = tabung(g, 0.036, 0.036, 0.30, 8, karet, sx * 1.24, 0.26, gz);
      if (grp.rotation) grp.rotation.x = Math.PI / 2;
    }
  }
  // 4 busur lengkung atas keranda stainless steel
  for (const bz of [-0.82, -0.28, 0.28, 0.82]) {
    const busur = cincin(g, 0.41, 0.022, 6, 14, baja, 0, 0.28, bz, Math.PI);
    if (busur.scale) busur.scale.set(1.0, 1.18, 1.0);
  }
  const punggung = tabung(g, 0.020, 0.020, 1.72, 7, baja, 0, 0.76, 0);
  if (punggung.rotation) punggung.rotation.x = Math.PI / 2;

  const slotKafan = new THREE.Group();
  slotKafan.position.set(0, 0.28, 0);
  g.add(slotKafan);
  if (opsi.denganKafan !== false && typeof buatProperti === 'function' && DAFTAR_PROPERTI.jenazahKafan) {
    buatProperti('jenazahKafan', THREE, slotKafan, { tanpaLOD: true });
  }

  const slotKain = new THREE.Group();
  slotKain.position.set(0, 0.24, 0);
  g.add(slotKain);
  if (opsi.denganKainHijau && typeof buatProperti === 'function' && DAFTAR_PROPERTI.kainKerandaHijau) {
    buatProperti('kainKerandaHijau', THREE, slotKain, { tanpaLOD: true });
  }

  const slotBunga = new THREE.Group();
  slotBunga.position.set(0, 0.80, 0);
  g.add(slotBunga);
  if (opsi.denganBunga && typeof buatProperti === 'function' && DAFTAR_PROPERTI.rangkaianBungaKeranda) {
    buatProperti('rangkaianBungaKeranda', THREE, slotBunga, { tanpaLOD: true });
  }

  g.userData.keranda = { slotKafan, slotKain, slotBunga };
}, { tipe: 'fasilitas' });

