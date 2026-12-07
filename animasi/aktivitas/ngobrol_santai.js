// Animasi Mengobrol Santai Antar Warga (animasi/aktivitas/ngobrol_santai.js)
tambahAnimasi('ngobrol_santai', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const g1 = Math.sin(w * 2.4);
  const g2 = Math.cos(w * 1.8);
  const geser = Math.sin(w * 0.65);
  s.pinggul.position.set(geser * 0.012, 1.0 + Math.sin(w * 2.0) * 0.006, 0);
  s.pinggul.rotation.set(0, geser * 0.05, geser * 0.018);
  s.badan.rotation.set(0.03, g2 * 0.07, -geser * 0.015);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, Math.sin(w * 2.8) * 0.08, Math.sin(w * 1.1) * 0.18, g2 * 0.05);
  s.lenganKanan.bahu.rotation.set(-0.48 + g1 * 0.18, 0.10, -0.18 - Math.abs(g1) * 0.08);
  s.lenganKanan.siku.rotation.set(-0.96 + g1 * 0.22, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.40 - g2 * 0.14, -0.08, 0.18);
  s.lenganKiri.siku.rotation.set(-0.92 - g2 * 0.16, 0, 0);
});

