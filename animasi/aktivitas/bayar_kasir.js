// Animasi Membayar di Kasir / Warung / SPBU (animasi/aktivitas/bayar_kasir.js)
tambahAnimasi('bayar_kasir', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const ulur = typeof kurvaHalus === 'function' ? kurvaHalus((Math.sin(w * 1.4) + 0.3) / 0.6) : 0.5;
  s.pinggul.position.y = 1.0 + Math.sin(w * 1.9) * 0.005;
  s.badan.rotation.set(0.05 + ulur * 0.06, Math.sin(w * 0.9) * 0.04, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.04 + Math.sin(w * 2.2) * 0.05, Math.sin(w * 0.8) * 0.10, 0);
  s.lenganKanan.bahu.rotation.set(-0.48 - ulur * 0.56, 0.10, -0.14);
  s.lenganKanan.siku.rotation.set(-1.12 + ulur * 0.72, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.52, -0.06, 0.16);
  s.lenganKiri.siku.rotation.set(-0.96, 0, 0);
});

