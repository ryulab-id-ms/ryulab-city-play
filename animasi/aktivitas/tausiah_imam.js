// Animasi Ustadz Memberikan Tausiah / Ceramah (animasi/aktivitas/tausiah_imam.js)
tambahAnimasi('tausiah_imam', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const g = Math.sin(w * 2.0);
  const toleh = Math.sin(w * 0.75);
  s.pinggul.position.y = 1.0 + Math.sin(w * 1.8) * 0.005;
  s.badan.rotation.set(0.03, toleh * 0.14, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.04 + Math.sin(w * 1.6) * 0.04, toleh * 0.28, 0);
  s.lenganKanan.bahu.rotation.set(-0.58 + g * 0.20, 0.08, -0.22 - Math.abs(g) * 0.06);
  s.lenganKanan.siku.rotation.set(-0.88 + g * 0.14, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.42 - g * 0.10, -0.06, 0.16);
  s.lenganKiri.siku.rotation.set(-1.02, 0, 0);
});

