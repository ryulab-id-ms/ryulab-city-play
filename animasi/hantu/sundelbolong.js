// Animasi khusus Hantu Sundel Bolong ('hantu_sundelbolong'): melayang berputar lambat memperlihatkan punggung berlubang
tambahAnimasi('hantu_sundelbolong', (s, t) => {
  const layang = Math.sin(t * 1.7) * 0.16;
  const tolehBelakang = Math.sin(t * 0.8) * 0.45;

  s.pinggul.position.y = 1.38 + layang;
  s.pinggul.rotation.set(0.08, Math.sin(t * 0.45) * 0.35, Math.sin(t * 1.3) * 0.05);
  s.badan.rotation.set(0.14, tolehBelakang * 0.3, 0);
  s.kepala.rotation.set(0.08, tolehBelakang, -0.16);

  s.lenganKiri.bahu.rotation.set(-0.78 + Math.sin(t * 1.5) * 0.14, 0, 0.18);
  s.lenganKiri.siku.rotation.set(-0.48, 0, -0.10);
  s.lenganKanan.bahu.rotation.set(-0.86 + Math.cos(t * 1.5) * 0.14, 0, -0.18);
  s.lenganKanan.siku.rotation.set(-0.52, 0, 0.10);

  s.kakiKiri.paha.rotation.set(0.12, 0, 0.03);
  s.kakiKiri.lutut.rotation.set(0.18, 0, 0);
  s.kakiKanan.paha.rotation.set(0.12, 0, -0.03);
  s.kakiKanan.lutut.rotation.set(0.18, 0, 0);
});

