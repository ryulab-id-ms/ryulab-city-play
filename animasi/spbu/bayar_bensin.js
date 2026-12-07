// Animasi Transaksi Pembayaran & Serah Struk BBM SPBU (animasi/spbu/bayar_bensin.js)
tambahAnimasi('bayar_bensin', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const ulur = typeof kurvaHalus === 'function' ? kurvaHalus((Math.sin(w * 1.7) + 0.3) / 0.6) : 0.5;
  s.pinggul.position.y = 1.0 + Math.sin(w * 2.0) * 0.004;
  s.badan.rotation.set(0.04 + ulur * 0.07, 0, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.05 + ulur * 0.06, Math.sin(w * 1.2) * 0.08, 0);
  s.lenganKanan.bahu.rotation.set(-0.52 - ulur * 0.58, 0.10, -0.14);
  s.lenganKanan.siku.rotation.set(-1.05 + ulur * 0.68, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.48, -0.08, 0.16);
  s.lenganKiri.siku.rotation.set(-0.92, 0, 0);
});

