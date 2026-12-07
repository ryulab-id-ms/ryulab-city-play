// Animasi Olahraga Jogging Santai di Lapangan (animasi/aktivitas/olahraga_jogging.js)
tambahAnimasi('olahraga_jogging', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const fase = w * 8.6;
  for (const [k, l, sisi, geser] of [
    [s.kakiKiri, s.lenganKanan, -1, 0],
    [s.kakiKanan, s.lenganKiri, 1, Math.PI]
  ]) {
    const a = Math.sin(fase + geser);
    const c = Math.cos(fase + geser);
    k.paha.rotation.x = -a * 0.64;
    k.lutut.rotation.x = Math.max(0, c) * 1.15 + 0.10;
    l.bahu.rotation.set(-a * 0.56, sisi * 0.08, sisi * 0.07);
    l.siku.rotation.set(-1.32 + Math.max(0, -a) * 0.14, 0, -sisi * 0.06);
  }
  const sinF = Math.sin(fase);
  s.pinggul.position.y = 1.0 + Math.abs(Math.cos(fase)) * 0.065 - 0.02;
  s.pinggul.rotation.set(0.02, -sinF * 0.07, sinF * 0.03);
  s.badan.rotation.set(0.12, sinF * 0.13, -sinF * 0.02);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, -0.06, -sinF * 0.06, 0);
});

