// Animasi khusus Hantu Tengkorak ('hantu_tengkorak'): langkah tulang kaku berderak & kepala bergetar patah-patah
tambahAnimasi('hantu_tengkorak', (s, t) => {
  const f = t * 4.8;
  const langkah = Math.sin(f);
  const derak = Math.sin(t * 24.0) * 0.04;

  s.pinggul.position.y = 1.0 + Math.abs(Math.cos(f)) * 0.04;
  s.pinggul.rotation.set(0.08, langkah * 0.12, Math.sin(f) * 0.05);
  s.badan.rotation.set(0.14, -langkah * 0.12, derak);
  s.kepala.rotation.set(-0.06 + Math.sin(t * 14.0) * 0.05, Math.sin(t * 1.9) * 0.32, Math.sin(t * 9.0) * 0.09);

  // Lengan kerangka kaku agak menekuk di siku bergerak patah-patah
  s.lenganKiri.bahu.rotation.set(-0.35 + langkah * 0.52, 0, 0.16);
  s.lenganKiri.siku.rotation.set(-0.88 + derak, 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.35 - langkah * 0.52, 0, -0.16);
  s.lenganKanan.siku.rotation.set(-0.88 - derak, 0, 0);

  s.kakiKiri.paha.rotation.set(-langkah * 0.58, 0, 0.04);
  s.kakiKiri.lutut.rotation.set(Math.max(0, langkah) * 0.85 + 0.15, 0, 0);
  s.kakiKanan.paha.rotation.set(langkah * 0.58, 0, -0.04);
  s.kakiKanan.lutut.rotation.set(Math.max(0, -langkah) * 0.85 + 0.15, 0, 0);
});

