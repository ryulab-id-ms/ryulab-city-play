// Animasi Pemadam Memasang & Mengawasi Selang Hisap Air di Sungai/Danau
tambahAnimasi('sedot_air_damkar', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const getar = Math.sin(w * 8.5) * 0.025;
  const toleh = Math.sin(w * 1.2) * 0.28;
  s.pinggul.position.y = 0.88 + Math.sin(w * 2.4) * 0.006;
  s.badan.rotation.set(0.26, toleh * 0.25, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.18, toleh, 0);
  s.kakiKiri.paha.rotation.set(-0.24, 0, 0.08);
  s.kakiKiri.lutut.rotation.set(0.48, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.24, 0, -0.08);
  s.kakiKanan.lutut.rotation.set(0.48, 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.92 + getar, 0.18, -0.14);
  s.lenganKanan.siku.rotation.set(-0.52, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.84 - getar, -0.18, 0.14);
  s.lenganKiri.siku.rotation.set(-0.66, 0, 0);
});

