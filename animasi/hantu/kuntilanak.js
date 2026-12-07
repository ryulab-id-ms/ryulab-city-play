// Animasi khusus Hantu Kuntilanak ('hantu_kuntilanak'): melayang mistis dengan tangan terkulai & kepala miring
tambahAnimasi('hantu_kuntilanak', (s, t) => {
  const layang = Math.sin(t * 1.9) * 0.18;
  const goyang = Math.sin(t * 0.95) * 0.08;
  const patah = Math.pow(Math.max(0, Math.sin(t * 0.65)), 8) * 0.35;

  s.pinggul.position.y = 1.42 + layang;
  s.pinggul.rotation.set(0.12, 0, goyang * 0.6);
  s.badan.rotation.set(0.18, Math.sin(t * 0.7) * 0.06, -goyang * 0.4);
  s.kepala.rotation.set(0.14 - patah * 0.2, Math.sin(t * 1.2) * 0.22, 0.22 + patah);

  // Kedua tangan menjulur lemas ke depan siap mencengkeram
  for (const [l, sisi, geser] of [[s.lenganKiri, 1, 0], [s.lenganKanan, -1, 0.8]]) {
    l.bahu.rotation.set(-1.18 + Math.sin(t * 1.8 + geser) * 0.12, 0, sisi * 0.14);
    l.siku.rotation.set(-0.24 + Math.cos(t * 2.1 + geser) * 0.08, 0, -sisi * 0.06);
  }

  // Kaki terkulai lembut di udara saat melayang
  s.kakiKiri.paha.rotation.set(0.16 + Math.sin(t * 1.7) * 0.06, 0, 0.04);
  s.kakiKiri.lutut.rotation.set(0.22, 0, 0);
  s.kakiKanan.paha.rotation.set(0.10 - Math.sin(t * 1.7) * 0.06, 0, -0.04);
  s.kakiKanan.lutut.rotation.set(0.26, 0, 0);
});

