// Animasi Anak Bermain Ceria di Taman Bermain (animasi/aktivitas/bermain_taman.js)
tambahAnimasi('bermain_taman', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const loncat = Math.abs(Math.sin(w * 4.2));
  const ayun = Math.sin(w * 4.2);
  s.pinggul.position.y = 0.99 + loncat * 0.085;
  s.pinggul.rotation.set(0, Math.sin(w * 1.5) * 0.18, ayun * 0.04);
  s.badan.rotation.set(0.05, Math.sin(w * 1.8) * 0.14, -ayun * 0.04);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, -0.08 + loncat * 0.06, Math.sin(w * 2.1) * 0.28, ayun * 0.06);
  s.lenganKanan.bahu.rotation.set(-0.95 - loncat * 0.72, 0, -0.45 - loncat * 0.25);
  s.lenganKanan.siku.rotation.set(-0.48, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.95 - loncat * 0.62, 0, 0.45 + loncat * 0.25);
  s.lenganKiri.siku.rotation.set(-0.48, 0, 0);
  s.kakiKiri.paha.rotation.set(-loncat * 0.28 + ayun * 0.14, 0, 0.06);
  s.kakiKiri.lutut.rotation.set(loncat * 0.46, 0, 0);
  s.kakiKanan.paha.rotation.set(-loncat * 0.28 - ayun * 0.14, 0, -0.06);
  s.kakiKanan.lutut.rotation.set(loncat * 0.46, 0, 0);
});

