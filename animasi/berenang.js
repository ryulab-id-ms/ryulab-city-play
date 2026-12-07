// Animasi berenang gaya bebas horizontal & mengambang aktif (tread water) di permukaan air

tambahAnimasi('berenang', (s, t) => {
  const f = t * 5.2;
  // Miringkan seluruh tubuh lewat pinggul agar badan dan kaki sejajar horizontal di air
  s.pinggul.position.y = 0.96 + Math.sin(t * 2.8) * 0.03;
  s.pinggul.rotation.set(1.36, 0, Math.sin(f) * 0.14);
  s.badan.rotation.set(0.06, Math.sin(f) * 0.10, 0);
  // Kepala mendongak ke atas (-X lokal terhadap badan) sehingga wajah tetap di atas permukaan air
  s.kepala.rotation.set(-1.12, -Math.sin(f) * 0.08, 0);

  // Ayunan tangan freestyle kontinu: maju di udara lalu mengayuh mundur di bawah air
  for (const [l, sisi, geser] of [[s.lenganKiri, 1, 0], [s.lenganKanan, -1, Math.PI]]) {
    const fase = f + geser;
    l.bahu.rotation.set(fase, 0, sisi * 0.12);
    // Siku agak menekuk saat menarik air (sin(fase) < 0) dan lebih lurus saat menggapai ke depan
    l.siku.rotation.set(-0.28 - Math.max(0, -Math.sin(fase)) * 0.48, 0, -sisi * 0.04);
  }

  // Tendangan kaki bergantian di permukaan belakang air (flutter kick)
  const fKaki = t * 11.0;
  s.kakiKiri.paha.rotation.x = Math.sin(fKaki) * 0.30;
  s.kakiKiri.lutut.rotation.x = 0.22 + Math.max(0, -Math.sin(fKaki)) * 0.28;
  s.kakiKanan.paha.rotation.x = -Math.sin(fKaki) * 0.30;
  s.kakiKanan.lutut.rotation.x = 0.22 + Math.max(0, Math.sin(fKaki)) * 0.28;
});

tambahAnimasi('mengambang', (s, t) => {
  // Mengapung diam (tread water): lengan mengayuh lembut di depan dada tanpa merentang A-pose
  const f = t * 3.4;
  s.pinggul.position.y = 0.98 + Math.sin(t * 2.4) * 0.04;
  s.pinggul.rotation.set(0.14, 0, 0);
  s.badan.rotation.set(0.08, 0, 0);
  s.kepala.rotation.set(-0.14, Math.sin(t * 0.8) * 0.14, 0);

  for (const [l, sisi, geser] of [[s.lenganKiri, 1, 0], [s.lenganKanan, -1, 0.5]]) {
    const a = Math.sin(f + geser);
    l.bahu.rotation.set(-0.58 + a * 0.20, 0, sisi * (0.20 + Math.cos(f + geser) * 0.14));
    l.siku.rotation.set(-0.88 - a * 0.14, 0, -sisi * 0.12);
  }

  s.kakiKiri.paha.rotation.x = Math.sin(f * 1.4) * 0.30 - 0.18;
  s.kakiKiri.lutut.rotation.x = 0.52 + Math.cos(f * 1.4) * 0.22;
  s.kakiKanan.paha.rotation.x = -Math.sin(f * 1.4) * 0.30 - 0.18;
  s.kakiKanan.lutut.rotation.x = 0.52 - Math.cos(f * 1.4) * 0.22;
});

