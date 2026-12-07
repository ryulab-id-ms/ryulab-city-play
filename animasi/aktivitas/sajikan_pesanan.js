// Animasi Ibu Warung Menyajikan Pesanan Kopi & Gorengan (animasi/aktivitas/sajikan_pesanan.js)
tambahAnimasi('sajikan_pesanan', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const ulur = typeof kurvaHalus === 'function' ? kurvaHalus((Math.sin(w * 1.4) + 0.2) / 0.6) : 0.5;
  s.pinggul.position.y = 1.0 + Math.sin(w * 2.0) * 0.006;
  s.badan.rotation.set(0.06 + ulur * 0.09, Math.sin(w * 0.9) * 0.08, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.04 + Math.sin(w * 1.8) * 0.04, Math.sin(w * 1.1) * 0.16, 0);
  // Kedua tangan membawa & menaruh nampanKopi dengan stabil
  s.lenganKanan.bahu.rotation.set(-0.52 - ulur * 0.38, 0.08, -0.18);
  s.lenganKanan.siku.rotation.set(-1.05 + ulur * 0.42, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.52 - ulur * 0.38, -0.08, 0.18);
  s.lenganKiri.siku.rotation.set(-1.05 + ulur * 0.42, 0, 0);
});

