// Animasi Standby Tukang Cukur Merapikan Alat & Sapa Pelanggan (animasi/aktivitas/siaga_barber.js)
tambahAnimasi('siaga_barber', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const rapi = Math.sin(w * 3.0);
  const fSapa = typeof kurvaHalus === 'function' ? kurvaHalus((Math.sin(w * 0.55) - 0.5) / 0.4) : 0;
  s.pinggul.position.y = 1.0 + Math.sin(w * 2.0) * 0.006;
  s.badan.rotation.set(0.04 * (1 - fSapa), Math.sin(w * 0.9) * 0.09, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.08 * (1 - fSapa), Math.sin(w * 1.1) * 0.20, 0);
  s.lenganKanan.bahu.rotation.set(-0.56 + rapi * 0.10 - fSapa * 0.45, 0.06, -0.18 - fSapa * 0.28);
  s.lenganKanan.siku.rotation.set(-0.96 + rapi * 0.12, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.44, 0, 0.16);
  s.lenganKiri.siku.rotation.set(-0.82, 0, 0);
});

