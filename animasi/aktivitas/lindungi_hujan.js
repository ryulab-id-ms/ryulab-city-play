// Animasi Melindungi Kepala Saat Hujan (animasi/aktivitas/lindungi_hujan.js)
tambahAnimasi('lindungi_hujan', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const getar = Math.sin(w * 5.2) * 0.025;
  s.pinggul.position.y = 0.96 + Math.sin(w * 2.6) * 0.008;
  s.badan.rotation.set(0.16, 0, getar);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.20, Math.sin(w * 1.2) * 0.16, 0);
  s.kakiKiri.paha.rotation.set(-0.10, 0, 0.02);
  s.kakiKiri.lutut.rotation.set(0.20, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.10, 0, -0.02);
  s.kakiKanan.lutut.rotation.set(0.20, 0, 0);
  // Kedua tangan terangkat melindungi atas kepala dari rintik hujan
  s.lenganKanan.bahu.rotation.set(-2.15 + getar, 0.18, -0.42);
  s.lenganKanan.siku.rotation.set(-1.35, 0, 0.25);
  s.lenganKiri.bahu.rotation.set(-1.95 - getar, -0.16, 0.42);
  s.lenganKiri.siku.rotation.set(-1.32, 0, -0.25);
});

