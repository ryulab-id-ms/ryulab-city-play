// Animasi Senam & Peregangan Pagi (animasi/aktivitas/senam_peregangan.js)
tambahAnimasi('senam_peregangan', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const f = (Math.sin(w * 1.6) + 1) * 0.5;
  const miring = Math.sin(w * 0.8) * 0.24;
  s.pinggul.position.y = 0.98 + f * 0.04;
  s.badan.rotation.set(-0.04 * f, 0, miring);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, -0.08 * f, 0, miring * 0.45);
  s.kakiKiri.paha.rotation.set(-0.06 * (1 - f), 0, 0.12);
  s.kakiKiri.lutut.rotation.set(0.12 * (1 - f), 0, 0);
  s.kakiKanan.paha.rotation.set(-0.06 * (1 - f), 0, -0.12);
  s.kakiKanan.lutut.rotation.set(0.12 * (1 - f), 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.2 - f * 2.25, 0, 0.35 + f * 0.45);
  s.lenganKiri.siku.rotation.set(-0.35 * (1 - f), 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.2 - f * 2.25, 0, -0.35 - f * 0.45);
  s.lenganKanan.siku.rotation.set(-0.35 * (1 - f), 0, 0);
});

