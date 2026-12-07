// Animasi Guru Menulis di Papan Tulis (animasi/aktivitas/menulis_papan.js)
tambahAnimasi('menulis_papan', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const gores = Math.sin(w * 6.2);
  const baris = Math.cos(w * 1.6);
  s.pinggul.position.y = 1.0 + Math.sin(w * 2.0) * 0.005;
  s.badan.rotation.set(-0.03, -0.18 + baris * 0.08, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, -0.14 + gores * 0.02, -0.14 + baris * 0.12, 0);
  s.lenganKiri.bahu.rotation.set(-0.42, 0.08, 0.16);
  s.lenganKiri.siku.rotation.set(-1.18, 0, 0);
  s.lenganKanan.bahu.rotation.set(-1.68 + gores * 0.10, 0.06, -0.22 + baris * 0.22);
  s.lenganKanan.siku.rotation.set(-0.56 + gores * 0.12, 0, 0);
});

