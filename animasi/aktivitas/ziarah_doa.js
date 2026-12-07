// Animasi Peziarah Berdoa Khusyuk di Pemakaman (animasi/aktivitas/ziarah_doa.js)
tambahAnimasi('ziarah_doa', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const napas = Math.sin(w * 1.4);
  s.pinggul.position.y = 0.99 + napas * 0.004;
  s.badan.rotation.set(0.08 + napas * 0.015, 0, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.26 + napas * 0.025, 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.76 + napas * 0.02, 0.22, -0.14);
  s.lenganKanan.siku.rotation.set(-1.12, 0, 0.18);
  s.lenganKiri.bahu.rotation.set(-0.76 + napas * 0.02, -0.22, 0.14);
  s.lenganKiri.siku.rotation.set(-1.12, 0, -0.18);
});

