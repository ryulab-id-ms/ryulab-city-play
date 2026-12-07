// Animasi Belanja & Menawar di Pasar (animasi/aktivitas/belanja_tawar.js)
tambahAnimasi('belanja_tawar', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const tunjuk = Math.sin(w * 2.6);
  const angguk = Math.sin(w * 3.2) * 0.08;
  s.pinggul.position.y = 1.0 + Math.sin(w * 2.0) * 0.006;
  s.pinggul.rotation.y = Math.sin(w * 0.9) * 0.04;
  s.badan.rotation.set(0.08 + Math.sin(w * 1.4) * 0.02, Math.sin(w * 1.0) * 0.08, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.08 + angguk, Math.sin(w * 1.3) * 0.20, 0);
  s.lenganKanan.bahu.rotation.set(-0.76 + tunjuk * 0.20, 0.08, -0.22);
  s.lenganKanan.siku.rotation.set(-0.56 - tunjuk * 0.16, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.42, 0, 0.18);
  s.lenganKiri.siku.rotation.set(-0.88, 0, 0);
});

