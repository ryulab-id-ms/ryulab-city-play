// Animasi Penjaga Makam Menyapu Daun Kamboja (animasi/aktivitas/menyapu_makam.js)
tambahAnimasi('menyapu_makam', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const sapu = Math.sin(w * 2.8);
  s.pinggul.position.set(sapu * 0.02, 0.97 + Math.abs(sapu) * 0.01, 0);
  s.pinggul.rotation.y = sapu * 0.10;
  s.badan.rotation.set(0.20, sapu * 0.18, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.22, sapu * 0.16, 0);
  s.kakiKiri.paha.rotation.set(-0.10, 0, 0.04);
  s.kakiKiri.lutut.rotation.set(0.20, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.10, 0, -0.04);
  s.kakiKanan.lutut.rotation.set(0.20, 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.62 + sapu * 0.22, 0.12, -0.18 + sapu * 0.20);
  s.lenganKanan.siku.rotation.set(-0.76, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.54 - sapu * 0.16, -0.12, 0.18 + sapu * 0.16);
  s.lenganKiri.siku.rotation.set(-0.88, 0, 0);
});

